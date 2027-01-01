// Plays the grid fight automatically and checks every layout. Run with: node fight-test.js
// Takes well under a minute. Each layout runs on its own thread. Same numbers every time, because the dice are seeded.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const F = require('./fight.js'), N = F.SIZE;
const FIGHTS = 100;                     // for each kind of player on each layout
const ORDERS = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];   // ids: 1 frog, 2 moose, 3 beaver

let dice = 1;
const random = () => { dice = (Math.imul(dice, 1664525) + 1013904223) >>> 0; return dice / 2 ** 32; };
const pick = list => list[Math.floor(random() * list.length)];
const byId = (s, id) => s.pieces.find(p => p.id === id);
const nestsSafe = s => s.nest === F.NEST_HEARTS && F.forecast(s).nest === 0;

// Every way one pet can move and then act. visit(state, label): label is '' when it only moved.
function eachTurn(s, id, visit, acting = true) {
  if (byId(s, id).out) return;
  for (const k of [null, ...F.movesFor(s, byId(s, id))]) {
    const a = F.clone(s);
    if (k !== null) F.move(a, id, k);
    visit(a, '');
    if (acting) for (const action of F.actionsFor(a, byId(a, id))) {
      const b = F.clone(a), hit = F.at(a, action.square % N, Math.floor(action.square / N));
      F.act(b, id, action);
      visit(b, action.ability + (hit ? ` ${F.nameOf(hit)}` : ''));
    }
  }
}

// The rules the owner asked for, each on its own small board: pieces is a list of [kind, x, y].
function rules() {
  const wrong = [], want = (ok, what) => { if (!ok) wrong.push(what); };
  const set = (pieces, ground = {}, logs = []) => {
    const s = { layout: 0, turn: 1, nest: 4, over: null, arrivals: [], logs, log: [], marks: [], nextId: 9, stats: { combos: 0, logCrashes: 0, redirected: 0 },
      map: Array.from({ length: N * N }, (_, k) => ground[`${k % N},${Math.floor(k / N)}`] || '.').join('') };
    s.pieces = pieces.map(([kind, x, y], i) => { const k = F.KINDS[kind] || F.WILD[kind]; return { id: i + 1, side: F.KINDS[kind] ? 'mine' : 'wild', kind, name: k.name, x, y, hp: k.hp, max: k.hp, plan: F.WILD[kind] ? { d: 2, meant: [] } : null }; });
    return s;
  };
  const go = (s, ability, x, y) => F.act(s, 1, { ability, square: y * N + x }), is = (p, x, y, hp) => p.x === x && p.y === y && p.hp === hp;
  let s = set([['frog', 0, 0], ['bear', 7, 0]]); go(s, 'yank', 7, 0);
  want(is(s.pieces[1], 1, 0, 3) && s.pieces[1].plan, 'Yank pulls any distance, no damage, attack kept');
  s = set([['frog', 0, 0], ['moose', 5, 0]]); go(s, 'yank', 5, 0);
  want(is(s.pieces[1], 1, 0, 3) && F.movesFor(s, s.pieces[1]).length, 'Yank works on a friend, who can still move');
  s = set([['frog', 0, 0], ['bear', 7, 0]], { '3,0': 'W' }); go(s, 'yank', 7, 0);
  want(is(s.pieces[1], 3, 0, 3) && !s.pieces[1].plan, 'water stops a Yank and cancels the attack');
  s = set([['frog', 0, 0], ['bear', 7, 0]], {}, [4]); want(!go(s, 'yank', 7, 0), 'a log blocks a Yank');
  s = set([['frog', 3, 3]], { '4,3': 'W', '3,2': 'R' }); want(F.movesFor(s, s.pieces[0]).includes(3 * N + 5) && F.movesFor(s, s.pieces[0]).includes(1 * N + 3) && !F.movesFor(s, s.pieces[0]).includes(3 * N + 4), 'the frog hops water and rocks but lands on open ground');
  s = set([['moose', 0, 0], ['bear', 2, 0]]); go(s, 'launch', 2, 0);
  want(is(s.pieces[1], 7, 0, 2) && is(s.pieces[0], 2, 0, 3), 'Launch to the edge: 1 damage only, moose takes the square');
  s = set([['moose', 0, 0], ['bear', 2, 0], ['skunk', 5, 0]]); go(s, 'launch', 2, 0);
  want(is(s.pieces[1], 4, 0, 1) && is(s.pieces[2], 5, 0, 1), 'a crash costs both a heart');
  s = set([['moose', 0, 0], ['bear', 2, 0]], { '3,0': 'R' }); go(s, 'launch', 2, 0);
  want(is(s.pieces[1], 2, 0, 1) && is(s.pieces[0], 1, 0, 3), 'no room to fly: the moose stops beside it');
  s = set([['moose', 0, 0], ['bear', 2, 0]], { '5,0': 'N' }); go(s, 'launch', 2, 0); want(s.nest === 3 && s.pieces[1].hp === 1, 'Launch into a nest costs a nest heart');
  s = set([['moose', 0, 0], ['bear', 2, 0]], {}, [5]); go(s, 'launch', 2, 0); want(!s.logs.length && s.pieces[1].hp === 1 && s.stats.logCrashes === 1, 'a crash breaks a log');
  s = set([['moose', 0, 0], ['bear', 2, 0]], { '4,0': 'W' }); go(s, 'launch', 2, 0); want(is(s.pieces[1], 4, 0, 2) && !s.pieces[1].plan, 'water stops a Launch');
  s = set([['beaver', 2, 2], ['bear', 3, 2]]); go(s, 'slap', 3, 2); want(is(s.pieces[1], 4, 2, 2), 'Tail Slap: 1 damage, 1 square');
  s = set([['beaver', 2, 2]], {}, [0]); want(go(s, 'log', 4, 2) && s.logs.length === 2 && !go(s, 'log', 3, 2), 'one action each turn');
  s = set([['beaver', 2, 2]], {}, [0, 1]); want(!go(s, 'log', 4, 2), 'at most two logs');
  s = set([['bear', 0, 0]], { '0,3': 'N' }, [N]); s = F.forecast(s).after; want(s.nest === 4 && !s.logs.length, 'a log stops a charge and breaks');
  s = set([['beaver', 2, 2]], {}, [0]); s.arrivals = [{ kind: 'coyote', x: 0, y: 0 }]; s = F.forecast(s).after; want(!s.logs.length && F.wilds(s).length === 1, 'an arrival breaks a log');
  return wrong;
}

