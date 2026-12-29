// Ur 2 lobbies: pages of character sheets that are only text (the format is in sheet.js), drawn as cards with uses to tap off.
// /ur2/lobby/#level-3 is a lobby, /ur2/lobby/#level-3/red is a sheet. /ur2/lobby/gm/ is the same with every lobby, QR codes, copies and deletes.
// Three lobbies come as files in /ur2/sheets/. Anything edited is kept in the database under 'ur2-sheets' and wins over the file:
//   lb/<lobby> {n, o, x, as}        name, order, x is deleted, as: the lobby whose sheets it shows for now (heroes.js)
//   sh/<lobby>/<sheet> {t, p, o, x}  the text, the text before the last edit, order, x is deleted
//   use/<lobby>/<sheet> {hp, tmp, <pool>}    HP now, temporary HP, and how many of each pool are used
import { openStore } from './store.js?v=2'; import { pic, upload } from '/ur/js/data.js'; import { parse, key, fact, comeBack, backName } from './sheet.js'; import { FILES, sheets as inLobby, fetchFile, upTo, isItem, addItem, dropItem } from './heroes.js'; import { esc, lab, btn, paint, rich, dots, maxHp, backText, sheetBody } from './sheetview.js?v=3';
const $ = i => document.getElementById(i), GM = document.body.dataset.role === 'gm', app = $('app'), pop = $('pop'), store = openStore('ur2-sheets', { rest: true }), S = () => store.state || {}, Q = location.search;
const IC = { back: '<path d="M15 5l-7 7 7 7"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>' }, I = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const file = {}; let draft = null, open = null, tt;
const toast = (h, ms = 3000) => { const e = $('toast'); e.textContent = h; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => e.hidden = true, ms); };
async function put(u) { const r = await store.update(u); if (!r.ok) toast('That did not save. Check your wifi.'); return r.ok; }
const at = () => location.hash.slice(1).split('/').map(s => key(s)).filter(s => s !== 'x'), go = (...p) => { location.hash = p.join('/'); };

/* ---------- what there is ---------- */
const lobbies = () => [...new Set([...Object.keys(FILES), ...Object.keys(S().lb || {})])].map((id, i) => ({ id, n: FILES[id] || id, o: i, ...S().lb?.[id] })).filter(l => !l.x).sort((a, b) => a.o - b.o || a.id.localeCompare(b.id));
const sheets = l => inLobby(S(), file, l), nameOf = l => { const as = upTo(S(), l); return lobbies().find(q => q.id === (as || l))?.n || FILES[as]; };
const mine = s => /^img:/.test(fact(s, 'Picture') || '') ? ' photo' : ''; // an uploaded picture is a photo more often than a token, so it is cropped to a square
const one = (l, id) => sheets(l).find(h => h.id === id), used = (l, id) => S().use?.[l]?.[id] || {}, left = (l, h, k) => { const p = h.s.pools[k]; return Math.max(0, p.max - (used(l, h.id)['u-' + k] || 0)); };
const hpNow = (l, h) => Math.min(maxHp(h.s) ?? 0, used(l, h.id).hp ?? maxHp(h.s) ?? 0), tmpHp = (l, h) => used(l, h.id).tmp || 0;
const free = (id, has) => { let k = id, i = 2; while (has(k)) k = `${id}-${i++}`; return k; };
const link = l => `${location.origin}/ur2/lobby/#${l}`;

