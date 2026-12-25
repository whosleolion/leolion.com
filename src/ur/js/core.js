// Ur: every rule of the table, with no page code and nothing about any one adventure.
// Functions that change the game take a draft `d` (a copy of the live state) and edit it. The page sends only what changed.
export const AB = ['Str', 'Dex', 'Con', 'Int', 'Wis', 'Cha'];
export const TAGS = ['Prone', 'Stunned', 'Grappled', 'Restrained', 'Frightened', 'Blinded', 'Poisoned', 'Paralyzed', 'Slowed', 'Invisible', 'Concentrating', 'Shielded'];
export const TYPES = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'];
export const clone = o => structuredClone(o ?? {}), isO = v => v && typeof v === 'object' && !Array.isArray(v);
let last = 0; export const uid = () => { last = Math.max(last + 1, Date.now()); return last.toString(36); };
export const plus = v => (v < 0 ? '- ' + -v : '+ ' + v), sg = v => (v < 0 ? '' : '+') + v;
const cap = t => t[0].toUpperCase() + t.slice(1);

/* ---------- what changed, as database paths ---------- */
export function diff(a, b, at = '', out = {}) {
  for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) {
    const x = a?.[k], y = b?.[k], p = at ? `${at}/${k}` : k; if (x === y || JSON.stringify(x) === JSON.stringify(y)) continue;
    if (isO(x) && isO(y)) diff(x, y, p, out); else out[p] = y ?? null;
  }
  return out;
}

/* ---------- dice ---------- */
export const die = n => 1 + Math.floor(Math.random() * n);
export function roll(e) {
  let tot = 0, mod = 0; const dice = [], g = []; for (const [, s, a, n, f] of String(e).replace(/\s/g, '').matchAll(/([+-]?)(?:(\d*)d(\d+)|(\d+))/gi)) { let v = 0; if (n) { const l = Array.from({ length: Math.min(1000, +a || 1) }, () => die(Math.max(1, +n))); g.push([+n, l]); dice.push(...l); v = l.reduce((p, q) => p + q, 0); } else { v = +f; mod += s === '-' ? -v : v; } tot += s === '-' ? -v : v; }
  return { tot: Math.max(0, tot), dice, t: String(e), g, mod };
}
// a roll for the whole room: the TV throws it in 3D. The log line stays off the TV's own banner so it isn't shown twice.
export function throwDice(d, e, by = 'The GM') { const r = roll(e); if (!r.dice.length) return null; d.dice = { n: uid(), by, t: r.t, g: r.g, mod: r.mod, tot: r.tot }; say(d, `${by} rolls ${r.t}: ${r.tot}`, { gm: 1 }); return r; }
const onlyDice = e => (String(e).match(/\d*d\d+/gi) || []).join('+');
export function d20(m = 0) { const a = die(20), b = die(20), r = m > 0 ? Math.max(a, b) : m < 0 ? Math.min(a, b) : a; return { r, l: m ? [a, b] : [a], t: m ? `d20 ${a} and ${b}, ${m > 0 ? 'advantage' : 'disadvantage'} keeps ${r}` : `d20 ${r}` }; }
export const fillDice = t => t.replace(/\[\[([^\]]+)\]\]/g, (_, e) => roll(e).tot);
// small sums with h for the number of heroes: "h+1", "h/2" (rounds up), "25*max(5,h)"
export function count(e, h) {
  if (typeof e === 'number') return e; const s = String(e ?? 0).toLowerCase().replace(/\s/g, ''); let i = 0;
  const atom = () => { if (s[i] === '(') { i++; const v = sum(); i++; return v; } const m = s.slice(i).match(/^(max|min)\(/); if (m) { i += 4; const a = sum(); i++; const b = sum(); i++; return Math[m[1]](a, b); } if (s[i] === 'h') { i++; return h; } if (s[i] === '-') { i++; return -atom(); } const n = s.slice(i).match(/^\d+(\.\d+)?/); if (!n) { i++; return 0; } i += n[0].length; return +n[0]; };
  const mul = () => { let v = atom(); while (s[i] === '*' || s[i] === '/') { const o = s[i++], b = atom(); v = o === '*' ? v * b : b ? v / b : 0; } return v; }, sum = () => { let v = mul(); while (s[i] === '+' || s[i] === '-') { const o = s[i++], b = mul(); v = o === '+' ? v + b : v - b; } return v; };
  return Math.max(0, Math.ceil(sum() - 1e-9));
}

/* ---------- reading the game ---------- */
let defS, defO = {}; export const D = s => { if (s?.def !== defS) { defS = s?.def; try { defO = JSON.parse(defS || '{}'); } catch { defO = {}; } } return defO; };
// things with versions per level (lv: {1:{}, 3:{}, 5:{}}) use the highest one the party has reached
export function fit(o, l) { if (!o?.lv) return o; const k = Object.keys(o.lv).map(Number).sort((a, b) => a - b), q = k.filter(n => n <= l).pop() ?? k[0]; return { ...o, ...o.lv[q], lv: o.lv }; }
export const toks = (s, m) => Object.entries(s.tok || {}).map(([id, t]) => ({ id, ...t })).filter(t => m == null || t.m === m);
export const tok = (s, id) => s.tok?.[id] && { id, ...s.tok[id] };
export const heroes = (s, m) => toks(s, m).filter(t => t.k === 'hero');
const nH = s => Math.max(1, heroes(s).length);
export function def(s, t) { const e = D(s); return (t.k === 'foe' || t.k === 'pal' ? fit(e.mon?.[t.d], t.k === 'pal' ? s.level : t.l ?? s.level) : t.k === 'hero' ? fit(e.hero?.[t.d], s.level) : fit(e.enc?.scenes?.flatMap(c => c.objs || []).find(o => o.id === t.d) || t.def, s.level)) || { n: '?', act: [] }; }
export const name = (s, t) => t.nm || (t.no ? `${def(s, t).n} ${t.no}` : def(s, t).n);
export const dim = (s, t) => { if (t.k === 'obj') { const o = def(s, t); return [o.w || 1, o.h || 1]; } const m = t.on && tok(s, t.on), z = own(s, m || t); return [z, z]; };
// its own size, even while riding something bigger
export const own = (s, t) => t.k === 'foe' || t.k === 'pal' ? def(s, t).size || 1 : 1;
export const mapOf = (s, m) => D(s).maps?.[D(s).enc?.scenes?.[m]?.map];
export const cell = (M, x, y) => M.cells?.[y * M.w + x] || '.';
export const ac = (s, t) => def(s, t).ac ?? 10;
export const goal = s => { const g = D(s).enc?.goal; return g && toks(s).find(t => t.k === 'obj' && t.d === g); };
const gap = (x, y, w, h, a, b, p, q) => 5 * Math.max(0, x - a - p + 1, a - x - w + 1, y - b - q + 1, b - y - h + 1);
export const feet = (s, a, b) => gap(a.x, a.y, ...dim(s, a), b.x, b.y, ...dim(s, b));
// who this piece fights: heroes and their friends, or the enemies
export const against = (s, t) => toks(s, t.m).filter(q => t.k === 'foe' ? (q.k === 'hero' && !q.tag?.Down) || (q.k === 'pal' && q.max) : q.k === 'foe' && !waiting(s, q));
export const waiting = (s, t) => { const w = t.k === 'foe' && def(s, t).wait; return w && (s.trk?.[w[0]] || 0) < w[1]; };
// nobody left on its map to fight, so it has no turn to take
const alone = (s, t) => !heroes(s, t.m).length && goal(s)?.m !== t.m;
export const queue = s => toks(s).filter(t => t.k === 'foe' && !t.hid && t.act !== s.round && !waiting(s, t) && !alone(s, t));
const mid = (s, t) => { const [w, h] = dim(s, t); return [t.x + w / 2, t.y + h / 2]; };

/* ---------- standing and walking ---------- */
const hits = (x, y, w, h, r) => x < r[0] + r[2] && x + w > r[0] && y < r[1] + r[3] && y + h > r[1];
export function blocks(s, m, but, pass) { return toks(s, m).filter(t => t.id !== but && !t.on && !(pass && t.k !== 'obj' && side(t) === side(pass)) && !(t.k === 'obj' && !def(s, t).solid) && !(t.k === 'hero' && t.tag?.Down)).map(t => [t.x, t.y, ...dim(s, t)]); }
export function free(M, B, x, y, w, h, fly) { if (x < 0 || y < 0 || x + w > M.w || y + h > M.h) return false; if (!fly) for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) if (cell(M, a, b) === '#') return false; return !B.some(r => hits(x, y, w, h, r)); }
export function place(s, m, x, y, w = 1, h = w, but) { const M = mapOf(s, m), B = blocks(s, m, but); for (let r = 0; r < Math.max(M.w, M.h); r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && free(M, B, x + i, y + j, w, h)) return [x + i, y + j]; return [x, y]; }
const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
// how far it can go in a turn. A rider goes as far as its mount.
const stuck = (s, t) => ['Grappled', 'Restrained', 'Stunned', 'Paralyzed'].some(k => t.tag?.[k]);
export const speed = (s, t) => { const r = root(s, t); return stuck(s, r) ? 0 : Math.floor((def(s, r).sp ?? 30) * (r.tag?.Slowed || r.tag?.Prone ? .5 : 1) / 5) * 5; };
// the cheapest way to every square: 1 step is 5 ft, rough ground is 2. You can pass friends, not enemies or walls.
export function paths(s, t0, at) {
  const t = root(s, t0), [x0, y0] = at || [t.x, t.y], M = mapOf(s, t.m), fly = def(s, t).fly, [w, h] = dim(s, t), wall = blocks(s, t.m, t.id, t), key = (x, y) => x + y * M.w, cost = new Map([[key(x0, y0), 0]]), prev = new Map(), pile = [[[x0, y0]]];
  const rough = (x, y) => { if (!fly) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (cell(M, x + i, y + j) === '~') return true; };
  for (let c = 0; c < pile.length; c++) for (const [x, y] of pile[c] || []) { if (cost.get(key(x, y)) < c) continue; for (const [i, j] of DIR) { const a = x + i, b = y + j; if (!free(M, wall, a, b, w, h, fly)) continue; const n = c + (rough(a, b) ? 2 : 1), k = key(a, b); if (n < (cost.get(k) ?? Infinity)) { cost.set(k, n); prev.set(k, [x, y]); (pile[n] ||= []).push([a, b]); } } }
  return { M, cost, prev, key, w, h, t };
}
export function route(P, x, y) { const c = P.cost.get(P.key(x, y)); if (c == null) return null; const p = [[x, y]]; let q; while ((q = P.prev.get(P.key(...p[0])))) p.unshift(q); return { ft: c * 5, p }; }
// every square it can stop on this turn, for the blue squares
export function reach(s, t, at) { const P = paths(s, t, at), B = blocks(s, P.t.m, P.t.id), lim = speed(s, t) / 5, on = new Set(); for (const [k, c] of P.cost) if (c <= lim) { const x = k % P.M.w, y = Math.floor(k / P.M.w); if (free(P.M, B, x, y, P.w, P.h, 1)) for (let j = 0; j < P.h; j++) for (let i = 0; i < P.w; i++) on.add(x + i + (y + j) * P.M.w); } return [...on].map(k => [k % P.M.w, Math.floor(k / P.M.w)]); }
// toward the nearest of these, as far as its speed allows
export function walk(s, t, goals, ft) {
  const P = paths(s, t), r = P.t, B = blocks(s, r.m, r.id), lim = speed(s, t) / 5, ok = (x, y) => free(P.M, B, x, y, P.w, P.h, 1); let end, best = [Infinity, Infinity];
  for (const [k, c] of P.cost) { const x = k % P.M.w, y = Math.floor(k / P.M.w), d = Math.min(...goals.map(g => gap(x, y, P.w, P.h, g.x, g.y, ...dim(s, g)))); if (d <= ft && ok(x, y) && (!end || c < end[2])) end = [x, y, c]; if (d < best[0] || (d === best[0] && c < best[1])) best = [d, c, x, y]; }
  const p = route(P, ...(end || best.slice(2))).p; let i = p.length - 1; while (i > 0 && (P.cost.get(P.key(...p[i])) > lim || !ok(...p[i]))) i--; return p[i];
}