// Turn 1: can the nests come through unhurt, and how?
function puzzle(layout) {
  const s = F.start(layout), ways = new Set(), problems = [];
  const aims = F.wilds(s).map(w => w.plan ? F.aim(s, w, w.plan.d).hits : []);
  const nests = aims.filter(h => h.some(x => x.nest)).length, pets = aims.filter(h => !h.some(x => x.nest) && h.some(x => x.piece?.side === 'mine')).length;
  if (aims.length !== 3 || nests !== 2 || pets !== 1) problems.push(`turn 1 has ${nests} going for nests and ${pets} for a pet, not 2 and 1`);
  let moving = false, single = false;
  for (const [a, b, c] of ORDERS) eachTurn(s, a, x => moving || eachTurn(x, b, y => moving || eachTurn(y, c, z => { moving ||= nestsSafe(z); }, false), false), false);
  // Two pets acting, the third standing still. Three-pet answers exist too; they are not counted.
  for (const a of [1, 2, 3]) for (const b of [1, 2, 3]) if (a !== b) eachTurn(s, a, (x, one) => {
    if (one && nestsSafe(x)) { single = true; ways.add(one); }
    eachTurn(x, b, (y, two) => { if ((one || two) && nestsSafe(y)) ways.add([one, two].filter(Boolean).sort().join(' + ')); });
  });
  if (moving) problems.push('moving alone saves the nests');
  if (!ways.size) problems.push('no answer found');
  const tricks = [...ways].filter(w => w.split(' + ').some(x => x !== 'log'));
  if (ways.size && !tricks.length) problems.push('only blocking works');
  return { ways: [...ways], single, problems };
}

