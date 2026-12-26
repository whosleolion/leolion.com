// Reads build/subclasses.txt, species.txt and infusions.txt: the line format is explained at the top of those files.
const AB = ['str', 'dex', 'con', 'int', 'wis', 'cha'], sg = n => (n < 0 ? '-' : '+') + Math.abs(n), lines = t => t.split(/\r?\n/).filter(l => l.trim() && !l.startsWith('#'));
// "3=1;7=2" by level, the last one reached. The value can be text
export const by = (L, s) => { let v = ''; for (const p of String(s).split(';')) { const i = p.indexOf('='); if (i < 0) return p; if (L >= +p.slice(0, i)) v = p.slice(i + 1); } return v; };
const row = p => ({ n: p[0], w: p[1] || '', t: (p[2] || '').replace(/\\n/g, '\n'), u: p[3] || '', also: p[4] || '' });
export function read(txt) {
  const out = []; let cur, pick;
  for (const l of lines(txt)) {
    if (l.startsWith('= ')) { const s = l.slice(2), i = s.search(/[/|]/); cur = { a: s.slice(0, i).trim(), z: s.slice(i + 1).trim(), f: [], picks: [], d: {} }; pick = null; out.push(cur); }
    else if (l.startsWith('!pick ')) { const [id, n, k] = l.slice(6).split('|'); pick = { id, n, k, of: [] }; cur.picks.push(pick); cur.f.push({ pick: id }); }
    else if (l[0] === '!') { const [k, ...v] = l.slice(1).split(' '); (cur.d[k] ||= []).push(v.join(' ')); }
    else if (l[0] === '+') pick.of.push(row(l.slice(1).split('|')));
    else { const p = l.split('|'); cur.f.push({ lv: +p[0], ...row(p.slice(1)) }); }
  }
  return out;
}
export const infusions = txt => lines(txt).map(l => { const [lv, n, t] = l.split('|'); return { lv: +lv, n, t }; });
// fills in the numbers of one hero
export function say(c, t) {
  const m = c.m, L = c.L, pb = c.pb, h = L >> 1, best = Math.max(m.str, m.dex), mod = a => a === 'sd' ? best : m[a], pl = n => n ? sg(n) : '';
  return t.replace(/\{(?!s:)([^{}]+)\}/g, (q, k) => {
    const [a, x] = k.split(':'); let r;
    if (x) r = { n: () => Math.max(1, mod(x)), '+': () => pl(mod(x)), dc: () => `DC ${8 + pb + mod(x)}`, a: () => sg(pb + mod(x)), Lplus: () => Math.max(1, L + mod(x)), hfplus: () => Math.max(1, h + mod(x)), x2plus: () => 2 * L + mod(x), x5plus2: () => 5 * L + 2 + mod(x) }[a]?.();
    else if (/^x\d+(p\d+)?$/.test(a)) { const [n, p = 0] = a.slice(1).split('p'); r = n * L + +p; }
    else r = { L, pb, hf: h, uh: Math.ceil(L / 2), '+hf': pl(h), '+L': pl(L), '+pb': pl(pb), '2pb': 2 * pb, '14pb': 14 + pb, xpb5: 5 * pb, bi: '1d' + (L < 5 ? 6 : L < 10 ? 8 : 10), sup: L < 10 ? '1d8' : '1d10', md: '1d' + c.md, ws: Math.ceil(Math.ceil(L / 2) / 2), speed: c.sp, '2speed': 2 * c.speed, homun: 1 + m.int + L }[a];
    if (r == null) throw Error(`{${k}} means nothing`); return r;
  }).replace(/\{s:([^}]*)\}/g, (_, s) => by(L, s));
}
// how many uses: a number, an ability, pb, by level, or the name of a pool
export const uses = (c, u) => { const v = by(c.L, u); return !v ? undefined : /^\d+$/.test(v) ? +v : AB.includes(v) ? Math.max(1, c.m[v]) : v === 'pb' ? c.pb : v === 'L' ? c.L : /^\d+pb$/.test(v) ? parseInt(v) * c.pb : /^\d+L$/.test(v) ? parseInt(v) + c.L : v; };
