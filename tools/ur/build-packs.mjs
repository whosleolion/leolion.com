// Writes src/ur/packs/*.json: the free SRD monsters, and Christmas Guardians turned into plain data.
// node tools/ur/build-packs.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import * as X from '../../src/christmas26/battle/rules.js';
const HERE = path.dirname(fileURLToPath(import.meta.url)), SRC = path.resolve(HERE, '../../src'), OUT = SRC + '/ur/packs/', read = f => fs.readFileSync(f, 'utf8'), write = (f, o) => fs.writeFileSync(OUT + f, typeof o === 'string' ? o : JSON.stringify(o));
const AB = ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma'], ab3 = ['str', 'dex', 'con', 'int', 'wis', 'cha'], mod = v => Math.floor((v - 10) / 2), squeeze = d => d.replace(/\s/g, ''), WORD = { two: 2, three: 3, four: 4, five: 5, six: 6 };
const clean = t => (t || '').replace(/[\u2013\u2014]/g, '-').trim();
/* ---------- SRD ---------- */
function action(a, k) {
  const t = clean(a.desc), o = { n: clean(a.name), t }; if (k) o.k = k;
  if (a.attack_bonus != null) o.hit = a.attack_bonus;
  const reach = t.match(/reach (\d+)/i), rng = t.match(/range (\d+)/i); if (o.hit != null || reach) o.reach = +(reach?.[1] || 0) || undefined; if (rng) o.rng = +rng[1];
  let d = (a.damage || []).filter(q => q.damage_dice).map(q => [squeeze(q.damage_dice), q.damage_type?.name?.toLowerCase() || '']);
  if (d.length > 1 && /, or \d+ \(/.test(t)) d = d.slice(0, 1); if (d.length > 1 && /if the attack roll had advantage/i.test(t)) d[d.length - 1].push('adv'); if (d.length) o.dmg = d;
  if (o.hit != null && !o.dmg) { const f = t.match(/Hit: (\d+)(?: \(([^)]+)\))? (\w+) damage/i); if (f) o.dmg = [[f[2] ? squeeze(f[2]) : f[1], f[3].toLowerCase()]]; }
  if (a.dc) { o.dc = a.dc.dc_value; o.ab = ab3.indexOf(a.dc.dc_type.index); if (a.dc.success_type === 'half') o.half = 1; }
  const area = t.match(/(\d+)-foot(?:-radius|-long)?[^.]{0,24}?(cone|emanation|sphere|line|cube|cylinder)/i); if (area) o.area = [area[2].toLowerCase(), +area[1]];
  const c = t.match(/has the (Prone|Stunned|Grappled|Restrained|Frightened|Blinded|Poisoned|Paralyzed|Charmed|Incapacitated) condition/); if (c) o.cond = c[1];
  if (/recharge/.test(a.usage?.type || '') && a.usage.min_value) o.rch = a.usage.min_value; else if (a.usage?.times) o.uses = a.usage.times;
  if (a.spellcasting?.spells) { const by = {}; for (const s of a.spellcasting.spells) { const u = s.usage?.type === 'per day' ? `${s.usage.times} a day each` : 'At will'; (by[u] ||= []).push(s.name); } o.t += ' ' + Object.entries(by).map(([u, l]) => `${u}: ${l.join(', ')}.`).join(' '); }
  return o;
}
const srd = JSON.parse(read(HERE + '/srd/2024-Monsters.json')).map(m => {
  const pro = p => (m.proficiencies || []).find(q => q.proficiency.index === p)?.value, scores = AB.map(k => m[k]), sp = Object.entries(m.speed || {}).filter(([, v]) => v && v !== true);
  const multi = (m.actions || []).find(a => /^Multiattack/i.test(a.name)), acts = [...(m.actions || []).filter(a => a !== multi).map(a => action(a)), ...(m.bonus_actions || []).map(a => action(a, 'Bonus action')), ...(m.reactions || []).map(a => action(a, 'Reaction')), ...(m.legendary_actions || []).map(a => action(a, 'Legendary'))];
  const o = { id: 'srd-' + m.index, n: clean(m.name), size: { Large: 2, Huge: 3, Gargantuan: 4 }[m.size] || 1, sz: m.size, type: m.type, cr: m.challenge_rating, ac: m.armor_class?.[0]?.value ?? 10, hp: m.hit_points, hd: squeeze(m.hit_points_roll || m.hit_dice || ''), sp: parseInt(m.speed?.walk) || Math.max(0, ...sp.map(([, v]) => parseInt(v) || 0)), sps: sp.map(([k, v]) => `${k === 'walk' ? '' : k + ' '}${String(v).replace('.', '')}`).join(', '),
    ab: scores, sv: ab3.map((k, i) => pro('saving-throw-' + k) ?? mod(scores[i])), act: acts };
  if (m.speed?.fly) o.fly = 1;
  for (const [k, q] of [['res', 'damage_resistances'], ['imm', 'damage_immunities'], ['vul', 'damage_vulnerabilities']]) if (m[q]?.length) o[k] = m[q].map(v => String(v).toLowerCase());
  if (m.condition_immunities?.length) o.cimm = m.condition_immunities.map(c => c.name);
  const sk = (m.proficiencies || []).filter(q => /^skill-/.test(q.proficiency.index)).map(q => `${q.proficiency.name.replace('Skill: ', '')} +${q.value}`); if (sk.length) o.sk = sk.join(', ');
  const se = Object.entries(m.senses || {}).map(([k, v]) => k === 'passive_perception' ? `passive Perception ${v}` : `${k.replace('_', ' ')} ${String(v).replace('.', '')}`); if (se.length) o.se = se.join(', '); if (m.languages) o.la = clean(m.languages);
  const tr = (m.special_abilities || []).map(a => [clean(a.name) + (a.usage?.times ? ` (${a.usage.times} a day)` : ''), clean(a.desc)]); if (tr.length) o.tr = tr;
  if (multi) { const t = clean(multi.desc), n = (multi.actions || []).reduce((q, a) => q + (+a.count || 0), 0) + (+multi.action_options?.choose || 0), w = t.match(/makes (two|three|four|five|six)/i); o.multi = (w && WORD[w[1].toLowerCase()]) || n || 2; o.mt = t; }
  return o;
}).sort((a, b) => a.n.localeCompare(b.n));
const fill = (c, w, h) => ({ w, h, iw: w, ox: 0, oy: 0, bg: c, cells: '.'.repeat(w * h) });
write('srd.json', { n: 'SRD', credit: 'Monsters: this work includes material from the System Reference Document 5.2.1 ("SRD 5.2.1") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.',
  mon: srd, map: [['Grass', '#7f9a5b'], ['Stone floor', '#7b8088'], ['Sand', '#d9b27c'], ['Snow', '#dfe8ee'], ['Night', '#2c3440']].map(([n, c]) => ({ id: 'plain-' + n.toLowerCase().split(' ')[0], n: 'Plain: ' + n, ...fill(c, 24, 14) })), hero: [], enc: [] });