/* ---------- riding: a rider has on: <mount id> and always stands where the mount stands ---------- */
export const root = (s, t) => t.on && tok(s, t.on) || t, riders = (s, id) => toks(s).filter(t => t.on === id), side = t => t.k === 'foe' ? 'foe' : 'hero';
const seats = (s, m, r) => def(s, m).ride || (/beast/i.test(def(s, m).type || '') && own(s, m) > own(s, r) ? 1 : 0);
export const canRide = (s, r, m) => !!(r && m && r.id !== m.id && r.m === m.m && (r.k === 'hero' || r.k === 'foe' || r.k === 'pal') && (m.k === 'foe' || m.k === 'pal') && side(r) === side(m) && !r.on && !m.on && !riders(s, r.id).length && riders(s, m.id).length < seats(s, m, r));
// the horseshoe on the map for the piece in hand: a rider can get off, and a hero can get on their own mount when it is close
export function saddle(s, t) { if (!t || t.k === 'obj') return; const up = t.on ? t : riders(s, t.id)[0]; if (up) return { id: up.on, who: up.id, on: 1, label: `${name(s, up)}: get off ${name(s, tok(s, up.on))}` }; const [r, m] = t.of ? [tok(s, t.of), t] : [t, toks(s, t.m).find(q => q.of === t.id)]; if (r && m && canRide(s, r, m) && feet(s, r, m) <= 30) return { id: m.id, who: r.id, label: `${name(s, r)}: get on ${name(s, m)}` }; }
export const mounts = (s, t) => toks(s, t.m).filter(m => canRide(s, t, m)).sort((a, b) => (b.of === t.id) - (a.of === t.id) || feet(s, t, a) - feet(s, t, b));
export function mount(d, r, m) { if (!canRide(d, tok(d, r), tok(d, m))) return; d.tok[r].on = m; say(d, `${name(d, tok(d, r))} gets on ${name(d, tok(d, m))}.`); }
export function dismount(d, r) { const m = tok(d, d.tok[r]?.on); if (!m) return; delete d.tok[r].on; const [x, y] = place(d, m.m, m.x, m.y, own(d, tok(d, r)), undefined, r); Object.assign(d.tok[r], { x, y }); (d.from ||= {})[r] = [x, y]; say(d, `${name(d, tok(d, r))} gets off ${name(d, m)}.`); }
// what dropping this piece here would do: [rider, mount], or nothing
export function rideAt(s, id, x, y) { const t = tok(s, id); if (!t || t.on || t.k === 'obj') return; const [w, h] = dim(s, t), l = toks(s, t.m).filter(q => q.id !== id && !q.on && q.k !== 'obj' && hits(x, y, w, h, [q.x, q.y, ...dim(s, q)])); const m = l.find(q => canRide(s, t, q)); if (m) return [id, m.id]; const r = l.find(q => canRide(s, q, t)); return r && [r.id, id]; }
export function go(d, id, x, y) { const r = root(d, tok(d, id)), at = (d.from ||= {})[r.id] ||= [r.x, r.y], q = route(paths(d, r, at), x, y); Object.assign(d.tok[r.id], { x, y }); if (q?.ft) d.trail = { n: uid(), m: r.m, id: r.id, p: q.p, ft: q.ft, z: dim(d, r)[0] }; }
export function send(d, id, m, x, y) { const r = root(d, tok(d, id)); Object.assign(d.tok[r.id], { m }); const M = mapOf(d, m), i = Math.max(0, (M.cells || '').indexOf('H')); [x, y] = place(d, m, x ?? i % M.w, y ?? Math.floor(i / M.w), ...dim(d, r), r.id); Object.assign(d.tok[r.id], { x, y }); (d.from ||= {})[r.id] = [x, y]; sync(d); }
// riders follow their mounts; run after every change
export function sync(d) { for (const [id, t] of Object.entries(d.tok || {})) { if (t.on) { const m = d.tok[t.on]; if (m && !m.on) Object.assign(t, { m: m.m, x: m.x, y: m.y }); else { delete t.on; const [x, y] = place(d, t.m, t.x, t.y, own(d, { id, ...t }), undefined, id); Object.assign(t, { x, y }); } } if (t.ds && !t.tag?.Down) delete t.ds; } }

