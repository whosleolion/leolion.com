// Headless check of the battle: a GM phone and a TV sharing a stand-in database.
// NODE_PATH=$(npm root -g) node tools/christmas26/playtest.mjs [screenshot folder]
import { createRequire } from 'node:module'; import assert from 'node:assert';
import { start } from '../convoy/mock-rtdb.mjs';
const { chromium, devices } = createRequire(import.meta.url)('playwright'), out = process.argv[2], port = 9126;
const srv = await start(port), b = await chromium.launch(), url = p => `http://localhost:${port}/christmas26/${p}/?db=http://localhost:${port}`, errs = [];
const tv = await b.newPage({ viewport: { width: 1920, height: 1080 } }), gm = await (await b.newContext({ ...devices['iPhone 14'], deviceScaleFactor: 1 })).newPage();
for (const p of [tv, gm]) p.setDefaultTimeout(5000), p.on('pageerror', e => errs.push(e.message));
const shot = (p, n) => out && p.screenshot({ path: `${out}/${n}.png` }), wait = ms => tv.waitForTimeout(ms);
const st = async () => (await fetch(`http://localhost:${port}/convoy/xmas26.json`)).json(), tap = s => gm.locator(s).first().click(), a = k => tap(`[data-a="${k}"]`);
await tv.goto(url('battle')); await gm.goto(url('gm')); await gm.waitForSelector('#start:visible'); await shot(gm, 'g-setup');
for (const c of ['white', 'ice-blue', 'brown', 'silver']) await tap(`[data-w="${c}"]`);
await tap('#start'); await wait(500); await shot(tv, 't-title');
assert.equal(Object.values((await st()).tok).filter(t => t.k === 'hero').length, 4);
await a('auto'); await a('wave:0'); await wait(900); await shot(tv, 't-splash'); await wait(3300); assert.equal(await tv.locator('.tks>g').count(), 4 + 3 + 1 + 5); await shot(tv, 't-wave1');
// drag Red two squares right and check the TV
const g = await gm.locator('[data-id="red"]').boundingBox(), cell = (await gm.locator('#b').boundingBox()).width / 24, was = (await st()).tok.red.x;
const cx = g.x + g.width / 2, cy = g.y + g.height / 2; await gm.mouse.move(cx, cy); await gm.mouse.down(); await gm.mouse.move(cx - cell, cy, { steps: 4 }); await gm.mouse.move(cx - 2 * cell, cy, { steps: 4 }); await gm.mouse.up(); await wait(700);
assert.equal((await st()).tok.red.x, was - 2); assert.match(await tv.locator('[data-id="red"]').getAttribute('style'), new RegExp(`translate\\(${(was - 2 + .5) * 100}px`));
await gm.evaluate(() => document.querySelector('#mw').scrollTo(0, 0)); await gm.locator('#b').click({ position: { x: cell * 3.5, y: cell * 6.5 } }); await wait(400); let r = (await st()).tok.red; assert.deepEqual([r.x, r.y], [3, 6]);
await tap('#un'); await wait(200); assert.equal((await st()).tok.red.x, was - 2);
for (let i = 0; i < 4; i++) { await a('phase'); await a('run'); await wait(150); await a('phase'); } await wait(900); await shot(tv, 't-fight'); await shot(gm, 'g-fight');
assert.equal((await st()).round, 5); assert.ok((await st()).clone.hp < 125); const rp = (await st()).repair.p; assert.ok(rp >= 12 && rp <= 40);
await a('tab:Foes'); const foe = Object.entries((await st()).tok).find(([, t]) => t.t === 'prickler'); await a('sel:' + foe[0]); await gm.locator('#sel').scrollIntoViewIfNeeded(); await shot(gm, 'g-foe');
await gm.fill('#dn', '99'); await tap('#df .go'); await wait(200); assert.ok(!(await st()).tok[foe[0]]); await tap('#un'); await wait(200); assert.ok((await st()).tok[foe[0]]);
await a('scene:machine'); await gm.locator('[data-a="scene:sleigh"]').click(); await gm.locator('[data-id="blue"]').click(); await a('go:blue'); await a('scene:machine'); await a('tab:Goals'); await wait(700); await a('off:gears'); await a('alarm:1'); await a('alarm:1'); await wait(3900); await shot(tv, 't-machine'); await gm.evaluate(() => scrollTo(0, 0)); await shot(gm, 'g-machine');
await a('alarm:1'); await a('phase'); await a('run'); await wait(200); let s = await st(); assert.ok(s.tok.f1.x !== 13 || s.tok.f1.y !== 5); assert.equal(s.off.gears, true);
await a('tab:Setup'); await gm.fill('#bn2', 'Test Boss'); await a('name');
await a('tab:Goals'); await a('off:boiler'); await a('tab:Waves'); await a('wave:4'); await wait(4300); await shot(tv, 't-boss'); s = await st(); assert.equal(Object.values(s.tok).find(t => t.t === 'boss').max, 120);
await a('tab:Stats'); await gm.evaluate(() => document.querySelector('#tabs').scrollIntoView()); await shot(gm, 'g-stats'); await a('tab:Waves'); await gm.evaluate(() => document.querySelector('#tabs').scrollIntoView()); await shot(gm, 'g-waves');
// repair passes 50%: level 5
await a('tab:Goals'); for (let i = 0; i < 5; i++) { await a('rep:10'); await wait(60); } s = await st(); assert.equal(s.level, 5); assert.equal(s.clone.max, 200); assert.equal(Object.values(s.tok).find(t => t.t === 'boss').max, 120); await wait(500); await shot(tv, 't-level'); await gm.evaluate(() => document.querySelector('#tabs').scrollIntoView()); await shot(gm, 'g-goals'); for (let i = 0; i < 4; i++) { await a('rep:10'); await wait(60); } assert.equal((await st()).repair.p, 100);
// auto waves: clear the map after wave 1 and the next one comes with Next round; sprouting on even rounds
const base = `http://localhost:${port}/convoy/xmas26.json`, cur = await st(); for (const k in cur.tok) if (cur.tok[k].k === 'foe' && cur.tok[k].m === 'sleigh') delete cur.tok[k];
await fetch(base, { method: 'PUT', body: JSON.stringify({ ...cur, off: {}, wave: 1, phase: 'foes', round: 3, scene: 'sleigh', auto: true }) }); await wait(300); await a('phase'); await wait(200); s = await st(); assert.equal(s.wave, 2); assert.equal(Object.values(s.tok).filter(t => t.t === 'imp').length, 4);
await a('tab:Waves'); await a('spawn:fright'); await wait(100); const pr = async () => Object.values((await st()).tok).filter(t => t.t === 'prickler').length, n0 = await pr(); await a('phase'); await a('run'); await wait(200); assert.equal(await pr(), n0 + 1); await a('surprise'); await wait(200); assert.ok(Object.keys((await st()).tok).length > 14);
await gm.reload(); await gm.waitForSelector('#play:visible'); assert.equal(await gm.evaluate(() => document.documentElement.scrollWidth), 390); await a('tab:Help'); await shot(gm, 'g-help');
// the GM plays one enemy: it is picked first, moved, attacks who the GM taps, then the next one is up
{ const g = await st(), P = (x, y, no) => ({ k: 'foe', t: 'prickler', l: 1, no, m: 'sleigh', x, y, hp: 11, max: 11 }); g.tok = Object.fromEntries(Object.entries(g.tok).filter(([, t]) => t.k !== 'foe')); Object.assign(g.tok.red, { x: 8, y: 6 }); Object.assign(g, { scene: 'sleigh', phase: 'heroes', round: 5, off: null, auto: false, tok: { ...g.tok, p1: P(7, 5, 1), p2: P(20, 5, 2), p3: P(9, 5, 3), z: { ...P(18, 4, 1), t: 'boss' } } });
  await fetch(base, { method: 'PUT', body: JSON.stringify(g) }); await wait(250); await a('phase'); await wait(500); assert.equal((await st()).cur, 'p1'); assert.ok(await gm.locator('.hl rect').count() > 20); await gm.evaluate(() => scrollTo(0, 0)); await shot(gm, 'g-turn'); await shot(tv, 't-turn');
  await a('hero:p1,red'); await wait(150); assert.match(await gm.locator('#log').innerText(), /Prickler 1 attacks Red: d20 \d+ \+ 4 = \d+ vs AC \d+\. .*(Miss|Hit for \d+|miss\.|Critical)/); assert.match(await tv.locator('#roll').innerText(), /Prickler 1 attacks Red/); { const b = gm.locator('#log button'); assert.match(await b.innerText(), /Make it a (miss|hit)/); await b.click(); await wait(100); assert.match(await gm.locator('#log').innerText(), /Changed to a (miss|hit)/); } let s = await st(); assert.equal(s.tok.p1.act, 5); assert.equal(s.cur, 'p2'); assert.deepEqual([s.tok.p2.x, s.tok.p2.y], [20, 5]);
  await a('done:p2'); await wait(100); const h0 = (await st()).clone.hp; await a('tank:p3'); await wait(100); assert.ok((await st()).clone.hp <= h0); assert.match(await gm.locator('#log').innerText(), /attacks the tank: d20 \d+ \+ 4 = \d+ vs AC 15/); assert.equal((await st()).cur, 'z');
  const tg = v => fetch(base, { method: 'PATCH', body: JSON.stringify({ 'tok/red/tag': v }) }); await tg({ Prone: true }); await wait(250); assert.match(await gm.locator('[data-a="hero:z,red"]').innerText(), /advantage/); assert.match(await tv.locator('[data-id="red"]').innerHTML(), /Prone/); await shot(tv, 't-roll'); await shot(gm, 'g-roll'); await tg(null); await a('tag:z,Scared'); await wait(100); assert.ok((await st()).tok.z.tag.Scared); await a('tag:z,Scared');
  await a('verb:fire'); await a('hero:z,gold'); await wait(50); const nf = +(await gm.locator('[data-a="breath:z"]').innerText()).match(/\d+/)[0]; assert.ok(nf >= 1); await a('verb:fire');
  await a('pass:z'); await wait(80); assert.equal((await st()).tok.z.pass, 1); await a('tab:Dice'); await a('dice:20'); assert.match(await gm.locator('#log').innerText(), /d20: \d+/); await a('verb:chain'); await a('hero:z,green'); await wait(100); assert.match(await gm.locator('#log').innerText(), /chain at Green/); await shot(gm, 'g-boss'); await a('hero:z,green'); await wait(100); assert.ok((await st()).tok.z.act !== 5); await a('hero:z,green'); await wait(100); assert.equal((await st()).tok.z.act, 5); assert.ok(!(await st()).cur); await a('phase'); await wait(100); assert.equal((await st()).round, 6); }
