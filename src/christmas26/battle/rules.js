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
  prickler: { n: 'Prickler', tier: 1, cost: 1, size: 1, sp: 30, ac: [11, 12, 13], hp: [5, 11, 20], hit: [3, 4, 5], dmg: [[1, 4, 0], [1, 6, 2], [2, 6, 2]], sv: [0, 1, 1, -1], note: 'Small walking cactus. Goes straight for the sleigh.', el: { Fire: 2 }, tr: ['Fire hurts it double.'] },
  imp: { n: 'Dust Imp', tier: 1, cost: 1, size: 1, sp: 40, fly: 1, ac: [12, 13, 14], hp: [4, 10, 18], hit: [4, 5, 6], dmg: [[1, 4, 0], [1, 6, 3], [2, 6, 3]], sv: [-1, 3, 0, 1], note: 'Flies over rocks and past heroes, straight to the tank.', el: { Fire: .5 }, tr: ['Takes half damage from fire.', 'Only fights a hero if it cannot reach the sleigh.'] },
  fright: { n: 'Cactus Fright', tier: 2, cost: 2, size: 1, sp: 25, ac: [12, 13, 14], hp: [11, 24, 42], hit: [4, 5, 6], dmg: [[1, 6, 1], [1, 8, 3], [2, 8, 3]], sv: [2, 0, 3, 0], spine: [1, 3, 5], sprout: 1, note: 'Tall cactus demon that grows more cactus.', el: { Fire: 2 }, tr: ['Sprout: once, on an even round, it drops a new Prickler next to it.', 'Fire hurts it double.'] },
  fiend: { n: 'Sand Fiend', tier: 3, cost: 4, size: 2, sp: 30, ac: [12, 14, 15], hp: [16, 38, 65], hit: [4, 5, 7], dmg: [[1, 8, 1], [2, 6, 3], [2, 8, 4]], sv: [4, 0, 4, 0], note: 'Big demon that wades through everything.', el: { Cold: 2 }, tr: ['Cold hurts it double.', 'Cannot be knocked prone or pushed.'] },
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
  { id: 'boiler', n: 'Boiler', x: 6, y: 1, w: 2, h: 1, fx: 'Every new wave is half the size.' },
  { id: 'gears', n: 'Gearworks', x: 11, y: 9, w: 2, h: 1, fx: 'The boss loses its shield and takes full damage.' },
  { id: 'core', n: 'Core', x: 20, y: 6, w: 1, h: 1, fx: 'The machine dies. The boss only gets one attack a turn.' }
];
export const DC = [11, 13, 15];
// The engineer elf's check each round: d20+5, best of two if a hero helps. Percent repaired.
export const LEVEL_UP = 50;
export function repair(help) { const q = d20(help ? 1 : 0), t = q.r + 5; return { t: `${q.t} + 5 = ${t}`, add: q.r === 20 || t >= 17 ? 10 : t >= 12 ? 6 : 3 }; }
// solid squares [x, y, w, h]
// The machine's floor, one character per square: o is open.
const FLOOR = `
................ooooo...
.........oooo.......o...
......oooooooo......o...
......oo.oooooo.....o...
...ooooooo..oooooo.ooo..
...o...ooo..ooo..o.ooo..
...o...oooooooo..o.o.o..
...o....oooooo...o.ooo..
...o.....ooooo...o.ooo..
...o......o..o...o...o..
...o.............ooooo..
...o....................`.trim().split('\n');
export const WALLS = {
  sleigh: [[3, 0, 7, 1], [3, 1, 5, 1], [1, 1, 2, 3], [3, 2, 3, 1], [18, 0, 2, 2], [22, 0, 2, 3], [0, 5, 1, 3], [3, 6, 1, 1], [0, 8, 1, 2], [2, 9, 3, 1], [6, 9, 2, 1], [4, 10, 4, 2], [8, 10, 1, 2], [21, 7, 3, 1], [17, 8, 7, 1], [15, 9, 3, 1], [15, 10, 1, 1], [14, 11, 2, 1]],
  machine: FLOOR.flatMap((r, y) => [...r.matchAll(/\.+/g)].map(m => [m.index, y, m[0].length, 1]))
};
export const PATCH = [[13, 0, 3, 2], [12, 8, 3, 3]], VENTS = [[8, 6], [12, 2], [16, 4], [17, 8], [19, 10]];
export const START = {
  sleigh: [[9, 4], [14, 4], [9, 7], [14, 7], [11, 4], [12, 7], [12, 4], [11, 7]],
  machine: [[4, 4], [3, 4], [3, 5], [3, 6], [3, 7], [3, 8], [3, 9], [5, 4]]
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
const mid = t => [t.x + size(t) / 2, t.y + size(t) / 2], far = (a, b) => Math.hypot(mid(a)[0] - mid(b)[0], mid(a)[1] - mid(b)[1]);
// 30 ft cone toward the closest hero: everyone it catches
function blast(f, heroes) {
  const by = heroes.filter(h => far(f, h) <= 7), ang = h => Math.atan2(mid(h)[1] - mid(f)[1], mid(h)[0] - mid(f)[0]);
  return by.map(a => by.filter(h => Math.cos(ang(h) - ang(a)) > .85)).sort((a, b) => b.length - a.length)[0] || [];
}
// One enemy's choices, for the GM: hit a hero, burn a cone, throw a chain. Each returns the line to read out.
// Every enemy roll is a real d20 plus its bonus, and the line says so. mode: 1 advantage, -1 disadvantage
export const TANK_AC = 15, TAGS = ['Prone', 'Stunned', 'Held', 'Slowed', 'Scared', 'Blind'];
const has = (t, l) => l.some(k => t.tag?.[k]);
export const hint = (f, h) => (has(h, ['Prone', 'Stunned', 'Held', 'Blind']) ? 1 : 0) - (has(f, ['Prone', 'Held', 'Scared', 'Blind']) ? 1 : 0);
export function d20(mode = 0) { const a = die(20), b = die(20), r = mode > 0 ? Math.max(a, b) : mode < 0 ? Math.min(a, b) : a; return { r, t: mode ? `d20 ${a} and ${b}, ${mode > 0 ? 'advantage' : 'disadvantage'} keeps ${r}` : `d20 ${r}` }; }
const plus = v => (v < 0 ? '- ' + -v : '+ ' + v);
function swingAt(f, ac, mode) {
  const F = FOES[f.t], l = f.l, q = d20(mode), tot = q.r + F.hit[l], head = `${q.t} ${plus(F.hit[l])} = ${tot} vs AC ${ac}. `;
  if (q.r === 1) return { d: 0, t: head + 'Natural 1, a miss.' }; if (q.r !== 20 && tot < ac) return { d: 0, t: head + 'Miss.' };
  const d = roll(F.dmg[l]) + (q.r === 20 ? roll([F.dmg[l][0], F.dmg[l][1], 0]) : 0); return { d, t: head + (q.r === 20 ? `Natural 20! Critical hit for ${d}.` : `Hit for ${d} (${mod(F.dmg[l])}).`) };
}
export function strike(s, f, h, mode = 0) {
  const r = swingAt(f, HEROES.find(q => q.id === h.id).ac[LV[s.level]], mode || hint(f, h)); r.t = `${name(f, s)} attacks ${name(h)}: ${r.t}`;
  r.b = r.d ? ['Make it a miss', `nohit:${h.id},${r.d}`] : ['Make it a hit', `yeshit:${f.id},${h.id}`]; return r;
}
export function tankStrike(s, f, mode = 0) { const r = swingAt(f, TANK_AC, mode); r.t = `${name(f, s)} attacks the tank: ${r.t}`; return r; }
export const cone = (s, f) => blast(f, toks(s).filter(t => t.k === 'hero' && t.m === f.m && !t.down)).map(h => h.id);
export function breathe(s, f, ids = cone(s, f)) {
  const [d, dc] = FOES.boss.breath[f.l], dice = Array.from({ length: +d.split('d')[0] }, () => die(6)), tot = dice.reduce((a, b) => a + b, 0);
  return ids.length ? `${name(f, s)} breathes fire at ${ids.map(i => name({ k: 'hero', id: i })).join(', ')}: ${d} = ${tot} (${dice.join(', ')}). DC ${dc} Dexterity save: ${tot} on a fail, ${Math.floor(tot / 2)} on a save.` : '';
}
export const chain = (s, f, h) => ({ t: `${name(f, s)} throws a chain at ${name(h)}. DC ${FOES.boss.breath[f.l][1]} Strength save or be dragged 10 ft closer.`, b: ['Failed', `pull:${h.id},${f.id}`] });
export const attacks = (s, f) => f.t === 'boss' && !s.off?.core ? 2 : 1;
// feet between two pieces, edge to edge; 5 is next to each other
export const feet = (a, b) => 5 * Math.max(a.x - b.x - size(b) + 1, b.x - a.x - size(a) + 1, a.y - b.y - size(b) + 1, b.y - a.y - size(a) + 1);
export const byTank = f => f.m === 'sleigh' && near(f.x, f.y, size(f), S);
export function sprout(s, f) { const [x, y] = place(s, f.m, f.x, f.y), seq = (s.seq || 0) + 1, o = newFoe('prickler', f.l, 1, x, y, f.m, seq, nextNo(s, 'prickler')); return { up: { [`tok/${o.id}`]: o, seq, [`tok/${f.id}/did`]: true }, t: `${name(f, s)} sprouts Prickler ${o.no}` }; }
// every square an enemy can walk to this turn, counted from where its turn began
export function reach(s, t, [x0, y0]) {
  const z = size(t), fly = FOES[t.t].fly, seen = { [x0 + y0 * W]: 0 }, q = [[x0, y0]], out = [];
  while (q.length) {
    const [x, y] = q.shift(), n = seen[x + y * W]; if (free(s, t.m, x, y, z, t.id)) out.push([x, y]); if (n >= FOES[t.t].sp / 5) continue;
    for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { const a = x + dx, b = y + dy; if (!(a + b * W in seen) && free(s, t.m, a, b, z, t.id, fly)) { seen[a + b * W] = n + 1; q.push([a, b]); } }
  }
  return [...new Set(out.flatMap(([x, y]) => Array.from({ length: z * z }, (_, i) => `${x + i % z},${y + Math.floor(i / z)}`)))].map(k => k.split(',').map(Number));
}
export function pull(s, id, by) { const h = { id, ...s.tok[id] }, f = { id: by, ...s.tok[by] }, d = far(h, f), k = Math.min(2, Math.max(0, d - 1.5)) / d; return place(s, h.m, Math.round(h.x + (mid(f)[0] - mid(h)[0]) * k), Math.round(h.y + (mid(f)[1] - mid(h)[1]) * k), 1, id); }
// the machine when the heroes finish their turn: hot vents and guards' lights
export function machineEnd(s) {
  const log = [], fx = {}, hs = toks(s).filter(t => t.k === 'hero' && t.m === 'machine' && !t.down), gs = toks(s).filter(t => t.t === 'guard' && t.m === 'machine');
  for (const h of hs) {
    if (s.round % 2 === 0 && VENTS.some(([x, y]) => x === h.x && y === h.y)) { fx[h.id] = die(6); log.push(`A hot vent burns ${name(h)} for ${fx[h.id]}.`); }
    if ((s.alarm || 0) < 3 && !s.off?.core && gs.some(g => Math.max(Math.abs(g.x - h.x), Math.abs(g.y - h.y)) <= 2)) log.push({ t: `${name(h)} is in a guard's light. DC ${DC[LV[s.level]]} Stealth or the alarm goes up.`, b: ['Failed', 'alarm:1'] });
  }
  return { log, fx, miss: {} };
}
// the great clock turns an eighth between rounds and carries whoever stands on it
export const CLOCK = { x: 10.9, y: 4.6, r: 4.2 };
export const onClock = t => Math.hypot(t.x + .5 - CLOCK.x, t.y + .5 - CLOCK.y) <= CLOCK.r;
export function turnClock(state) {
  const s = structuredClone(state), up = {}, log = [], on = toks(s).filter(t => t.m === 'machine' && t.k !== 'gift' && onClock(t)), q = Math.SQRT1_2; if (s.off?.core) return { up, log };
  for (const t of on) s.tok[t.id].m = 'moving';
  for (const t of on) { const a = t.x + .5 - CLOCK.x, b = t.y + .5 - CLOCK.y, [x, y] = place(s, 'machine', Math.round(CLOCK.x + (a - b) * q - .5), Math.round(CLOCK.y + (a + b) * q - .5)); Object.assign(s.tok[t.id], { m: 'machine', x, y }); up[`tok/${t.id}/x`] = x; up[`tok/${t.id}/y`] = y; if (t.k === 'hero') log.push(name(t)); }
  return { up, log: log.length ? [`The clock turns and carries ${log.join(', ')}.`] : [] };
}
// The foes' whole turn on one map: move, then attack. Returns {updates, log, hits}
// Pass ids to play only those enemies.
export function foeTurn(state, m, ids) {
  const s = structuredClone(state), up = {}, log = [], fx = {}, miss = {};
  let hp = s.clone?.hp ?? 0;
  const heroes = () => toks(s).filter(t => t.k === 'hero' && t.m === m && !t.down);
  const mine = t => t.k === 'foe' && t.m === m && !t.hid && (!ids || ids.includes(t.id));
  for (const f of toks(s).filter(mine)) {
    const F = FOES[f.t], l = f.l, z = F.size, by = () => heroes().filter(h => near(f.x, f.y, z, box(h)));
    if (m === 'machine' && (s.alarm || 0) < 3) continue;
    if (f.tag?.Stunned) { log.push(`${name(f, s)} is stunned and loses its turn.`); continue; }
    const goals = m === 'machine' ? heroes().map(box) : f.t === 'boss' ? [S, ...heroes().map(box)] : [S];
    if (goals.length && (f.t === 'imp' || !by().length)) {
      const [x, y] = walk(s, f, goals);
      if (x !== f.x || y !== f.y) { f.x = s.tok[f.id].x = up[`tok/${f.id}/x`] = x; f.y = s.tok[f.id].y = up[`tok/${f.id}/y`] = y; }
    }
    const fire = f.t === 'boss' && s.round % 2 === 0 && breathe(s, f); if (fire) { log.push(fire); continue; }
    const atS = m === 'sleigh' && near(f.x, f.y, z, S), n = f.t === 'boss' && !s.off?.core ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const foesBy = by(), h = f.t === 'imp' && atS ? null : foesBy[Math.floor(Math.random() * foesBy.length)];
      if (h) {
        const r = strike(s, f, h); log.push(r.t); if (r.d) fx[h.id] = (fx[h.id] || 0) + r.d; else miss[h.id] = 1;
      } else if (atS) { const r = tankStrike(s, f); log.push(r.t); if (r.d) { hp = Math.max(0, hp - r.d); fx.clone = (fx.clone || 0) + r.d; } else miss.clone = 1; }
    }
  }
  // the boss's chains, on odd rounds
  for (const f of toks(s).filter(t => mine(t) && t.t === 'boss' && s.round % 2)) {
    const h = heroes().filter(h => far(f, h) <= 7 && !near(f.x, f.y, 2, box(h)))[0]; if (h) log.push(chain(s, f, h));
  }
  // each Cactus Fright sprouts one Prickler, on an even round
  if (m === 'sleigh' && s.round % 2 === 0) for (const f of toks(s).filter(t => mine(t) && !t.did && FOES[t.t].sprout)) {
    const g = sprout(s, f); Object.assign(up, g.up); s.seq = g.up.seq; for (const k in g.up) if (g.up[k].k) s.tok[g.up[k].id] = g.up[k]; log.push(g.t);
  }
  if (fx.clone) up['clone/hp'] = hp;
  for (const k in fx) delete miss[k];
  return { up, log, fx, miss };
}
const EDGE = [[[1, 4], [22, 5], [11, 0], [11, 11], [23, 4], [1, 7]], [[1, 4], [22, 3], [12, 0], [16, 0], [10, 11], [12, 11]]];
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
  [[6, 7, 'sleigh'], [17, 4, 'sleigh'], [13, 10, 'sleigh'], [16, 0, 'machine']].forEach(([x, y, m], i) => s.tok['g' + i] = { k: 'gift', m, x, y });
  s.tok.f1 = newFoe('guard', l, 1, 13, 5, 'machine', 1, 1); s.tok.f2 = newFoe('guard', l, 1, 21, 8, 'machine', 2, 2);
  const max = tank(l, ids.length); s.clone = { hp: max, max }; s.repair = { p: 0 }; s.tok.elf = { k: 'elf', m: 'sleigh', x: 14, y: 5 };
  return s;
}
