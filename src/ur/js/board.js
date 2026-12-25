// Draws one map and its pieces as SVG, 100 units to a square. Used by the TV, the GM screen and the editor.
import * as K from './core.js'; import { pic } from './data.js';
export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const U = 100, NS = 'http://www.w3.org/2000/svg', HUE = { aberration: '#5b3a78', beast: '#6d4c2b', celestial: '#b08a1e', construct: '#5c6773', dragon: '#8f1f1f', elemental: '#b4541a', fey: '#2f7d57', fiend: '#7a1c36', giant: '#4d5b34', humanoid: '#2d4f7c', monstrosity: '#6b2f5e', ooze: '#3f7a36', plant: '#35662c', undead: '#3a4a52' };
export const hue = o => o.color || HUE[Object.keys(HUE).find(k => String(o.type || '').toLowerCase().includes(k))] || '#4a5563';
const initials = n => n.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const rects = (M, on) => { let p = ''; for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) { if (!on(x, y)) continue; let e = x; while (e < M.w && on(e, y)) e++; p += `M${x * U} ${y * U}H${e * U}V${(y + 1) * U}H${x * U}Z`; x = e; } return p; };
function zone(z, gm) {
  const X = z.x * U, Y = z.y * U, w = z.w * U, h = z.h * U, c = X + w / 2, d = Y + h / 2, label = gm ? `<text x="${c}" y="${Y + 26}" text-anchor="middle" class="u-s">${esc(z.n)}</text>` : '';
  if (z.kind === 'spin') { const r = w / 2 * .72, a = (z.deg || 45) < 0 ? -1 : 1; return [0, 120, 240].map(q => `<g transform="rotate(${q} ${c} ${d}) translate(${c} ${d}) scale(${a} 1)" class="u-arrow"><path d="M${r * .5} ${-r * .866}A${r} ${r} 0 0 1 ${r * .96} ${-r * .28}"/><path d="M${r * .99} ${-r * .46}L${r * .96} ${-r * .28}L${r * .8} ${-r * .37}"/></g>`).join(''); }
  if (z.kind === 'push') return `<rect x="${X}" y="${Y}" width="${w}" height="${h}" fill="#f2c230" opacity=".12"/><g transform="translate(${c} ${d}) rotate(${Math.atan2(z.dy || 0, z.dx || 0) * 180 / Math.PI})" class="u-arrow"><path d="M-40 0H40M14 -26L40 0L14 26"/></g>` + label;
  const live = z.live !== false; return `<g opacity="${live ? .9 : .55}"><rect x="${X + 6}" y="${Y + 6}" width="${w - 12}" height="${h - 12}" rx="12" fill="${live ? '#7a1f08' : '#1b2027'}" opacity=".6"/><path d="${Array.from({ length: Math.round(z.h * 3) }, (_, i) => `M${X + 20} ${Y + 20 + i * 33}H${X + w - 20}`).join('')}" stroke="${live ? '#ff8a5c' : '#8a94a1'}" stroke-width="8" stroke-linecap="round"/></g>` + (z.w > 1 ? label : '');
}
function piece(s, t, o, w, h, tv, again, edit) {
  const src = pic(o.art, again), big = Math.max(w, h), z = o.zoom || (t.k === 'obj' ? 1 : 1.12), foe = t.k === 'foe', hero = t.k === 'hero', r = Math.min(w, h) * 44, bad = foe && t.hp <= t.max / 2, down = t.tag?.Down, W = w * U, H = h * U; let g = '';
  if (foe && o.aura) g += `<circle r="${(o.aura.ft / 5 + w / 2) * U}" fill="#ffd84d" opacity=".13" pointer-events="none"/>`; if (t.tag?.Shielded) g += `<circle r="${w * 58}" fill="#7fe3ff22" stroke="#7fe3ff" stroke-width="8"/>`;
  if (t.k === 'obj') {
    if (o.kind === 'switch') g += (src ? `<image href="${src}" x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}"/>` : `<rect x="${-W / 2 + 3}" y="${-H / 2 + 3}" width="${W - 6}" height="${H - 6}" rx="14" fill="${t.off ? '#59636f' : '#b3202a'}" stroke="#fff" stroke-width="6"/><text y="13" text-anchor="middle" class="u-l">${t.off ? 'OFF' : 'ON'}</text>`) + `<text y="${-H / 2 - 16}" text-anchor="middle" class="u-n">${esc(K.name(s, t))}</text>`;
    else if (src) g += `<image href="${src}" x="${-W * z / 2}" y="${-H * z / 2}" width="${W * z}" height="${H * z}" ${down ? 'opacity=".35"' : ''}/>`;
    else if (o.kind === 'loot') g += `<g stroke="#17191d" stroke-width="4"><rect x="-26" y="-18" width="52" height="42" fill="#fff"/><rect x="-6" y="-18" width="12" height="42" fill="#c4161c"/><rect x="-32" y="-30" width="64" height="16" fill="#c4161c"/></g>`;
    else g += `<rect x="${-W / 2 + 5}" y="${-H / 2 + 5}" width="${W - 10}" height="${H - 10}" rx="14" fill="${esc(o.color || '#5c6773')}" stroke="#17191d" stroke-width="6"/><text y="11" text-anchor="middle" class="u-n">${esc(K.name(s, t))}</text>`;
    if (o.kind === 'loot' && !tv && !edit) g += `<text y="${H / 2 + 14}" text-anchor="middle" class="u-s">${esc(K.inside(s, t).split(/[:.]/)[0])}</text>`;
  } else {
    if (src) g += `<image href="${src}" x="${-W * z / 2}" y="${-H * z / 2 - (z > 1.6 ? 12 : 0)}" width="${W * z}" height="${H * z}" ${down ? 'opacity=".35"' : ''}/>`;
    else g += `<circle r="${r}" fill="${esc(down ? '#777' : hue(o))}" stroke="#fff" stroke-width="${6 + big}"/><circle r="${r + 5}" fill="none" stroke="#17191d" stroke-width="4"/><text y="${r * .32}" text-anchor="middle" fill="${esc(hero && o.on || '#fff')}" class="u-i" style="font-size:${r * .86}px">${esc(hero && o.tagl || initials(o.n))}</text>`;
    const tag = hero ? (src ? o.tagl || initials(o.n) : '') : t.no || '', e = w * 36;
    if (tag !== '') g += `<circle cx="${e}" cy="${e}" r="20" fill="${esc(bad ? '#e0261b' : hero ? hue(o) : '#17191d')}" stroke="#fff" stroke-width="4"/><text x="${e}" y="${e + 9}" text-anchor="middle" class="u-t" fill="${esc(hero && o.on || '#fff')}">${esc(tag)}</text>`; else if (bad) g += `<circle cx="${e}" cy="${e}" r="14" fill="#e0261b" stroke="#fff" stroke-width="4"/>`;
    if (down) g += '<text y="12" text-anchor="middle" class="u-n">Down</text>'; if (t.nm || (o.solo && !t.of)) g += `<text y="${H / 2 + 38}" text-anchor="middle" class="u-n">${esc(K.name(s, t))}</text>`;
  }
  if (!tv && t.max && !(hero && down)) { const p = Math.max(0, t.hp / t.max), y = H / 2 - 8; g += `<rect x="${-W / 2 + 10}" y="${y}" width="${W - 44}" height="11" fill="#17191d"/><rect x="${-W / 2 + 10}" y="${y}" width="${(W - 44) * p}" height="11" fill="${foe ? '#e0261b' : '#4cc173'}"/>`; }
  const l = Object.keys(t.tag || {}).filter(k => k !== 'Down' && k !== 'Shielded'); if (l.length) g += `<text y="${-H / 2 - (o.kind === 'switch' ? 50 : 12)}" text-anchor="middle" class="u-s">${esc(l.join(', '))}</text>`; return g;
}
const shape = A => { const r = A.ft / 5 * U, x = A.x * U, y = A.y * U, d = (A.a || 0) * 180 / Math.PI; return A.k === 'circle' ? `<circle cx="${x}" cy="${y}" r="${r}"/>` : A.k === 'cube' ? `<rect x="${x - r / 2}" y="${y - r / 2}" width="${r}" height="${r}"/>` : `<g transform="translate(${x} ${y}) rotate(${d})">${A.k === 'cone' ? `<path d="M0 0L${r} ${-r / 2}V${r / 2}Z"/>` : `<rect y="-50" width="${r}" height="100"/>`}</g>`; };
export function board(svg, { tv = false, edit = false, whole = false } = {}) {
  svg.innerHTML = '<g class="bg"></g><g class="zn"></g><g class="hl"></g><g class="ar"></g><g class="tks"></g><g class="fg"></g><g class="am"></g><g class="sd"></g><g class="ov"></g>';
  const [bg, zn, hl, ar, tk, fg, am, sd, ov] = svg.children, els = {}; let shown, box = null, anim, args; const set = (g, h) => { if (g._h !== h) g.innerHTML = g._h = h; }, again = () => args && draw(...args);
  const look = b => { if (box && box.join() === b.join()) return; const a = box; box = b; cancelAnimationFrame(anim); if (!a || !tv || matchMedia('(prefers-reduced-motion:reduce)').matches) return svg.setAttribute('viewBox', b.join(' ')); const t0 = performance.now(), go = t => { const p = Math.min(1, (t - t0) / 500), e = 1 - (1 - p) ** 3; svg.setAttribute('viewBox', a.map((v, i) => v + (b[i] - v) * e).join(' ')); if (p < 1) anim = requestAnimationFrame(go); }; anim = requestAnimationFrame(go); };
  function draw(s, m, sel, x = {}) {
    args = [s, m, sel, x]; const M = K.mapOf(s, m); if (!M) { svg.setAttribute('viewBox', '0 0 100 100'); for (const g of svg.children) set(g, ''); return; }
    const W = M.w * U, H = M.h * U, key = m + '|' + M.id; if (shown !== key) { shown = key; box = null; for (const id in els) { els[id].remove(); delete els[id]; } }
    set(ar, s.area?.m === m ? shape(s.area) : ''); const v = tv && !whole && s.view?.m === m ? s.view : null; look(v ? [v.x * U, v.y * U, v.w * U, v.h * U] : [0, 0, W, H]); svg.dataset.w = M.w; svg.dataset.h = M.h;
    const src = pic(M.img, again), k = (M.iw || M.w) * U, line = { dark: '#2a180a38', light: '#ffffff2a', none: '' }[M.grid || 'dark'];
    set(bg, `<rect width="${W}" height="${H}" fill="${esc(M.bg || '#3b414a')}"/>` + (src ? `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><image href="${src}" x="${-(M.ox || 0) * U}" y="${-(M.oy || 0) * U}" width="${k}" height="${M.ih ? M.ih * U : k}" preserveAspectRatio="${M.ih ? 'none' : 'xMinYMin meet'}"/></svg>` : '')
      + (line ? `<path d="${Array.from({ length: M.w + 1 }, (_, i) => `M${i * U} 0V${H}`).join('')}${Array.from({ length: M.h + 1 }, (_, i) => `M0 ${i * U}H${W}`).join('')}" stroke="${line}" stroke-width="2.5" fill="none"/>` : '') + (x.cells ? [['#', '#d3212c'], ['~', '#c98a00'], ['E', '#7a2bd0'], ['H', '#1f8f4d']].map(([c, f]) => `<path d="${rects(M, (a, b) => K.cell(M, a, b) === c)}" fill="${f}" opacity=".45"/>`).join('') : ''));
    set(zn, K.hot(s, m).map(z => zone(z, !tv)).join('')); set(hl, (x.reach || []).map(([a, b]) => `<rect x="${a * U + 6}" y="${b * U + 6}" width="88" height="88" rx="12"/>`).join(''));
    const F = s.fog?.['m' + m], dark = (a, b) => F?.[b * M.w + a] === '1'; set(fg, F && F.includes('1') ? `<path d="${rects(M, dark)}" fill="#0c0e12" ${tv ? '' : 'opacity=".55"'}/>` : '');
    const list = K.toks(s, m).filter(t => !tv || (!t.hid && (t.k === 'hero' || !F || (([w, h]) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!dark(t.x + i, t.y + j)) return true; })(K.dim(s, t))))), live = new Set(list.map(t => t.id)), sat = {}; list.sort((a, b) => !!a.on - !!b.on);
    for (const t of list) {
      let g = els[t.id]; const o = K.def(s, t), [bw, bh] = K.dim(s, t), [w, h] = t.on ? [1, 1].map(() => K.own(s, t)) : [bw, bh]; if (!g) { g = els[t.id] = document.createElementNS(NS, 'g'); g.dataset.id = t.id; g.innerHTML = '<g class="in"></g>'; t.k === 'obj' ? tk.prepend(g) : tk.append(g); }
      // a rider sits up on its mount's back; the second one sits behind
      let lift = ''; if (t.on) { const n = sat[t.on] = (sat[t.on] || 0) + 1, M = els[t.on]; if (M && !(M.compareDocumentPosition(g) & 4)) tk.append(g); lift = ` translate(${(n === 1 ? 20 : -14) * bw}px,${-bh * 46 - (n - 1) * 14}px) scale(${w === bw ? .7 : 1})`; } else if (list.some(q => q.on === t.id && K.own(s, q) === w)) lift = ' scale(1.2)';
      const html = (s.cur === t.id ? `<circle r="${w * 62 + 6}" fill="${t.k === 'hero' ? '#3b7bff33' : '#ff3b3033'}" stroke="${t.k === 'hero' ? '#3b7bff' : '#ff3b30'}" stroke-width="9"/>` : '') + piece(s, t, o, w, h, tv, again, edit) + (t.id === sel ? `<rect x="${-w * 50 + 2}" y="${-h * 50 + 2}" width="${w * 100 - 4}" height="${h * 100 - 4}" rx="14" class="u-sel"/>` : '');
      g.style.transform = `translate(${(t.x + bw / 2) * U}px,${(t.y + bh / 2) * U}px)${lift}`; g.style.opacity = t.hid ? .45 : !tv && !edit && t.k === 'foe' && (s.phase === 'foes' || (s.order === 'init' && K.turnOf(s) === K.keyOf(t))) && t.act === s.round ? .55 : 1; if (g._h !== html) g.firstChild.innerHTML = g._h = html;
    }
    // who is attacking whom, while the GM is still deciding
    const A = s.aim, p = A && list.find(t => t.id === A.f), q = A && list.find(t => t.id === A.t); set(am, p && q ? (() => { const [a, b] = [p, q].map(t => { const [w, h] = K.dim(s, t); return [(t.x + w / 2) * U, (t.y + h / 2) * U]; }), n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / n, (b[1] - a[1]) / n], z = Math.min(n * .3, 46), e = [b[0] - u[0] * z, b[1] - u[1] * z]; return `<path d="M${a[0] + u[0] * z} ${a[1] + u[1] * z}L${e}"/><path d="M${e[0] - u[0] * 30 - u[1] * 22} ${e[1] - u[1] * 30 + u[0] * 22}L${e}L${e[0] - u[0] * 30 + u[1] * 22} ${e[1] - u[1] * 30 - u[0] * 22}"/>`; })() : '');
    // the saddle: a small horseshoe on a mount, only for the piece in hand. Tap it to get on or off.
    const S = x.saddle, mt = S && list.find(t => t.id === S.id); set(sd, mt ? `<g data-a="${S.on ? 'off' : 'ride'}:${S.on ? S.who : S.who + ',' + S.id}" role="button" aria-label="${esc(S.label)}" transform="translate(${Math.max(30, mt.x * U - 4)} ${Math.max(30, mt.y * U - 8)})"><title>${esc(S.label)}</title><circle r="48" fill="transparent"/><circle r="27" fill="${S.on ? '#1f45b5' : '#fff'}" stroke="#17191d" stroke-width="4"/><path d="M-10 13C-20 -2 -12 -15 0 -15S20 -2 10 13" fill="none" stroke="${S.on ? '#fff' : '#17191d'}" stroke-width="7" stroke-linecap="round"/></g>` : '');
    for (const id in els) if (!live.has(id)) { const g = els[id]; delete els[id]; if (tv) { g.classList.add('die'); setTimeout(() => g.remove(), 700); } else g.remove(); }
  }
  // a walked path with its distance; kind is ok, far or no
  draw.path = (p, w, h, label, kind = 'ok') => { const c = ([x, y]) => [(x + w / 2) * U, (y + h / 2) * U], [x, y] = p[p.length - 1], [X, Y] = c([x, y]), top = y < 2; return `<g class="u-path ${kind}">${p.length > 1 ? `<path d="M${p.map(q => c(q).join(' ')).join('L')}"/><circle cx="${c(p[0])[0]}" cy="${c(p[0])[1]}" r="16"/>` : ''}<rect x="${x * U + 4}" y="${y * U + 4}" width="${w * U - 8}" height="${h * U - 8}" rx="14"/><text x="${Math.max(label.length * 14, Math.min(svg.dataset.w * U - label.length * 14, X))}" y="${top ? Y + h * 50 + 62 : Y - h * 50 - 66}" text-anchor="middle" class="u-big">${esc(label)}</text></g>`; };
  draw.trail = (p, w, h, label) => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'trail'); g.innerHTML = draw.path(p, w, h, label); svg.insertBefore(g, tk); setTimeout(() => g.remove(), 3000); };
  // big art hangs over the next square: a tap there means the piece standing on that square.
  // someone standing over a hero who is down comes first too
  draw.who = (id, x, y) => { const [s, m] = args, on = t => { const [w, h] = K.dim(s, t); return x >= t.x && y >= t.y && x < t.x + w && y < t.y + h; }, t = K.tok(s, id); return !t || t.on || K.riders(s, id).length || (on(t) && !t.tag?.Down) ? id : K.toks(s, m).find(q => q.k !== 'obj' && !q.on && !q.tag?.Down && els[q.id] && on(q))?.id || id; };
  draw.over = h => set(ov, h); draw.el = id => els[id]; draw.at = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x / U, p.y / U]; };
  draw.hit = id => { const g = els[id]; if (!g) return; g.classList.remove('hit'); g.getBoundingClientRect(); g.classList.add('hit'); };
  draw.ping = (x, y) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = `<circle cx="${x * U}" cy="${y * U}" r="70" class="u-ping"/>`; svg.append(g); setTimeout(() => g.remove(), 2600); };
  return draw;
}
// dragging pieces, tapping pieces, and dragging over empty floor. on: {piece(id) or null if it can't move, group(id), drag(id,x,y), move(id,x,y), tap(id|null,x,y,e), floor(x0,y0,x1,y1,done), wants()}
export function hands(svg, draw, on) {
  let g = null; const spot = (d, x, y) => [Math.max(0, Math.min(svg.dataset.w - d.t.w, Math.round(x - d.dx))), Math.max(0, Math.min(svg.dataset.h - d.t.h, Math.round(y - d.dy)))];
  svg.addEventListener('pointerdown', e => {
    if (e.button || (g && !e.isPrimary) || e.target.closest('.sd')) return; const q = !on.floorFirst?.() && e.target.closest('.tks>g'), [x, y] = draw.at(e), id = q && draw.who(q.dataset.id, x, y), t = q && on.piece(id), b = { x, y, sx: e.clientX, sy: e.clientY };
    if (q && !t) { g = { ...b, id }; return; } if (!q && !on.wants?.(e)) { g = { ...b, tap: 1 }; return; }
    g = q ? { ...b, id, t, dx: x - t.x, dy: y - t.y, els: (on.group?.(id) || [id]).map(draw.el).filter(Boolean).map(el => [el, el.style.transform]) } : { ...b, floor: 1 }; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
  svg.addEventListener('pointermove', e => { if (!g) return; if (!g.on && Math.hypot(e.clientX - g.sx, e.clientY - g.sy) < 7) return; g.on = true; const [x, y] = draw.at(e); if (g.floor) on.floor(g.x, g.y, x, y, false, e); else if (g.t) { for (const [el, b] of g.els) { el.classList.add('drag'); el.style.transform = `${b} translate(${(x - g.x) * U}px,${(y - g.y) * U}px)`; } on.drag?.(g.id, ...spot(g, x, y)); } });
  const end = e => { if (!g) return; const d = g; g = null; for (const [el, b] of d.els || []) { el.classList.remove('drag'); el.style.transform = b; } if (e.type === 'pointercancel') return on.cancel?.(); const [x, y] = draw.at(e); if (d.floor && (d.on || on.floorTap?.())) on.floor(d.x, d.y, x, y, true, e); else if (d.t && d.on) on.move(d.id, ...spot(d, x, y)); else if (!d.on) on.tap(d.id || null, x, y, e); };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
}
// pinch, or Ctrl and the wheel, to zoom. on(factor, x, y): x and y are the point to keep still, in the box
export function pinch(box, on) {
  let was; const two = e => [Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), (e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2], go = (f, x, y) => { const r = box.getBoundingClientRect(); on(f, x - r.left, y - r.top); };
  box.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); go(Math.exp(-e.deltaY / 240), e.clientX, e.clientY); }, { passive: false });
  box.addEventListener('touchstart', e => { was = e.touches.length === 2 ? two(e) : null; }, { passive: true }); box.addEventListener('touchmove', e => { if (e.touches.length !== 2 || !was) return; e.preventDefault(); const q = two(e); go(q[0] / was[0], q[1], q[2]); was = q; }, { passive: false }); box.addEventListener('touchend', () => { was = null; });
}
