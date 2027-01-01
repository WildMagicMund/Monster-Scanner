// The rules of the grid fight, and its layouts. No drawing in here, so fights can also be played automatically.
// The page previews an action by running these same rules on a copy.
const Fight = (() => {
  const version = 16;               // must match VERSION in index.html
  const SIZE = 8, TURNS = 5, NEST_HEARTS = 4, MAX_WILD = 3, WILD_STEPS = 3, MAX_LOGS = 2;
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];           // up, right, down, left: also the order for ties

  // This test always uses these three. Numbers 1 to 3 in the maps are where they start, in this order.
  const KINDS = {
    frog:   { name: 'Frog', hp: 2, steps: 3, moveInfo: 'Hops over anything, but must land on open ground.', abilities: [
      { key: 'yank', name: 'Yank', info: 'Pulls the first animal in a straight line, any distance, right next to the frog. No damage. Works on friends too.' }] },
    moose:  { name: 'Moose', hp: 3, steps: 2, moveInfo: 'Walks around things.', abilities: [
      { key: 'launch', name: 'Launch', info: "Charges in a straight line into the first animal, friends included. It loses 1 heart and flies until it hits something. A crash costs both 1 heart. The moose ends where it was. Can't charge through water." }] },
    beaver: { name: 'Beaver', hp: 3, steps: 2, moveInfo: 'Walks around things.', abilities: [
      { key: 'log', name: 'Log', info: 'Puts a log on an empty square up to 2 steps away. It blocks the way until something hits it. At most 2 logs.' },
      { key: 'slap', name: 'Tail Slap', info: 'Hits a neighbour for 1 heart and shoves it 1 square, friends included.' }] },
  };
  const WILD = {
    coyote: { name: 'Coyote', hp: 2, info: 'Bites the square in front.' },
    bear:   { name: 'Black bear', hp: 3, info: 'Charges up to 4 squares and hits the first thing in the way.' },
    skunk:  { name: 'Striped skunk', hp: 2, info: 'Sprays both squares in front.' },
  };

  // R rock, W water, N nest, 1 frog, 2 moose, 3 beaver.
  // wild: who is there at the start. later[t]: who is marked during turn t and arrives at the end of it.
  const LAYOUTS = [
    { name: 'Meadow', map: ['.....R..', '..W...N.', '..1.....', '...W....', 'R.2.N3..', '........', '.....N..', '.......R'],
      wild: [['coyote', 7, 5], ['bear', 0, 2], ['skunk', 0, 6]],
      later: { 1: [['bear', 7, 6], ['skunk', 6, 7]], 2: [['coyote', 1, 0], ['bear', 0, 1]], 3: [['skunk', 7, 3], ['coyote', 2, 0]], 4: [] } },
    { name: 'Pond', map: ['....WW..', '......WW', '...12...', '..N.....', '...RN...', '.W..3...', '......N.', '...WW..R'],
      wild: [['skunk', 1, 0], ['coyote', 7, 2], ['bear', 0, 7]],
      later: { 1: [['skunk', 0, 0], ['coyote', 3, 0]], 2: [['bear', 2, 7], ['skunk', 7, 4]], 3: [['coyote', 0, 6]], 4: [] } },
    { name: 'Rocky hill', map: ['......RW', '.......R', '..3..2R.', 'RRR.....', '..1N....', '.N......', '.....N..', '..W...R.'],
      wild: [['bear', 0, 1], ['skunk', 4, 7], ['coyote', 4, 0]],
      later: { 1: [['coyote', 0, 4], ['bear', 2, 0]], 2: [['skunk', 7, 3], ['coyote', 7, 4]], 3: [['bear', 0, 7]], 4: [] } },
  ];

  const inside = (x, y) => x >= 0 && y >= 0 && x < SIZE && y < SIZE;
  // '.', 'R', 'W', 'N', 'L' for a log, or null outside the board
  const ground = (s, x, y) => !inside(x, y) ? null : s.logs.includes(y * SIZE + x) ? 'L' : s.map[y * SIZE + x];
  const at = (s, x, y) => s.pieces.find(p => !p.out && p.x === x && p.y === y);
  const marked = (s, x, y) => s.arrivals.some(a => a.x === x && a.y === y);
  const wilds = s => s.pieces.filter(p => p.side === 'wild' && !p.out);
  const mine = s => s.pieces.filter(p => p.side === 'mine' && !p.out);
  const nameOf = p => p.side === 'wild' ? `Wild ${WILD[p.kind].name.toLowerCase()}` : p.name;
  const clone = s => ({ ...s, pieces: s.pieces.map(p => ({ ...p })), arrivals: [...s.arrivals], logs: [...s.logs], log: [], marks: [], stats: { ...s.stats } });

  function addWild(s, [kind, x, y]) {
    s.pieces.push({ id: s.nextId++, side: 'wild', kind, x, y, hp: WILD[kind].hp, max: WILD[kind].hp, plan: null });
  }

  function start(layout) {
    const L = LAYOUTS[layout], text = L.map.join('');
    // log: messages. marks: where hits and crashes happened, for the preview.
    const s = { layout, map: text.replace(/[1-3]/g, '.'), turn: 0, nest: NEST_HEARTS, over: null, pieces: [], arrivals: [], logs: [], nextId: 1, log: [], marks: [],
                stats: { combos: 0, logCrashes: 0, redirected: 0 } };
    Object.entries(KINDS).forEach(([kind, k], i) => {
      const spot = text.indexOf(String(i + 1));
      s.pieces.push({ id: s.nextId++, side: 'mine', kind, name: k.name, x: spot % SIZE, y: Math.floor(spot / SIZE),
                      hp: k.hp, max: k.hp, moved: false, acted: false });
    });
    L.wild.forEach(w => addWild(s, w));
    newTurn(s);
    return s;
  }

  // ---------- Hearts ----------
  function hurt(s, p, why) {
    p.hp--;
    s.marks.push({ type: 'hurt', x: p.x, y: p.y });
    s.log.push(`${nameOf(p)} loses a heart (${why}).`);
    if (p.hp > 0) return;
    p.out = true; p.plan = null;
    s.log.push(p.side === 'wild' ? `${nameOf(p)} calms down and wanders off.` : `${p.name} is worn out and sits down.`);
  }
  function hurtNest(s, x, y, why) {
    s.nest = Math.max(0, s.nest - 1);
    s.marks.push({ type: 'hurt', x, y });
    s.log.push(`The nests lose a heart (${why}).`);
  }
  function breakLog(s, x, y, why) {
    s.logs = s.logs.filter(k => k !== y * SIZE + x);
    s.marks.push({ type: 'broken', x, y });
    s.log.push(`A log breaks (${why}).`);
  }

  // ---------- Shoving and pulling ----------
  function soak(s, p) {
    if (p.side === 'wild') {
      if (p.plan) s.log.push(`${nameOf(p)} is soaked and loses its attack.`);
      else s.log.push(`${nameOf(p)} is soaked.`);
      p.plan = null;
    } else {
      s.log.push(p.acted ? `${p.name} is soaked.` : `${p.name} is soaked and loses its turn.`);
      p.acted = p.moved = true;
    }
  }
  function shove(s, p, d, squares) {
    for (let i = 0; i < squares; i++) {
      const x = p.x + DIRS[d][0], y = p.y + DIRS[d][1], g = ground(s, x, y), other = at(s, x, y);
      if (g === null) return;
      if (other || 'RNL'.includes(g)) {
        s.marks.push({ type: 'crash', x, y });
        hurt(s, p, `crashed into ${other ? nameOf(other) : { R: 'a rock', N: 'a nest', L: 'a log' }[g]}`);
        if (other) hurt(s, other, `hit by ${nameOf(p)} crashing`);
        else if (g === 'N') hurtNest(s, x, y, `${nameOf(p)} crashed into one`);
        else if (g === 'L') { breakLog(s, x, y, `${nameOf(p)} crashed into it`); s.stats.logCrashes++; }
        return;
      }
      p.x = x; p.y = y; p.shifted = true;
      if (g === 'W') return soak(s, p);                    // the first water square stops it
    }
  }

  // ---------- Your moves ----------
  // Squares within reach as Map of square -> steps. pass: can it go through, land: can it stop.
  function reach(from, steps, pass, land) {
    const seen = new Map([[from.y * SIZE + from.x, 0]]), out = new Map();
    let edge = [[from.x, from.y]];
    for (let n = 1; n <= steps; n++) {
      const next = [];
      for (const [cx, cy] of edge) for (const [dx, dy] of DIRS) {
        const x = cx + dx, y = cy + dy, k = y * SIZE + x;
        if (!inside(x, y) || seen.has(k) || !pass(x, y)) continue;
        seen.set(k, n); next.push([x, y]);
        if (land(x, y)) out.set(k, n);
      }
      edge = next;
    }
    return out;
  }
  const free = (s, x, y) => ground(s, x, y) === '.' && !at(s, x, y);
  function movesFor(s, p) {
    if (s.over || p.out || p.moved || p.acted) return [];
    const open = (x, y) => free(s, x, y);
    const pass = p.kind === 'frog' ? () => true : open;
    return [...reach(p, KINDS[p.kind].steps, pass, open).keys()].sort((a, b) => a - b);
  }
  function move(s, id, square) {
    const p = s.pieces.find(q => q.id === id);
    if (!movesFor(s, p).includes(square)) return false;
    p.x = square % SIZE; p.y = Math.floor(square / SIZE); p.moved = true;
    return true;
  }

  // ---------- Your actions ----------
  // The first animal in a line: { piece, n }, or null. Rocks, nests and logs are in the way. Water is too when stopAtWater is set.
  function firstInLine(s, p, d, stopAtWater) {
    for (let n = 1; n < SIZE; n++) {
      const x = p.x + DIRS[d][0] * n, y = p.y + DIRS[d][1] * n, g = ground(s, x, y), piece = at(s, x, y);
      if (piece) return { piece, n };
      if (g === null || 'RNL'.includes(g) || (g === 'W' && stopAtWater)) return null;
    }
    return null;
  }
  // Everything this creature could do from where it stands: { ability, square to tap, d for a direction }.
  function actionsFor(s, p) {
    if (s.over || p.out || p.acted) return [];
    const list = [], spot = q => q.y * SIZE + q.x;
    for (let d = 0; d < 4; d++) {
      if (p.kind === 'frog') { const t = firstInLine(s, p, d); if (t && t.n > 1) list.push({ ability: 'yank', d, square: spot(t.piece) }); }
      if (p.kind === 'moose') { const t = firstInLine(s, p, d, true); if (t) list.push({ ability: 'launch', d, square: spot(t.piece) }); }
      if (p.kind === 'beaver') { const q = at(s, p.x + DIRS[d][0], p.y + DIRS[d][1]); if (q) list.push({ ability: 'slap', d, square: spot(q) }); }
    }
    if (p.kind === 'beaver' && s.logs.length < MAX_LOGS) for (let y = p.y - 2; y <= p.y + 2; y++) for (let x = p.x - 2; x <= p.x + 2; x++)
      if (Math.abs(x - p.x) + Math.abs(y - p.y) <= 2 && free(s, x, y)) list.push({ ability: 'log', square: y * SIZE + x });
    return list;
  }
  function act(s, id, { ability, square }) {
    const p = s.pieces.find(q => q.id === id), ok = p && actionsFor(s, p).find(a => a.ability === ability && a.square === square);
    if (!ok) return false;
    p.acted = true;
    const { d } = ok, x = square % SIZE, y = Math.floor(square / SIZE), target = at(s, x, y);
    if (ability === 'log') { s.logs.push(square); s.log.push(`${p.name} puts down a log.`); }
    if (ability === 'yank') {
      target.yanked = true;
      shove(s, target, (d + 2) % 4, Math.abs(x - p.x) + Math.abs(y - p.y) - 1);
    }
    if (ability === 'slap') { hurt(s, target, `hit by ${p.name}`); if (!target.out) shove(s, target, d, 1); }
    if (ability === 'launch') {
      if (target.yanked || p.yanked) s.stats.combos++;
      p.x = x - DIRS[d][0]; p.y = y - DIRS[d][1];
      hurt(s, target, `hit by ${p.name}`);
      if (!target.out) shove(s, target, d, SIZE);
      if (!at(s, x, y)) { p.x = x; p.y = y; }              // stays beside a target that had no room to fly
    }
    checkLost(s);
    return true;
  }

  // ---------- Wild animals ----------
  // What an attack would touch right now: squares in danger, things hit ('nest' or a piece), and where the attacker ends up.
  function aim(s, w, d, x = w.x, y = w.y) {
    const [dx, dy] = DIRS[d], squares = [], hits = [], end = { x, y };
    const see = (cx, cy) => {
      const piece = at(s, cx, cy), g = ground(s, cx, cy), k = cy * SIZE + cx;
      if (piece && piece !== w) hits.push({ piece }); else if (g === 'N') hits.push({ nest: true, k }); else if (g === 'L') hits.push({ log: true, k }); else return false;
      return true;
    };
    if (w.kind !== 'bear') {
      for (let n = 1; n <= (w.kind === 'skunk' ? 2 : 1); n++) {
        const cx = x + dx * n, cy = y + dy * n;
        if (inside(cx, cy)) { squares.push(cy * SIZE + cx); see(cx, cy); }
      }
      return { squares, hits, end };
    }
    for (let n = 1; n <= 4; n++) {
      const cx = x + dx * n, cy = y + dy * n, g = ground(s, cx, cy);
      if (g === null || g === 'R' || g === 'W') break;
      squares.push(cy * SIZE + cx);
      if (see(cx, cy)) break;
      end.x = cx; end.y = cy;
    }
    return { squares, hits, end };
  }

  // Steps from every square to the side of the nearest nest, walking round rocks, water and logs but ignoring animals.
  function nestSteps(s) {
    const far = new Array(SIZE * SIZE).fill(99), queue = [];
    for (let k = 0; k < far.length; k++) if (s.map[k] === 'N') { far[k] = 0; queue.push(k); }
    while (queue.length) {
      const k = queue.shift();
      for (const [dx, dy] of DIRS) {
        const x = k % SIZE + dx, y = Math.floor(k / SIZE) + dy;
        if (ground(s, x, y) === '.' && far[y * SIZE + x] === 99) { far[y * SIZE + x] = far[k] + 1; queue.push(y * SIZE + x); }
      }
    }
    return far;
  }

  function planWild(s, w, danger) {
    const open = (x, y) => free(s, x, y), here = w.y * SIZE + w.x, wet = s.map[here] === 'W';
    // They keep off arrival marks and squares another wild animal is about to hit, unless they already stand there.
    const spots = [...reach(w, WILD_STEPS, open, (x, y) => open(x, y) && !marked(s, x, y) && !danger.has(y * SIZE + x))];
    if (!wet) spots.push([here, 0]);
    if (!spots.length) return;                             // stuck in the water
    spots.sort((a, b) => a[1] - b[1] || a[0] - b[0]);      // fewest steps, then top to bottom, left to right
    const go = k => { w.x = k % SIZE; w.y = Math.floor(k / SIZE); };
    for (const wanted of [h => h.nest, h => h.piece?.side === 'mine', h => h.log]) for (const [k] of spots) for (let d = 0; d < 4; d++) {
      if (!aim(s, w, d, k % SIZE, Math.floor(k / SIZE)).hits.some(wanted)) continue;
      go(k); w.plan = { d };
      return;
    }
    const far = nestSteps(s);
    go(spots.reduce((b, c) => far[c[0]] < far[b[0]] ? c : b)[0]);
  }

  function newTurn(s) {
    s.turn++;
    for (const p of s.pieces) { p.moved = p.acted = p.shifted = p.yanked = false; p.plan = null; }
    s.arrivals = [...s.arrivals, ...(s.turn < TURNS ? LAYOUTS[s.layout].later[s.turn] || [] : []).map(([kind, x, y]) => ({ kind, x, y }))];
    const danger = new Set();
    for (const w of wilds(s)) {
      planWild(s, w, danger);
      if (w.plan) aim(s, w, w.plan.d).squares.forEach(k => danger.add(k));
    }
    for (const w of wilds(s)) if (w.plan) w.plan.meant = aim(s, w, w.plan.d).hits.map(key);
  }

  const key = h => h.nest ? 'nest' : h.log ? 'log' : h.piece.id;
  function checkLost(s) {
    if (s.nest <= 0) s.over = 'lost';
    else if (!mine(s).length) s.over = 'lost';
  }

  function attack(s, w) {
    const { hits, end } = aim(s, w, w.plan.d), now = hits.map(key);
    const changed = now.join() !== w.plan.meant.join();
    const pushed = w.shifted || [...now, ...w.plan.meant].some(id => s.pieces.find(p => p.id === id)?.shifted);
    if (changed && pushed) s.stats.redirected++;
    w.x = end.x; w.y = end.y;
    if (!hits.length) s.log.push(`${nameOf(w)} misses.`);
    const why = `hit by ${nameOf(w).toLowerCase()}`;
    for (const h of hits) {
      if (h.piece) hurt(s, h.piece, why); else (h.nest ? hurtNest : breakLog)(s, h.k % SIZE, Math.floor(h.k / SIZE), why);
    }
  }

  // Runs the wild animals' attacks, then arrivals, then the next turn's plans. step(s) is called after each one.
  function endTurn(s, step = () => {}) {
    if (s.over) return;
    attacks(s, step);
    if (s.over) return;
    if (s.turn === TURNS) { s.over = 'won'; return step(s); }
    arrive(s);
    checkLost(s);
    if (!s.over) newTurn(s);
    step(s);
  }
  function attacks(s, step = () => {}) {
    for (const w of wilds(s)) {
      if (w.out || !w.plan) continue;
      attack(s, w); w.plan = null;
      checkLost(s); step(s);
      if (s.over) return;
    }
  }

  function arrive(s) {
    const waiting = [];
    for (const a of s.arrivals) {
      const there = at(s, a.x, a.y), name = WILD[a.kind].name.toLowerCase();
      if (there) { hurt(s, there, `stood where a ${name} was arriving`); waiting.push(a); }
      else if (wilds(s).length >= MAX_WILD) waiting.push(a);
      else {
        if (ground(s, a.x, a.y) === 'L') breakLog(s, a.x, a.y, `a ${name} arrived on it`);
        addWild(s, [a.kind, a.x, a.y]); s.log.push(`A wild ${name} arrives.`);
      }
    }
    s.arrivals = waiting;
  }

  // What happens if the turn ended now, arrivals included: hearts the nests lose, and the messages.
  function forecast(s) {
    const c = clone(s);
    if (!c.over) attacks(c);
    if (!c.over && c.turn < TURNS) { arrive(c); checkLost(c); }
    return { nest: s.nest - c.nest, log: c.log, after: c };
  }

  return { version, SIZE, TURNS, NEST_HEARTS, MAX_WILD, MAX_LOGS, WILD_STEPS, DIRS, KINDS, WILD, LAYOUTS,
           start, clone, movesFor, move, actionsFor, act, aim, endTurn, forecast, at, ground, wilds, mine, nameOf };
})();
if (typeof module !== 'undefined') module.exports = Fight;   // for fight-test.js
