# Joins the official SRD 5.1 numbers with our short texts in spells.txt, checks one against the other, writes src/ur2/build/spells.json.
# Get the data first: npm pack @opencharacter/5e-srd-5.1, unpack, then: python3 build.py <package folder>. Needs PyYAML.
import sys, json, glob, re, os, yaml
P = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__)); en = json.load(open(P + '/dist/i18n/en.json')); D = {}
C = dict(bard='B', cleric='C', druid='D', paladin='P', ranger='R', sorcerer='S', warlock='K', wizard='W')
FIX = {'Divination': 'C', 'Arcane Eye': 'W', 'Faerie Fire': 'BD'}  # the pack's class lists differ from the printed SRD here
AB = dict(str='Strength', dex='Dexterity', con='Constitution', int='Intelligence', wis='Wisdom', cha='Charisma')
for f in glob.glob(P + '/content/spells/*.yaml'):
    y = yaml.safe_load(open(f)); D[en[y['id'] + '.name']] = {**y['fields'], 'desc': en[y['id'] + '.description']}
out = []; bad = []
for line in open(here + '/spells.txt'):
    if line.startswith('#') or not line.strip(): continue
    n, t, *up = line.rstrip('\n').split('|'); d = D.pop(n); desc = d['desc']; all_ = t + ' ' + ' '.join(up)
    # every dice roll in the short text must be in the official text or its data, and the other way round for damage, saves, range and areas
    src = desc + ' ' + str(d.get('damage', '')) + ' ' + str(d.get('healing', ''))
    for x in re.findall(r'\d+d\d+', all_):
        if x not in src: bad.append(f'{n}: {x} is not in the SRD text')
    for x in set(re.findall(r'\d+d\d+', src)) - set(re.findall(r'\d+d\d+', all_)):
        if d['level']: bad.append(f'  note {n}: SRD also has {x}')
    if d.get('save') and AB[d['save']] not in t: bad.append(f'{n}: save is {d["save"]}')
    if d.get('attack') and '{a}' not in t: bad.append(f'{n}: needs an attack roll')
    for k in ('range', 'areaSize'):
        if d.get(k) and str(d[k]) not in t.replace(',', ''): bad.append(f'{n}: {k} {d[k]}')
    for x in re.findall(r'(?<![\dd+])(\d+) (?:ft|minute|hour|day|mile|pound)', t.replace(',', '')):
        words = dict(zip('1 2 3 4 5 6 7 8 10'.split(), 'one two three four five six seven eight ten'.split()))
        if x not in desc.replace(',', '') + str(d.get('range')) + str(d.get('durationAmount')) and words.get(x, '~') not in desc.lower() and x != '1': bad.append(f'{n}: "{x}" is not in the SRD text')
    if ('up to' in t and d.get('concentration') is None and False): pass
    if 'higher' in desc.lower() and 'At Higher Levels' in desc and not up: bad.append(f'  note {n}: grows with level')
    c = d['castingTime']; w = {'action': 'Action', 'bonus-action': 'Bonus action', 'reaction': 'Reaction'}.get(c) or c.replace('-', ' ').replace('1 hours', '1 hour')
    out.append([n, d['level'], FIX.get(n) or ''.join(sorted(C[q[8:]] for q in d.get('classes', []) if q[8:] in C)), w, ('c' if d.get('concentration') else '') + ('r' if d.get('ritual') else ''), t] + up)
for n, d in D.items():
    if d['level'] < 6: bad.append(f'missing: {n}')
# the artificer is not in the SRD: this is which of these spells it can pick, up to 3rd level
ART = 'Acid Splash,Dancing Lights,Fire Bolt,Guidance,Light,Mage Hand,Mending,Message,Poison Spray,Prestidigitation,Ray of Frost,Resistance,Shocking Grasp,Spare the Dying,Alarm,Cure Wounds,Detect Magic,Disguise Self,Expeditious Retreat,Faerie Fire,False Life,Feather Fall,Grease,Identify,Jump,Longstrider,Purify Food and Drink,Sanctuary,Aid,Alter Self,Arcane Lock,Blur,Continual Flame,Darkvision,Enhance Ability,Enlarge/Reduce,Heat Metal,Invisibility,Lesser Restoration,Levitate,Magic Mouth,Magic Weapon,Protection from Poison,Rope Trick,See Invisibility,Spider Climb,Web,Blink,Create Food and Water,Dispel Magic,Fly,Glyph of Warding,Haste,Protection From Energy,Revivify,Water Breathing,Water Walk'.split(',')
for o in out:
    if o[0] in ART: o[2] = 'A' + o[2]; ART.remove(o[0])
if ART: bad.append('artificer spells not found: ' + ', '.join(ART))
for line in open(here + '/more-spells.txt'):
    if line.startswith('#') or not line.strip(): continue
    n, lv, cl, w, k, *t = line.rstrip('\n').split('|'); out.append([n, int(lv), cl, w, k] + t)
print('\n'.join(bad)); print(len(out), 'spells'); os.makedirs(here + '/../../../src/ur2/build', exist_ok=True)
open(here + '/../../../src/ur2/build/spells.json', 'w').write('[\n' + ',\n'.join(json.dumps(o, ensure_ascii=False) for o in out) + '\n]\n')