/* ---------- a lobby ---------- */
function lobbyView(l) {
  const L = lobbies().find(q => q.id === l); if (!L) return `<div class="w none"><h1>No lobby here</h1><p>${GM ? 'It may have been deleted.' : 'Ask the GM for the link or the QR code.'}</p>${GM ? btn('All lobbies', 'to:', 'go') : ''}</div>`;
  const all = sheets(l), taken = file[l] === undefined && FILES[l];
  return `<header class="w top">${GM ? btn(I('back'), 'to:', 'sq', lab('All lobbies')) : ''}<h1>${esc(nameOf(l))}</h1></header><div class="w tiles">${all.map(h => { const p = pic(fact(h.s, 'Picture'), render); return `<a class="tile${mine(h.s)}" href="#${l}/${h.id}" ${paint(h.s)}><span>${esc(h.s.n || 'No name')}</span>${p ? `<img src="${esc(p)}" alt="">` : ''}</a>`; }).join('')}</div>${taken ? '<p class="w s">Loading...</p>' : !all.length ? '<p class="w s">No sheets here yet.</p>' : ''}<div class="w">${GM ? `<div class="r wrap">${btn(I('plus') + ' New sheet', 'new')}</div>` : ''}</div>`;
}
/* ---------- a sheet ---------- */
function sheetView(l, id) {
  const h = one(l, id); if (!h) return FILES[l] && file[l] === undefined ? '<p class="w s">Loading...</p>' : `<div class="w none"><h1>No sheet here</h1>${btn('Back to the lobby', 'to:' + l, 'go')}</div>`;
  const p = pic(fact(h.s, 'Picture'), render); return `<header class="hd${mine(h.s)}" ${paint(h.s)}><div class="w">${btn(I('back'), 'to:' + l, 'sq', lab('Everyone'))}${p ? `<img src="${esc(p)}" alt="">` : ''}<h1>${esc(h.s.n)}</h1>${btn(I('edit'), 'edit', 'sq', lab('Edit as text'))}</div></header><div ${paint(h.s)}>${sheetBody(h.s, { left: k => left(l, h, k), hp: hpNow(l, h), tmp: tmpHp(l, h), add: true })}</div>`;
}
/* ---------- markup mode ---------- */
const HELP = `# Name
HP: 28
AC: 18
Color: #c4161c
Any word: shows on the sheet
Spells: [3 long]     3 uses to share, back after a long rest

# Big power (Action) [1]
One # is a big card. [1] is one use.
[1 short] and [1 long] come back after a rest.
Any other word works too: [1 dawn] adds a Refill dawn button.

## Power (Bonus action) [Spells]
Two # is a small card. It spends Spells.

## Potion (Item) [1]
(Item) goes along when the level changes.`;
function editView(l, id) {
  const h = one(l, id); return `<header class="w top ed"><h1>${esc(h?.s.n || 'New sheet')}</h1>${btn('Cancel', 'cancel')}${btn('Save', 'save', 'go')}</header><div class="w two"><div><textarea id="tx" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="The sheet as text">${esc(draft.t)}</textarea><p id="bad" role="status"></p>
    <div class="r wrap">${btn('Add a picture', 'picture')}${h?.p != null ? btn('Undo the last edit', 'before') : ''}${h?.file && h.t !== h.file ? btn('Back to the original', 'orig') : ''}</div>${GM && h ? `<div class="r wrap">${btn('Make a copy', 'copy')}${btn('Delete', 'del', 'bad')}</div>` : ''}<details><summary>How the text works</summary><pre>${esc(HELP)}</pre></details></div><div id="pv" aria-label="How it will look"></div></div>`;
}
function preview() { const h = { id: 'preview', s: parse(draft.t) }, e = $('pv'); $('bad').textContent = h.s.bad.join('. '); e.innerHTML = `<div class="hd" ${paint(h.s)}><div class="w"><h1>${esc(h.s.n)}</h1></div></div><div ${paint(h.s)} inert>${sheetBody(h.s, { left: k => h.s.pools[k].max })}</div>`; }
/* ---------- the GM's list of lobbies ---------- */
let code; let live; function listView() {
  const on = live?.state?.qr?.l; return `<header class="w top"><h1>Lobbies</h1>${btn('Build a hero', 'build')}${btn('Table', 'gmtable')}</header><div class="w lobs">${lobbies().map(l => `<section class="lob">${code ? code(link(l.id)) : '<div class="qr"></div>'}<div><input data-n="${l.id}" value="${esc(l.n)}" maxlength="40" aria-label="Lobby name"><p class="s">${sheets(l.id).length} sheets${upTo(S(), l.id) ? `, showing ${esc(nameOf(l.id))}` : ''}</p><div class="r wrap">${btn('Open', 'to:' + l.id, 'go')}${btn(on === l.id ? 'On the TV' : 'QR on the TV', 'tvqr:' + l.id, '', `aria-pressed="${on === l.id}"`)}${btn('Copy link', 'link:' + l.id)}${btn('Copy lobby', 'dup:' + l.id)}${btn('Delete', 'dellob:' + l.id, 'bad')}</div></div></section>`).join('')}</div><div class="w">${btn(I('plus') + ' New lobby', 'lobby')}</div>`;
}
/* ---------- a player's own dice: tap dice to build a roll, then Roll. It stays in this page, unless they roll it on the TV ---------- */
const DICE = [4, 6, 8, 10, 12, 20], fresh = () => ({ d: {}, m: 0, r: null }); let tray = fresh(), tvt;
const said = () => DICE.filter(d => tray.d[d]).map(d => tray.d[d] + 'd' + d).join(' + ') + (tray.m ? ` ${tray.m < 0 ? '-' : '+'} ${Math.abs(tray.m)}` : '');
function diceUI() {
  const e = $('dice'); if (!e) return; const [l, id] = at(); e.hidden = !!draft || !id || !one(l, id); document.body.classList.toggle('bar', !e.hidden); if (e.hidden) return; const any = Object.keys(tray.d).length, r = tray.r;
  const h = `<div class="w">${!any ? '' : `<div class="tray">${tray.wait ? '<b class="say">Look at the TV!</b>' : r ? `<b class="tot">${r.tot}</b><p><span>${said()}</span><small>${r.l.map(([d, v]) => `<span aria-label="d${d}: ${v}" class="${d === 20 && v === 20 ? 'hi' : d === 20 && v === 1 ? 'lo' : ''}">${v}</span>`).join(' ')}</small></p>${btn('Again', tray.tv ? 'rolltv' : 'roll')}` : `${btn('-', 'mod:-1', 'sq', lab('Take 1 off'))}<b class="say">${said()}</b>${btn('+', 'mod:1', 'sq', lab('Add 1'))}`}${btn(I('x'), 'clear', 'sq', lab('Clear the dice'))}</div>${r || tray.wait ? '' : `<div class="two2">${btn('Roll', 'roll', 'go')}${btn('Roll on the TV', 'rolltv', 'go')}</div>`}`}<div class="ds">${DICE.map(d => btn('d' + d, 'die:' + d)).join('')}</div></div>`; if (e._h !== h) e.innerHTML = e._h = h;
}
/* ---------- drawing ---------- */
let was = ''; function render() {
  if (store.loaded === false) return; $('off').hidden = store.status !== 'offline'; const [l, id] = at(), a = document.activeElement; if (l) { load(l); if (upTo(S(), l)) load(upTo(S(), l)); } diceUI();
  if (draft && (draft.l !== l || draft.id !== id)) draft = null; if (draft) { if (!$('tx')) { app.innerHTML = editView(l, id); $('tx').oninput = e => { draft.t = e.target.value; preview(); }; preview(); } return; }
  if (a?.dataset?.n) return; const h = !l ? GM ? listView() : lobbyView('') : id ? sheetView(l, id) : lobbyView(l); if (h !== was || !app.firstChild) { app.innerHTML = was = h; } if (open) powerUI(); const sh = id && one(l, id); document.title = sh ? sh.s.n : l ? nameOf(l) || 'Ur 2' : 'Ur 2: lobbies';
}
const load = l => { if (!FILES[l] || l in file) return; file[l] = undefined; fetchFile(l).then(t => { file[l] = t; }).catch(() => { file[l] = []; toast('Some sheets did not load. Refresh the page.'); }).finally(render); };
function powerUI() {
  const [l, id] = at(), h = one(l, id), p = open.n != null ? h?.s.pw.find(q => q.n === open.n) : null, k = p ? p.pool : open.k, q = h?.s.pools[k]; if (!h || (!p && !q)) return close(); const n = q ? left(l, h, k) : 0;
  pop.innerHTML = `<div ${paint(h.s)}><header><h2>${esc(p ? p.n : q.n)}</h2>${p?.when ? `<p>${esc(p.when)}</p>` : ''}</header><div class="in">${p ? p.t.split(/\n+/).filter(Boolean).map(t => `<p>${rich(t)}</p>`).join('') + (p.n.endsWith('*') ? '<p class="s">* Concentration: you can only keep one of these going at a time.</p>' : '') : ''}${q ? `<div class="lim">${dots(n, q.max)}<span>${n} of ${q.max} left${q.shared && p ? `, ${esc(q.n)}` : ''}${q.back ? `<small>${esc(backText(q))}</small>` : ''}</span></div>${btn(n ? 'Use it' : 'All used', 'use:' + k, 'go', n ? '' : 'disabled')}` : ''}${btn('Close', 'close')}${isItem(p) ? btn('Remove this item', 'drop', 'quiet') : ''}</div></div>`; if (!pop.open) pop.showModal();
}
const close = () => { open = null; if (pop.open) pop.close(); }; pop.addEventListener('close', () => { open = null; }); pop.addEventListener('click', e => { if (e.target === pop) close(); });
const ask = (t, yes, a) => { open = null; pop.innerHTML = `<div class="in"><h2>${esc(t)}</h2>${btn(yes, a, 'go')}${btn('Cancel', 'close')}</div>`; pop.showModal(); };
// a small card a player adds: a potion, a boon, anything. It is written into the sheet as text
let uses = 1; const usesUI = () => [[1, '1'], [2, '2'], [3, '3'], [0, 'No limit']].map(([v, n]) => btn(n, 'itemuses:' + v, '', `aria-pressed="${uses === v}"`)).join('');
const itemBox = () => { open = null; uses = 1; pop.innerHTML = `<div class="in"><h2>New item</h2><label>Name<input id="itn" maxlength="40" autocomplete="off"></label><label>What it does<textarea id="itt" rows="3" maxlength="600"></textarea></label><div><span id="itl">Uses</span><div class="seg" id="itu" role="group" aria-labelledby="itl">${usesUI()}</div></div>${btn('Add it', 'additem', 'go')}${btn('Close', 'close')}</div>`; pop.showModal(); $('itn').focus(); };
// refill: one use at a time, or everything. A row that is full again stays put, so the next tap lands on the same thing
let spent = []; const refillUI = () => { const [l, id] = at(), h = one(l, id); if (!h) return close(); const rows = spent.filter(k => h.s.pools[k]).map(k => { const q = h.s.pools[k], n = left(l, h, k); return btn(`<b>${esc(q.n)}</b>${dots(n, q.max)}<span>${n < q.max ? '+1' : 'Full'}</span>`, 'unuse:' + k, 'back', n < q.max ? `aria-label="Get one ${esc(q.n)} back, ${n} of ${q.max} left"` : 'disabled'); }).join(''); pop.innerHTML = `<div class="in"><h2>Refill</h2>${rows}${btn('Refill all, with HP', 'refillall')}${btn('Close', 'close')}</div>`; };
// tap HP: a box for the number, gone again once it is used
const hpBox = () => { const [l, id] = at(), h = one(l, id); open = null; pop.innerHTML = `<div class="in"><h2 id="was">${hpNow(l, h)} of ${maxHp(h.s)} HP${tmpHp(l, h) ? `, +${tmpHp(l, h)} temp` : ''}</h2><input id="hp" inputmode="${matchMedia('(hover:none)').matches ? 'numeric' : 'text'}" autocomplete="off" maxlength="5" placeholder="0" aria-label="How much"><div class="dmg">${btn('Damage', 'hp:-1', 'hurt')}${btn('Heal', 'hp:1')}${btn('Temp HP', 'hp:0')}</div>${btn('Close', 'close')}</div>`; pop.showModal(); $('hp').focus(); };
const hit = d => { const [l, id] = at(), h = one(l, id), e = $('hp'), m = /^([-+]?)(\d+)$/.exec(e.value.replace(/\s/g, '').replace(/[\u2212\u2013]/g, '-')), max = maxHp(h.s), now = hpNow(l, h); if (!m) { e.focus(); e.select(); return; } const U = `use/${l}/${id}/`, n = +m[2], tmp = tmpHp(l, h); close();
  // temporary HP goes first when damage lands, healing never adds to it, and it does not stack: the bigger one stays. 0 takes it away
  if (d === 0) put({ [U + 'tmp']: n ? Math.max(tmp, n) : null }); else if (d === 1 || (d == null && m[1] === '+')) put({ [U + 'hp']: Math.min(max, now + n) }); else { const soak = Math.min(tmp, n); put({ [U + 'hp']: Math.max(0, now - n + soak), [U + 'tmp']: tmp - soak || null }); } render(); };