// the machine by the book: a dead core throws out whoever stays; the boss breathes on even rounds; gifts open
const put = async x => { await fetch(base, { method: 'PUT', body: JSON.stringify(x) }); await wait(250); }, G = await st(); G.tok = Object.fromEntries(Object.entries(G.tok).filter(([, t]) => t.k !== 'foe')); Object.assign(G, { scene: 'sleigh', phase: 'heroes', round: 4, off: null, blow: null, auto: false, wave: 5, alarm: 0 });
Object.assign(G.tok.blue, { m: 'machine', x: 8, y: 6 }); G.tok.b = { k: 'foe', t: 'boss', l: 2, no: 1, m: 'sleigh', x: 6, y: 4, hp: 200, max: 200 }; G.tok.g9 = { k: 'gift', m: 'sleigh', x: 20, y: 4 }; await put(G);
await a('tab:Goals'); await a('off:core'); await a('phase'); await wait(150); assert.match(await gm.locator('#log').innerText(), /vent burns Blue/); await a('run'); await wait(150); assert.match(await gm.locator('#log').innerText(), /breathes fire/); await shot(gm, 'g-log');
await a('phase'); await a('phase'); await a('phase'); await wait(200); s = await st(); assert.equal(s.tok.blue.m, 'sleigh'); assert.ok(!s.blow); assert.equal(s.round, 6);
await a('tab:Foes'); const hp0 = s.tok.b.hp; await a('hurt:b,10'); await wait(150); assert.equal((await st()).tok.b.hp, hp0 - 5);
// art: both maps and every piece have a picture that loads
for (const m of ['sleigh', 'machine']) { await a('scene:' + m); await wait(900); await shot(tv, 'p-' + m); const im = await tv.locator('#b image').evaluateAll(e => Promise.all(e.map(i => fetch(i.getAttribute('href')).then(r => r.ok)))); assert.ok(im.length && im.every(Boolean)); }
assert.deepEqual(errs, []); console.log('ok'); await b.close(); srv.closeAllConnections?.(); srv.close();
