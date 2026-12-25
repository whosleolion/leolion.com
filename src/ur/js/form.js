// Turns a list of fields into a form that edits an object in place. All the editors are made of this.
import { pic, upload } from './data.js';
export function el(tag, props = {}, ...kids) { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (k === 'class') e.className = v; else if (k.startsWith('on')) e[k] = v; else if (v === true) e.setAttribute(k, ''); else if (v != null && v !== false) e.setAttribute(k, v); e.append(...kids.flat().filter(k => k != null && k !== false)); return e; }
const words = v => v.split(',').map(t => t.trim()).filter(Boolean);
const DMG = { put: l => (l || []).map(q => q.filter(Boolean).join(' ')).join(', '), get: v => words(v).map(t => { const m = t.match(/^([\dd+\-\s]+?)(?:\s+([a-z]+))?(?:\s+(adv))?$/i); return m ? [m[1].replace(/\s/g, ''), (m[2] || '').toLowerCase(), ...(m[3] ? ['adv'] : [])] : null; }).filter(Boolean) };
let n = 0;
// field: {k key, l label, t type, ...}. o: object, or a function key => object for things that differ by level
export function form(fields, o, changed) {
  const at = typeof o === 'function' ? o : () => o, box = el('div', { class: 'form' });
  for (const f of fields) {
    if (!f) continue; if (f.show && !f.show(at(f.k))) continue; const src = at(f.k), id = 'f' + ++n, get = () => src[f.k], put = (v, again) => { if (v === '' || v == null || (Array.isArray(v) && !v.length)) delete src[f.k]; else src[f.k] = v; changed(f.k, f.again || again); }; let c;
    if (f.t === 'num') c = el('input', { id, type: 'number', step: f.step || 1, value: get() ?? '', oninput: e => put(e.target.value === '' ? null : +e.target.value) });
    else if (f.t === 'area') c = el('textarea', { id, placeholder: f.p, oninput: e => put(e.target.value) }, get() || '');
    else if (f.t === 'check') { c = el('input', { id, type: 'checkbox', checked: !!get(), onchange: e => put(e.target.checked ? 1 : null) }); box.append(el('label', { class: 'ck', for: id }, c, el('span', {}, f.l))); continue; }
    else if (f.t === 'sel') { c = el('select', { id, onchange: e => put(f.num ? (e.target.value === '' ? null : +e.target.value) : e.target.value) }, (typeof f.o === 'function' ? f.o() : f.o).map(([v, t]) => el('option', { value: v, selected: String(get() ?? f.d ?? '') === String(v) }, t))); }
    else if (f.t === 'words') c = el('input', { id, value: (get() || []).join(', '), placeholder: f.p, oninput: e => put(words(e.target.value).map(t => f.low ? t.toLowerCase() : t)) });
    else if (f.t === 'dmg') c = el('input', { id, value: DMG.put(get()), placeholder: '1d8+3 slashing, 1d6 fire', oninput: e => put(DMG.get(e.target.value)) });
    else if (f.t === 'six') { box.append(el('fieldset', {}, el('legend', {}, f.l), el('div', { class: 'sixf' }, ['Str', 'Dex', 'Con', 'Int', 'Wis', 'Cha'].map((a, i) => el('label', {}, a, el('input', { type: 'number', value: get()?.[i] ?? f.d, oninput: e => { const l = [...(get() || Array(6).fill(f.d))]; l[i] = +e.target.value || 0; put(l); } })))))); continue; }
    else if (f.t === 'img') { const s = pic(get(), () => changed(f.k, true)), msg = el('span', { class: 's' }), file = el('input', { id, type: 'file', accept: 'image/*', class: 'hidef', onchange: async e => { const p = e.target.files[0]; if (!p) return; msg.textContent = 'Saving the picture...'; try { const r = await upload(p, f.max || 600, f.flat); f.done?.(r, src); put(r.ref, true); } catch (x) { msg.textContent = x.message || 'That did not work. Try another picture.'; } } }); box.append(el('div', { class: 'imgf' }, s ? el('img', { src: s, alt: '' }) : null, el('label', { class: 'btnl', for: id }, get() ? 'Change picture' : f.l), file, get() ? el('button', { type: 'button', onclick: () => put(null, true) }, 'Remove') : null, msg)); continue; }
    else if (f.t === 'color') c = el('input', { id, type: 'color', value: get() || f.d || '#2d4f7c', oninput: e => put(e.target.value) });
    else if (f.t === 'list') {
      const l = get() || [], sec = el('section', { class: 'lst' }, el('h3', {}, f.l), f.h ? el('p', { class: 's' }, f.h) : null); l.forEach((it, i) => { const sum = el('summary', {}, f.title(it, i) || 'New'), d = el('details', { open: it === f.fresh?.it }, sum); const fill = () => d.replaceChildren(sum, form(f.f, it, (k, a) => { sum.textContent = f.title(it, i) || 'New'; if (a) fill(); changed(f.k); }), el('div', { class: 'r' }, i ? el('button', { type: 'button', onclick: () => { l.splice(i - 1, 0, l.splice(i, 1)[0]); put(l, true); } }, 'Move up') : null, el('button', { type: 'button', class: 'bad', onclick: () => { l.splice(i, 1); put(l, true); } }, 'Remove'))); d.ontoggle = () => { if (d.open && d.children.length < 2) fill(); }; if (d.open) fill(); sec.append(d); });
      sec.append(el('button', { type: 'button', onclick: () => { const it = f.make(); f.fresh = { it }; put([...l, it], true); } }, f.add)); box.append(sec); continue; }
    else if (f.t === 'node') { box.append(f.make(src, () => changed(f.k, true), () => changed(f.k))); continue; }
    else c = el('input', { id, value: get() ?? '', placeholder: f.p, maxlength: 300, autocomplete: 'off', oninput: e => put(f.numish && /^\d+$/.test(e.target.value) ? +e.target.value : e.target.value) });
    box.append(el('div', { class: 'fl ' + (f.half ? 'half' : '') }, el('label', { for: id }, f.l), c, f.h ? el('p', { class: 's' }, f.h) : null));
  }
  return box;
}
