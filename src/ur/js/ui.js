// Small page helpers shared by every screen, and the stat block.
import * as K from './core.js'; import { esc, hue } from './board.js'; import { pic } from './data.js';
export { esc }; export const $ = i => document.getElementById(i);
export const btn = (t, a, c = '', x = '') => `<button type="button" class="${c}" data-a="${esc(a)}" ${x}>${t}</button>`;
export const cr = o => o.cr === '' || o.cr == null ? '' : 'CR ' + ({ .125: '1/8', .25: '1/4', .5: '1/2' }[o.cr] || o.cr);
export const face = (o, z = 34) => { const s = pic(o.art); return s ? `<img src="${s}" alt="" width="${z}" height="${z}">` : `<i class="face" style="width:${z}px;height:${z}px;background:${esc(hue(o))}"></i>`; };
const list = (t, l) => l?.length ? `<p><b>${t}</b> ${esc(l.join(', '))}</p>` : '';
export function block(o, h = 1) {
  const line = a => `<p><b>${esc(a.n)}${a.k && a.k !== 'Action' ? ` (${esc(a.k.toLowerCase())})` : ''}${a.rch ? ` (recharges on ${a.rch === 6 ? 6 : a.rch + ' to 6'})` : a.uses ? ` (${a.uses} times)` : ''}.</b> ${esc(a.t)}</p>`;
  return `<div class="sb"><p class="s">${esc([o.sz, o.type, cr(o)].filter(Boolean).join(', '))}</p><p><b>AC</b> ${esc(o.ac)} &nbsp; <b>HP</b> ${K.count(o.hp, h)}${o.hd ? ` (${esc(o.hd)})` : ''} &nbsp; <b>Speed</b> ${esc(o.sps || o.sp + ' ft')}</p>
  <div class="six">${K.AB.map((a, i) => `<div><b>${a}</b><span>${K.sg(Math.floor(((o.ab?.[i] ?? 10) - 10) / 2))}</span><small>save ${K.sg(o.sv?.[i] ?? 0)}</small></div>`).join('')}</div>
  ${o.sk ? `<p><b>Skills</b> ${esc(o.sk)}</p>` : ''}${list('Hurt double by', o.vul)}${list('Resists', o.res)}${list('Immune to', o.imm)}${list('Cannot be', o.cimm)}${o.se ? `<p><b>Senses</b> ${esc(o.se)}</p>` : ''}${o.la ? `<p><b>Languages</b> ${esc(o.la)}</p>` : ''}
  ${o.note ? `<p>${esc(o.note)}</p>` : ''}${(o.tr || []).map(([n, t]) => `<p>${n ? `<b>${esc(n)}.</b> ` : ''}${esc(t)}</p>`).join('')}${o.aura ? `<p><b>Within ${o.aura.ft} ft.</b> ${esc(o.aura.t)}</p>` : ''}${o.mt ? `<p><b>Multiattack.</b> ${esc(o.mt)}</p>` : o.multi > 1 ? `<p><b>${o.multi} attacks a turn.</b></p>` : ''}${(o.act || []).map(line).join('')}</div>`;
}
// type to find a monster; shows nothing until you type, except your own and the current pack
export function finder(host, all, pick, first = () => []) {
  host.innerHTML = '<input type="search" placeholder="Find a monster" aria-label="Find a monster" autocomplete="off"><div class="found"></div>'; const [inp, out] = host.children;
  const draw = () => { const q = inp.value.trim().toLowerCase(), m = Object.values(all()), l = q ? m.filter(o => (o.n + ' ' + o.type + ' ' + cr(o)).toLowerCase().includes(q)).sort((a, b) => b.n.toLowerCase().startsWith(q) - a.n.toLowerCase().startsWith(q) || a.n.localeCompare(b.n)).slice(0, 40) : first(m); out.innerHTML = l.map(o => `<button type="button" data-m="${esc(o.id)}">${face(o, 30)}<span>${esc(o.n)}<small>${esc([cr(o), o.type].filter(Boolean).join(', '))}</small></span></button>`).join('') || (q ? '<p class="s">Nothing by that name.</p>' : ''); };
  inp.oninput = draw; out.onclick = e => { const b = e.target.closest('[data-m]'); if (b) pick(b.dataset.m); }; draw(); return draw;
}
export const clicks = (A, root = document) => root.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) { const [k, ...v] = b.dataset.a.split(':'); A[k]?.(v.join(':'), b); } });
