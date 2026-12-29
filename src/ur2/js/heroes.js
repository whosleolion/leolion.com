// Which sheets a lobby holds. The lobbies and the GM's table both read this, so the level button on the table and the players' phones always agree.
//   lb/level-3/as = 'level-5'   while this is set, the level 3 lobby shows the level 5 sheets. HP and uses stay under use/level-3, so nothing spent is lost
import { parse, key, split, fact, num } from './sheet.js';
export const FILES = { 'level-1': 'Level 1', 'level-3': 'Level 3', 'level-5': 'Level 5' }, UP = ['level-3', 'level-5'];
const HIDE = ['white', 'violet']; export const hidden = (l, id) => !!FILES[l] && HIDE.includes(id); // nobody plays these two. Their sheets are still in the files: take a name out of here to bring it back
export const fetchFile = l => fetch(`/ur2/sheets/${l}.md`).then(r => { if (!r.ok) throw 0; return r.text(); }).then(split);
function all(S, file, l) { const m = {}; (file[l] || []).forEach((t, i) => { m[key(parse(t).n)] = { t, o: i, file: t }; }); for (const [k, v] of Object.entries(S.sh?.[l] || {})) m[k] = { ...m[k], ...v }; for (const k in m) m[k].src = l; return m; }
export const upTo = (S, l) => S.lb?.[l]?.as;
export function sheets(S, file, l) {
  const m = all(S, file, l), as = upTo(S, l); if (as) for (const [k, v] of Object.entries(all(S, file, as))) if (!m[k]) m[k] = v; else if (!m[k].x && !v.x && v.t != null) m[k] = { ...v, o: m[k].o };
  return Object.entries(m).filter(([id, v]) => !v.x && v.t != null && !hidden(l, id)).map(([id, v]) => ({ id, ...v, s: parse(v.t) })).sort((a, b) => (a.o || 0) - (b.o || 0) || a.id.localeCompare(b.id));
}
/* ---------- items: small powers a player adds. They are lines in the sheet like everything else ---------- */
export const isItem = p => p?.when.toLowerCase() === 'item';
const parts = t => { const out = [[]]; for (const line of String(t).split(/\r?\n/)) { if (/^#{1,3}\s*[^#\s]/.test(line)) out.push([]); out.at(-1).push(line); } return out.map(l => l.join('\n')).filter(q => q.trim()); }, itemPart = q => /^#{1,3}[^\n]*\(\s*item\s*\)/i.test(q);
export function addItem(t, n, tx, max) {
  const s = parse(t), was = n = n.replace(/[[\]()#\n]/g, ' ').replace(/\s+/g, ' ').trim() || 'Item'; for (let i = 2; s.pools[key(n)] || s.pw.some(p => key(p.n) === key(n)); i++) n = `${was} ${i}`;
  return { k: key(n), t: `${t.trimEnd()}\n\n## ${n} (Item)${max ? ` [${max}]` : ''}\n${tx.replace(/^\s*#+/gm, '').trim()}`.trimEnd() };
}
export const dropItem = (t, n) => parts(t).filter(q => !(itemPart(q) && parse('# x\n' + q).pw[0]?.n === n)).map(q => q.trimEnd()).join('\n\n');
/* ---------- the level button: the same heroes, the other sheet ---------- */
// name, picture and items go along, because players change those while they play
function carry(from, to) {
  const line = (t, re) => re.exec(t)?.[0], swap = (t, re) => { const v = line(from, re); return v && line(t, re) ? t.replace(re, () => v) : t; }; let t = swap(swap(to, /^#\s*[^#\s].*$/m), /^Picture:.*$/mi);
  const its = parts(from).filter(itemPart), had = parts(t).filter(itemPart); if (its.join('\n') !== had.join('\n')) t = [...parts(t).filter(q => !itemPart(q)), ...its].map(q => q.trimEnd()).join('\n\n'); return t;
}
export function flip(S, file) {
  const [l, up] = UP, on = !upTo(S, l), a = all(S, file, on ? l : up), b = all(S, file, on ? up : l), u = { [`lb/${l}/as`]: on ? up : null };
  for (const [id, h] of Object.entries(a)) { const to = b[id]; if (hidden(l, id) || h.x || h.t == null || !to || to.x || to.t == null) continue; const t = carry(h.t, to.t); if (t !== to.t) { u[`sh/${to.src}/${id}/t`] = t; u[`sh/${to.src}/${id}/p`] = to.t; }
    const max = num(fact(parse(h.t), 'HP')); if (on && max != null && S.use?.[l]?.[id]?.hp == null) u[`use/${l}/${id}/hp`] = max; } // full HP is not written down, so without this a hero at 32 of 32 would jump to 50
  return u;
}