/* ---------- Christmas ---------- */
const ART = '/christmas26/battle/art/', L = [1, 3, 5], dm = d => d[2] ? `${d[0]}d${d[1]}+${d[2]}` : `${d[0]}d${d[1]}`, NAMES = { prickler: 'Thorn', imp: 'Claw', fright: 'Spiked arm', fiend: 'Sand slam', guard: 'Tin fist', boss: 'Claw' }, TYPES = { prickler: 'piercing', imp: 'slashing', fright: 'piercing', fiend: 'bludgeoning', guard: 'bludgeoning', boss: 'slashing' };
const score = b => 10 + b * 2, mon = Object.entries(X.FOES).map(([k, F]) => {
  const at = i => {
    const sv = [F.sv[0], F.sv[1], F.sv[2], 0, F.sv[3], 0].map(v => v + (i === 2 ? 1 : 0)), act = [{ n: NAMES[k], t: 'A melee attack.', hit: F.hit[i], reach: 5, dmg: [[dm(F.dmg[i]), TYPES[k]]] }];
    if (F.sprout) act.push({ n: 'Sprout', t: 'A new Prickler grows next to it.', k: 'Bonus action', uses: 1, summon: 'x-prickler' });
    if (F.breath) { const [d, dc] = F.breath[i]; act.push({ n: 'Fire breath', t: 'A 30 ft cone of fire. It uses the whole turn.', dc, ab: 1, half: 1, dmg: [[d, 'fire']], area: ['cone', 30], every: 2 }, { n: 'Chain', t: 'Hooks one hero within 30 ft and drags them 10 ft closer.', k: 'Bonus action', dc, ab: 0, rng: 30, pull: 10, uses1: 1 }, { n: 'Pass a failed save', t: 'It chooses to pass a save it just failed.', k: 'Reaction', uses: 2 }); }
    const tr = F.tr.filter(t => !/Sprout|double|half damage|Twice per/.test(t)).map(t => ['', t]); if (F.spine) tr.unshift(['Spines', `Hitting it from the next square costs the hero ${F.spine[i]} damage.`]);
    return { ac: F.ac[i], hp: F.perHero ? `${F.hp[i]}*h` : F.hp[i], sv, act, ...(tr.length ? { tr } : {}), ...(k === 'guard' ? { aura: { ft: 10, n: "a guard's light", t: `DC ${X.DC[i]} Stealth or the alarm goes up.`, track: 'alarm', until: 3 } } : {}) };
  };
  const o = { id: 'x-' + k, n: F.n, size: F.size, sz: F.size > 1 ? 'Large' : 'Medium', type: k === 'guard' ? 'construct' : 'fiend', cr: '', sp: F.sp, sps: `${F.sp} ft${F.fly ? ' flying' : ''}`, ab: [score(F.sv[0]), score(F.sv[1]), score(F.sv[2]), 10, score(F.sv[3]), 10], note: F.note, art: `${ART}${k}.png`, zoom: { fright: 1.72, imp: 1.24, prickler: 1.32, fiend: 1.22, boss: 1.4 }[k] || 1.4, ...at(1), lv: Object.fromEntries(L.map((l, i) => [l, at(i)])) };
  if (F.fly) o.fly = 1; if (F.el?.Fire === 2) o.vul = ['fire']; if (F.el?.Fire === .5) o.res = ['fire']; if (F.el?.Cold === 2) o.vul = ['cold'];
  if (k === 'imp') o.ai = 'goal'; if (k === 'boss') Object.assign(o, { multi: 2, tag: { Shielded: true }, dies: 'Victory!', ai: 'any', solo: 1 }); if (k === 'guard') Object.assign(o, { ai: 'heroes', wait: ['alarm', 3], imm: ['psychic'] });
  return o;
});
// Red's reindeer: a separate piece two can ride. No HP: anything that would hit Comet hits Red.
const kick = (hit, d, fly) => ({ ...(fly ? { fly: 1, sps: '60 ft, flying (must land by the end of the turn)' } : { sps: '60 ft' }), act: [{ n: 'Kick', t: 'A bonus action while riding.', k: 'Bonus action', hit, reach: 5, dmg: [[d, 'bludgeoning']] }] });
mon.push({ id: 'x-comet', n: 'Comet', size: 1, sz: 'Medium', type: 'beast', cr: '', ac: 18, sp: 60, ab: [16, 14, 14, 4, 12, 8], sv: [3, 2, 2, -3, 1, -1], ride: 2, solo: 1, note: 'No HP to track: anything that would hit Comet hits Red instead. If Red drops to 0 HP, Comet drags them 60 ft away.', art: '/ur/packs/art/comet.png', zoom: 1.7, ...kick(5, '1d6+3'), lv: { 3: kick(5, '1d6+3'), 5: kick(7, '1d8+4', 1) } });
// heroes: run the sheet page's own maths, so the numbers match the phone sheets exactly
const page = read(SRC + '/christmas26/index.html'), js = page.slice(page.indexOf("const A=['STR'"), page.indexOf('const dots='));
const tmp = HERE + '/.sheet.mjs'; fs.writeFileSync(tmp, js + '\nexport { C, view };'); let sheet;
try { sheet = await import(tmp); } catch (e) { fs.writeFileSync(tmp, `const document={},localStorage={getItem(){},setItem(){}},location={hash:''};let cur,lv;\n${js}\nexport { C, view };`); sheet = await import(tmp + '?2'); } finally { fs.rmSync(tmp); }
const hero = sheet.C.map(c => {
  const q = X.HEROES.find(h => h.id === c.id), at = l => {
    const v = sheet.view(c, l), us = v.us.map(u => ({ id: u.n === '!' ? 'big' : u.n.toLowerCase().replace(/\W+/g, '-'), n: u.n === '!' ? v.items.find(i => i.big)?.n || 'Big power' : /^\d/.test(u.n) ? u.n + ' level spells' : u.n, max: u.max, rest: u.r === 'short' ? 'short' : 'long' }));
    const act = v.items.map(i => { const a = { n: i.n, t: i.d, k: i.t }, s = i.sub?.match(/^([+-]\d+), (\d+d\d+(?:[+-]\d+)?)/); if (s) { a.hit = +s[1]; a.dmg = [[s[2], '']]; } if (i.p) a.use = i.p === '!' ? 'big' : i.p === 'any' ? us.find(u => /spells/.test(u.n))?.id : i.p.toLowerCase().replace(/\W+/g, '-'); if (i.big) a.big = 1; return a; });
    return { ac: v.ac, hp: v.hp, sp: v.sp, pb: v.p, sv: v.m.map((m, i) => m + (c.sv.includes(i) ? v.p : 0)), ab: c.ab.map((s, i) => s + (l === 5 && i === c.main ? 2 : 0)), act, us, sk: Object.entries(c.sk).map(([n, a]) => { const b = v.m[parseInt(a)] + v.p * (l > 1 && String(a).endsWith('x') ? 2 : 1); return `${n} ${b < 0 ? '' : '+'}${b}`; }).join(', ') };
  };
  return { id: 'x-' + c.id, n: c.n, color: c.c, on: c.on, tagl: q.l, art: c.id === 'red' ? '/ur/packs/art/red.png' : `${ART}${c.id}.png`, zoom: 1.46, ...at(3), lv: Object.fromEntries(L.map(l => [l, { ...at(l), ...(c.id === 'red' && l > 1 ? { pal: 'x-comet' } : {}) }])) };
});
// maps: rectangles of rock become painted squares
const W = X.W, H = X.H, paint = (rects, ch, g) => { for (const [x, y, w, h] of rects) for (let b = y; b < Math.min(H, y + h); b++) for (let a = x; a < Math.min(W, x + w); a++) g[b][a] = ch; }, grid = () => Array.from({ length: H }, () => Array(W).fill('.'));
const g1 = grid(); paint(X.PATCH, '~', g1); paint(X.WALLS.sleigh, '#', g1); for (let y = 0; y < H; y++) for (const x of [0, W - 1]) if (g1[y][x] === '.') g1[y][x] = 'E'; for (let x = 0; x < W; x++) for (const y of [0, H - 1]) if (g1[y][x] === '.') g1[y][x] = 'E'; for (const [x, y] of X.START.sleigh) g1[y][x] = 'H';
const g2 = grid(); paint(X.WALLS.machine, '#', g2); for (const [x, y] of X.START.machine) g2[y][x] = 'H'; g2[8][21] = 'E';
const cr = 'Maps and tokens by 2-Minute Tabletop (https://2minutetabletop.com/)', cells = g => g.map(r => r.join('')).join('');
const map = [{ id: 'x-desert', n: 'Desert crash site', img: ART + 'sleigh.jpg', w: W, h: H, iw: W, ox: 0, oy: 0, grid: 'dark', cells: cells(g1), credit: cr }, { id: 'x-machine', n: 'Inside the clock machine', img: ART + 'machine.jpg', w: W, h: H, iw: W, ox: 0, oy: 0, grid: 'light', cells: cells(g2), credit: cr }];
// the sleigh drawing, saved as a picture
fs.writeFileSync(HERE + '/.board.mjs', read(SRC + '/christmas26/battle/board.js').replace("'./rules.js'", `'${SRC}/christmas26/battle/rules.js'`).replace('function sleighMap', 'export function sleighMap')); const { sleighMap } = await import(HERE + '/.board.mjs'); fs.rmSync(HERE + '/.board.mjs');
const drawn = sleighMap({}, 1), S = X.SLEIGH; write('sleigh.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${S.x * 100} ${S.y * 100} ${S.w * 100} ${S.h * 100}" width="800" height="400">${drawn.slice(drawn.indexOf('<g class="sl">'))}</svg>`);
const station = (id, t, fx) => { const q = X.STATIONS.find(k => k.id === id); return { id, n: q.n, kind: 'switch', x: q.x, y: q.y, w: q.w, h: q.h, solid: 1, dc: 'DC 11 / 13 / 15 at level 1 / 3 / 5, any skill that makes sense', fail: 'alarm', say: q.n + ' off!', sub: t, fx }; };
const loot = ['Hot cocoa: heal [[2d4+2]].', 'Hot cocoa: heal [[2d4+2]].', 'Lucky star: advantage on your next attack.', 'Lucky star: advantage on your next attack.', 'Ornament bomb: [[3d6]] damage to all within 10 ft of a target.', 'Batteries: get one used power back.'].join('\n'), gift = (i, x, y) => ({ id: 'gift' + i, n: 'Gift', kind: 'loot', x, y, w: 1, h: 1, look: 'gift', loot });
const C = X.CLOCK, enc = [{ id: 'x-christmas', n: 'Christmas Guardians', title: 'Christmas Guardians', level: 3, order: 'sides', heroes: hero.map(h => h.id), goal: 'tank',
  note: 'Defend the crashed sleigh while the elf repairs it. After wave 2 the ground opens: send 2 or 3 heroes to the Machine map.\nAt 50% repair everyone becomes level 5. Send the boss wave at about 75%.\nWhen the Core goes off, anyone still inside when the count hits 0 is thrown clear and takes 2d6.\nThe boss gets one attack a turn once the Core is off.',
  scenes: [{ map: 'x-desert', n: 'Sleigh', objs: [{ id: 'tank', n: 'Santa Clone', x: S.x, y: S.y, w: S.w, h: S.h, solid: 1, art: '/ur/packs/sleigh.svg', ac: 15, hp: '25*max(5,h)', lv: { 1: { hp: '15*max(5,h)' }, 3: { hp: '25*max(5,h)' }, 5: { hp: '40*max(5,h)' } }, bar: 1, say: 'The tank is broken!', sub: 'Santa Clone needs help' }, { id: 'elf', n: 'Engineer Elf', x: 14, y: 5, w: 1, h: 1, solid: 1, art: ART + 'elf.png', zoom: 1.4 }, gift(1, 6, 7), gift(2, 17, 4), gift(3, 13, 10)] },
    { map: 'x-machine', n: 'Machine', foes: [{ m: 'x-guard', x: 13, y: 5 }, { m: 'x-guard', x: 21, y: 8 }], objs: [station('boiler', X.STATIONS[0].fx, { half: 1 }), station('gears', X.STATIONS[1].fx, { untag: 'Shielded' }), station('core', 'Run for the hatch!', { start: 'collapse', multi: ['x-boss', 1] }), gift(4, 16, 0)],
      zones: [...X.VENTS.map(([x, y]) => ({ n: 'A hot vent', x, y, w: 1, h: 1, when: 'even', dmg: '1d6', type: 'fire' })), { n: 'The big clock', kind: 'spin', x: +(C.x - C.r).toFixed(1), y: +(C.y - C.r).toFixed(1), w: C.r * 2, h: C.r * 2, deg: 45, off: 'core' }] }],
  waves: X.WAVES.map(([n], i) => ({ n, scene: 0, hold: i === 2 || i === 4 ? 1 : 0, foes: [{ 'x-prickler': 'h+1' }, { 'x-imp': 'h', 'x-prickler': 'h/2' }, { 'x-fright': 'h/2', 'x-imp': 'h/2' }, { 'x-fiend': 'h/3', 'x-prickler': 'h' }, { 'x-boss': '1', 'x-prickler': 'h/2' }][i] })), auto: 1, autoLeft: 2,
  track: [{ id: 'repair', n: 'Sleigh repair', max: 100, v: 0, unit: '%', show: 'bar', color: '#6fd58f', roll: '1d20+5', bands: '17:10, 12:6, 0:3', by: 'elf', help: 1, marks: [{ at: 50, say: 'Level 5!', sub: 'Everyone: your sheet has new powers', level: 5 }, { at: 75, gm: 'Repair passed 75%. Send the boss wave now if it has not come.' }, { at: 100, say: 'Sleigh repaired!', sub: 'Ready for takeoff' }] },
    { id: 'alarm', n: 'Alarm', max: 3, v: 0, show: 'pips', scene: 1, marks: [{ at: 3, say: 'Alarm!', sub: 'The Tin Guards are hunting' }] }, { id: 'collapse', n: 'Collapse', max: 2, v: 2, add: -1, idle: 1, show: 'pips', marks: [{ at: 0, say: 'The machine falls!', gm: 'Everyone still inside is thrown clear and takes 2d6. Use Bring everyone here on the Sleigh map.' }] }] }];
write('christmas.json', { n: 'Christmas Guardians', credit: cr, mon, map, hero, enc });
console.log('srd', srd.length, 'monsters,', (fs.statSync(OUT + 'srd.json').size / 1024).toFixed(0), 'KB; christmas', mon.length, 'monsters', hero.length, 'heroes');
