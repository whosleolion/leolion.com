// Ur 2, the plain table. No rules live here on purpose: no turns, hit points, armor or line of sight. Pictures on a grid, a ruler, and dice.
// One file runs all three screens. <body data-role> is gm (everything), play (move pieces, measure, roll) or tv (watch).
// The table is one tree in the database, 'ur2-live':
//   bd/<id> {n, w, h, ft, gc, o}         boards: size in squares, feet to a square, grid colour ('' is off)
//   tk/<id> {b, l, a, z, c, n, x, y, w, h, r, k, o}   pieces: board, layer m|t|g, picture, art size, colour, name, place, size, turn, locked, order
//   lib/<id> {k, n, a, w, h}             Leo's own pictures, k is m for maps and t for tokens
//   scene, view, dice, ping, rule, log   what the room sees. A private roll is never written anywhere.
import { openStore } from '/building/convoy/js/store.js'; import { pic, upload } from '/ur/js/data.js';
const role = document.body.dataset.role, GM = role === 'gm', TV = role === 'tv', $ = i => document.getElementById(i), U = 100, NS = 'http://www.w3.org/2000/svg';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), uid = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wide = matchMedia('(min-width:900px)');
const IC = { move: '<path d="m4 4 7 17 2.5-7.5L21 11z"/>', rule: '<path d="M21.3 15.3 8.7 2.7a1 1 0 0 0-1.4 0L2.7 7.3a1 1 0 0 0 0 1.4l12.6 12.6a1 1 0 0 0 1.4 0l4.6-4.6a1 1 0 0 0 0-1.4zM14.5 12.5l2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>', pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>', undo: '<path d="M3 7v6h6"/><path d="M3 13a9 9 0 1 1 3 6.7"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', plus: '<path d="M12 5v14M5 12h14"/>', fit: '<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>', tv: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8"/>', set: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 4H5a2 2 0 0 0-2 2v11"/>', del: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6"/>', turn: '<path d="M21 3v6h-6"/><path d="M21 9a9 9 0 1 0 0 6"/>' };
const I = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`, btn = (t, a, c = '', x = '') => `<button type="button" class="${c}" data-a="${esc(a)}" ${x}>${t}</button>`, on = v => `aria-pressed="${!!v}"`, lab = t => `aria-label="${t}" title="${t}"`;
const store = openStore('ur2-live'), S = () => store.state || {}, LN = { m: 'Map', t: 'Tokens', g: 'GM' };

/* ---------- pictures that come with it ---------- */
const X = '/christmas26/battle/art/', P = '/ur/packs/art/', T1 = (n, a, z, w = 1, h = w) => ({ k: 't', n, a, z, w, h });
const BUILT = [...[['Red', P + 'red'], ...['Green', 'White', 'Ice Blue', 'Blue', 'Brown', 'Gold', 'Silver'].map(n => [n, X + n.toLowerCase().replace(' ', '-')])].map(([n, a]) => T1(n, a + '.png', 1.46)), T1('Red mounted', '/ur2/art/red-mounted.png', 3.2), T1('Comet', P + 'comet.png', 1.7), T1('Santa Clone', '/ur/packs/sleigh.svg', 1, 4, 2), T1('Engineer Elf', X + 'elf.png', 1.4), T1('Prickler', X + 'prickler.png', 1.32), T1('Dust Imp', X + 'imp.png', 1.24), T1('Cactus Fright', X + 'fright.png', 1.72), T1('Tin Guard', X + 'guard.png', 1.4), T1('Sand Fiend', X + 'fiend.png', 1.22, 2), T1('Boss', P + 'boss.png', 1.4, 2),
  ...[['Red dot', '#c4161c'], ['Blue dot', '#1f3fbf'], ['Green dot', '#0b6b3a'], ['Gold dot', '#c99700'], ['White dot', '#e8ebef'], ['Black dot', '#2a2e35']].map(([n, c]) => ({ k: 't', n, c, w: 1, h: 1 })),
  { k: 'm', n: 'Desert', a: X + 'sleigh.jpg', w: 24, h: 12 }, { k: 'm', n: 'Clock machine', a: X + 'machine.jpg', w: 24, h: 12 }].map((o, i) => ({ ...o, id: 'b' + i }));
const LIB = () => [...Object.entries(S().lib || {}).map(([id, o]) => ({ ...o, id, mine: 1 })).sort((a, b) => b.id.localeCompare(a.id)), ...BUILT], inLib = id => LIB().find(o => o.id === id);

/* ---------- what is where ---------- */
let look = null, layer = 't', tool = 'move', sel = new Set(), cam = null, snap = true, undo = [], clip = [], find = '', sheet = '', cnt = {}, mod = 0, typed = '', mine = [], seen = {}, first = true, view0 = '', me = '';
try { me = localStorage.getItem('ur2-me') || ''; } catch { /* private window */ }
const boards = () => Object.entries(S().bd || {}).map(([id, b]) => ({ id, ...b })).sort((a, b) => (a.o || 0) - (b.o || 0)), at = () => GM ? (S().bd?.[look] ? look : S().bd?.[S().scene] ? S().scene : boards()[0]?.id) : S().scene, B = () => S().bd?.[at()];
const pieces = (b = at()) => Object.entries(S().tk || {}).filter(([, t]) => t.b === b && LN[t.l] && (GM || t.l !== 'g')).map(([id, t]) => ({ id, ...t })).sort((a, b) => 'mtg'.indexOf(a.l) - 'mtg'.indexOf(b.l) || (a.o || 0) - (b.o || 0) || a.id.localeCompare(b.id)), P1 = id => S().tk?.[id] && { id, ...S().tk[id] };
const mayMove = t => t && !t.k && (GM ? t.l === layer : t.l === 't');
const get = path => path.split('/').reduce((o, k) => o?.[k], S());
async function put(u, keep = GM) { if (keep) { undo.push(Object.fromEntries(Object.keys(u).map(k => [k, structuredClone(get(k)) ?? null]))); if (undo.length > 60) undo.shift(); } const r = await store.update(u); if (!r.ok) toast('That did not save. Check your wifi.'); return r; }
let tt; const toast = (h, ms = 3200) => { const e = $('toast'); if (!e) return; e.innerHTML = h; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => e.hidden = true, ms); };
const top = l => Math.max(0, ...pieces().filter(t => t.l === l).map(t => t.o || 0)) + 1;

/* ---------- the board ---------- */
const svg = $('bd'); svg.innerHTML = '<g id="cam"><g id="lm"></g><path id="gr" fill="none" vector-effect="non-scaling-stroke"/><g id="lt"></g><g id="lg" opacity=".6"></g><g id="ov"></g><g id="fx"></g></g>'; if (GM) svg.classList.add('gmb');
const els = {}, size = () => [svg.clientWidth || 1, svg.clientHeight || 1];
// on a phone the first look is close enough to grab a piece; the fit button shows it all
function fit(b = B(), near = false) { if (!b) return; const [W, H] = size(), v = TV && S().view?.b === at() ? S().view : { x: 0, y: 0, w: b.w, h: b.h }, z = Math.max(Math.min(W / v.w, H / v.h) / U * (TV ? 1 : .96), near && W < 700 ? .38 : 0); cam = { z, x: W / 2 - (v.x + v.w / 2) * U * z, y: H / 2 - (v.y + v.h / 2) * U * z }; aim(); }
const aim = () => { if (cam) $('cam').setAttribute('transform', `translate(${cam.x} ${cam.y}) scale(${cam.z})`); };
const spot = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left - cam.x) / cam.z / U, (e.clientY - r.top - cam.y) / cam.z / U]; };
const zoom = (f, cx, cy) => { if (!cam) return; const [W, H] = size(); cx ??= W / 2; cy ??= H / 2; const z = clamp(cam.z * f, .04, 6), k = z / cam.z; cam = { z, x: cx - (cx - cam.x) * k, y: cy - (cy - cam.y) * k }; aim(); overlay(); };
const middle = () => { const [W, H] = size(); return [(W / 2 - cam.x) / cam.z / U, (H / 2 - cam.y) / cam.z / U]; };
const face = t => { const w = t.w * U, h = t.h * U, z = t.z || 1, s = pic(t.a, render); return t.c ? `<circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) * .42}" fill="${esc(t.c)}" stroke="#fff" stroke-width="5"/>` : s ? `<image href="${esc(s)}" x="${w / 2 - w * z / 2}" y="${h / 2 - h * z / 2}" width="${w * z}" height="${h * z}"${t.l === 'm' ? ' preserveAspectRatio="none"' : ''}/>` : `<rect width="${w}" height="${h}" rx="8" fill="#39404a"/>`; };
function drawBoard() {
  const b = B(); if (!b) { $('cam').style.display = 'none'; return; } $('cam').style.display = '';
  const key = [at(), b.w, b.h, TV ? JSON.stringify(S().view || 0) : ''].join(); if (key !== view0) { view0 = key; fit(b, true); }
  let d = `M0 0H${b.w * U}V${b.h * U}H0Z`; if (b.gc) { for (let x = 1; x < b.w; x++) d += `M${x * U} 0V${b.h * U}`; for (let y = 1; y < b.h; y++) d += `M0 ${y * U}H${b.w * U}`; } const g = $('gr'); g.setAttribute('d', d); g.setAttribute('stroke', b.gc === 'light' ? '#ffffff66' : b.gc ? '#00000055' : '#ffffff22'); $('lm').style.cssText = '';
  const l = pieces(), live = new Set(l.map(t => t.id)); if (!l.some(t => t.l === 'm')) g.setAttribute('fill', '#d9dde3'); else g.setAttribute('fill', 'none');
  for (const t of l) {
    let e = els[t.id]; if (!e) { e = els[t.id] = document.createElementNS(NS, 'g'); e.dataset.id = t.id; e.innerHTML = '<g></g><text class="nm" text-anchor="middle"></text>'; } e.setAttribute('class', 'pc' + (mayMove(t) ? ' live' : '') + (e.classList.contains('drag') ? ' drag' : ''));
    const h = face(t); if (e._h !== h) e.firstChild.innerHTML = e._h = h; e.firstChild.setAttribute('transform', `rotate(${t.r || 0} ${t.w * U / 2} ${t.h * U / 2})`); const n = e.lastChild; n.textContent = t.n || ''; n.setAttribute('x', t.w * U / 2); n.setAttribute('y', t.h * U + 24);
    if (!e.classList.contains('drag')) e.style.transform = `translate(${t.x * U}px,${t.y * U}px)`; const home = $('l' + t.l); if (e._o !== t.l + (t.o || 0) || e.parentNode !== home) { e._o = t.l + (t.o || 0); const next = [...home.children].find(q => { const o = P1(q.dataset.id); return o && o.id !== t.id && ((o.o || 0) > (t.o || 0) || ((o.o || 0) === (t.o || 0) && o.id > t.id)); }); home.insertBefore(e, next || null); }
  }
  for (const id in els) if (!live.has(id)) { els[id].remove(); delete els[id]; sel.delete(id); } if (GM) for (const id of [...sel]) if (P1(id)?.l !== layer) sel.delete(id);
}
function overlay() { if (TV || !cam) return; const l = [...sel].map(P1).filter(Boolean), one = l.length === 1 && GM && !l[0].k && Math.min(l[0].w, l[0].h) * U * cam.z > 30, c = 5 / cam.z; $('ov').innerHTML = g?.t === 'move' && g.on ? '' : l.map(t => `<rect class="pick" x="${t.x * U}" y="${t.y * U}" width="${t.w * U}" height="${t.h * U}"/>`).join('') + (one ? `<circle class="hdl" data-h="1" cx="${(l[0].x + l[0].w) * U + c}" cy="${(l[0].y + l[0].h) * U + c}" r="${8 / cam.z}"/>` : ''); }
// distance the way tabletop grids count it: a diagonal step is one square
const feet = p => { let n = 0; for (let i = 1; i < p.length; i++) n += Math.max(Math.abs(p[i][0] - p[i - 1][0]), Math.abs(p[i][1] - p[i - 1][1])); return Math.round(n * (B()?.ft || 5)); };
const ruler = (p, box) => { const c = p[p.length - 1], up = c[1] > 1.4 ? -1 : 1, h = box ? box[1] / 2 : 0; return `<g class="rule"><polyline points="${p.map(q => q.map(v => v * U).join()).join(' ')}"/><circle cx="${p[0][0] * U}" cy="${p[0][1] * U}" r="13"/>${box ? `<rect x="${(c[0] - box[0] / 2) * U + 3}" y="${(c[1] - h) * U + 3}" width="${box[0] * U - 6}" height="${box[1] * U - 6}" rx="12"/>` : ''}<text x="${c[0] * U}" y="${(c[1] + up * (h + .35)) * U + (up > 0 ? 34 : 0)}">${feet(p)} ft</text></g>`; };
const fade = (h, ms = 3200) => { const e = document.createElementNS(NS, 'g'); e.setAttribute('class', 'fade'); e.innerHTML = h; $('fx').append(e); setTimeout(() => e.remove(), ms); };
const pinged = (x, y) => { const e = document.createElementNS(NS, 'g'); e.innerHTML = `<circle cx="${x * U}" cy="${y * U}" r="70" class="u-ping"/>`; $('fx').append(e); setTimeout(() => e.remove(), 2600); };

