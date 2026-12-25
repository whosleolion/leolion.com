// Draws a map and its pieces. Used by the TV page and the GM phone page.
import { W, H, HEROES, FOES, WALLS, SLEIGH, STATIONS, PATCH, CLOCK, VENTS, toks, size, name } from './rules.js';
const U = 100, R = (r, c, x = '') => `<rect x="${r[0] * U}" y="${r[1] * U}" width="${r[2] * U}" height="${r[3] * U}" fill="${c}" ${x}/>`;
const grid = c => `<path d="${Array.from({ length: W + 1 }, (_, i) => `M${i * U} 0V${H * U}`).join('')}${Array.from({ length: H + 1 }, (_, i) => `M0 ${i * U}H${W * U}`).join('')}" stroke="${c}" stroke-width="2" fill="none"/>`;
const star = (n, a, b) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? b : a, t = Math.PI * i / n - Math.PI / 2; return `${(r * Math.cos(t)).toFixed(1)},${(r * Math.sin(t)).toFixed(1)}`; }).join(' ');
const rock = ([x, y, w, h]) => { const X = x * U, Y = y * U, a = w * U, b = h * U; return `<path d="M${X + 6} ${Y + b * .35}L${X + a * .25} ${Y + 6}H${X + a * .8}L${X + a - 6} ${Y + b * .3}V${Y + b * .8}L${X + a * .85} ${Y + b - 6}H${X + a * .15}L${X + 6} ${Y + b * .8}Z" fill="#8a3f2b"/><path d="M${X + a * .16} ${Y + b * .36}L${X + a * .3} ${Y + b * .14}H${X + a * .75}L${X + a * .86} ${Y + b * .34}L${X + a * .7} ${Y + b * .52}H${X + a * .28}Z" fill="#b5603f"/>`; };
function sleighMap(s, pic, santa) {
  const { x, y, w, h } = SLEIGH, X = x * U, Y = y * U;
  return (pic ? grid('#5a2c1240') : R([0, 0, W, H], '#e0a868') + `<path d="M0 380C500 520 700 300 1050 560L1050 660C700 420 500 640 0 500Z" fill="#cf9354"/>` + grid('#0000001c')
    + PATCH.map(([a, b, c, d]) => Array.from({ length: c * d * 4 }, (_, i) => `<circle cx="${(a + .2 + (i * .73) % (c - .3)) * U}" cy="${(b + .2 + (i * .41) % (d - .3)) * U}" r="${9 + i % 3 * 4}" fill="#b57a45"/>`).join('')).join('')
    + WALLS.sleigh.map(rock).join(''))
    + `<g class="sl">` + (santa ? `<image href="${santa}" x="${X}" y="${Y}" width="${w * U}" height="${h * U}"/>` : `<g stroke="#3a1c12" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">`
      + [18, 170].map(q => `<path d="M${X + 20} ${Y + q}H${X + 330}C${X + 372} ${Y + q} ${X + 392} ${Y + (q < 99 ? 34 : 154)} ${X + 372} ${Y + (q < 99 ? 48 : 140)}" fill="none" stroke-width="20"/><path d="M${X + 20} ${Y + q}H${X + 330}C${X + 372} ${Y + q} ${X + 392} ${Y + (q < 99 ? 34 : 154)} ${X + 372} ${Y + (q < 99 ? 48 : 140)}" fill="none" stroke="#e5b53a" stroke-width="9"/>`).join('')
      + `<path d="M${X + 24} ${Y + 34}C${X + 8} ${Y + 70} ${X + 8} ${Y + 122} ${X + 24} ${Y + 156}H${X + 280}C${X + 345} ${Y + 150} ${X + 352} ${Y + 40} ${X + 280} ${Y + 34}Z" fill="#b3202a"/><path d="M${X + 40} ${Y + 50}H${X + 268}C${X + 312} ${Y + 56} ${X + 312} ${Y + 134} ${X + 268} ${Y + 140}H${X + 40}Z" fill="#7a4a2c"/>`
      + [72, 95, 118].map(q => `<path d="M${X + 42} ${Y + q}H${X + 296}" stroke-width="3" opacity=".6"/>`).join('') + `<rect x="${X + 226}" y="${Y + 48}" width="36" height="94" rx="12" fill="#d8493f"/>`
      + [[48, 54, 46, 38, '#1c6b3c'], [52, 98, 40, 38, '#2b4d9c'], [100, 60, 34, 32, '#e5b53a'], [98, 100, 42, 34, '#1c6b3c']].map(([a, b, c, d, f]) => `<rect x="${X + a}" y="${Y + b}" width="${c}" height="${d}" rx="4" fill="${f}" stroke-width="4"/><path d="M${X + a + c / 2} ${Y + b}V${Y + b + d}M${X + a} ${Y + b + d / 2}H${X + a + c}" stroke="#f3e3c2" stroke-width="5"/>`).join('') + `</g>`)
    // the tank: Santa Clone grows as the repair goes on
    + `<rect x="${X + 154}" y="${Y + 44}" width="62" height="102" rx="30" fill="#bff5d2" stroke="#3a1c12" stroke-width="6"/><circle cx="${X + 185}" cy="${Y + 106 - (s.repair?.p || 0) * .12}" r="${7 + (s.repair?.p || 0) * .13}" fill="#c4161c"/>` + '</g>';
}
function machineMap(s, pic) {
  const c = CLOCK.x * U, d = CLOCK.y * U, hot = s.round % 2 === 0;
  return (pic ? grid('#ffffff12') : R([0, 0, W, H], '#4a5563') + `<circle cx="${c}" cy="${d}" r="${CLOCK.r * U}" fill="#6b5a48"/>` + grid('#ffffff14') + WALLS.machine.map(r => R(r, '#171b21')).join(''))
    + (s.off?.core ? '' : [0, 120, 240].map(a => `<g transform="rotate(${a} ${c} ${d})" fill="none" stroke="#f2c230" stroke-width="12" stroke-linecap="round" opacity=".85"><path d="M${c + 150} ${d - 260}A300 300 0 0 1 ${c + 288} ${d - 84}"/><path d="M${c + 298} ${d - 130}L${c + 288} ${d - 84}L${c + 246} ${d - 110}"/></g>`).join(''))
    + VENTS.map(([x, y]) => R([x + .08, y + .08, .84, .84], hot ? '#5a1505' : '#12161c', 'rx="10" opacity=".85"') + [27, 45, 63].map(k => `<rect x="${x * U + 20}" y="${y * U + k}" width="60" height="9" fill="${hot ? '#ff7a4d' : '#7d8794'}"/>`).join('')).join('')
    + `<text x="285" y="1165" text-anchor="end" class="lb mp">Hatch</text>`
    + STATIONS.map(q => { const off = s.off?.[q.id]; return R([q.x, q.y, q.w, q.h], off ? '#59636f' : '#c4161c', 'rx="14" stroke="#fff" stroke-width="6"') + `<text x="${(q.x + q.w / 2) * U}" y="${q.y * U - 20}" text-anchor="middle" class="lb mp">${q.n}</text><text x="${(q.x + q.w / 2) * U}" y="${(q.y + q.h / 2) * U + 13}" text-anchor="middle" class="lb" fill="#fff">${off ? 'OFF' : 'ON'}</text>`; }).join('');
}
const LOOK = { prickler: ['#4d7a2a', '#dff0b8', 12, 46, 34], imp: ['#8f2f12', '#ffd9b0', 3, 52, 26], fright: ['#1f4f2e', '#ffb3c7', 9, 48, 28], fiend: ['#5b2410', '#ffb066', 6, 96, 80], guard: ['#8d99a8', '#17191d', 4, 50, 38], boss: ['#1a1220', '#d9a6ff', 11, 97, 74] };
const BIG = { red: 190, fright: 172, imp: 124, prickler: 132, fiend: 244, boss: 280 };
function pictured(t, s, tv, src) {
  const big = size(t) > 1, z = BIG[t.k === 'foe' ? t.t : t.id] || 146, lift = t.id === 'red' ? 12 : 0, tag = t.k === 'hero' ? HEROES.find(q => q.id === t.id).l : t.k === 'foe' && t.t !== 'boss' ? t.no : '', hurt = t.k === 'foe' && t.hp <= t.max / 2, e = big ? 78 : 36;
  return (t.t === 'guard' ? `<circle r="250" fill="#ffd84d" opacity=".13"/>` : '') + (t.t === 'boss' && !s.off?.gears ? `<circle r="118" fill="#7fe3ff22" stroke="#7fe3ff" stroke-width="9"/>` : '')
    + `<image href="${src}" x="${-z / 2}" y="${-z / 2 - lift}" width="${z}" height="${z}" ${t.down ? 'opacity=".35"' : ''}/>` + (t.down ? '<text y="16" text-anchor="middle" class="tk mp">Down</text>' : '')
    + (tag ? `<circle cx="${e}" cy="${e - 2}" r="19" fill="${hurt ? '#ff3b30' : t.k === 'hero' ? HEROES.find(q => q.id === t.id).c : '#17191d'}" stroke="#fff" stroke-width="4"/><text x="${e}" y="${e + 7}" text-anchor="middle" class="tg" fill="${t.k === 'hero' ? HEROES.find(q => q.id === t.id).on : '#fff'}">${tag}</text>` : '')
    + (t.t === 'boss' && s.bossName ? `<text y="150" text-anchor="middle" class="nm">${s.bossName.replace(/[<&]/g, '')}</text>` : '') + (tv || t.k !== 'foe' ? '' : bar(t, big));
}
const bar = (t, big) => `<rect x="-40" y="${big ? 84 : 44}" width="66" height="12" fill="#17191d"/><rect x="-40" y="${big ? 84 : 44}" width="${66 * Math.max(0, t.hp / t.max)}" height="12" fill="#ff3b30"/>`;
function piece(t, s, tv, pics) {
  const src = pics[t.k === 'foe' ? t.t : t.id]; if (src && t.k !== 'gift') return pictured(t, s, tv, src);
  if (t.k === 'gift') return `<rect x="-26" y="-20" width="52" height="44" fill="#fff"/><rect x="-5" y="-20" width="10" height="44" fill="#c4161c"/><rect x="-32" y="-30" width="64" height="16" fill="#c4161c"/>`;
  if (t.k === 'hero') { const h = HEROES.find(q => q.id === t.id); return `<circle r="42" fill="${t.down ? '#777' : h.c}" stroke="#fff" stroke-width="7"/><circle r="47" fill="none" stroke="#17191d" stroke-width="4"/><text y="14" text-anchor="middle" class="tk" fill="${t.down ? '#fff' : h.on}">${t.down ? 'X' : h.l}</text>`; }
  if (t.k === 'elf') return `<rect x="-38" y="-38" width="76" height="76" rx="16" fill="${t.down ? '#777' : '#f3f4f5'}" stroke="#0b6b3a" stroke-width="9"/><text y="13" text-anchor="middle" class="tk" fill="${t.down ? '#fff' : '#0b6b3a'}">${t.down ? 'X' : 'Elf'}</text>`;
  const [c, on, n, a, b] = LOOK[t.t], big = size(t) > 1, hurt = t.hp <= t.max / 2;
  return (t.t === 'guard' ? `<circle r="250" fill="#ffd84d" opacity=".13"/>` : '') + (t.t === 'boss' && !s.off?.gears ? `<circle r="104" fill="none" stroke="#7fe3ff" stroke-width="9"/>` : '')
    + `<polygon points="${star(n, a, b)}" fill="${c}" stroke="${hurt ? '#ff3b30' : on}" stroke-width="${hurt ? 9 : 5}"/><text y="${big ? 20 : 13}" text-anchor="middle" class="tk ${big ? 'bg' : ''}" fill="${on}">${t.t === 'boss' ? '!' : t.no}</text>`
    + (t.t === 'boss' && s.bossName ? `<text y="142" text-anchor="middle" class="nm">${s.bossName.replace(/[<&]/g, '')}</text>` : '')
    + (tv ? '' : `<rect x="-40" y="${big ? 84 : 40}" width="80" height="12" fill="#17191d"/><rect x="-40" y="${big ? 84 : 40}" width="${80 * Math.max(0, t.hp / t.max)}" height="12" fill="#ff3b30"/>`);
}
export function board(svg, tv) {
  svg.setAttribute('viewBox', `0 0 ${W * U} ${H * U}`);
  svg.innerHTML = '<g></g><g class="map"></g><g class="hl"></g><g class="tks"></g>';
  const [bg, mapG, hlG, tkG] = svg.children, els = {}; let mapKey = '', pics = {}, shown;
  const draw = (s, m, sel) => {
    if (shown !== pics[m]) { shown = pics[m]; bg.innerHTML = shown ? `<image href="${shown}" width="${W * U}" height="${H * U}" preserveAspectRatio="none"/>` : ''; mapKey = ''; }
    const k = JSON.stringify([m, s.off, m === 'sleigh' && Math.floor((s.repair?.p || 0) / 5), m === 'machine' && s.round % 2]);
    if (k !== mapKey) { const jump = !mapKey.startsWith(`["${m}"`); mapG.innerHTML = m === 'machine' ? machineMap(s, shown) : sleighMap(s, shown, pics.santa); mapKey = k; if (jump) for (const id in els) { els[id].remove(); delete els[id]; } }
    const list = toks(s).filter(t => t.m === m && !(tv && t.hid)), live = new Set(list.map(t => t.id));
    for (const t of list) {
      let g = els[t.id];
      if (!g) { g = els[t.id] = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.dataset.id = t.id; g.innerHTML = '<g class="in"></g>'; (t.k === 'gift' ? tkG.prepend(g) : tkG.append(g)); }
      const z = size(t) / 2, done = !tv && s.phase === 'foes' && t.k === 'foe' && t.act === s.round, h = (s.phase === 'foes' && s.cur === t.id ? `<circle r="${size(t) > 1 ? 120 : 66}" fill="#ff3b3033" stroke="#ff3b30" stroke-width="9"/>` : '') + piece(t, s, tv, pics) + (t.tag ? `<text y="${size(t) > 1 ? -112 : -66}" text-anchor="middle" class="nm" style="font-size:26px">${Object.keys(t.tag).join(', ')}</text>` : '');
      g.style.transform = `translate(${(t.x + z) * U}px,${(t.y + z) * U}px)`; g.style.opacity = t.hid ? .4 : done ? .5 : 1;
      if (g._h !== h) { if (g._hp > t.hp) hit(g); g.firstChild.innerHTML = g._h = h; } g._hp = t.hp;
      g.classList.toggle('sel', t.id === sel);
    }
    for (const id in els) if (!live.has(id)) { const g = els[id]; delete els[id]; if (tv) { g.classList.add('die'); setTimeout(() => g.remove(), 700); } else g.remove(); }
  };
  draw.reach = l => { const h = (l || []).map(([x, y]) => `<rect x="${x * U + 6}" y="${y * U + 6}" width="88" height="88" rx="12"/>`).join(''); if (hlG._h !== h) hlG.innerHTML = hlG._h = h; };
  draw.art = p => { pics = p; mapKey = ''; };
  return draw;
}
export function hit(g) { if (!g) return; g.classList.remove('hit'); g.getBoundingClientRect(); g.classList.add('hit'); }