const spend = (k, d) => { const [l, id] = at(), h = one(l, id), n = h.s.pools[k].max - left(l, h, k); put({ [`use/${l}/${id}/u-${k}`]: Math.max(0, Math.min(h.s.pools[k].max, n + d)) || null }); render(); };
const start = (l, id, t) => { draft = { l, id, t, src: one(l, id)?.src || l }; diceUI(); was = ''; app.innerHTML = ''; if (at()[1] === id) render(); else go(l, id); scrollTo(0, 0); };
const setText = t => { draft.t = $('tx').value = t; preview(); };
const A = {
  to(p) { go(p); }, build() { location.href = '/ur2/build/' + Q; }, gmtable() { location.href = '/ur2/' + Q; }, close, hpbox: hpBox, power(i) { open = { n: one(...at()).s.pw[i].n }; powerUI(); }, item: itemBox, itemuses(v) { uses = +v; $('itu').innerHTML = usesUI(); $('itu').querySelector('[aria-pressed=true]').focus(); },
  async additem() { const [l, id] = at(), h = one(l, id), e = $('itn'); if (!e.value.trim()) return e.focus(); const { t, k } = addItem(h.t, e.value, $('itt').value, uses); if (await put({ [`sh/${h.src}/${id}/t`]: t, [`sh/${h.src}/${id}/p`]: h.t, [`use/${l}/${id}/u-${k}`]: null })) close(); render(); },
  drop() { const n = open.n; ask(`Remove ${n}?`, 'Remove', 'drop2:' + n); }, async drop2(n) { const [l, id] = at(), h = one(l, id); close(); await put({ [`sh/${h.src}/${id}/t`]: dropItem(h.t, n), [`sh/${h.src}/${id}/p`]: h.t }); render(); },
  pool(k) { open = { k }; powerUI(); }, use(k) { spend(k, 1); if (open?.n != null) close(); }, unuse(k) { spend(k, -1); refillUI(); [...pop.querySelectorAll('.back')].find(b => b.dataset.a === 'unuse:' + k && !b.disabled)?.focus(); }, hp(d) { hit(+d); },
  die(d) { if (tray.r) tray = fresh(); tray.d[d] = Math.min(20, (tray.d[d] || 0) + 1); diceUI(); }, mod(n) { tray.m = Math.max(-50, Math.min(50, tray.m + +n)); diceUI(); }, clear() { clearTimeout(tvt); tray = fresh(); diceUI(); },
  // the same shape of roll that table.js makes, so the TV, the GM and the list all know it. The total waits here until the dice have landed there
  async rolltv() { if (tray.wait) return; const mineNow = tray, by = one(...at())?.s.n || 'Player'; live ??= openStore('ur2-live', { glance: true }); A.roll(); const { l, tot } = tray.r, m = tray.m, n = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t = DICE.filter(d => tray.d[d]).map(d => tray.d[d] + 'd' + d).join('+') + (m ? (m < 0 ? '-' : '+') + Math.abs(m) : ''), d = l.length > 1 || m ? l.length <= 30 ? l.map(q => q[1]).join(' + ') + (m ? ` ${m < 0 ? '-' : '+'} ${Math.abs(m)}` : '') : l.length + ' dice' : '';
    tray.tv = tray.wait = true; diceUI(); const r = await live.update({ dice: { n, by, t, g: DICE.filter(k => tray.d[k]).map(k => [k, l.filter(q => q[0] === k).map(q => q[1])]), mod: m, tot, d }, [`log/${n}`]: { by, t, tot, d } }); const land = () => { mineNow.wait = false; diceUI(); }; if (!r.ok) { land(); return toast('That did not reach the TV. Check your wifi.'); } tvt = setTimeout(land, 3000); },
  roll() { tray.tv = false; const l = DICE.flatMap(d => Array.from({ length: tray.d[d] || 0 }, () => [d, 1 + Math.floor(Math.random() * d)])); tray.r = { l, tot: l.reduce((a, [, v]) => a + v, tray.m) }; $('dice')._h = ''; diceUI(); },
  rest(w) { const [l, id] = at(), h = one(l, id); if (h) ask(w === 'long' ? 'Take a long rest? You get back all HP, and everything that comes back on a short or long rest.' : w === 'short' ? 'Take a short rest?' : `Refill everything marked ${w}?`, backName(w), 'rest2:' + w); }, rest2(w) { const [l, id] = at(), h = one(l, id), U = `use/${l}/${id}/`; close(); if (!h) return; const u = Object.fromEntries(comeBack(h.s, w).map(k => [U + 'u-' + k, null])); if (w === 'long') Object.assign(u, { [U + 'hp']: null, [U + 'tmp']: null }); put(u); render(); },
  refillall() { ask('Refill all HP and uses?', 'Refill all', 'refill2'); }, refill() { const [l, id] = at(), h = one(l, id); if (!h) return; open = null; spent = Object.keys(h.s.pools).filter(k => left(l, h, k) < h.s.pools[k].max); refillUI(); if (!pop.open) pop.showModal(); }, refill2() { const [l, id] = at(); close(); put({ [`use/${l}/${id}`]: null }); render(); },
  edit() { const [l, id] = at(); start(l, id, one(l, id).t); }, cancel() { const [l, id] = at(), fresh = !one(l, id); draft = null; was = ''; if (fresh) go(l); else render(); },
  // src: the level may have been switched while this was being typed, and the text belongs to the level it came from
  async save() { const { l, id, t, src } = draft, h = one(l, id), old = h?.src === src ? h.t : S().sh?.[src]?.[id]?.t, P = `sh/${src}/${id}/`, u = {}; if (!t.trim()) return toast('The sheet is empty.'); if (t !== old) { u[P + 't'] = t; if (h) u[P + 'p'] = old ?? null; else Object.assign(u, { [P + 'o']: Math.max(-1, ...sheets(l).map(q => q.o || 0)) + 1, [P + 'x']: null }); if (!await put(u)) return; toast('Saved'); } draft = null; was = ''; render(); scrollTo(0, 0); },
  before() { const { l, id } = draft; setText(one(l, id).p); }, orig() { const { l, id } = draft; setText(one(l, id).file); }, picture() { $('file').click(); },
  new() { const [l] = at(), id = free('hero', k => S().sh?.[l]?.[k] || one(l, k)); start(l, id, '# New hero\nColor: #1f45b5\nHP: 10\nAC: 12\nSpeed: 30 ft\nStats: Str 10, Dex 10, Con 10, Int 10, Wis 10, Cha 10\n\n# Big move (Action) [1]\nWhat it does.\n\n## Attack (Action)\nRoll +4 to hit. Damage is 1d6+2.'); },
  async copy() { const { l, id, t } = draft, k = free(id + '-copy', q => S().sh?.[l]?.[q] || one(l, q)); if (await put({ [`sh/${l}/${k}`]: { t: t.replace(/^#\s+(.*)$/m, '# $1 copy'), o: Math.max(0, ...sheets(l).map(q => q.o || 0)) + 1 } })) { draft = null; was = ''; go(l, k); toast('This is the copy'); } },
  del() { ask('Delete this sheet?', 'Delete', 'del2'); }, async del2() { const { l, id } = draft; close(); if (await put({ [`sh/${l}/${id}/x`]: 1 })) { draft = null; was = ''; go(l); } },
  lobby() { const id = free('lobby', k => FILES[k] || S().lb?.[k]); put({ [`lb/${id}`]: { n: 'New lobby', o: Math.max(0, ...lobbies().map(q => q.o || 0)) + 1 } }); render(); const e = app.querySelector(`[data-n="${id}"]`); e?.focus(); e?.select(); },
  async dup(l) { const L = lobbies().find(q => q.id === l), id = free(l + '-copy', k => FILES[k] || S().lb?.[k]), sh = Object.fromEntries(sheets(l).map(h => [h.id, { t: h.t, o: h.o || 0 }])); if (await put({ [`lb/${id}`]: { n: L.n + ' copy', o: Math.max(0, ...lobbies().map(q => q.o || 0)) + 1 }, [`sh/${id}`]: sh })) toast('Copied, with all its sheets'); render(); },
  dellob(l) { ask(`Delete ${lobbies().find(q => q.id === l).n} and its sheets?`, 'Delete', 'dellob2:' + l); }, dellob2(l) { close(); put({ [`lb/${l}/x`]: 1 }); if (live.state?.qr?.l === l) live.update({ qr: null }); render(); },
  link(l) { navigator.clipboard?.writeText(link(l)).then(() => toast('Link copied'), () => toast(link(l), 9000)); },
  tvqr(l) { live.update({ qr: live.state?.qr?.l === l ? null : { l, n: nameOf(l) } }); render(); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) { const [k, ...v] = b.dataset.a.split(':'); A[k]?.(v.join(':')); } });
document.addEventListener('change', e => { const l = e.target.dataset.n; if (l && e.target.value.trim()) put({ [`lb/${l}/n`]: e.target.value.trim() }); });
document.addEventListener('focusout', () => setTimeout(render)); document.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (e.target.id === 'hp') { e.preventDefault(); hit(); } else if (e.target.dataset?.n) e.target.blur(); });
$('file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f || !draft) return; toast('Adding the picture...', 60000); try { const r = await upload(f, 500), t = draft.t, line = 'Picture: ' + r.ref; setText(/^Picture:.*$/mi.test(t) ? t.replace(/^Picture:.*$/mi, line) : t.replace(/^(#[^\n]*)/, `$1\n${line}`)); toast('Added. Press Save to keep it.'); } catch (err) { toast(err.message || 'That picture did not work.'); } };
window.addEventListener('hashchange', () => { close(); render(); if (!draft) scrollTo(0, 0); }); window.addEventListener('beforeunload', e => { const h = draft && one(draft.l, draft.id); if (draft && draft.t !== h?.t) e.preventDefault(); });
if (GM) { live = openStore('ur2-live', { glance: true }); live.onChange(render); for (const l of Object.keys(FILES)) load(l); import('./qr.js').then(m => { code = m.code; render(); }); }
store.onChange(render); render();
