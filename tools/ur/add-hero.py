#!/usr/bin/env python3
"""Turns the short hero files in tools/ur/heroes/ into playable heroes: src/ur/packs/alts.json and a coloured knight each.
python3 tools/ur/add-hero.py            every hero that is not a draft (this is what ships)
python3 tools/ur/add-hero.py --drafts   drafts too, for looking at one locally. Run it again without before you commit.

A hero file is {id, n, color, on, tagl, hd, scores, main, saves, ac, sp, sk, us, act}. Any value can be [level 1, level 3, level 5].
  hd is the hit die. HP, bonuses, save DC and the +2 to the main score at level 5 are worked out here.
  main, saves and an attack's "with" count abilities from 0: STR DEX CON INT WIS CHA.
  sk is {"Stealth": 1}, or "1x" to double it from level 3.
  us is [{id, n, max, rest: short or long}]. An act is {n, k, t, lv: [levels], use: a us id, big: 1, with, dice: "1d6", rng}.
  In t, {dc} is the save DC, {hit} the attack bonus, {mod} the main modifier and {a|b|c} picks by level."""
import json, re, sys
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent; SRC = HERE.parent.parent / 'src'; ART = SRC / 'ur/packs/art'; DRAFTS = '--drafts' in sys.argv
LV = [1, 3, 5]; plus = lambda n: f'+{n}' if n >= 0 else str(n)

def knight(color, out):
    c = [int(color[i:i + 2], 16) for i in (1, 3, 5)]; im = Image.open(SRC / 'christmas26/battle/art/silver.png').convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a:
                l = (r + g + b) / 3
                px[x, y] = (*[round(v * l / 165) if l < 165 else round(v + (255 - v) * min(1, (l - 165) / 75)) for v in c], a)
    im.save(out, optimize=True)

def build(h):
    bad = lambda m: sys.exit(f"{h.get('id', '?')}: {m}")
    for k in ['id', 'n', 'color', 'on', 'tagl', 'hd', 'scores', 'main', 'saves', 'ac', 'act']:
        if k not in h: bad(f'needs {k}')
    if not re.fullmatch(r'[a-z][a-z-]*', h['id']) or not re.fullmatch(r'#[0-9a-f]{6}', h['color']): bad('id is lower case letters, color is #rrggbb in lower case')
    if '\u2014' in json.dumps(h, ensure_ascii=False): bad('no em dashes')
    out = {}
    for i, L in enumerate(LV):
        at = lambda v: v[i] if isinstance(v, list) and len(v) == 3 else v
        ab = [s + (2 if L == 5 and j == h['main'] else 0) for j, s in enumerate(h['scores'])]; m = [(s - 10) // 2 for s in ab]; pb = 3 if L == 5 else 2; dc = 8 + pb + m[h['main']]
        us = [{**u, 'max': at(u['max']), 'rest': at(u['rest'])} for u in h.get('us', []) if at(u['max'])]; act = []
        for a in h['act']:
            if L not in a.get('lv', LV): continue
            w = a.get('with', h['main']); hit = pb + m[w]
            fill = lambda t: re.sub(r'\{([^{}]*\|[^{}]*)\}', lambda q: q[1].split('|')[i], t).replace('{dc}', str(dc)).replace('{hit}', plus(hit)).replace('{mod}', str(m[h['main']]))
            q = {'n': at(a['n']), 't': fill(at(a.get('t', ''))), 'k': at(a['k'])}
            if a.get('dice'):
                d = at(a['dice']) + (plus(m[w]) if m[w] else ''); q.update(hit=hit, dmg=[[d, '']])
                q['t'] = ' '.join(x for x in [f'Roll {plus(hit)} to hit. Damage is {d}.', f"Range {a['rng']} ft." if a.get('rng') else '', q['t']] if x)
            if a.get('use'):
                if a['use'] not in [u['id'] for u in us]: bad(f"{q['n']} at level {L} uses {a['use']}, which has no uses at that level")
                q['use'] = a['use']
            if a.get('big'): q['big'] = 1
            if re.search(r'[{}]', q['t']): bad(f"{q['n']}: could not fill in {q['t']}")
            act.append(q)
        if not any('hit' in a for a in act): print(f"note: {h['id']} has no attack roll at level {L}")
        sk = ', '.join(f"{n} {plus(m[int(str(j)[0])] + pb * (2 if L > 1 and str(j).endswith('x') else 1))}" for n, j in h.get('sk', {}).items())
        out[str(L)] = {'ac': at(h['ac']), 'hp': h['hd'] + m[2] + (L - 1) * (h['hd'] // 2 + 1 + m[2]), 'sp': at(h.get('sp', 30)), 'pb': pb, 'sv': [v + (pb if j in h['saves'] else 0) for j, v in enumerate(m)], 'ab': ab, 'act': act, 'us': us, 'sk': sk}
    knight(h['color'], ART / f"{h['id']}.png")
    return {'id': 'x-' + h['id'], 'n': h['n'], 'color': h['color'], 'on': h['on'], 'tagl': h['tagl'], 'art': f"/ur/packs/art/{h['id']}.png", 'zoom': 1.46, **out['3'], 'lv': out}

specs = [json.loads(f.read_text()) for f in sorted((HERE / 'heroes').glob('*.json'))]; use = [h for h in specs if DRAFTS or not h.get('draft')]
main = json.loads((SRC / 'ur/packs/christmas.json').read_text())['hero']; ids = [x['id'] for x in main] + ['x-' + h['id'] for h in use]; tg = [x['tagl'] for x in main] + [h['tagl'] for h in use]
for l, w in ((ids, 'id'), (tg, 'tagl')):
    if len(set(l)) < len(l): sys.exit(f'two heroes share the same {w}')
heroes = [build(h) for h in use]
for h in specs:
    if h not in use: (ART / f"{h['id']}.png").unlink(missing_ok=True)
(SRC / 'ur/packs/alts.json').write_text(json.dumps({'n': 'Christmas Guardians', 'mon': [], 'map': [], 'hero': heroes, 'enc': []}, ensure_ascii=False, separators=(',', ':')))
for h in heroes: print(h['n'], ' '.join(f"L{l}: AC {v['ac']} HP {v['hp']} {[a['n'] for a in v['act']]}" for l, v in h['lv'].items()))
print(len(heroes), 'extra heroes,', len(specs) - len(use), 'drafts left out')