/* ---------- areas: {k:'circle'|'cone'|'line'|'cube', x, y, a: angle, ft}, in squares ---------- */
export function inShape(A, x, y) { const u = x - A.x, v = y - A.y, r = A.ft / 5, e = .02; if (A.k === 'circle') return Math.hypot(u, v) <= r + e; if (A.k === 'cube') return Math.abs(u) <= r / 2 + e && Math.abs(v) <= r / 2 + e; const f = u * Math.cos(A.a) + v * Math.sin(A.a), g = Math.abs(v * Math.cos(A.a) - u * Math.sin(A.a)); return f >= -e && (A.k === 'cone' ? f <= r + e && g <= f / 2 + e : f <= r + e && g <= .5 + e); }
export const caught = (s, m, A, but) => toks(s, m).filter(t => t.id !== but && (t.k !== 'obj' || t.max) && (([w, h]) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (inShape(A, t.x + i + .5, t.y + j + .5)) return true; })(dim(s, t))).map(t => t.id);
export const SHAPE = { cone: 'cone', line: 'line', cube: 'cube', sphere: 'circle', cylinder: 'circle', emanation: 'circle' };

/* ---------- telling the table ---------- */
let tv = []; // lines for the TV during this change
export function say(d, t, o = {}) { const id = uid(); (d.log ||= {})[id] = { t, ...(o.b ? { b: o.b } : {}) }; if (!o.gm) tv.push(t); const k = Object.keys(d.log).sort(); for (const q of k.slice(0, Math.max(0, k.length - 30))) delete d.log[q]; return id; }
export function show(d, t, s = '') { d.splash = { n: uid(), t, s }; }
export function begin() { tv = []; }
export function flush(d) { sync(d); if (tv.length && !d.set?.hideRolls) d.roll = { n: uid(), t: tv }; tv = []; }
export function mark(d, id, v) { fx0(d); d.fx.v = { ...d.fx.v, [id]: v }; }
const fx0 = d => { if (!d._f) { d.fx = { n: uid(), v: {} }; Object.defineProperty(d, '_f', { value: 1, enumerable: false }); } };

/* ---------- damage ---------- */
// what an attack, an area or the ground does. With set.hand on, a hero's damage waits in `owe` until the player takes it.
function land(d, id, n, type = '') { const t = d.tok?.[id]; if (!t) return 0; if (!d.set?.hand || t.k !== 'hero' || n <= 0) return harm(d, id, n, type); const v = soak(d, { id, ...t }, n, type); if (v) { t.owe = (t.owe || 0) + v; mark(d, id, v); } return v; }
export function take(d, id, yes = true) { const t = d.tok?.[id], n = t?.owe; if (!n) return; delete t.owe; if (yes) harm(d, id, n, '', true); }
function soak(d, T, n, type) { const o = def(d, T), k = type.toLowerCase(), nm = name(d, T); let v = Math.floor(n), why = '';
  if (v > 0) { if (k && o.imm?.some(q => q.includes(k))) { v = 0; why = `immune to ${k}`; } else { if (k && o.vul?.some(q => q.includes(k))) { v *= 2; why = `${k} hurts it double`; } if (k && o.res?.some(q => q.includes(k))) { v = Math.floor(v / 2); why = `resists ${k}`; } if (T.tag?.Shielded) { v = Math.max(1, Math.floor(v / 2)); why = 'shielded, half damage'; } } }
  if (why) say(d, `${nm}: ${why}, so ${v}.`, { gm: 1 }); return v; }
export function harm(d, id, n, type = '', raw) {
  const t = d.tok?.[id]; if (!t) return 0; const T = { id, ...t }, o = def(d, T), nm = name(d, T), v = raw ? Math.floor(n) : soak(d, T, n, type);
  if (v > 0 && t.tmp) { const u = Math.min(t.tmp, v); t.tmp -= u; if (!t.tmp) delete t.tmp; t.hp -= v - u; } else t.hp = Math.min(t.max, t.hp - v);
  if (v) mark(d, id, v);
  if (v > 0 && t.tag?.Concentrating && t.hp > 0) say(d, `${nm} is concentrating: DC ${Math.max(10, Math.floor(v / 2))} Constitution save to keep it.`);
  if (v > 0 && t.k === 'hero' && t.tag?.Down) { (t.ds ||= {}).f = Math.min(3, (t.ds.f || 0) + 1); say(d, `${nm} is hit while down: one failed death save.`); }
  if (t.hp <= 0) {
    if (t.k === 'foe' || t.k === 'pal') { delete d.tok[id]; if (d.cur === id) d.cur = d.order === 'init' && live(d, d.turn)[0]?.id || null; say(d, `${nm} is defeated.`); if (o.dies) show(d, o.dies); }
    else { t.hp = 0; if (t.k === 'hero' && !t.tag?.Down) { (t.tag ||= {}).Down = true; say(d, `${nm} is down!`); } if (t.k === 'obj' && o.say) show(d, o.say, o.sub); }
  } else if (v < 0 && t.tag?.Down) delete t.tag.Down;
  return v;
}

