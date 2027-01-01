// The rules of the grid fight, and its layouts. No drawing in here, so fights can also be played automatically.
// The page previews an action by running these same rules on a copy.
const Fight = (() => {
  const version = 15;               // must match VERSION in index.html
  const SIZE = 6, TURNS = 5, NEST_HEARTS = 4, MAX_WILD = 3;
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];           // up, right, down, left: also the order for ties

  const KINDS = {
    paw:    { name: 'Four-legged', hp: 3, steps: 3, act: 'Charge', info: 'Runs in a straight line, hits the first animal or nest for 1 and shoves it 1 square.' },
    bird:   { name: 'Bird', hp: 2, steps: 4, act: 'Gust', info: 'Shoves a neighbour 2 squares. No damage by itself.' },
    frog:   { name: 'Frog', hp: 3, steps: 2, act: 'Tongue', info: 'Pulls an animal up to 3 squares away in a line right next to it, friends included.' },
    turtle: { name: 'Turtle', hp: 4, steps: 2, act: 'Shell slam', info: "Shoves everything beside it 1 square, friends included. Can't be shoved itself." },
    plant:  { name: 'Plant', hp: 3, steps: 1, act: 'Roots', info: "Cancels one wild animal's attack within 3 squares. Works every other turn." },
  };
  const WILD = {
    coyote: { name: 'Coyote', hp: 2, info: 'Bites the square in front.' },
    moose:  { name: 'Moose', hp: 3, info: 'Charges up to 3 squares and hits the first thing in the way.' },
    skunk:  { name: 'Striped skunk', hp: 2, info: 'Sprays both squares in front.' },
  };
  // Which body types in creatures.js fight as which kind. The rest can't fight yet.
  const BODY_KIND = { quad: 'paw', biped: 'paw', bird: 'bird', frog: 'frog', turtle: 'turtle', plantling: 'plant' };

  // R rock, W water, N nest, 1 to 4 where your team starts.
  // wild: who is there at the start. later[t]: who is marked during turn t and arrives at the end of it.
  const LAYOUTS = [
    { name: 'Meadow', map: ['......', '.R..W.', '.N12..', '..34N.', '.W..R.', '......'],
      wild: [['coyote', 0, 0], ['coyote', 5, 5], ['skunk', 5, 0]],
      later: { 1: [['moose', 0, 5], ['coyote', 3, 0]], 2: [['coyote', 5, 2], ['skunk', 2, 5]], 3: [['moose', 0, 1], ['coyote', 5, 4]], 4: [] } },
    { name: 'Pond', map: ['....R.', '.N....', '.12W..', '..W34.', '....N.', '.R....'],
      wild: [['moose', 2, 5], ['coyote', 0, 5], ['coyote', 2, 0]],
      later: { 1: [['skunk', 5, 3], ['coyote', 3, 0]], 2: [['moose', 4, 5], ['coyote', 0, 2]], 3: [['skunk', 0, 1], ['moose', 5, 5]], 4: [] } },
    { name: 'Rocky hill', map: ['..W...', '....N.', 'R.12..', '..34.R', '.N....', '...W..'],
      wild: [['skunk', 0, 1], ['moose', 5, 4], ['coyote', 0, 5]],
      later: { 1: [['coyote', 5, 0], ['skunk', 2, 5]], 2: [['coyote', 0, 3], ['moose', 3, 0]], 3: [['moose', 4, 5], ['coyote', 5, 2]], 4: [] } },
  ];

  const inside = (x, y) => x >= 0 && y >= 0 && x < SIZE && y < SIZE;
  const ground = (s, x, y) => inside(x, y) ? s.map[y * SIZE + x] : null;      // '.', 'R', 'W', 'N' or null
  const at = (s, x, y) => s.pieces.find(p => !p.out && p.x === x && p.y === y);
  const marked = (s, x, y) => s.arrivals.some(a => a.x === x && a.y === y);
  const wilds = s => s.pieces.filter(p => p.side === 'wild' && !p.out);
  const mine = s => s.pieces.filter(p => p.side === 'mine' && !p.out);
  const nameOf = p => p.side === 'wild' ? `Wild ${WILD[p.kind].name.toLowerCase()}` : p.name;
  const clone = s => ({ ...s, pieces: s.pieces.map(p => ({ ...p })), arrivals: [...s.arrivals], log: [], stats: { ...s.stats } });

  function addWild(s, [kind, x, y]) {
    s.pieces.push({ id: s.nextId++, side: 'wild', kind, x, y, hp: WILD[kind].hp, max: WILD[kind].hp, plan: null });
  }

  // team: four of { kind, name }.
  function start(layout, team) {
    const L = LAYOUTS[layout], text = L.map.join('');
    const s = { layout, map: text.replace(/[1-4]/g, '.'), turn: 0, nest: NEST_HEARTS, over: null, pieces: [], arrivals: [], nextId: 1, log: [],
                stats: { redirected: 0, bumps: 0, soaks: 0 } };
    team.forEach((t, i) => {
      const spot = text.indexOf(String(i + 1)), k = KINDS[t.kind];
      s.pieces.push({ id: s.nextId++, side: 'mine', kind: t.kind, name: t.name || k.name, x: spot % SIZE, y: Math.floor(spot / SIZE),
                      hp: k.hp, max: k.hp, moved: false, acted: false, ready: 1 });
    });
    L.wild.forEach(w => addWild(s, w));
    newTurn(s);
    return s;
  }

  // ---------- Hearts ----------
  function hurt(s, p, why) {
    p.hp--;
    s.log.push(`${nameOf(p)} loses a heart (${why}).`);
    if (p.hp > 0) return;
    p.out = true; p.plan = null;
    s.log.push(p.side === 'wild' ? `${nameOf(p)} calms down and wanders off.` : `${p.name} is worn out and sits down.`);
  }
  function hurtNest(s, why) {
    s.nest = Math.max(0, s.nest - 1);
    s.log.push(`The nests lose a heart (${why}).`);
  }

  // ---------- Shoving and pulling ----------
  const fixed = p => p.side === 'mine' && p.kind === 'turtle';
  function soak(s, p) {
    if (p.side === 'wild') {
      if (p.plan) { s.stats.soaks++; s.log.push(`${nameOf(p)} is soaked and loses its attack.`); }
      else s.log.push(`${nameOf(p)} is soaked.`);
      p.plan = null;
    } else {
      s.log.push(p.acted ? `${p.name} is soaked.` : `${p.name} is soaked and loses its turn.`);
      p.acted = p.moved = true;
    }
  }
  function shove(s, p, d, squares = 1) {
    if (fixed(p)) return;
    for (let i = 0; i < squares && !p.out; i++) {
      const x = p.x + DIRS[d][0], y = p.y + DIRS[d][1], g = ground(s, x, y), other = at(s, x, y);
      if (g === null) return;
      if (g === 'R' || g === 'N' || other) {
        if (p.side === 'wild' || other?.side === 'wild') s.stats.bumps++;
        hurt(s, p, g === 'R' ? 'bumped a rock' : g === 'N' ? 'bumped a nest' : `bumped ${nameOf(other)}`);
        if (g === 'N') hurtNest(s, `${nameOf(p)} was shoved into one`);
        if (other) hurt(s, other, `bumped by ${nameOf(p)}`);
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
    const pass = p.kind === 'bird' ? () => true : p.kind === 'frog' ? (x, y) => ground(s, x, y) !== 'W' : open;
    return [...reach(p, KINDS[p.kind].steps, pass, open).keys()].sort((a, b) => a - b);
  }
  function move(s, id, square) {
    const p = s.pieces.find(q => q.id === id);
    if (!movesFor(s, p).includes(square)) return false;
    p.x = square % SIZE; p.y = Math.floor(square / SIZE); p.moved = true;
    return true;
  }

  // ---------- Your actions ----------
  // The first thing in a line: { x, y, n, piece, nest }, or null. Rocks end the line. Water ends it when stopAtWater is set.
  function firstInLine(s, p, d, reachTo, stopAtWater) {
    for (let n = 1; n <= reachTo; n++) {
      const x = p.x + DIRS[d][0] * n, y = p.y + DIRS[d][1] * n, g = ground(s, x, y), piece = at(s, x, y);
      if (piece) return { x, y, n, piece };
      if (g === 'N') return { x, y, n, nest: true };
      if (g === null || g === 'R' || (g === 'W' && stopAtWater)) return null;
    }
    return null;
  }
  // Everything this creature could do from where it stands. squares: where to tap for it.
  function actionsFor(s, p) {
    if (s.over || p.out || p.acted) return [];
    const lines = fn => DIRS.flatMap((_, d) => { const t = fn(d); return t ? [{ d, squares: [t.y * SIZE + t.x] }] : []; });
    switch (p.kind) {
      case 'paw': return lines(d => firstInLine(s, p, d, SIZE, true));
      case 'bird': return lines(d => { const t = firstInLine(s, p, d, 1); return t?.piece && !fixed(t.piece) ? t : null; });
      case 'frog': return lines(d => { const t = firstInLine(s, p, d, 3); return t?.piece && t.n > 1 && !fixed(t.piece) ? t : null; });
      case 'turtle': {
        const near = DIRS.map(([dx, dy]) => at(s, p.x + dx, p.y + dy)).filter(Boolean);
        return near.length ? [{ squares: near.map(q => q.y * SIZE + q.x) }] : [];
      }
      case 'plant': return s.turn < p.ready ? [] : wilds(s).filter(w => w.plan && Math.abs(w.x - p.x) + Math.abs(w.y - p.y) <= 3)
        .map(w => ({ target: w.id, squares: [w.y * SIZE + w.x] }));
    }
  }
  function act(s, id, action) {
    const p = s.pieces.find(q => q.id === id);
    const ok = p && actionsFor(s, p).find(a => a.d === action.d && a.target === action.target);
    if (!ok) return false;
    p.acted = true;
    const { d } = action;
    if (p.kind === 'paw') {
      const t = firstInLine(s, p, d, SIZE, true);
      p.x = t.x - DIRS[d][0]; p.y = t.y - DIRS[d][1];
      if (t.nest) hurtNest(s, `hit by ${p.name}`);
      else { hurt(s, t.piece, `hit by ${p.name}`); if (!t.piece.out) shove(s, t.piece, d); }
    } else if (p.kind === 'bird') shove(s, firstInLine(s, p, d, 1).piece, d, 2);
    else if (p.kind === 'frog') { const t = firstInLine(s, p, d, 3); shove(s, t.piece, (d + 2) % 4, t.n - 1); }
    else if (p.kind === 'turtle') DIRS.map(([dx, dy]) => at(s, p.x + dx, p.y + dy)).forEach((q, i) => { if (q && !q.out) shove(s, q, i); });
    else {
      const w = s.pieces.find(q => q.id === action.target);
      w.plan = null; w.rooted = true; p.ready = s.turn + 2;
      s.log.push(`${nameOf(w)} is held by roots and loses its attack.`);
    }
    checkLost(s);
    return true;
  }

  // ---------- Wild animals ----------
  // What an attack would touch right now: squares in danger, things hit ('nest' or a piece), and where the attacker ends up.
  function aim(s, w, d, x = w.x, y = w.y) {
    const [dx, dy] = DIRS[d], squares = [], hits = [], end = { x, y };
    const see = (cx, cy) => {
      const piece = at(s, cx, cy);
      if (piece && piece !== w) hits.push({ piece }); else if (ground(s, cx, cy) === 'N') hits.push({ nest: true }); else return false;
      return true;
    };
    if (w.kind !== 'moose') {
      for (let n = 1; n <= (w.kind === 'skunk' ? 2 : 1); n++) {
        const cx = x + dx * n, cy = y + dy * n;
        if (inside(cx, cy)) { squares.push(cy * SIZE + cx); see(cx, cy); }
      }
      return { squares, hits, end };
    }
    for (let n = 1; n <= 3; n++) {
      const cx = x + dx * n, cy = y + dy * n, g = ground(s, cx, cy);
      if (g === null || g === 'R' || g === 'W') break;
      squares.push(cy * SIZE + cx);
      if (see(cx, cy)) break;
      end.x = cx; end.y = cy;
    }
    return { squares, hits, end };
  }

  // Steps from every square to the side of the nearest nest, walking round rocks and water but ignoring animals.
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
    const spots = [...reach(w, 2, open, (x, y) => open(x, y) && !marked(s, x, y) && !danger.has(y * SIZE + x))];
    if (!wet) spots.push([here, 0]);
    if (!spots.length) return;                             // stuck in the water
    spots.sort((a, b) => a[1] - b[1] || a[0] - b[0]);      // fewest steps, then top to bottom, left to right
    const go = k => { w.x = k % SIZE; w.y = Math.floor(k / SIZE); };
    for (const wanted of [h => h.nest, h => h.piece?.side === 'mine']) for (const [k] of spots) for (let d = 0; d < 4; d++) {
      if (!aim(s, w, d, k % SIZE, Math.floor(k / SIZE)).hits.some(wanted)) continue;
      go(k); w.plan = { d };
      return;
    }
    const far = nestSteps(s);
    go(spots.reduce((b, c) => far[c[0]] < far[b[0]] ? c : b)[0]);
  }

  function newTurn(s) {
    s.turn++;
    for (const p of s.pieces) { p.moved = p.acted = p.shifted = p.rooted = false; p.plan = null; }
    s.arrivals = [...s.arrivals, ...(s.turn < TURNS ? LAYOUTS[s.layout].later[s.turn] || [] : []).map(([kind, x, y]) => ({ kind, x, y }))];
    const danger = new Set();
    for (const w of wilds(s)) {
      planWild(s, w, danger);
      if (w.plan) aim(s, w, w.plan.d).squares.forEach(k => danger.add(k));
    }
    const key = h => h.nest ? 'nest' : h.piece.id;
    for (const w of wilds(s)) if (w.plan) w.plan.meant = aim(s, w, w.plan.d).hits.map(key);
  }

  function checkLost(s) {
    if (s.nest <= 0) s.over = 'lost';
    else if (!mine(s).length) s.over = 'lost';
  }

  function attack(s, w) {
    const { hits, end } = aim(s, w, w.plan.d), now = hits.map(h => h.nest ? 'nest' : h.piece.id);
    const changed = now.join() !== w.plan.meant.join();
    const pushed = w.shifted || [...now, ...w.plan.meant].some(id => s.pieces.find(p => p.id === id)?.shifted);
    if (changed && pushed) s.stats.redirected++;
    w.x = end.x; w.y = end.y;
    if (!hits.length) s.log.push(`${nameOf(w)} misses.`);
    for (const h of hits) h.nest ? hurtNest(s, `hit by ${nameOf(w).toLowerCase()}`) : hurt(s, h.piece, `hit by ${nameOf(w).toLowerCase()}`);
  }

  // Runs the wild animals' attacks, then arrivals, then the next turn's plans. step(s) is called after each one.
  function endTurn(s, step = () => {}) {
    if (s.over) return;
    attacks(s, step);
    if (s.over) return;
    if (s.turn === TURNS) { s.over = 'won'; return step(s); }
    const waiting = [];
    for (const a of s.arrivals) {
      const there = at(s, a.x, a.y);
      if (there) { hurt(s, there, `stood where a ${WILD[a.kind].name.toLowerCase()} was arriving`); waiting.push(a); }
      else if (wilds(s).length >= MAX_WILD) waiting.push(a);
      else { addWild(s, [a.kind, a.x, a.y]); s.log.push(`A wild ${WILD[a.kind].name.toLowerCase()} arrives.`); }
    }
    s.arrivals = waiting;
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

  // What happens if the turn ended now: hearts the nests lose, and the messages.
  function forecast(s) {
    const c = clone(s);
    attacks(c);
    return { nest: s.nest - c.nest, log: c.log, after: c };
  }

  return { version, SIZE, TURNS, NEST_HEARTS, MAX_WILD, DIRS, KINDS, WILD, BODY_KIND, LAYOUTS,
           start, clone, movesFor, move, actionsFor, act, aim, endTurn, forecast, at, ground, wilds, mine, nameOf };
})();