/* ---------- hands ---------- */
let g = null; const fingers = new Map(), cell = (v, w = 1, free) => free || !snap ? Math.round(v * 20) / 20 : w < 1 ? Math.round(v * 2) / 2 : Math.round(v);
// the piece under a point: the one standing on that square, or else the one whose art reaches over it
function under(e, x, y) { const l = pieces().filter(t => GM ? t.l === layer : t.l === 't').reverse(), id = e.target.closest?.('.pc')?.dataset.id; return l.find(t => x >= t.x && y >= t.y && x < t.x + t.w && y < t.y + t.h) || l.find(t => t.id === id); }
const mid = p => p.map(([x, y]) => snap ? [Math.floor(x) + .5, Math.floor(y) + .5] : [x, y]);
if (!TV) {
  svg.addEventListener('pointerdown', e => {
    if (!B() || !cam) return; fingers.set(e.pointerId, e); try { svg.setPointerCapture(e.pointerId); } catch { /* a test pointer */ } document.activeElement?.blur?.(); if (sheet && !wide.matches) open('');
    if (fingers.size === 2) { drop(); const [a, b] = [...fingers.values()]; g = { t: 'pinch', d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), mx: (a.clientX + b.clientX) / 2, my: (a.clientY + b.clientY) / 2 }; return; } if (fingers.size > 2) return;
    const [x, y] = spot(e), base = { x, y, sx: e.clientX, sy: e.clientY, cam: { ...cam } }; if (e.button) { g = { ...base, t: 'pan' }; return; }
    if (e.target.dataset?.h) { const t = P1([...sel][0]); g = { ...base, t: 'size', p: t }; return; }
    if (tool === 'rule') { g = { ...base, t: 'rule', p: [[x, y]] }; return; } if (tool === 'pin') { put({ ping: { b: at(), x: +x.toFixed(2), y: +y.toFixed(2), n: uid() } }, false); return; }
    const t = under(e, x, y); if (e.shiftKey && GM) { if (t) { sel.has(t.id) ? sel.delete(t.id) : sel.add(t.id); render(); } else g = { ...base, t: 'box' }; return; }
    if (t && mayMove(t)) { if (!sel.has(t.id)) { sel = new Set([t.id]); render(); } const ids = [...sel].filter(id => mayMove(P1(id))); g = { ...base, t: 'move', id: t.id, ids, way: [[t.x, t.y]] }; } else g = { ...base, t: 'pan', tap: t?.id || '' };
  });
  svg.addEventListener('pointermove', e => {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, e); if (!g) return;
    if (g.t === 'pinch') { const [a, b] = [...fingers.values()]; if (!b) return; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), mx = (a.clientX + b.clientX) / 2, my = (a.clientY + b.clientY) / 2, r = svg.getBoundingClientRect(); cam.x += mx - g.mx; cam.y += my - g.my; zoom(d / g.d, mx - r.left, my - r.top); Object.assign(g, { d, mx, my }); return; }
    if (!g.on && Math.hypot(e.clientX - g.sx, e.clientY - g.sy) < 5) return; g.on = true; const [x, y] = spot(e);
    if (g.t === 'pan') { svg.classList.add('pan'); cam.x = g.cam.x + e.clientX - g.sx; cam.y = g.cam.y + e.clientY - g.sy; aim(); }
    if (g.t === 'rule') { g.to = [x, y]; $('ov').innerHTML = ruler(mid([...g.p, g.to])); }
    if (g.t === 'box') { g.r = [Math.min(x, g.x), Math.min(y, g.y), Math.abs(x - g.x), Math.abs(y - g.y)]; $('ov').innerHTML = `<rect class="mq" x="${g.r[0] * U}" y="${g.r[1] * U}" width="${g.r[2] * U}" height="${g.r[3] * U}"/>`; }
    if (g.t === 'size') { const p = g.p, k = Math.max((x - p.x) / p.w, .05), w = Math.max(.5, cell(p.w * k, 1, e.altKey) || .5), h = +(w * p.h / p.w).toFixed(3); g.wh = [w, h]; const el = els[p.id]; el.firstChild.innerHTML = el._h = face({ ...p, w, h }); el.firstChild.setAttribute('transform', `rotate(${p.r || 0} ${w * U / 2} ${h * U / 2})`); $('ov').innerHTML = `<rect class="pick" x="${p.x * U}" y="${p.y * U}" width="${w * U}" height="${h * U}"/><g class="rule"><text x="${(p.x + w / 2) * U}" y="${(p.y + h / 2) * U}">${+w.toFixed(2)} by ${+h.toFixed(2)}</text></g>`; }
    if (g.t === 'move') { const t = P1(g.id); if (!t) return drop(); g.dx = x - g.x; g.dy = y - g.y; g.at = [cell(t.x + g.dx, t.w, e.altKey), cell(t.y + g.dy, t.h, e.altKey)]; for (const id of g.ids) { const q = P1(id); if (q) { els[id].classList.add('drag'); els[id].style.transform = `translate(${(q.x + g.dx) * U}px,${(q.y + g.dy) * U}px)`; } } $('ov').innerHTML = t.l === 'm' ? '' : ruler([...g.way, g.at].map(([a, b]) => [a + t.w / 2, b + t.h / 2]), [t.w, t.h]); }
  });
  const end = e => {
    fingers.delete(e.pointerId); if (!g) return; const d = g; if (d.t === 'pinch') { if (!fingers.size) g = null; return; } g = null; svg.classList.remove('pan'); if (e.type === 'pointercancel') { g = d; return drop(); }
    if (d.t === 'pan' && !d.on) { sel = new Set(d.tap && GM ? [d.tap] : []); return render(); }
    if (d.t === 'rule') { $('ov').innerHTML = ''; if (d.on) { const p = mid([...d.p, d.to]); fade(ruler(p)); if (layer !== 'g') tell(p); } }
    if (d.t === 'box' && d.r) { const [a, b, w, h] = d.r; sel = new Set(pieces().filter(t => t.l === layer && t.x < a + w && t.x + t.w > a && t.y < b + h && t.y + t.h > b && !t.k).map(t => t.id)); render(); }
    if (d.t === 'size' && d.wh) resize(d.p, ...d.wh);
    if (d.t === 'move' && d.on) { const t = P1(d.id); for (const id of d.ids) els[id]?.classList.remove('drag'); if (t) { const mx = d.at[0] - t.x, my = d.at[1] - t.y, u = {}; for (const id of d.ids) { const q = P1(id); if (q && (mx || my)) { u[`tk/${id}/x`] = +(q.x + mx).toFixed(3); u[`tk/${id}/y`] = +(q.y + my).toFixed(3); } } if (Object.keys(u).length) { if (t.l === 't') { const p = [...d.way, d.at].map(([a, b]) => [a + t.w / 2, b + t.h / 2]); u.rule = { b: at(), p, x: [t.w, t.h], n: uid(), by: tab }; } const r = u.rule; delete u.rule; put(u); if (r) store.update({ rule: r }); } } render(); }
  };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end); for (const k of ['contextmenu', 'dragstart']) svg.addEventListener(k, e => e.preventDefault());
  svg.addEventListener('wheel', e => { e.preventDefault(); const r = svg.getBoundingClientRect(); zoom(Math.exp(-clamp(e.deltaY, -120, 120) / (e.ctrlKey ? 120 : 420)), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
}
const tab = uid(), tell = (p, x = null) => store.update({ rule: { b: at(), p, x, n: uid(), by: tab } });
const drop = () => { for (const id in els) els[id].classList.remove('drag'); g = null; svg.classList.remove('pan'); render(); };
// a map that is the whole board brings the board with it
function resize(t, w, h) { const b = B(), u = { [`tk/${t.id}/w`]: w, [`tk/${t.id}/h`]: h }; if (t.l === 'm' && !t.x && !t.y && Math.abs(t.w - b.w) < 1 && Math.abs(t.h - b.h) < 1) Object.assign(u, { [`bd/${at()}/w`]: Math.max(1, Math.round(w)), [`bd/${at()}/h`]: Math.max(1, Math.round(h)) }); put(u); }

/* ---------- putting things down ---------- */
function place(o, x, y) {
  const b = B(); if (!b) return; [x, y] = x == null ? middle() : [x, y]; const id = uid();
  if (layer === 'm' && o.k === 'm' && !pieces().some(t => t.l === 'm')) return put({ [`tk/${id}`]: { b: at(), l: 'm', a: o.a, x: 0, y: 0, w: o.w, h: o.h, k: 1, o: 1 }, [`bd/${at()}/w`]: Math.max(1, Math.round(o.w)), [`bd/${at()}/h`]: Math.max(1, Math.round(o.h)) });
  let px = cell(x - o.w / 2, o.w), py = cell(y - o.h / 2, o.h); const l = pieces(); for (let i = 0; i < 40 && l.some(t => t.l === layer && t.x === px && t.y === py); i++) px += 1;
  put({ [`tk/${id}`]: { b: at(), l: layer, ...(o.a ? { a: o.a } : { c: o.c }), ...(o.z && o.z !== 1 ? { z: o.z } : {}), x: px, y: py, w: o.w, h: o.h, o: top(layer) } }); sel = new Set([id]); render();
}
async function take(files, e, only) {
  const l = [...files].filter(f => /^image\//.test(f.type)); if (!l.length) return toast('That is not a picture. Use a PNG, JPG or WebP.'); const map = layer === 'm', p = e ? spot(e) : null; let i = 0;
  for (const f of l) { toast(`Adding ${esc(f.name || 'picture')}...`, 60000); try {
    const q = await upload(f, map ? 4096 : 700), r = q.w / q.h; let w, h; if (map) { w = q.across || 24; h = +(w / r).toFixed(2); if (Math.abs(h - Math.round(h)) < .15) h = Math.round(h); } else { w = Math.max(1, Math.round(r)); h = Math.max(1, Math.round(1 / r)); }
    const o = { k: map ? 'm' : 't', n: (f.name || 'Picture').replace(/\.\w+$/, '').replace(/[-_]+/g, ' ').slice(0, 40), a: q.ref, w, h }, id = uid(); await store.update({ [`lib/${id}`]: o }); if (!only) p ? place(o, p[0] + i++, p[1]) : place(o); toast(only ? 'Added to your pictures' : 'On the board', 1600);
  } catch (err) { toast(esc(err.message || 'That picture did not work. Try another.')); } }
}
if (GM) {
  const wrap = $('wrap'), over = e => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; }; let deep = 0; const mark = v => { $('drop').hidden = !v; $('drop').textContent = layer === 'm' ? 'Drop it as a map' : layer === 'g' ? 'Drop it where only you see it' : 'Drop it as a token'; };
  document.addEventListener('dragover', over); document.addEventListener('dragenter', e => { deep++; if ([...e.dataTransfer.types].includes('Files')) mark(true); }); document.addEventListener('dragleave', () => { if (--deep <= 0) { deep = 0; mark(false); } });
  document.addEventListener('drop', e => { e.preventDefault(); deep = 0; mark(false); const id = e.dataTransfer.getData('text/ur2'), inside = wrap.contains(e.target); if (id) { if (inside) place(inLib(id), ...spot(e)); return; } if (e.dataTransfer.files.length) take(e.dataTransfer.files, inside ? e : null, !inside); else toast('Save that picture first, then drag the file in.'); });
  $('lib').addEventListener('dragstart', e => { const b = e.target.closest('[data-id]'); if (b) { e.dataTransfer.setData('text/ur2', b.dataset.id); e.dataTransfer.effectAllowed = 'copy'; } });
  document.addEventListener('paste', e => { if (e.clipboardData.files.length) { e.preventDefault(); take(e.clipboardData.files); } }); $('file').onchange = e => { take(e.target.files, null, wide.matches ? false : false); e.target.value = ''; };
}

/* ---------- dice ---------- */
const words = () => typed.trim() || [...Object.entries(cnt).filter(([, n]) => n).map(([d, n]) => n + 'd' + d), ...(mod ? [String(Math.abs(mod))] : [])].join('+').replace(/\+(\d+)$/, (q, n) => mod && +n === Math.abs(mod) ? (mod < 0 ? '-' : '+') + n : q);
function roll(e) { e = e.replace(/\s/g, '').toLowerCase(); if (!/^[+-]?(\d*d[1-9]\d*|\d+)([+-](\d*d[1-9]\d*|\d+))*$/.test(e) || !/d/.test(e)) return null; const G = []; let m = 0, tot = 0, n = 0; for (const [, s, c, d, k] of e.matchAll(/([+-]?)(?:(\d*)d(\d+)|(\d+))/g)) { const f = s === '-' ? -1 : 1; if (k) { m += f * k; tot += f * k; continue; } const l = Array.from({ length: Math.min(200, +c || 1) }, () => 1 + Math.floor(Math.random() * +d)); n += l.length; G.push([+d, l]); tot += f * l.reduce((a, b) => a + b, 0); } return { t: e, g: G, mod: m, tot, d: n > 1 || m ? n <= 30 ? G.map(q => q[1].join(' + ')).join(' + ') + (m ? ` ${m < 0 ? '-' : '+'} ${Math.abs(m)}` : '') : `${n} dice` : '' }; }
function cast(pub) { const r = roll(words() || ''); if (!r) return toast(words() ? 'Type dice like 3d6+2.' : 'Pick some dice first.'); const by = GM ? 'GM' : me || 'Player', n = uid(); toast(`<b>${r.tot}</b>${esc(r.t)}${pub ? '' : ', only you saw this'}`);
  if (pub) { const l = Object.keys(S().log || {}).sort(), old = Object.fromEntries(l.slice(0, Math.max(0, l.length - 59)).map(k => [`log/${k}`, null])); put({ ...old, dice: { n, by, ...r }, [`log/${n}`]: { by, t: r.t, tot: r.tot, d: r.d } }, false); } else mine.push({ id: n, by: 'Only you', t: r.t, tot: r.tot, d: r.d, priv: 1 }); cnt = {}; mod = 0; typed = ''; diceUI(); }
function diceUI() {
  const el = $('dice'); if (!el || (el.contains(document.activeElement) && document.activeElement.tagName === 'INPUT')) return logUI(); const w = words();
  el.innerHTML = `${GM ? '' : `<input id="me" value="${esc(me)}" maxlength="24" placeholder="Your name" aria-label="Your name">`}<div class="dk">${[4, 6, 8, 10, 12, 20, 100].map(d => btn(`d${d}${cnt[d] ? `<b>${cnt[d]}</b>` : ''}`, 'die:' + d, '', `aria-label="Add a d${d}"`)).join('')}${btn(I('x'), 'none', '', `${lab('Clear the dice')} ${w ? '' : 'disabled'}`)}</div><div class="r">${btn('-1', 'mod:-1', 'fix')}<input id="typed" value="${esc(w)}" placeholder="3d6+2" aria-label="Dice to roll" autocomplete="off" autocapitalize="off" enterkeyhint="go" style="text-align:center;font-weight:700">${btn('+1', 'mod:1', 'fix')}</div>${btn('Roll for everyone', 'cast:1', 'go')}${btn('Roll in private', 'cast:')}<div id="log" aria-live="polite"></div>`; logUI();
}
const logUI = () => { const e = $('log'); if (e) e.innerHTML = [...Object.entries(S().log || {}).map(([id, l]) => ({ id, ...l })), ...mine].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 60).map(l => `<div><b>${l.tot}</b>${esc(l.by)}: ${esc(l.t)}${l.d ? `<br><span class="s">${esc(l.d)}</span>` : ''}</div>`).join('') || '<p class="s">Rolls show up here.</p>'; };

/* ---------- panels ---------- */
const open = k => { sheet = sheet === k ? '' : k; for (const i of ['lib', 'dice']) $(i)?.classList.toggle('open', sheet === i); navUI(); };
function navUI() { const n = $('nav'); if (n) n.innerHTML = (GM ? btn('Pictures', 'open:lib', '', on(sheet === 'lib')) : '') + btn('Dice', 'open:dice', '', on(sheet === 'dice')); }
function picsUI() { const e = $('pics'); if (!e) return; const map = layer === 'm', q = find.toLowerCase(), l = LIB().filter(o => (o.k === 'm') === map && o.n.toLowerCase().includes(q)), h = l.map(o => `<div class="cell"><button type="button" class="pic" draggable="true" data-a="add:${o.id}" data-id="${o.id}" title="${esc(o.n)}">${o.c ? `<i style="background:${esc(o.c)}"></i>` : pic(o.a, picsUI) ? `<img src="${esc(pic(o.a))}" alt="" loading="lazy">` : '<i style="background:var(--line)"></i>'}<span>${esc(o.n)}</span></button>${o.mine ? btn(I('x'), 'forget:' + o.id, 'x', lab('Remove from your pictures')) : ''}</div>`).join('') || '<p class="s" style="grid-column:1/-1">Nothing by that name.</p>'; e.className = map ? 'maps' : ''; if (e._h !== h) e.innerHTML = e._h = h; }
function render() {
  if (store.loaded === false) return; $('off').hidden = store.status !== 'offline'; if (GM && first && !boards().length) { store.update({ v: 1, scene: 'b1', 'bd/b1': { n: 'Board 1', w: 24, h: 14, ft: 5, gc: 'dark', o: 1 } }); return; }
  drawBoard(); overlay(); if (TV) return tvUI(); const b = B();
  if (GM) {
    $('top').innerHTML = `<div id="tabs">${boards().map(q => btn(`${esc(q.n)}${q.id === S().scene ? '<span class="ontv">TV</span>' : ''}`, 'look:' + q.id, '', on(q.id === at()))).join('')}${btn(I('plus'), 'board', '', lab('New board'))}</div>${at() !== S().scene ? btn(I('tv') + ' Show this board', 'show', 'go') : ''}${btn(I('set') + '<span class="lbl"> Board</span>', 'setup', '', lab('Board size and grid'))}${btn(I('tv') + '<span class="lbl"> Open TV</span>', 'tv', '', lab('Open the TV screen'))}`;
    if (!$('pics')) { $('lib').innerHTML = `<div class="seg" id="lay" role="group" aria-label="Layer"></div>${btn(I('plus') + ' Add pictures', 'files', 'go')}<input id="find" type="search" placeholder="Find" aria-label="Find a picture" autocomplete="off"><div id="pics"></div>`; $('find').oninput = e => { find = e.target.value; picsUI(); }; }
    $('lay').innerHTML = Object.entries(LN).map(([k, n]) => btn(n, 'layer:' + k, '', on(layer === k))).join(''); picsUI(); barUI(); const no = !pieces().length; $('empty').hidden = !no; $('empty').textContent = no ? layer === 'm' ? 'Drag a map picture here' : 'Drag a picture here to make a token' : ''; }
  else { $('empty').hidden = !!b; $('empty').textContent = 'Waiting for the GM'; }
  $('tools').innerHTML = `<div>${[['move', 'Move'], ['rule', 'Measure'], ['pin', 'Point']].map(([k, n]) => btn(I(k) + (wide.matches ? ' ' + n : ''), 'tool:' + k, '', `${on(tool === k)} ${lab(n)}`)).join('')}</div><div>${btn('-', 'zoom:.75', '', lab('Zoom out'))}${btn(I('fit'), 'fit', '', lab('Show the whole board'))}${btn('+', 'zoom:1.33', '', lab('Zoom in'))}${GM ? btn(I('undo'), 'undo', '', `${lab('Undo')} ${undo.length ? '' : 'disabled'}`) : ''}</div>`; svg.classList.toggle('cross', tool !== 'move'); if (first) { diceUI(); navUI(); } else logUI(); news();
}
function barUI() {
  const e = $('bar'), l = [...sel].map(P1).filter(Boolean), t = l[0]; if (e.contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName) && l.length) return; e.hidden = !l.length; if (!l.length) return void (e.innerHTML = '');
  const one = l.length === 1; e.innerHTML = (one ? t.l === 'm' ? `<label>Squares across<input type="number" data-f="across" min="1" max="200" step="any" value="${+t.w.toFixed(2)}"></label>` : `<input data-f="n" value="${esc(t.n || '')}" maxlength="40" placeholder="Name" aria-label="Name on the board">` : `<span class="n">${l.length} picked</span>`)
    + (one && t.l === 'm' ? '' : btn('-', 'grow:-1', '', lab('Smaller')) + (one ? `<span class="n">${+t.w.toFixed(2)} x ${+t.h.toFixed(2)}</span>` : '') + btn('+', 'grow:1', '', lab('Bigger')))
    + btn(I('turn'), 'turn', '', lab('Turn')) + btn(I('copy'), 'copy', '', lab('Copy')) + `<select data-f="l" aria-label="Layer">${Object.entries(LN).map(([k, n]) => `<option value="${k}" ${t.l === k ? 'selected' : ''}>${n}</option>`).join('')}</select>` + btn('Front', 'front') + btn('Back', 'back') + btn(I('lock'), 'lock', '', `${on(l.every(q => q.k))} ${lab('Lock in place')}`) + btn(I('del'), 'del', 'bad', lab('Take it off the board'));
}
const picked = () => [...sel].map(P1).filter(Boolean), each = f => { const u = {}; for (const t of picked()) for (const [k, v] of Object.entries(f(t))) u[`tk/${t.id}/${k}`] = v; if (Object.keys(u).length) put(u); };
const STEP = [.5, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20], grow = d => each(t => { const s = Math.min(t.w, t.h), n = d > 0 ? STEP.find(v => v > s + .01) : [...STEP].reverse().find(v => v < s - .01); return n ? { w: +(t.w / s * n).toFixed(3), h: +(t.h / s * n).toFixed(3) } : {}; });
const dupe = (l, off = 1) => { if (!l.length) return; const u = {}, ids = []; let o = top(layer); for (const { id, ...t } of l) { const n = uid() + ids.length; ids.push(n); u['tk/' + n] = { ...t, b: at(), l: layer, x: t.x + off, y: t.y, o: o++ }; } sel = new Set(ids); put(u); render(); };
function setup() {
  const b = B(); $('pop').innerHTML = `<h2>Board</h2><label>Name<input data-b="n" value="${esc(b.n)}" maxlength="30"></label><div class="r"><label class="sp">Squares across<input data-b="w" type="number" min="1" max="200" value="${b.w}"></label><label class="sp">Squares down<input data-b="h" type="number" min="1" max="200" value="${b.h}"></label></div><div class="r"><label class="sp">Grid lines<select data-b="gc">${[['dark', 'Dark'], ['light', 'Light'], ['', 'None']].map(([v, n]) => `<option value="${v}" ${(b.gc || '') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="sp">Feet per square<input data-b="ft" type="number" min="1" max="1000" value="${b.ft || 5}"></label></div><div class="r mt" style="margin-top:12px">${btn('Snap to the grid', 'snap', '', on(snap))}${btn('TV shows my view', 'view', '', on(S().view?.b === at()))}</div>${btn('Done', 'shut', 'go')}${boards().length > 1 ? btn('Delete this board', 'unboard', 'bad') : ''}`; if (!$('pop').open) $('pop').showModal();
}
const A = {
  look(id) { look = id; sel.clear(); render(); }, show() { put({ scene: at(), view: null }); }, setup, shut() { $('pop').close(); }, tv() { window.open('/ur2/tv/' + location.search, 'ur2-tv'); }, snap() { snap = !snap; setup(); },
  board() { const id = uid(), n = boards(); look = id; sel.clear(); put({ [`bd/${id}`]: { n: 'Board ' + (n.length + 1), w: 24, h: 14, ft: 5, gc: 'dark', o: Math.max(0, ...n.map(b => b.o || 0)) + 1 } }); layer = 'm'; render(); },
  unboard() { const id = at(), u = { [`bd/${id}`]: null }; for (const t of pieces(id)) u[`tk/${t.id}`] = null; if (S().scene === id) u.scene = boards().find(b => b.id !== id).id; look = null; $('pop').close(); put(u); toast('Board deleted. Undo brings it back.'); },
  view() { if (S().view?.b === at()) put({ view: null }); else { const [W, H] = size(), z = cam.z * U; put({ view: { b: at(), x: +(-cam.x / z).toFixed(2), y: +(-cam.y / z).toFixed(2), w: +(W / z).toFixed(2), h: +(H / z).toFixed(2) } }); } setTimeout(setup, 50); },
  layer(k) { layer = k; sel.clear(); render(); }, tool(k) { tool = k; render(); }, zoom(f) { zoom(+f); }, fit() { fit(); overlay(); }, files() { $('file').click(); }, add(id) { place(inLib(id)); if (!wide.matches) open(''); }, forget(id) { put({ [`lib/${id}`]: null }); toast('Removed from your pictures. Pieces on the board stay.'); },
  undo() { const u = undo.pop(); if (u) store.update(u); render(); }, grow(d) { grow(+d); }, turn() { each(t => ({ r: ((t.r || 0) + 45) % 360 })); }, lock() { const v = picked().every(t => t.k) ? null : 1; each(() => ({ k: v })); }, copy() { dupe(picked()); }, del() { const u = {}; for (const t of picked()) u[`tk/${t.id}`] = null; sel.clear(); put(u); render(); },
  front() { let o = top(layer); each(() => ({ o: o++ })); }, back() { let o = Math.min(0, ...pieces().filter(t => t.l === layer).map(t => t.o || 0)) - 1; each(() => ({ o: o-- })); },
  die(d) { if (typed) typed = ''; cnt[d] = Math.min(99, (cnt[d] || 0) + 1); diceUI(); }, mod(n) { mod += +n; typed = ''; diceUI(); }, none() { cnt = {}; mod = 0; typed = ''; diceUI(); }, cast(p) { document.activeElement?.blur(); cast(!!p); }, open
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) { const [k, ...v] = b.dataset.a.split(':'); A[k]?.(v.join(':')); if (b.closest('#dice,#tools,#bar')) document.activeElement?.blur?.(); } });
document.addEventListener('input', e => { if (e.target.id === 'typed') { typed = e.target.value; cnt = {}; mod = 0; } if (e.target.id === 'me') { me = e.target.value.trim(); try { localStorage.setItem('ur2-me', me); } catch { /* private window */ } } });
document.addEventListener('change', e => { const f = e.target.dataset.f, q = e.target.dataset.b, v = e.target.value;
  if (f === 'n') each(() => ({ n: v.trim() || null })); if (f === 'l') { layer = v; const o = top(v); each(() => ({ l: v, o })); e.target.blur(); render(); } if (f === 'across' && +v > 0) { const t = picked()[0], w = clamp(+v, 1, 200); resize(t, w, +(t.h / t.w * w).toFixed(3)); }
  if (q) put({ [`bd/${at()}/${q}`]: ['w', 'h', 'ft'].includes(q) ? clamp(Math.round(+v) || 1, 1, q === 'ft' ? 1000 : 200) : v.trim() || (q === 'n' ? 'Board' : null) }); });
document.addEventListener('keydown', e => {
  const typing = /INPUT|SELECT|TEXTAREA/.test(e.target.tagName), k = e.key.toLowerCase(); if (e.key === 'Enter' && e.target.id === 'typed') { typed = e.target.value; e.target.blur(); return cast(true); } if (e.key === 'Enter' && typing) return e.target.blur(); if (typing || TV || $('pop')?.open) return;
  if (g && (g.t === 'move' || g.t === 'rule') && g.on && (k === ' ' || k === 'w')) { e.preventDefault(); if (g.t === 'move') g.way.push(g.at); else g.p.push(g.to); return; } if (k === 'escape') { if (g) return drop(); sel.clear(); tool = 'move'; return render(); }
  if (k === 'v') return A.tool('move'); if (k === 'm') return A.tool('rule'); if (k === 'p') return A.tool('pin'); if (!GM) return; const c = e.ctrlKey || e.metaKey;
  if (c && k === 'z') { e.preventDefault(); return A.undo(); } if (c && k === 'c') { clip = picked(); return; } if (c && k === 'v') return void dupe(clip); if (c && k === 'd') { e.preventDefault(); return A.copy(); } if (c || e.altKey || !sel.size) return;
  if (k === 'delete' || k === 'backspace') { e.preventDefault(); A.del(); } if (k === 'r') A.turn(); if (k === '[') grow(-1); if (k === ']') grow(1); const go = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k]; if (go) { e.preventDefault(); each(t => t.k ? {} : { x: t.x + go[0], y: t.y + go[1] }); }
});

/* ---------- news from the others: a ruler, a ping, a roll ---------- */
function news() {
  const s = S(); if (!first) { if (s.ping && s.ping.n !== seen.ping && s.ping.b === at()) pinged(s.ping.x, s.ping.y); if (s.rule && s.rule.n !== seen.rule && s.rule.b === at() && s.rule.by !== tab) fade(ruler(s.rule.p, s.rule.x)); if (s.dice && s.dice.n !== seen.dice) TV ? show3d(s.dice) : s.dice.by !== (GM ? 'GM' : me || 'Player') && toast(`<b>${s.dice.tot}</b>${esc(s.dice.by)}: ${esc(s.dice.t)}`); }
  seen = { ping: s.ping?.n, rule: s.rule?.n, dice: s.dice?.n }; first = false;
}
function tvUI() { $('title').hidden = !!B(); const l = pieces(); $('cr').textContent = !B() ? 'Built-in maps and tokens by 2-Minute Tabletop (https://2minutetabletop.com/)' : ''; news(l); }
let box, d1, d2; const load = () => box ??= import('/ur/js/dice3d.js').then(m => document.fonts.load('800 60px Anybody').catch(() => {}).then(() => m.dicebox(document.querySelector('#throw canvas')))).catch(() => null);
async function show3d(D) {
  const el = $('throw'), sum = $('sum'); clearTimeout(d1); clearTimeout(d2); sum.classList.remove('on'); sum.replaceChildren(); const b = await Promise.race([load(), new Promise(r => setTimeout(r, 2500, null))]); if (S().dice?.n !== D.n) return; el.classList.add('on'); let r = { ms: 0 }; try { r = b?.roll(D.g || [], matchMedia('(prefers-reduced-motion:reduce)').matches) || r; } catch { /* the total still shows */ }
  d1 = setTimeout(() => { sum.innerHTML = `<p>${esc(D.by)} rolls ${esc(D.t)}</p><b>${D.tot}</b><p>${esc(D.d)}</p>`; sum.classList.add('on'); d2 = setTimeout(() => { el.classList.remove('on'); setTimeout(() => { if (!el.classList.contains('on')) b?.clear(); }, 300); }, 6000); }, r.ms + 100);
}
store.onChange(render); render(); new ResizeObserver(() => { if (TV) fit(); else if (!cam) fit(B(), true); overlay(); }).observe(svg); wide.addEventListener('change', () => { sheet = ''; open(''); render(); });
if (TV) { setTimeout(load, 1500); const wake = () => document.visibilityState === 'visible' && navigator.wakeLock?.request('screen').catch(() => {}); wake(); document.addEventListener('visibilitychange', wake); document.addEventListener('dblclick', () => document.documentElement.requestFullscreen?.()); }