/* ---------- attacks ---------- */
const has = (t, l) => l.some(k => t.tag?.[k]);
export function edge(s, f, t, a = {}) { const near = feet(s, f, t) <= 5, up = has(t, ['Stunned', 'Restrained', 'Blinded', 'Paralyzed']) || (has(t, ['Prone']) && near) || has(f, ['Invisible']), dn = has(f, ['Prone', 'Restrained', 'Frightened', 'Blinded', 'Poisoned']) || (has(t, ['Prone']) && !near) || has(t, ['Invisible']); return up === dn ? 0 : up ? 1 : -1; }
export const swings = (s, f) => { const x = s.mod?.multi?.[f.d]; return Math.min(def(s, f).multi || 1, x || 99); };
const used = (d, f, n) => { const t = d.tok[f.id]; t.used = { r: d.round, n: (t.used?.r === d.round ? t.used.n : 0) + n }; return t.used.n; };
export const usedNow = (s, f) => f.used?.r === s.round ? f.used.n : 0;
export function rollDmg(a, crit, adv) { const parts = (a.dmg || []).filter(q => q[2] !== 'adv' || adv).map(([e, ty]) => { const r = roll(e), x = crit ? roll(onlyDice(e)).tot : 0; return { v: r.tot + x, ty, e }; }); return { parts, tot: parts.reduce((n, p) => n + p.v, 0), t: parts.map(p => `${p.v}${p.ty ? ' ' + p.ty : ''}`).join(' + '), e: parts.map(p => p.e).join(' + ') }; }
// enemy rolls stay on the GM's screen unless the table is set to show them
const quiet = (d, f) => f?.k === 'foe' && !d.set?.foeRolls ? { gm: 1 } : {};
// An attack in two halves, so the GM can stop between them: swing() rolls and changes nothing, strike() makes it happen.
// own: a number rolled on a real d20.
export function swing(s, fid, i, tid, mode = 0, own) {
  const f = tok(s, fid), t = tok(s, tid), a = f && def(s, f).act[i]; if (!t || !a) return; const m = mode || edge(s, f, t, a), q = own ? { r: own, t: `d20 ${own}`, l: [own] } : d20(m), tot = q.r + (a.hit || 0), A = ac(s, t), crit = q.r === 20;
  return { m: own ? 0 : m, r: q.r, t: q.t, l: q.l, tot, A, crit, hit: crit || (q.r !== 1 && tot >= A), dmg: rollDmg(a, crit, m > 0) };
}
// hit and n: what the GM decided, if not what the dice said
export function strike(d, fid, i, tid, c, { hit = c.hit, n = c.dmg.tot, free1 } = {}) {
  const f = tok(d, fid), t = tok(d, tid), a = f && def(d, f).act[i]; if (!t || !a) return; const r = n === c.dmg.tot ? c.dmg : { parts: [{ v: n, ty: a.dmg?.[0]?.[1] || '' }], t: `${n}${a.dmg?.[0]?.[1] ? ' ' + a.dmg[0][1] : ''}` };
  const head = `${name(d, f)}, ${a.n} at ${name(d, t)}: ${c.t} ${plus(a.hit || 0)} = ${c.tot} vs AC ${c.A}.`; delete d.aim;
  if (hit) { let took = 0; const hp0 = t.hp, id = say(d, `${head} ${c.crit ? 'Natural 20! Critical hit' : 'Hit'} for ${r.t}${r.e ? ` (${r.e})` : ''}.`, quiet(d, f)); for (const p of r.parts) if (d.tok[tid]) took += land(d, tid, p.v, p.ty); d.log[id].b = ['Make it a miss', `miss:${tid},${hp0},${d.tok[tid] ? took : 'x'}`]; if (a.cond && d.tok[tid]) say(d, `${name(d, t)} may be ${a.cond.toLowerCase()}.`, { gm: 1, b: [`Mark ${a.cond}`, `tag:${tid},${a.cond === 'Grappled' ? 'Grappled' : a.cond}`] }); }
  else { mark(d, tid, 'Miss'); say(d, `${head} ${c.r === 1 ? 'Natural 1, a miss.' : 'Miss.'}`, { ...quiet(d, f), b: ['Make it a hit', `hit:${fid},${i},${tid}`] }); }
  if (!free1) return used(d, f, 1);
}
// the enemy's d20 on the TV, when the GM asks for it. f lets the TV keep a hidden enemy secret.
export function showSwing(d, fid, tid, c, hit = 0) { const f = tok(d, fid); if (f.hid) return; d.dice = { n: uid(), f: fid, by: name(d, f), t: `to hit ${name(d, tok(d, tid))}`, g: [[20, c.l]], mod: hit, tot: c.tot, x: `${c.l.length > 1 ? `${c.l.join(' and ')}, keeps ${c.r}` : c.r} ${plus(hit)}` }; }
export function attack(d, fid, i, tid, mode = 0, free1) { const c = swing(d, fid, i, tid, mode); if (c) return strike(d, fid, i, tid, c, { free1 }); }
export function force(d, fid, i, tid) { const f = tok(d, fid), t = tok(d, tid); if (!f || !t) return; const r = rollDmg(def(d, f).act[i]); say(d, `Changed to a hit: ${name(d, t)} takes ${r.t}.`, { gm: 1 }); for (const p of r.parts) if (d.tok[tid]) land(d, tid, p.v, p.ty); }
export function undoHit(d, tid, took) { const t = d.tok[tid]; if (!t) return; const w = Math.min(t.owe || 0, +took || 0); if (w && !(t.owe -= w)) delete t.owe; t.hp = Math.min(t.max, t.hp + took - w); if (t.hp > 0 && t.tag?.Down) delete t.tag.Down; mark(d, tid, 'Miss'); say(d, `Changed to a miss. ${name(d, { id: tid, ...t })} gets those ${took} back.`, { gm: 1 }); }
// saves: the action hits everyone chosen. Enemies roll theirs here; heroes tell the GM, who taps the result.
export const saveOf = (s, t, i) => (def(s, t).sv || [])[i] ?? 0;
export function burst(d, fid, i, ids) {
  const f = tok(d, fid), a = def(d, f).act[i]; wash(d, name(d, f), fid, i, a, ids); spend(d, fid, i); if (!a.k || a.k === 'Action') used(d, f, 9);
}
// any area a hero or a trap makes: {n, dmg, type, dc, ab, half}
export function blast(d, ids, o) { wash(d, '', '', o.type || '', { ...o, n: o.n || 'An area', dmg: o.dmg ? [[o.dmg, o.type || '']] : [] }, ids); d.area = null; }
function wash(d, who, fid, i, a, ids) {
  const r = rollDmg(a), lim = a.dc != null, half = Math.floor(r.tot / 2);
  say(d, `${who ? who + ' uses ' : ''}${a.n}${ids.length ? ' on ' + ids.map(q => name(d, tok(d, q))).join(', ') : ''}.${r.tot ? ` ${r.t} (${r.e}).` : ''}${lim ? ` DC ${a.dc} ${AB[a.ab] || ''} save${r.tot ? a.half ? `: ${r.tot} on a fail, ${half} on a save` : `: ${r.tot} on a fail, nothing on a save` : ''}.` : ''}`, quiet(d, fid && tok(d, fid)));
  for (const q of ids) { const t = tok(d, q); if (!t) continue;
    if (t.k === 'hero' && lim) say(d, `${name(d, t)}: DC ${a.dc} ${AB[a.ab]} save?`, { gm: 1, b: ['Failed', `fail:${fid},${i},${q},${r.tot}`, 'Saved', `save:${fid},${i},${q},${a.half ? half : 0}`] });
    else if (lim) { const s = d20(), b = saveOf(d, t, a.ab), ok = s.r + b >= a.dc; say(d, `${name(d, t)}: ${s.t} ${plus(b)} = ${s.r + b}, ${ok ? 'saved' : 'failed'}.`, quiet(d, t)); hurtAll(d, a, q, r, ok ? (a.half ? .5 : 0) : 1); if (!ok && fid) after(d, fid, a, q); }
    else hurtAll(d, a, q, r, 1); }
}
const hurtAll = (d, a, q, r, x) => { for (const p of r.parts) if (d.tok[q] && p.v * x) land(d, q, p.v * x, p.ty); };
const after = (d, fid, a, q) => { if (a.cond && d.tok[q]) (d.tok[q].tag ||= {})[a.cond] = true; if (a.pull && d.tok[q] && d.tok[fid]) pull(d, q, fid, a.pull); };
export function settle(d, fid, i, q, n, failed) { const f = tok(d, fid), a = f ? def(d, f).act[i] : {}; if (!d.tok[q]) return; if (+n) land(d, q, +n, f ? (a?.dmg?.length === 1 ? a.dmg[0][1] : '') : i || ''); if (failed && a) after(d, fid, a, q); }
export function pull(d, id, fid, ft) { const h = root(d, tok(d, id)), hid = h.id, f = tok(d, fid), M = mapOf(d, h.m), B = blocks(d, h.m, hid), [w, z] = dim(d, h), [cx, cy] = mid(d, f), out = ft < 0; let { x, y } = h; for (let k = 0; k < Math.abs(ft) / 5; k++) { const i = Math.sign(cx - x - w / 2) * (out ? -1 : 1), j = Math.sign(cy - y - z / 2) * (out ? -1 : 1), go = [[i, j], [i, 0], [0, j]].find(([a, b]) => (a || b) && free(M, B, x + a, y + b, w, z)); if (!go) break; x += go[0]; y += go[1]; } d.tok[hid].x = x; d.tok[hid].y = y; }
export function spend(d, id, i) { const t = d.tok[id], a = def(d, { id, ...t }).act[i]; if (!t) return; if (a.rch || a.every) (t.cd ||= {})['a' + i] = a.every ? d.round + a.every : 1; if (a.uses) { const u = (t.uses ||= {}); u['a' + i] = (u['a' + i] || 0) + 1; } if (a.uses1) (t.cd ||= {})['a' + i] = d.round + 1; }
export const ready = (s, t, i) => { const a = def(s, t).act[i]; if (a.uses && (t.uses?.['a' + i] || 0) >= a.uses) return false; const c = t.cd?.['a' + i]; return !c || (a.every || a.uses1 ? s.round >= c : false); };
function recharge(d, ids) { for (const id of ids) { const t = d.tok[id]; if (!t?.cd) continue; const o = def(d, { id, ...t }); for (const k of Object.keys(t.cd)) { const a = o.act[+k.slice(1)]; if (a?.rch) { const r = die(6); if (r >= a.rch) { delete t.cd[k]; say(d, `${name(d, { id, ...t })}: ${a.n} recharges (rolled ${r}).`, { gm: 1 }); } } } } }
export const inArea = (s, f, a) => { const [k, ft] = a.area || ['', 5], c = against(s, f).filter(h => feet(s, f, h) <= ft); if (k !== 'cone' && k !== 'line') return c.map(h => h.id); const an = h => Math.atan2(mid(s, h)[1] - mid(s, f)[1], mid(s, h)[0] - mid(s, f)[0]), w = k === 'cone' ? .85 : .985; return (c.map(q => c.filter(h => Math.cos(an(h) - an(q)) > w)).sort((x, y) => y.length - x.length)[0] || []).map(h => h.id); };