// A random turn for all three.
function randomTurn(s0) {
  const s = F.clone(s0);
  for (const id of pick(ORDERS)) {
    const p = byId(s, id), moves = F.movesFor(s, p);
    if (moves.length && random() < .85) F.move(s, id, pick(moves));
    const acts = F.actionsFor(s, p), names = [...new Set(acts.map(a => a.ability))];
    if (names.length && random() < .9) { const name = pick(names); F.act(s, id, pick(acts.filter(a => a.ability === name))); }
  }
  return s;
}
function score(s) {
  const c = F.forecast(s).after;
  if (c.over === 'lost') return -999;
  return c.nest * 10 + F.mine(c).reduce((t, p) => t + 3 + p.hp, 0) - F.wilds(c).reduce((t, w) => t + 2 + w.hp, 0);
}
function check(s) {
  const live = s.pieces.filter(p => !p.out), spots = new Set(live.map(p => p.y * N + p.x));
  if (spots.size !== live.length || live.some(p => p.hp < 1 || !'.W'.includes(F.ground(s, p.x, p.y))) || s.logs.length > F.MAX_LOGS || F.wilds(s).length > F.MAX_WILD)
    throw new Error(`Broken board: ${JSON.stringify(s)}`);
}
// tries: how many random turns it thinks about before taking the best. 0 does nothing at all.
function play(layout, tries) {
  let s = F.start(layout);
  while (!s.over) {
    let best = s, value = tries > 1 ? score(s) : -Infinity;
    for (let i = 0; i < tries; i++) { const c = randomTurn(s), v = tries > 1 ? score(c) : 0; if (v > value) { best = c; value = v; } }
    s = F.clone(best);
    check(s);
    if (!s.over) F.endTurn(s);
    check(s);
  }
  return s;
}
function rates(layout, tries, fights = FIGHTS) {
  const won = Array.from({ length: fights }, () => play(layout, tries)).filter(s => s.over === 'won');
  const share = test => won.length ? Math.round(100 * won.filter(test).length / won.length) : 0;
  return { win: Math.round(100 * won.length / fights), nests: won.length ? (won.reduce((t, s) => t + s.nest, 0) / won.length).toFixed(1) : '-',
           combo: share(s => s.stats.combos), log: share(s => s.stats.logCrashes), redirected: share(s => s.stats.redirected) };
}
const report = layout => ({ puzzle: puzzle(layout), nothing: rates(layout, 0, 1), random: rates(layout, 1), careless: rates(layout, 15), careful: rates(layout, 300) });

module.exports = { puzzle, rates };
if (!isMainThread && workerData?.fightTest) parentPort.postMessage(report(workerData.layout));
else if (require.main === module) {
  const wrong = rules();
  console.log(wrong.length ? `RULES BROKEN: ${wrong.join('; ')}` : 'Rules OK');
  if (wrong.length) process.exitCode = 1;
  Promise.all(F.LAYOUTS.map((_, layout) => new Promise((ok, no) => new Worker(__filename, { workerData: { fightTest: true, layout } }).on('message', ok).on('error', no)))).then(all => {
    all.forEach((r, i) => {
      console.log(`\n${F.LAYOUTS[i].name}: ${r.puzzle.problems.length ? 'PROBLEM: ' + r.puzzle.problems.join('; ') : 'turn 1 OK'}`);
      console.log(`  Turn 1 answers with up to two pets acting: ${r.puzzle.ways.length}${r.puzzle.single ? ' (one pet can do it alone)' : ''}`);
      r.puzzle.ways.forEach(w => console.log(`    ${w}`));
      console.log(`  Wins: doing nothing ${r.nothing.win}%, random ${r.random.win}%, careless ${r.careless.win}%, careful ${r.careful.win}% (nest hearts left: ${r.careful.nests})`);
      console.log(`  Careful wins that used: Yank into Launch ${r.careful.combo}%, log crash ${r.careful.log}%, redirected attack ${r.careful.redirected}%`);
    });
    if (all.some(r => r.puzzle.problems.length)) process.exitCode = 1;
  });
}
