// Draws a sheet from its parsed text. The lobby and the builder both use this, so a preview is always the real thing.
import { fact, num, words, backName } from './sheet.js';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), lab = t => `aria-label="${esc(t)}" title="${esc(t)}"`, btn = (t, a, c = '', x = '') => `<button type="button" class="${c}" data-a="${esc(a)}" ${x}>${t}</button>`;
export const color = s => { const c = fact(s, 'Color') || ''; return /^(#[0-9a-f]{3}|#[0-9a-f]{6}|[a-z]{3,20})$/i.test(c) ? c : '#4b5563'; };
const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), lit = {}; function onto(c) { if (lit[c]) return lit[c]; ctx.fillStyle = '#4b5563'; ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data; return lit[c] = r * .299 + g * .587 + b * .114 > 150 ? '#17191d' : '#fff'; }
export const paint = s => { const c = color(s); return `style="--c:${esc(c)};--on:${onto(c)}"`; }, rich = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export const dots = (n, max) => `<span class="dots" role="img" aria-label="${n} of ${max} left">${max > 8 ? `<b>${n}/${max}</b>` : Array.from({ length: max }, (_, i) => `<i class="${i < n ? '' : 'e'}"></i>`).join('')}</span>`;
export const backText = q => q.back ? `Comes back: ${q.back === 'short' || q.back === 'long' ? q.back + ' rest' : q.back}` : '';
export const maxHp = s => num(fact(s, 'HP'));
const HIDE = ['hp', 'ac', 'speed', 'color', 'picture', 'stats', 'saves'], AB = ['str', 'dex', 'con', 'int', 'wis', 'cha'], sg = n => (n < 0 ? '-' : '+') + Math.abs(n);
const list = v => (v || '').split(',').map(q => /^\s*(.+?)\s+([-+]?\d+)\s*$/.exec(q)).filter(Boolean).map(m => [m[1], m[2]]);
function card(s, now, p, i) { const n = p.pool ? now.left(p.pool) : null, own = p.pool && !s.pools[p.pool].shared; return btn(`<b>${esc(p.n)}</b><span>${own ? dots(n, s.pools[p.pool].max) : ''}${esc(p.when)}</span>`, 'power:' + i, `card${p.big ? ' big' : ''}${n === 0 ? ' out' : ''}`); }
// now: { left(pool), hp, tmp }, what this player has used so far. add: a button for a new item
export function sheetBody(s, now) {
  const max = maxHp(s), hp = now.hp ?? max, tmp = now.tmp || 0, stats = list(fact(s, 'Stats')), sv = Object.fromEntries(list(fact(s, 'Saves')).map(([k, v]) => [k.toLowerCase(), v])), ix = s.pw.map((p, i) => [p, i]), pools = Object.entries(s.pools).filter(([, p]) => p.shared), mine = f => ix.filter(([p]) => f(p)).map(([p, i]) => card(s, now, p, i)).join('');
  const box = ['AC', 'Speed'].filter(k => fact(s, k) != null).map(k => `<div><b class="dis">${esc(fact(s, k))}</b><small>${k}</small></div>`).join('');
  return `<div class="w body">${max != null || box ? `<div class="vit">${max != null ? `<button type="button" class="hp" data-a="hpbox" aria-label="HP, ${hp} of ${max}${tmp ? `, and ${tmp} temporary` : ''}. Tap to change"><span><b class="dis" id="now">${hp}</b>${tmp ? `<b class="dis tmp">+${tmp}</b>` : ''}</span><small>of ${max} HP${tmp ? ', + temp' : ''}</small></button>` : ''}${box}</div>` : ''}
    ${stats.length ? `<div class="stats">${stats.map(([k, v]) => `<div><small>${esc(k)}</small><b>${AB.includes(k.toLowerCase()) ? sg(Math.floor((v - 10) / 2)) : esc(v)}</b>${sv[k.toLowerCase()] ? `<small>save ${esc(sv[k.toLowerCase()])}</small>` : ''}</div>`).join('')}</div>` : ''}
    ${s.facts.filter(([k]) => !HIDE.includes(k.toLowerCase()) || (k.toLowerCase() === 'saves' && !stats.length)).map(([k, v]) => `<p class="f"><b>${esc(k)}</b> ${rich(v)}</p>`).join('')}${s.tx.map(t => `<p class="f">${rich(t)}</p>`).join('')}
    ${mine(p => p.big)}<div class="grid">${mine(p => !p.big && !s.pools[p.pool]?.shared)}</div>
    ${pools.map(([k, p]) => `${btn(`<b>${esc(p.n)}</b>${dots(now.left(k), p.max)}`, 'pool:' + k, 'ph' + (now.left(k) ? '' : ' out'))}<div class="grid">${mine(q => !q.big && q.pool === k)}</div>`).join('')}
    ${words(s).length ? `<div class="r wrap rest">${words(s).map(w => btn(esc(backName(w)), 'rest:' + w)).join('')}</div>` : ''}<div class="r foot">${max != null || Object.keys(s.pools).length ? btn('Refill HP and uses', 'refill', 'quiet') : ''}${now.add ? btn('+ Item', 'item') : ''}</div></div>`;
}