/* ---------- pieces ---------- */
export const nextNo = (s, id) => 1 + Math.max(0, ...toks(s).filter(t => t.k !== 'hero' && t.d === id).map(t => t.no || 0));
export function addFoe(d, id, m, x, y, o = {}) { const F = fit(D(d).mon?.[id], d.level); if (!F) return; const z = F.size || 1; if (x == null) [x, y] = entrance(d, m, F, z); [x, y] = place(d, m, x, y, z); const hp = F.hp == null && o.k === 'pal' ? 0 : count(F.hp, nH(d)) || 1, tid = 'f' + uid(); (d.tok ||= {})[tid] = { k: 'foe', d: id, l: d.level, m, x, y, ...(hp ? { hp, max: hp } : {}), ...(F.solo ? {} : { no: nextNo(d, id) }), ...o }; if (F.tag) { const g = { ...F.tag }; for (const u of Object.keys(d.mod?.untag || {})) delete g[u]; if (Object.keys(g).length) d.tok[tid].tag = g; } join(d, tid); return tid; }
// where a new enemy comes in: an entrance square it can really walk in from, not a pocket behind the rocks
function entrance(d, m, F, w) {
  const M = mapOf(d, m), l = []; for (let i = 0; i < M.w * M.h; i++) if (M.cells?.[i] === 'E') l.push([i % M.w, Math.floor(i / M.w)]); if (!l.length) for (let y = 0; y < M.h; y++) l.push([0, y], [M.w - 1, y]);
  const g = goal(d), G = g?.m === m ? [g] : heroes(d, m), B = toks(d, m).filter(t => t.k === 'obj' && def(d, t).solid).map(t => [t.x, t.y, ...dim(d, t)]), shut = new Set(); let first;
  while (l.length) { const p = place(d, m, ...l.splice(Math.floor(Math.random() * l.length), 1)[0], w); first ||= p; if (!G.length) return p; const at = q => q[0] + q[1] * M.w; if (shut.has(at(p))) continue; const on = new Set([at(p)]), pile = [p]; for (const q of pile) { if (G.some(t => gap(...q, w, w, t.x, t.y, ...dim(d, t)) <= 5)) return p; for (const [a, b] of DIR) { const n = [q[0] + a, q[1] + b]; if (!on.has(at(n)) && free(M, B, ...n, w, w, F.fly)) { on.add(at(n)); pile.push(n); } } } for (const k of on) shut.add(k); }
  return first;
}
export function addHero(d, id, m, n = 0) { const H = fit(D(d).hero[id], d.level), M = mapOf(d, m), st = []; for (let i = 0; i < M.w * M.h; i++) if (M.cells?.[i] === 'H') st.push([i % M.w, Math.floor(i / M.w)]); const [a, b] = st[n % st.length] || [Math.floor(M.w / 2) - 2 + n % 4, Math.floor(M.h / 2) + Math.floor(n / 4)], [x, y] = place(d, m, a, b); (d.tok ||= {})['h-' + id] = { k: 'hero', d: id, m, x, y, hp: H.hp, max: H.hp }; join(d, 'h-' + id); }
// companions a hero has at this level, like a steed
export function pals(d) { for (const h of heroes(d)) { const p = def(d, h).pal; if (p && !toks(d).some(t => t.of === h.id && t.d === p)) addFoe(d, p, h.m, h.x - 1, h.y, { k: 'pal', of: h.id }); } }
export function addObj(d, o, m) { const q = fit(o, d.level), hp = q.hp ? count(q.hp, nH(d)) : 0; (d.tok ||= {})['o-' + o.id] = { k: 'obj', d: o.id, m, x: o.x, y: o.y, ...(hp ? { hp, max: hp } : {}) }; if (o.kind === 'loot') { const t = tok(d, 'o-' + o.id), l = inList(d, t); d.tok[t.id].in = l[Math.floor(Math.random() * l.length)]; } }
// what a switch does, in plain words, for the GM
export function effect(s, o) { const F = o.fx || {}, e = D(s).enc, T = F.start && trackDef(s, F.start), out = []; if (F.half) out.push('Every wave you send after this is half the size.'); if (F.untag) out.push(`Enemies lose ${F.untag}${F.untag === 'Shielded' ? ' and take full damage' : ''}.`); if (F.multi) out.push(`${D(s).mon?.[F.multi[0]]?.n || 'That monster'} drops to ${F.multi[1]} attack${F.multi[1] === 1 ? '' : 's'} a turn.`); for (const z of (e.scenes || []).flatMap(c => c.zones || [])) if (z.off === o.id) out.push(`${z.n} stops.`); if (T) { const k = T.marks?.[0]; out.push(`A ${T.max}-round countdown starts.${k ? ` At ${k.at}: ${k.say || ''} ${k.gm || ''}` : ''}`); } return out; }
// what a counter does when it fills up
export const wakes = (s, id) => { const l = toks(s).filter(t => t.k === 'foe' && def(s, t).wait?.[0] === id); return l.length ? `At ${def(s, l[0]).wait[1]}, ${l.length} ${many(def(s, l[0]).n, l.length)} wake up and join the fight. Until then they only watch.` : ''; };
export function drop(d, id) { delete d.tok[id]; if (d.cur === id) d.cur = d.order === 'init' && live(d, d.turn)[0]?.id || null; if (d.init) d.init = d.init.filter(q => q[0] !== id); }

