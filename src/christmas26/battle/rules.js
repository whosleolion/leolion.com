// Christmas Guardians battle: all the numbers and the enemy brain. Pure functions, no page code.
// Public file that players could open: no villain name here. The GM types it on the phone.
export const W = 24, H = 12;
// ac: armor class at levels 1, 3 and 5, copied from the character sheets
export const HEROES = [
  ['red', 'Red', 'R', '#c4161c', '#fff', [10, 18, 18]], ['green', 'Green', 'G', '#0b6b3a', '#fff', [12, 15, 15]],
  ['white', 'White', 'W', '#e6eff4', '#17191d', [12, 16, 16]], ['ice-blue', 'Ice Blue', 'IB', '#9fd8ee', '#0d2530', [12, 14, 14]],
  ['blue', 'Blue', 'B', '#1f3fbf', '#fff', [13, 15, 16]], ['brown', 'Brown', 'Br', '#7a4322', '#fff', [13, 15, 16]],
  ['gold', 'Gold', 'Go', '#f2c230', '#231a00', [10, 16, 16]], ['silver', 'Silver', 'S', '#b9bfc8', '#17191d', [12, 14, 14]]
].map(([id, n, l, c, on, ac]) => ({ id, n, l, c, on, ac }));
export const LV = { 1: 0, 3: 1, 5: 2 };
// each list is levels 1, 3, 5. dmg: [dice, sides, plus]. sv: Str, Dex, Con, Wis saves (+1 at level 5). cost: threat points
export const SAVES = ['Str', 'Dex', 'Con', 'Wis'];
export const FOES = {
  prickler: { n: 'Prickler', tier: 1, cost: 1, size: 1, sp: 30, ac: [11, 12, 13], hp: [5, 11, 20], hit: [3, 4, 5], dmg: [[1, 4, 0], [1, 6, 2], [2, 6, 2]], sv: [0, 1, 1, -1], note: 'Small walking cactus. Goes straight for the sleigh.', tr: ['Fire hurts it double.'] },
  imp: { n: 'Dust Imp', tier: 1, cost: 1, size: 1, sp: 40, fly: 1, ac: [12, 13, 14], hp: [4, 10, 18], hit: [4, 5, 6], dmg: [[1, 4, 0], [1, 6, 3], [2, 6, 3]], sv: [-1, 3, 0, 1], note: 'Flies over rocks and past heroes, straight to the tank.', tr: ['Takes half damage from fire.', 'Only fights a hero if it cannot reach the sleigh.'] },
  fright: { n: 'Cactus Fright', tier: 2, cost: 2, size: 1, sp: 25, ac: [12, 13, 14], hp: [11, 24, 42], hit: [4, 5, 6], dmg: [[1, 6, 1], [1, 8, 3], [2, 8, 3]], sv: [2, 0, 3, 0], spine: [1, 3, 5], sprout: 1, note: 'Tall cactus demon that grows more cactus.', tr: ['Sprout: once, on an even round, it drops a new Prickler next to it.', 'Fire hurts it double.'] },
  fiend: { n: 'Sand Fiend', tier: 3, cost: 4, size: 2, sp: 30, ac: [12, 14, 15], hp: [16, 38, 65], hit: [4, 5, 7], dmg: [[1, 8, 1], [2, 6, 3], [2, 8, 4]], sv: [4, 0, 4, 0], note: 'Big demon that wades through everything.', tr: ['Cold hurts it double.', 'Cannot be knocked prone or pushed.'] },
  guard: { n: 'Tin Guard', tier: 2, cost: 2, size: 1, sp: 30, ac: [12, 14, 15], hp: [9, 20, 34], hit: [3, 4, 6], dmg: [[1, 6, 0], [1, 8, 2], [2, 8, 2]], sv: [2, 1, 3, 0], note: 'Machine only. Watches the 10 ft around it.', tr: ['Only hunts once the alarm hits 3.', 'Immune to psychic damage.'] },
  boss: { n: 'Boss', tier: 4, cost: 0, size: 2, sp: 40, ac: [13, 15, 16], hp: [12, 30, 50], perHero: 1, hit: [5, 6, 8], dmg: [[1, 10, 2], [2, 8, 3], [3, 8, 4]], breath: [['2d6', 12], ['4d6', 13], ['7d6', 15]], sv: [4, 2, 4, 3], note: 'Two attacks a turn, or one once the Core is off.', tr: ['Shield: takes half damage while the Gearworks run.', 'Twice per battle it can choose to pass a save it failed.'] }
};
export const save = (t, i) => FOES[t.t].sv[i] + (t.l === 2 ? 1 : 0);
// how many of each foe, for h heroes
export const WAVES = [
  ['Something in the brush', h => ({ prickler: h + 1 })],
  ['Dust on the wind', h => ({ imp: h, prickler: Math.ceil(h / 2) })],
  ['Walking thorns', h => ({ fright: Math.ceil(h / 2), imp: Math.ceil(h / 2) })],
  ['The ground opens', h => ({ fiend: Math.ceil(h / 3), prickler: h })],
  ['It comes for the sleigh', h => ({ boss: 1, prickler: Math.ceil(h / 2) })]
];
// per: Santa Clone health for each hero, at levels 1, 3 and 5
export const SLEIGH = { x: 10, y: 5, w: 4, h: 2, per: [15, 25, 40] };
// small groups get the tank of a group of five
export const tank = (l, heroes) => SLEIGH.per[l] * Math.max(5, heroes);
export const STATIONS = [
  { id: 'boiler', n: 'Boiler', x: 11, y: 1, w: 2, h: 1, fx: 'Every new wave is half the size.' },
  { id: 'gears', n: 'Gearworks', x: 12, y: 10, w: 2, h: 1, fx: 'The boss loses its shield and takes full damage.' },
  { id: 'core', n: 'Core', x: 20, y: 5, w: 2, h: 2, fx: 'The machine dies. The boss only gets one attack a turn.' }
];
export const DC = [11, 13, 15];
// The engineer elf's check each round: d20+5, best of two if a hero helps. Percent repaired.
export const LEVEL_UP = 50;
export function repair(help) { const a = die(20), r = help ? Math.max(a, die(20)) : a, t = r + 5; return { t, add: r === 20 || t >= 17 ? 10 : t >= 12 ? 6 : 3 }; }
// solid squares [x, y, w, h]
export const WALLS = {
  sleigh: [[2, 1, 2, 2], [19, 1, 3, 2], [3, 9, 3, 2], [18, 9, 2, 2], [8, 2, 1, 1], [15, 9, 1, 1], [8, 8, 1, 1], [15, 3, 1, 1]],
  machine: [[0, 0, 24, 1], [0, 11, 24, 1], [0, 1, 1, 10], [23, 1, 1, 10], [6, 1, 1, 3], [6, 8, 1, 3], [17, 1, 1, 4], [17, 7, 1, 4], [7, 4, 2, 1], [12, 4, 5, 1], [7, 7, 5, 1], [15, 7, 2, 1]]
};
export const PATCH = [[5, 4, 2, 2], [17, 6, 2, 2], [11, 9, 2, 1]], BELT = [9, 5, 7, 2], VENTS = [[10, 3], [13, 8], [18, 5], [18, 6]];
export const START = {
  sleigh: [[9, 4], [14, 4], [9, 7], [14, 7], [11, 4], [12, 7], [12, 4], [11, 7]],
  machine: [[3, 5], [3, 6], [4, 5], [4, 6], [2, 5], [2, 6], [3, 4], [3, 7]]
};
export const mod = d => d[2] ? `${d[0]}d${d[1]}+${d[2]}` : `${d[0]}d${d[1]}`;
export const die = n => 1 + Math.floor(Math.random() * n);
export const roll = ([n, s, p]) => { let t = p; for (let i = 0; i < n; i++) t += die(s); return t; };
export const avg = ([n, s, p]) => Math.floor(n * (s + 1) / 2 + p);
export const toks = s => Object.entries(s.tok || {}).map(([id, t]) => ({ id, ...t }));
export const size = t => t.k === 'foe' ? FOES[t.t].size : 1;
export const name = (t, s) => t.k === 'hero' ? HEROES.find(h => h.id === t.id).n : t.k === 'gift' ? 'Gift' : t.k === 'elf' ? 'Engineer Elf' : t.t === 'boss' ? (s?.bossName || 'Boss') : `${FOES[t.t].n} ${t.no}`;
const hits = (x, y, z, r) => x < r[0] + r[2] && x + z > r[0] && y < r[1] + r[3] && y + z > r[1];
// a random wave: spend threat points on demons the heroes have earned so far
export function surprise(s) {
  const h = Math.max(1, toks(s).filter(t => t.k === 'hero').length), out = {}; let pts = h + 1 + Math.floor((s.wave || 0) / 2);
  const pool = ['prickler', 'imp', ...((s.wave || 0) >= 2 ? ['fright'] : []), ...((s.wave || 0) >= 3 ? ['fiend'] : [])];
  while (pts > 0) { const can = pool.filter(k => FOES[k].cost <= pts), k = can[Math.floor(Math.random() * can.length)]; out[k] = (out[k] || 0) + 1; pts -= FOES[k].cost; }
  return out;
}
export const nextNo = (s, t) => 1 + Math.max(0, ...toks(s).filter(k => k.t === t).map(k => k.no));
const S = [SLEIGH.x, SLEIGH.y, SLEIGH.w, SLEIGH.h];
export const solid = m => m === 'sleigh' ? [...WALLS.sleigh, S] : [...WALLS.machine, ...STATIONS.map(q => [q.x, q.y, q.w, q.h])];
export const inside = (x, y, z) => x >= 0 && y >= 0 && x + z <= W && y + z <= H;
const near = (x, y, z, r) => hits(x - 1, y - 1, z + 2, r);
export const box = t => [t.x, t.y, size(t), size(t)];
export function free(s, m, x, y, z, but, fly) {
  if (!inside(x, y, z)) return false;
  if ((fly ? (m === 'sleigh' ? [S] : solid(m)) : solid(m)).some(r => hits(x, y, z, r))) return false;
  return !toks(s).some(t => t.id !== but && t.m === m && t.k !== 'gift' && hits(x, y, z, box(t)));
}
// closest open square to a wanted one
export function place(s, m, x, y, z = 1, but) {
  for (let r = 0; r < W; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
    if (Math.max(Math.abs(dx), Math.abs(dy)) === r && free(s, m, x + dx, y + dy, z, but)) return [x + dx, y + dy];
  return [x, y];
}
// shortest walk that ends next to a goal; returns the square reached this turn
function walk(s, t, goals) {
  const z = size(t), fly = FOES[t.t].fly, steps = FOES[t.t].sp / 5, key = (x, y) => x + y * W, from = { [key(t.x, t.y)]: null }, q = [[t.x, t.y]];
  let end = null, best = [Infinity, null];
  while (q.length) {
    const [x, y] = q.shift();
    if (goals.some(g => near(x, y, z, g))) { end = [x, y]; break; }
    const d = Math.min(...goals.map(g => Math.max(Math.abs(g[0] + g[2] / 2 - x), Math.abs(g[1] + g[3] / 2 - y))));
    if (d < best[0]) best = [d, [x, y]];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]])
      if (!(key(x + dx, y + dy) in from) && free(s, t.m, x + dx, y + dy, z, t.id, fly)) { from[key(x + dx, y + dy)] = [x, y]; q.push([x + dx, y + dy]); }
  }
  const path = []; for (let p = end || best[1]; p; p = from[key(...p)]) path.unshift(p);
  let i = Math.min(steps, path.length - 1);
  while (i > 0 && !free(s, t.m, ...path[i], z, t.id)) i--;   // flyers cannot stop on a rock
  return path[i] || [t.x, t.y];
}
// The foes' whole turn on one map: move, then attack. Returns {updates, log, hits}
export function foeTurn(state, m) {
  const s = structuredClone(state), up = {}, log = [], fx = {};
  let hp = s.clone?.hp ?? 0;
  const heroes = () => toks(s).filter(t => t.k === 'hero' && t.m === m && !t.down);
  for (const f of toks(s).filter(t => t.k === 'foe' && t.m === m && !t.hid)) {
    const F = FOES[f.t], l = f.l, z = F.size, by = () => heroes().filter(h => near(f.x, f.y, z, box(h)));
    if (m === 'machine' && (s.alarm || 0) < 3) continue;
    const goals = m === 'machine' ? heroes().map(box) : f.t === 'boss' ? [S, ...heroes().map(box)] : [S];
    if (goals.length && (f.t === 'imp' || !by().length)) {
      const [x, y] = walk(s, f, goals);
      if (x !== f.x || y !== f.y) { f.x = s.tok[f.id].x = up[`tok/${f.id}/x`] = x; f.y = s.tok[f.id].y = up[`tok/${f.id}/y`] = y; }
    }
    const atS = m === 'sleigh' && near(f.x, f.y, z, S), n = f.t === 'boss' && !s.off?.core ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const foesBy = by(), h = f.t === 'imp' && atS ? null : foesBy[Math.floor(Math.random() * foesBy.length)];
      if (h) {
        const r = die(20), tot = r + F.hit[l], ac = HEROES.find(q => q.id === h.id).ac[LV[s.level]];
        if (r === 20 || (r > 1 && tot >= ac)) { const d = roll(F.dmg[l]) + (r === 20 ? roll([F.dmg[l][0], F.dmg[l][1], 0]) : 0); log.push(`${name(f, s)} hits ${name(h)} for ${d}${r === 20 ? ' (critical)' : ''}`); fx[h.id] = (fx[h.id] || 0) + d; }
        else log.push(`${name(f, s)} misses ${name(h)} (${tot})`);
      } else if (atS) { const d = Math.ceil(avg(F.dmg[l]) / 2); hp = Math.max(0, hp - d); log.push(`${name(f, s)} hits the clone's tank for ${d}`); fx.clone = (fx.clone || 0) + d; }
    }
  }
  // each Cactus Fright sprouts one Prickler, on an even round
  if (m === 'sleigh' && s.round % 2 === 0) for (const f of toks(s).filter(t => t.k === 'foe' && t.m === m && !t.hid && !t.did && FOES[t.t].sprout)) {
    up[`tok/${f.id}/did`] = true;
    const [x, y] = place(s, m, f.x, f.y), o = newFoe('prickler', f.l, 1, x, y, m, s.seq = (s.seq || 0) + 1, nextNo(s, 'prickler'));
    s.tok[o.id] = up[`tok/${o.id}`] = o; up.seq = s.seq; log.push(`${name(f, s)} sprouts Prickler ${o.no}`);
  }
  if (fx.clone) up['clone/hp'] = hp;
  return { up, log, fx };
}
const EDGE = [[[1, 5], [23, 6], [11, 0], [0, 7], [23, 4], [12, 11]], [[0, 4], [23, 7], [6, 0], [17, 0], [9, 11], [14, 11]]];
export function spawnWave(state, i, list) {
  const s = structuredClone(state), up = {}, l = LV[s.level], h = Math.max(1, toks(s).filter(t => t.k === 'hero').length);
  let k = 0, seq = s.seq || 0; const e = EDGE[i % 2];
  for (const [t, n0] of Object.entries(list || WAVES[i][1](h))) {
    const n = s.off?.boiler && t !== 'boss' ? Math.ceil(n0 / 2) : n0;
    for (let j = 0; j < n; j++) { const [x, y] = place(s, 'sleigh', ...e[t === 'boss' ? 0 : k++ % e.length], FOES[t].size), o = newFoe(t, l, h, x, y, 'sleigh', ++seq, nextNo(s, t)); (s.tok ||= {})[o.id] = o; up[`tok/${o.id}`] = o; }
  }
  return { ...up, seq, ...(list ? {} : { wave: i + 1 }) };
}
export function newFoe(t, l, h, x, y, m, seq, no) { const hp = FOES[t].hp[l] * (FOES[t].perHero ? h : 1); return { id: 'f' + seq, k: 'foe', t, l, no, x, y, m, hp, max: hp }; }
export function newGame(ids, level, bossName) {
  const l = LV[level], s = { scene: 'title', level, bossName, wave: 0, round: 1, phase: 'heroes', alarm: 0, seq: 2, tok: {} };
  ids.forEach((id, i) => { const [x, y] = START.sleigh[i]; s.tok[id] = { k: 'hero', m: 'sleigh', x, y }; });
  [[6, 7], [16, 4], [13, 10]].forEach(([x, y], i) => s.tok['g' + i] = { k: 'gift', m: 'sleigh', x, y });
  s.tok.f1 = newFoe('guard', l, 1, 13, 5, 'machine', 1, 1); s.tok.f2 = newFoe('guard', l, 1, 19, 8, 'machine', 2, 2);
  const max = tank(l, ids.length); s.clone = { hp: max, max }; s.repair = { p: 0 }; s.tok.elf = { k: 'elf', m: 'sleigh', x: 14, y: 5 };
  return s;
}
