// Rules check, no browser: node tools/ur/test-core.mjs
import assert from 'node:assert'; import fs from 'node:fs'; import * as K from '../../src/ur/js/core.js'; import { applyUpdates } from '../../src/building/convoy/js/core.js';
const P = n => JSON.parse(fs.readFileSync(new URL(`../../src/ur/packs/${n}.json`, import.meta.url))), lib = { mon: {}, map: {}, hero: {}, enc: {} }; for (const p of [P('srd'), P('christmas')]) for (const k in lib) for (const o of p[k]) lib[k][o.id] = o;
assert.equal(K.count('h/2', 5), 3); assert.equal(K.count('25*max(5,h)', 3), 125); assert.equal(K.count('h+1', 4), 5); assert.equal(K.count('(h-1)*2', 4), 6);
for (let i = 0; i < 200; i++) { const r = K.roll('2d6+3').tot; assert.ok(r >= 5 && r <= 15); }
let s = {}; const act = f => { const d = K.clone(s); K.begin(); f(d); K.flush(d); const r = applyUpdates(s, K.diff(s, d)); assert.ok(r.ok); s = JSON.parse(JSON.stringify(r.state)); const ps = Object.keys(K.diff({}, {})); return ps; };
const strip = o => K.isO(o) ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, strip(v)]).filter(([, v]) => v != null && !(K.isO(v) && !Object.keys(v).length))) : o;
{ const a = { x: { y: 1, z: { q: 2 } }, l: [1] }, b = { x: { z: { q: 3, r: { s: 1 } } }, l: [1, 2], n: 5 }, u = K.diff(a, b); assert.deepEqual(strip(applyUpdates(a, u).state), b); const ks = Object.keys(u); for (const p of ks) for (const q of ks) assert.ok(p === q || !q.startsWith(p + '/'), 'paths must not nest'); }
// Christmas from start to finish, enemies playing themselves
let wins = 0, errs = 0; const N = 40;
for (let g = 0; g < N; g++) {
  s = strip(K.newGame({ ...lib.enc['x-christmas'], heroes: lib.enc['x-christmas'].heroes.slice(0, 3 + g % 4) }, lib)); if (!g) { assert.equal(K.toks(s).filter(t => t.k === 'foe').length, 2); assert.equal(s.tok['o-tank'].max, 125); }
  act(d => { d.scene = 0; K.sendWave(d, 0); }); let r = 0;
  for (; r < 40; r++) {
    for (const h of K.heroes(s)) { const f = K.toks(s, 0).filter(t => t.k === 'foe').sort((a, b) => K.feet(s, h, a) - K.feet(s, h, b))[0]; if (f && K.feet(s, h, f) < 45 && Math.random() < .65) act(d => K.harm(d, f.id, Math.round((s.level === 5 ? 15 : 8) * (.6 + Math.random() * .9)), '')); }
    act(d => K.next(d)); assert.equal(s.phase, 'foes'); let q, n = 0; while ((q = K.queue(s)[0]) && n++ < 80) { act(d => K.play(d, q.id)); const seen = new Set(); for (const t of K.toks(s).filter(t => t.k !== 'obj')) { const [w] = K.dim(s, t); for (let i = 0; i < w * w; i++) { const k = [t.m, t.x + i % w, t.y + Math.floor(i / w)].join(); assert.ok(!seen.has(k) || t.tag?.Down || K.heroes(s).some(h => h.tag?.Down), 'two pieces on a square ' + k); seen.add(k); } } } assert.ok(n < 80);
    for (const [id, l] of Object.entries(s.log)) if (l.b && /^fail/.test(l.b[1])) act(d => { const [f, i, h, v] = l.b[1].slice(5).split(','); K.settle(d, f, +i, h, v, true); delete d.log[id].b; });
    act(d => K.next(d)); assert.equal(s.phase, 'heroes'); if (s.wave < 5 && K.toks(s, 0).filter(t => t.k === 'foe').length <= 2 && s.done?.['hold' + s.wave]) act(d => K.sendWave(d, s.wave));
    if (s.tok['o-tank'].hp <= 0) break; if (s.trk.repair >= 100 || (s.wave === 5 && !K.toks(s, 0).some(t => t.k === 'foe'))) { wins++; break; }
  }
}
console.log(`christmas: ${wins} of ${N} won`);
// switches, level, loot, zones, saves
s = strip(K.newGame(lib.enc['x-christmas'], lib)); act(d => { K.addFoe(d, 'x-boss', 0, 4, 4); }); const boss = K.toks(s).find(t => t.d === 'x-boss'); assert.ok(boss.tag.Shielded); assert.equal(boss.max, 240); act(d => K.harm(d, boss.id, 20)); assert.equal(s.tok[boss.id].hp, 230); act(d => K.flip(d, 'o-gears')); assert.ok(!s.tok[boss.id].tag); act(d => K.harm(d, boss.id, 20)); assert.equal(s.tok[boss.id].hp, 210);
act(d => K.flip(d, 'o-core')); assert.equal(K.swings(s, K.tok(s, boss.id)), 1); assert.ok(s.run.collapse); act(d => K.track(d, 'repair', 55)); assert.equal(s.level, 5); assert.equal(s.tok['o-tank'].max, 320); assert.equal(s.tok['h-x-red'].max, lib.hero['x-red'].lv[5].hp); act(d => K.openLoot(d, 'o-gift1')); assert.ok(!s.tok['o-gift1']);
act(d => { d.round = 2; Object.assign(d.tok['h-x-blue'], { m: 1, x: 8, y: 6 }); K.next(d); }); assert.ok(s.tok['h-x-blue'].hp < s.tok['h-x-blue'].max, 'vent'); assert.ok(Object.values(s.log).some(l => /hot vent/i.test(l.t)));
// a completely different fight, with initiative and a dragon
const enc = { id: 't', n: 'Lair', level: 5, order: 'init', heroes: ['x-red', 'x-gold'], scenes: [{ map: 'plain-stone', foes: [{ m: 'srd-adult-red-dragon', x: 3, y: 3 }, { m: 'srd-goblin-warrior', x: 18, y: 3, hid: 1 }], fog: 1 }] };
s = strip(K.newGame(enc, lib)); assert.equal(s.fog.m0.length, 24 * 14); act(d => { d.scene = 0; K.rollInit(d); }); assert.equal(s.init.length, 4); const dr = K.toks(s).find(t => t.d === 'srd-adult-red-dragon'); act(d => K.burst(d, dr.id, 1, ['h-x-red'])); assert.ok(!K.ready(s, K.tok(s, dr.id), 1)); assert.ok(Object.values(s.log).some(l => l.b?.[0] === 'Failed'));
for (let i = 0; i < 60; i++) { const c = K.tok(s, s.cur); act(d => c?.k === 'foe' ? K.play(d, c.id) : K.next(d)); } assert.ok(s.round > 5);
act(d => K.harm(d, dr.id, 50, 'fire')); assert.equal(s.tok[dr.id].hp, s.tok[dr.id].max);
// every monster in the library can be put on a map and play a turn
for (const m of Object.values(lib.mon)) { s = strip(K.newGame({ id: 'q', n: 'q', level: 3, heroes: ['x-red', 'x-blue'], scenes: [{ map: 'plain-grass', foes: [{ m: m.id, x: 3, y: 3 }] }] }, lib)); act(d => { d.scene = 0; K.next(d); }); const q = K.queue(s)[0]; if (q) act(d => K.play(d, q.id)); }
console.log('ok', Object.keys(lib.mon).length, 'monsters each played a turn');