/* ---------- trackers, switches, waves ---------- */
export const trackDef = (s, id) => (D(s).enc.track || []).find(t => t.id === id);
export function track(d, id, v) {
  const T = trackDef(d, id); if (!T) return; const was = d.trk?.[id] ?? T.v ?? 0, now = Math.max(0, Math.min(T.max, v)); (d.trk ||= {})[id] = now;
  (T.marks || []).forEach((k, i) => { const key = `${id}-${i}`; if (d.done?.[key] || !((was < k.at && now >= k.at) || (was > k.at && now <= k.at))) return; if (d.by?.['m-' + key] === false) { (d.done ||= {})['r' + key] = true; return; } fire(d, id, i); });
}
// a goal reached its mark: do what it says. The GM can also do it early.
export function fire(d, id, i) { const k = trackDef(d, id)?.marks?.[i]; if (!k) return; (d.done ||= {})[`${id}-${i}`] = true; if (k.say) show(d, k.say, k.sub); if (k.gm) say(d, k.gm, { gm: 1 }); if (k.level && k.level > d.level) setLevel(d, k.level); }
export function setLevel(d, l) { const old = Object.fromEntries(toks(d).filter(t => t.k !== 'foe').map(t => [t.id, t.max])); d.level = l; for (const t of toks(d)) { if (t.k === 'foe' || !t.max) continue; const o = def(d, t), max = t.k === 'hero' ? o.hp : count(o.hp, nH(d)); d.tok[t.id].max = max; if (t.hp > 0) d.tok[t.id].hp = Math.max(1, Math.min(max, t.hp + max - old[t.id])); } pals(d); }
export function flip(d, id) {
  const t = d.tok[id], o = def(d, { id, ...t }), on = !t.off, F = o.fx || {}; if (on) t.off = true; else delete t.off; const M = (d.mod ||= {});
  if (F.half) M.half = on || null; if (F.multi) (M.multi ||= {})[F.multi[0]] = on ? F.multi[1] : null; if (F.untag) { (M.untag ||= {})[F.untag] = on || null; if (on) for (const q of toks(d)) if (q.k === 'foe' && q.tag?.[F.untag]) delete d.tok[q.id].tag[F.untag]; }
  if (F.start) (d.run ||= {})[F.start] = on || null; if (on && o.say) show(d, o.say, o.sub); say(d, `${o.n} is ${on ? 'off' : 'back on'}.${on && o.sub ? ' ' + o.sub : ''}`, { gm: 1 });
}
// what is in a gift. It is settled before anyone opens it, so the GM can look and swap. Games saved before that get a steady pick from the list.
export const inList = (s, t) => { const l = (def(s, t).loot || 'Empty.').split('\n').map(q => q.trim()).filter(Boolean); return l.length ? l : ['Empty.']; };
export const inside = (s, t) => { if (t.in != null) return t.in; const l = inList(s, t); let h = 7; for (const c of t.id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return l[h % l.length]; };
export function openLoot(d, id) { const g = fillDice(inside(d, tok(d, id))); say(d, `${name(d, tok(d, id))}: ${g}`, { gm: 1 }); delete d.tok[id]; }
export const waveList = (s, w) => Object.entries(w.foes || {}).map(([id, e]) => [id, Math.ceil(count(e, nH(s)) * (s.mod?.half && !D(s).mon[id]?.solo ? .5 : 1))]).filter(q => q[1]);
export function sendWave(d, i) { const w = D(d).enc.waves[i]; for (const [id, n] of waveList(d, w)) for (let k = 0; k < n; k++) addFoe(d, id, w.scene || 0); d.wave = Math.max(d.wave || 0, i + 1); show(d, `Wave ${i + 1}`, w.n); say(d, `Wave ${i + 1} arrives: ${w.n}.`, { gm: 1 }); }

// a wave comes by itself, or waits for the GM. The GM can switch each one (by), over what the encounter says.
export const waveAuto = (s, i) => i > 0 && (s.by?.['w' + i] ?? (!!s.auto && !D(s).enc.waves[i].hold));
// everything that is going to happen, in one list: waves, goals, plot steps, switches. `steps` are the encounter's own plot steps.
export function beats(s, steps = D(s).enc.steps || []) {
  const e = D(s).enc, W = e.waves || [], w = s.wave || 0, left = e.autoLeft ?? 0, out = [];
  W.forEach((v, i) => out.push({ at: i + 1, id: 'w' + i, n: `Wave ${i + 1}: ${v.n}`, t: waveList(s, v).map(([id, n]) => `${n} ${many(D(s).mon[id]?.n || id, n)}`).join(', '), done: w > i, act: 'wave:' + i, btn: 'Send now', ...(i ? { auto: waveAuto(s, i), when: left ? `By itself when ${left} or fewer are left` : `By itself when wave ${i} is cleared` } : { note: asking(s) && !v.hold ? 'Arrives when you start' : '' }), ready: w === i && !!s.done?.['hold' + w] }));
  steps.forEach((q, i) => out.push({ at: (+q.after || 0) + .2, id: 's' + i, n: q.n, t: q.t || '', done: !!s.done?.['s' + i], act: 'step:' + i, btn: q.to != null && q.to !== '' ? 'Move heroes' : 'Done', ready: w >= (+q.after || 0) && w > 0 }));
  for (const T of e.track || []) if (seen(s, T)) (T.marks || []).forEach((k, i) => { const key = `${T.id}-${i}`, over = !!s.done?.['r' + key]; if (!k.say && !k.level) { if (k.gm && s.done?.[key] && !s.done?.['x' + key]) out.push({ at: 0, id: 'x-' + key, n: 'Reminder', t: k.gm, done: false, act: 'got:' + key, btn: 'Got it', ready: true }); return; } out.push({ at: k.at / T.max * W.length + .4, id: 'm-' + key, n: k.level ? `Everyone becomes level ${k.level}` : k.say, t: k.level ? '' : k.sub || k.gm || '', done: !!s.done?.[key] || (!!k.level && s.level >= k.level), act: `fire:${T.id},${i}`, btn: 'Do it now', auto: s.by?.['m-' + key] !== false, when: `By itself when ${T.n} is at ${k.at}${T.unit || ''}`, ready: over }); });
  for (const t of toks(s)) { const o = t.k === 'obj' && def(s, t); if (o && o.kind === 'switch' && (t.off || heroes(s, t.m).length)) out.push({ at: 90, id: t.id, n: `${name(s, t)} off`, t: o.sub || '', done: !!t.off, act: 'flip:' + t.id, btn: 'Switch off' }); }
  return out.sort((a, b) => a.at - b.at);
}
// a goal shows once it matters: when someone is on its map, or it is running
export const seen = (s, T) => T.idle ? !!s.run?.[T.id] : T.scene == null || (s.trk?.[T.id] || 0) > 0 || heroes(s, T.scene).length > 0;

/* ---------- whose turn: init is [key, number], one key per hero and one per kind of enemy (g-<monster>) ---------- */
export const many = (n, c) => c === 1 ? n : /wolf$/i.test(n) ? n.slice(0, -1) + 'ves' : /man$/.test(n) ? n.slice(0, -2) + 'en' : /[^aeiou]y$/i.test(n) ? n.slice(0, -1) + 'ies' : /(s|x|z|ch|sh)$/i.test(n) ? n + 'es' : n + 's';
export const keyOf = t => t.k === 'foe' ? 'g-' + t.d : t.of || t.id;
export const kin = (s, k) => k?.startsWith('g-') ? toks(s).filter(t => t.k === 'foe' && 'g-' + t.d === k) : [tok(s, k)].filter(Boolean);
export const turnOf = s => s.turn ?? (s.cur && tok(s, s.cur) ? keyOf(tok(s, s.cur)) : null);
// who in this entry still gets to act
export const live = (s, k) => kin(s, k).filter(t => t.k !== 'foe' || (!t.hid && !waiting(s, t) && !alone(s, t) && t.act !== s.round));
const inits = s => { const on = new Set(), l = []; for (const [id, n] of s.init || []) { const t = tok(s, id), k = t ? keyOf(t) : id; if ((t || id.startsWith('g-')) && !on.has(k)) { on.add(k); l.push([k, n]); } } return l; };
const sorted = l => l.sort((a, b) => b[1] - a[1] || a[0].startsWith('g-') - b[0].startsWith('g-'));
export const asking = s => s.ask ?? (s.round === 1 && !s.wave && s.phase === 'heroes' && !s.init);
export const rows = s => inits(s).map(([k, n]) => ({ k, n, l: kin(s, k) })).filter(q => q.l.length);
// this turn and the ones after it, for the TV and the Next button
export function ahead(s) { const l = rows(s), i = l.findIndex(q => q.k === turnOf(s)), r = i < 0 ? l : [...l.slice(i), ...l.slice(0, i)]; return r.filter((q, j) => (i >= 0 && !j) || q.l.some(t => t.k !== 'foe' || (!t.hid && !waiting(s, t) && !alone(s, t)))); }
const dexRoll = o => d20().r + Math.floor(((o?.ab?.[1] ?? 10) - 10) / 2);
export function join(d, id) { const t = tok(d, id); if (!t || t.of || t.k === 'obj') return; const k = keyOf(t); if (asking(d)) { if (t.k === 'foe') (d.ini ||= {})[k] ??= dexRoll(def(d, t)); } else if (d.order === 'init' && d.init && !inits(d).some(q => q[0] === k)) d.init = sorted([...inits(d), [k, d.ini?.[k] ?? dexRoll(def(d, t))]]); }
// open the page where rolls are typed in. Enemies roll now, one number per kind, the first wave too.
export function ask(d) { d.ask = true; d.ini = {}; d.iniP = {}; const mon = D(d).mon; for (const t of toks(d)) if (t.k === 'foe') d.ini[keyOf(t)] ??= dexRoll(def(d, t)); if (!d.wave && D(d).enc.waves?.[0]) for (const id of Object.keys(D(d).enc.waves[0].foes || {})) d.ini['g-' + id] ??= dexRoll(mon[id]); }
export const players = s => toks(s).filter(t => (t.k === 'hero' || t.k === 'pal') && !t.of);
export function start(d, { sides, m = 0 } = {}) {
  const ini = d.ini || {}, W = D(d).enc.waves || []; d.ask = false; if (d.scene === 'title') d.scene = m; for (const t of toks(d)) if (t.act === d.round) delete d.tok[t.id].act;
  if (sides) Object.assign(d, { order: 'sides', phase: 'heroes', init: null, cur: null, turn: null });
  else { const l = {}; for (const t of [...players(d), ...toks(d).filter(t => t.k === 'foe')]) l[keyOf(t)] ??= ini[keyOf(t)] ?? dexRoll(def(d, t)); Object.assign(d, { order: 'init', phase: 'init', init: sorted(Object.entries(l)) }); }
  if (!d.wave && W.length && !W[0].hold) sendWave(d, 0);
  d.ini = null; d.iniP = null; if (sides) return stand(d);
  const first = rows(d).find(q => live(d, q.k).length); if (first) turn(d, first.k);
}
export function rollInit(d) { ask(d); start(d, { m: d.scene }); }
export function setInit(d, k, n) { d.init = sorted(inits(d).map(q => q[0] === k ? [k, n] : q)); }
const cue = (d, id) => { delete d.aim; d.cur = id || null; const t = id && tok(d, id); if (t && d.set?.follow && d.scene !== 'title') d.scene = t.m; };
export function turn(d, k, again) { if (again) for (const t of kin(d, k)) delete d.tok[t.id].act; d.turn = k; const l = live(d, k); cue(d, (l.find(t => t.m === d.scene) || l[0])?.id); stand(d); recharge(d, l.filter(t => t.k === 'foe').map(t => t.id)); }
export const myTurn = (s, t) => s.order === 'init' ? turnOf(s) === keyOf(t) && (t.k !== 'foe' || t.act !== s.round) : t.k === 'foe' && s.phase === 'foes' && t.act !== s.round;
// the enemies that still have to play in this turn
export const toPlay = s => s.order === 'init' ? live(s, turnOf(s)).filter(t => t.k === 'foe') : s.phase === 'foes' ? queue(s) : [];

/* ---------- the clock of the game ---------- */
const zones = (s, m) => (D(s).enc.scenes[m]?.zones || []).filter(z => !(z.off && s.tok?.['o-' + z.off]?.off));
const onNow = (z, r) => !z.when || z.when === 'every' || (z.when === 'even') === (r % 2 === 0);
export const hot = (s, m) => zones(s, m).map(z => ({ ...z, live: onNow(z, s.round) }));
// standing in something nasty, or being watched, when the heroes' turn ends
function ground(d) {
  D(d).enc.scenes.forEach((_, m) => { const hs = heroes(d, m).filter(h => !h.tag?.Down);
    for (const z of zones(d, m)) if (z.dmg && onNow(z, d.round)) for (const h of hs) if (hits(h.x, h.y, 1, 1, [z.x, z.y, z.w, z.h])) { const r = roll(z.dmg); say(d, `${z.n} hits ${name(d, h)} for ${r.tot}.`); land(d, h.id, r.tot, z.type); }
    for (const f of toks(d, m)) { const A = f.k === 'foe' && !f.hid && def(d, f).aura; if (!A || (A.track && A.until && (d.trk?.[A.track] || 0) >= A.until)) continue; for (const h of hs) if (feet(d, f, h) <= A.ft && !d.seen?.[h.id]) { (d.seen ||= {})[h.id] = true; say(d, `${name(d, h)} is in ${A.n}. ${A.t}`, { b: A.track ? ['Failed', `trk:${A.track},1`] : undefined }); } } });
  delete d.seen;
}
function turnZones(d) {
  D(d).enc.scenes.forEach((_, m) => { for (const z of zones(d, m)) { if (z.kind !== 'spin' && z.kind !== 'push') continue; const cx = z.x + z.w / 2, cy = z.y + z.h / 2, on = toks(d, m).filter(t => { const [a, b] = mid(d, t); return t.k !== 'obj' && !t.on && (z.kind === 'spin' ? Math.hypot(a - cx, b - cy) <= z.w / 2 : a > z.x && a < z.x + z.w && b > z.y && b < z.y + z.h); }); if (!on.length) continue;
    const away = on.map(t => { const q = d.tok[t.id]; delete d.tok[t.id]; return [t, q]; }); for (const [t, q] of away) { const [w, h] = dim(d, { ...t }), [a, b] = [t.x + w / 2, t.y + h / 2]; let x, y; if (z.kind === 'spin') { const r = (z.deg || 45) * Math.PI / 180; x = Math.round(cx + (a - cx) * Math.cos(r) - (b - cy) * Math.sin(r) - w / 2); y = Math.round(cy + (a - cx) * Math.sin(r) + (b - cy) * Math.cos(r) - h / 2); } else { x = t.x + (z.dx || 0); y = t.y + (z.dy || 0); } const M = mapOf(d, m); [x, y] = place(d, m, Math.max(0, Math.min(M.w - w, x)), Math.max(0, Math.min(M.h - h, y)), w, h); d.tok[t.id] = { ...q, x, y }; }
    say(d, `${z.n} moves ${on.map(t => name(d, t)).join(', ')}.`); } });
}
function newRound(d) {
  d.round = (d.round || 1) + 1;
  for (const T of D(d).enc.track || []) {
    const v = d.trk?.[T.id] ?? T.v ?? 0; if (T.idle && !d.run?.[T.id]) continue;
    if (T.roll) { const by = T.by && tok(d, 'o-' + T.by); if (T.by && (!by || by.tag?.Down)) { say(d, `No ${T.n} this round.`, { gm: 1 }); continue; } if (v >= T.max) continue; const help = d.help?.[T.id], r = roll(T.roll), r2 = help ? roll(T.roll) : r, best = r2.tot > r.tot ? r2 : r, add = +(String(T.bands || '0:1').split(',').map(q => q.trim().split(':').map(Number)).sort((a, b) => b[0] - a[0]).find(q => best.tot >= q[0])?.[1] || 0); say(d, `${T.n}: ${T.roll} = ${help ? `${r.tot} and ${r2.tot}, keeps ` : ''}${best.tot}. ${add ? sg(add) + (T.unit || '') : 'No change'}.`); track(d, T.id, v + add); if (help) delete d.help[T.id]; }
    else if (T.add) { track(d, T.id, v + +T.add); if (d.trk[T.id] !== v) say(d, `${T.n}: ${d.trk[T.id]}${T.unit || ''}.`); }
  }
  turnZones(d);
  const W = D(d).enc.waves || [], w = d.wave || 0, left = toks(d).filter(t => t.k === 'foe' && !t.hid && !waiting(d, t) && !alone(d, t)).length;
  if (w && w < W.length && left <= (D(d).enc.autoLeft ?? 0)) { if (waveAuto(d, w)) sendWave(d, w); else if (!d.done?.['hold' + w]) { (d.done ||= {})['hold' + w] = true; say(d, `Quiet for now. Wave ${w + 1} waits for you to send it.`, { gm: 1 }); } }
}
const stand = d => { d.from = Object.fromEntries(toks(d).filter(t => t.k !== 'obj').map(t => [t.id, [t.x, t.y]])); };
export function next(d) {
  if (d.order === 'init') {
    d.init = inits(d); if (!d.init.length) return; const was = turnOf(d); let i = d.init.findIndex(q => q[0] === was), n = 0; for (const t of kin(d, was)) d.tok[t.id].act = d.round;
    do { i++; n++; if (i >= d.init.length) { i = 0; ground(d); newRound(d); } } while (!live(d, d.init[i][0]).length && n <= d.init.length);
    return turn(d, d.init[i][0]);
  }
  if (d.phase !== 'foes') { ground(d); d.phase = 'foes'; stand(d); recharge(d, toks(d).filter(t => t.k === 'foe').map(t => t.id)); cue(d, queue(d).find(t => t.m === d.scene)?.id || queue(d)[0]?.id); }
  else { newRound(d); d.phase = 'heroes'; d.cur = null; stand(d); }
}
// one piece is finished. The next of its kind goes, then the next in the order.
export function done(d, id) { const t = tok(d, id); if (t) d.tok[id].act = d.round; if (d.order === 'init') { const k = turnOf(d); if (t && keyOf(t) !== k) return; const l = k?.startsWith('g-') ? live(d, k) : []; return l.length ? cue(d, (l.find(q => q.m === t?.m) || l[0]).id) : next(d); } const q = queue(d); cue(d, (q.find(x => t && x.d === t.d && x.m === t.m) || q.find(x => x.m === (t?.m ?? d.scene)) || q[0])?.id); }
// let one enemy play itself: walk to the nearest thing it cares about, then its best move
export function play(d, id) {
  const f = tok(d, id); if (!f) return; const o = def(d, f), g = goal(d), hs = against(d, f); if (has(f, ['Stunned', 'Paralyzed'])) { say(d, `${name(d, f)} cannot act and loses its turn.`); return done(d, id); }
  const at = o.act.map((a, i) => ({ ...a, i })), hit = at.filter(a => a.hit != null && (!a.k || a.k === 'Action') && ready(d, f, a.i)), melee = hit.find(a => a.reach), far = hit.find(a => a.rng), wide = at.find(a => a.dc && a.dmg && (!a.k || a.k === 'Action') && ready(d, f, a.i)), G = g && g.m === f.m && g.hp > 0 ? [g] : [], ai = o.ai || (G.length ? 'goal' : 'heroes');
  const by = () => hs.filter(h => feet(d, tok(d, id), h) <= (melee?.reach || 5)), aims = ai === 'heroes' ? hs : ai === 'any' ? [...G, ...hs] : G.length ? G : hs, held = ai === 'goal' && o.ai !== 'goal' ? by().length : 0;
  if (aims.length && !held && !has(f, ['Grappled', 'Restrained'])) { const [x, y] = walk(d, f, aims, melee ? melee.reach : Math.min(60, far?.rng || 5)); go(d, id, x, y); }
  if (f.tag?.Prone) { delete d.tok[id].tag.Prone; say(d, `${name(d, f)} gets up.`, quiet(d, f)); } // standing took half its walk
  const me = () => tok(d, id), sm = at.find(a => a.summon && ready(d, f, a.i) && d.round % 2 === 0); if (sm) summon(d, id, sm.i);
  const side = at.find(a => a.k === 'Bonus action' && a.dc && ready(d, f, a.i)); if (side) { const h = hs.filter(q => feet(d, me(), q) <= (side.rng || side.reach || 5) && feet(d, me(), q) > 5)[0]; if (h) burst(d, id, side.i, [h.id]); }
  // an area is not wasted on one hero it could hit instead
  if (wide) { const l = inArea(d, me(), wide); if (l.length > 1 || (l.length && !hs.some(h => feet(d, me(), h) <= (melee?.reach || 0)))) { burst(d, id, wide.i, l); return done(d, id); } }
  for (let k = usedNow(d, f); k < swings(d, f) && d.tok[id]; k++) { const m = me(), near = [...(o.ai === 'goal' && G.length && feet(d, m, G[0]) <= (melee?.reach || 0) ? [] : hs), ...G].filter(t => d.tok[t.id] && d.tok[t.id].hp > 0); const a = melee && near.some(t => feet(d, m, t) <= melee.reach) ? melee : far; if (!a) break; const t = near.filter(q => feet(d, m, q) <= (a === melee ? a.reach : a.rng)).sort((p, q) => feet(d, m, p) - feet(d, m, q))[0]; if (!t) break; attack(d, id, a.i, t.id); }
  done(d, id);
}
export function summon(d, id, i) { const f = tok(d, id), a = def(d, f).act[i], n = addFoe(d, a.summon, f.m, f.x, f.y); if (n) { d.tok[n].act = d.round; say(d, `${name(d, f)}: ${a.n}. ${name(d, tok(d, n))} appears.`); } spend(d, id, i); }

/* ---------- starting ---------- */
export function build(enc, lib) {
  const mon = {}, maps = {}, hero = {}, add = id => { const m = lib.mon[id]; if (!m || mon[id]) return; mon[id] = m; for (const a of m.act || []) if (a.summon) add(a.summon); };
  for (const c of enc.scenes || []) { if (lib.map[c.map]) maps[c.map] = lib.map[c.map]; (c.foes || []).forEach(f => add(f.m)); } for (const w of enc.waves || []) Object.keys(w.foes || {}).forEach(add); for (const h of enc.heroes || []) if (lib.hero[h]) { hero[h] = lib.hero[h]; for (const v of [hero[h], ...Object.values(hero[h].lv || {})]) if (v.pal) add(v.pal); }
  return { enc, mon, maps, hero };
}
export function newGame(enc, lib) {
  const e = build(enc, lib), d = { v: 1, enc: enc.id, def: JSON.stringify(e), scene: 'title', round: 1, phase: 'heroes', level: enc.level || 1, order: enc.order || 'sides', tok: {}, trk: {}, auto: !!enc.auto, set: { hideRolls: !!enc.hideRolls } };
  (enc.heroes || []).filter(h => e.hero[h]).forEach((h, i) => addHero(d, h, 0, i));
  (enc.scenes || []).forEach((c, m) => { for (const o of c.objs || []) addObj(d, o, m); for (const f of c.foes || []) addFoe(d, f.m, m, f.x, f.y, { ...(f.hid ? { hid: true } : {}), ...(f.pal ? { k: 'pal' } : {}), ...(f.nm ? { nm: f.nm } : {}) }); if (c.fog) { const M = mapOf(d, m); (d.fog ||= {})['m' + m] = '1'.repeat(M.w * M.h); } });
  for (const T of enc.track || []) d.trk[T.id] = T.v || 0; pals(d); stand(d); if (enc.order === 'init') ask(d); else { d.ask = false; delete d.ini; } return d;
}
// bring something new to a game that is already running
// m is the map the GM is looking at. A new map does not go up on the TV; its number comes back.
export function bring(d, lib, { mon, hero, map }, m = d.scene === 'title' ? 0 : d.scene) { const g = JSON.parse(d.def), n = build({ heroes: hero ? [hero] : [], scenes: [{ map, foes: mon ? [{ m: mon }] : [] }] }, lib); for (const k of ['mon', 'maps', 'hero']) g[k] = { ...n[k], ...g[k] }; if (map) g.enc.scenes = [...g.enc.scenes, { map }]; d.def = JSON.stringify(g); if (hero) { addHero(d, hero, m, heroes(d).length); pals(d); } return g.enc.scenes.length - 1; }
export function party(d, ids, m) { for (const id of ids) { const t = tok(d, id); if (!t) continue; if (t.m !== m) send(d, id, m); for (const p of toks(d)) if (p.of === id && p.m !== m) send(d, p.id, m); } }
export function deathSave(d, id) { const t = d.tok[id], q = d20(), nm = name(d, { id, ...t }); if (!t?.tag?.Down) return; const s = t.ds ||= {}; if (q.r === 20) { t.hp = 1; delete t.tag.Down; return say(d, `${nm}, death save: 20! Back up with 1 HP.`); } if (q.r >= 10) s.s = Math.min(3, (s.s || 0) + 1); else s.f = Math.min(3, (s.f || 0) + (q.r === 1 ? 2 : 1)); say(d, `${nm}, death save: ${q.r}. ${s.s || 0} saved, ${s.f || 0} failed.${s.s >= 3 ? ' Stable!' : s.f >= 3 ? ' That is three fails.' : ''}`); }
export function restart(d, kind) { for (const t of heroes(d)) { const o = def(d, t), q = d.tok[t.id]; for (const u of o.us || []) if (kind === 'long' || u.rest === 'short') delete q.us?.[u.id]; if (kind === 'long') { q.hp = q.max; delete q.tag; } } say(d, kind === 'long' ? 'Long rest: everyone is healed and has everything back.' : 'Short rest: short-rest powers are back.'); }
export { cap };
