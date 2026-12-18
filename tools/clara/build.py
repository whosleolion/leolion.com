#!/usr/bin/env python3
"""Builds Clara Francesca's site into src/building/clara/site/.

Run: python3 tools/clara/build.py [--web /path/to/web-sized-images]
Content lives in tools/clara/content.py; the scrape of the old site in tools/clara/scrape/.
Pages use relative links only, so the folder can move to its own domain unchanged.
Images: web-sized copies are looked up in scrape/web-map.json by their old upload path
and copied into site/media/ the first time a page uses them (pass --web on a fresh clone
only when a page needs an image that is not in site/media/ yet).
"""
import html, json, os, shutil, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'src', 'building', 'clara', 'site')
WEB = sys.argv[sys.argv.index('--web') + 1] if '--web' in sys.argv else '/home/user/clara-web'
WM = json.load(open(os.path.join(HERE, 'scrape', 'web-map.json')))
sys.path.insert(0, HERE)
import content as C  # noqa: E402

e = html.escape
GATES = [
    ('I', 'Home', ''),
    ('II', 'The actor', 'actor/'),
    ('III', 'The speech coach', 'speech-coach/'),
    ('IV', 'The stage', 'stage/'),
    ('V', 'Puppets and other creatures', 'puppetry/'),
    ('VI', 'The journal', 'journal/'),
    ('VII', 'Contact', 'contact/'),
]
NAV = [(g, n, u) for g, n, u in [
    ('II', 'Actor', 'actor/'), ('III', 'Speech coach', 'speech-coach/'), ('IV', 'Stage', 'stage/'),
    ('V', 'Puppetry', 'puppetry/'), ('VI', 'Journal', 'journal/')]]
STAR = ('<svg class="star" viewBox="-50 -50 100 100" aria-hidden="true"><g fill="currentColor">'
        '<polygon points="0,-48 8,-8 48,0 8,8 0,48 -8,8 -48,0 -8,-8"/>'
        '<polygon transform="rotate(45)" points="0,-36 6,-6 36,0 6,6 0,36 -6,6 -36,0 -6,-6"/></g></svg>')


def img(key, alt='', cls='', root='', lazy=True, sizes=None):
    """<img> for an old-site upload path, copied into site/media/ on first use."""
    m = WM[key]
    dst = os.path.join(OUT, 'media', m['web'])
    if not os.path.exists(dst):
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy(os.path.join(WEB, m['web']), dst)
    return (f'<img src="{root}media/{m["web"]}" alt="{e(alt)}" width="{m["w"]}" height="{m["h"]}"'
            f'{" class=" + chr(34) + cls + chr(34) if cls else ""}'
            f'{" loading=" + chr(34) + "lazy" + chr(34) + " decoding=" + chr(34) + "async" + chr(34) if lazy else " fetchpriority=" + chr(34) + "high" + chr(34)}>')


def video(kind, vid, title, poster_key, root=''):
    """Click-to-load video: a poster photo and a play button, the player only after a click."""
    src = (f'https://player.vimeo.com/video/{vid}?autoplay=1' if kind == 'vimeo'
           else f'https://www.youtube-nocookie.com/embed/{vid}?autoplay=1')
    return (f'<div class="video" data-src="{src}">{img(poster_key, "", root=root)}'
            f'<button class="play" type="button" aria-label="Play {e(title)}"><span aria-hidden="true"></span></button></div>')


def page(path, title, desc, gate, body, hero_class=''):
    depth = len([p for p in path.split('/') if p])
    root = '../' * depth
    nav = ''.join(
        f'<li><a href="{root}{u}"{" aria-current=" + chr(34) + "page" + chr(34) if g == gate else ""}>{e(n)}</a></li>'
        for g, n, u in NAV)
    foot = ''.join(f'<li><a href="{root}{u}"><span class="num">{g}</span>{e(n)}</a></li>' for g, n, u in GATES)
    doc = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#0e1512">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{root}css/site.css">
</head>
<body class="{hero_class}">
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" aria-label="Main"><ul>{nav}<li class="nav-contact"><a href="{root}contact/">Contact</a></li></ul></nav>
    <a class="mark" href="{root}" aria-label="Clara Francesca, home">{STAR}<span>Clara Francesca</span></a>
    <a class="contact" href="{root}contact/"{" aria-current=" + chr(34) + "page" + chr(34) if gate == "VII" else ""}>Contact</a>
  </div>
</header>
<main id="main">
{body}
</main>
<footer class="foot">
  <div class="wrap">
    <div class="foot-top">
      <p class="foot-line">Fire with <em>technique.</em></p>
      <ul class="gates">{foot}</ul>
    </div>
    <div class="foot-meta">
      <p>Acting: <a href="mailto:Gina@ginastoj.com">Gina Stoj, global management</a> · Speech coaching: <a href="mailto:speakeasywithclara@gmail.com">speakeasywithclara@gmail.com</a></p>
      <p>Clara Francesca, New York. Photographs by Ahron R. Foster, Arron Macnamara, Mari Eimas-Dietrich, Jonathan Slaff, Stratton McCrady, lijah schneider and others, credited on each page.</p>
    </div>
  </div>
</footer>
<script src="{root}js/site.js" defer></script>
</body>
</html>
'''
    dst = os.path.join(OUT, path, 'index.html')
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    open(dst, 'w').write(doc)
    return root


def home():
    H = C.HOME
    slides = ''.join(
        f'<figure class="slide{" on" if i == 0 else ""}" style="--pos:{p};--mpos:{mp}" data-label="{e(lab)}">'
        f'{img(k, alt, lazy=False) if i == 0 else img(k, alt, lazy=False).replace(" fetchpriority=" + chr(34) + "high" + chr(34), " fetchpriority=" + chr(34) + "low" + chr(34))}</figure>'
        for i, (k, alt, lab, p, mp) in enumerate(H['slides']))
    ticks = ''.join(f'<i{" class=" + chr(34) + "on" + chr(34) if i == 0 else ""}></i>' for i in range(len(H['slides'])))
    rng = ''.join(f'''
      <a class="role" href="actor/">
        <div class="role-photo">{img(k, alt)}</div>
        <p><span class="role-name">{e(n)}</span><span class="role-show">{e(sh)}</span></p>
      </a>''' for k, alt, n, sh in H['range'])
    roles = ''.join(f'<li>{e(x)}</li>' for x in H['roles'])
    facts = ''.join(f'<li>{e(x)}</li>' for x in H['coach_facts'])
    more = ''.join(f'''
      <a class="card" href="{u}">
        <div class="card-photo">{img(k, '')}</div>
        <h3>{e(t)}</h3><p>{e(n)}</p>
      </a>''' for u, t, k, n in H['more'])
    logos = ''
    for n, alt in H['logos']:
        w_, h_ = Image.open(os.path.join(HERE, 'logos', n + '.png')).size
        logos += f'<li><img src="media/logos/{n}.png" alt="{e(alt)}" width="{w_}" height="{h_}" loading="lazy" decoding="async"></li>'
    press = ''.join(f'<figure><blockquote>{e(q)}</blockquote><figcaption>{e(s)}</figcaption></figure>' for q, s in H['press'])
    cq, cs = H['coach_quote']
    body = f'''
<section class="hero" aria-label="Clara Francesca">
  <div class="slides" data-slides>{slides}</div>
  <div class="hero-shade" aria-hidden="true"></div>
  <div class="wrap hero-foot">
    <h1 data-enter>Actor and speech coach <span>in New York</span></h1>
    <span class="hairline" aria-hidden="true"></span>
    <div class="actions" data-enter="2">
      <a class="btn solid" href="actor/">I’m casting</a>
      <a class="btn" href="speech-coach/">I want to be heard</a>
    </div>
    <div class="slide-meta" data-enter="3">
      <p class="slide-label" aria-live="polite">{e(H['slides'][0][2])}</p>
      <div class="ticks" aria-hidden="true">{ticks}</div>
      <button class="pause" type="button" aria-pressed="false" aria-label="Pause slideshow"><span aria-hidden="true"></span></button>
    </div>
  </div>
</section>

<section class="range">
  <div class="wrap">
    <header class="sec-head">
      <h2>She has the heat, <em>and she knows how to aim it</em></h2>
      <a class="text-link" href="actor/">Reels, resume and headshot</a>
    </header>
    <div class="role-grid">{rng}</div>
  </div>
</section>

<section class="reel">
  <div class="wrap">
    {video('vimeo', H['reel'], 'Clara Francesca reel', H['reel_img'])}
    <div class="reel-text">
      <h2>Cosmic <em>forces</em></h2>
      <p>{e(H['forces'])}</p>
      <ul class="roles">{roles}</ul>
      <p class="credits">{e(H['credits'])}</p>
    </div>
  </div>
</section>

<section class="coach">
  <div class="wrap split">
    <div class="coach-photo">{img(H['coach_img'], 'Clara Francesca at a studio microphone')}</div>
    <div class="coach-text">
      <p class="eyebrow">The speech coach</p>
      <h2>{H['coach_title']}</h2>
      <p>{e(H['coach_text'])}</p>
      <ul class="facts">{facts}</ul>
      <figure class="pull"><blockquote>{e(cq)}</blockquote><figcaption>{e(cs)}</figcaption></figure>
      <a class="btn solid" href="speech-coach/">Book a 15-minute call</a>
    </div>
  </div>
</section>

<section class="logos" aria-label="Speech coaching portfolio">
  <div class="wrap">
    <p class="eyebrow">Speech coaching portfolio</p>
    <ul class="logo-grid">{logos}</ul>
  </div>
</section>

<section class="press">
  <div class="wrap quotes">{press}</div>
</section>

<section class="more">
  <div class="wrap">
    <h2>More of the <em>work</em></h2>
    <div class="cards">{more}</div>
  </div>
</section>
'''
    page('', 'Clara Francesca · Actor and speech coach', H['desc'], 'I', body, 'home')


def stub(path, gate, title, intro, items):
    """A gate that is mapped but not built yet: says what will live here, from the inventory."""
    root = '../' * len([p for p in path.split('/') if p])
    lis = ''.join(f'<li>{e(x)}</li>' for x in items)
    body = f'''
<section class="page-head">
  <div class="wrap">
    <p class="gate-no"><span class="num">{gate}</span> In progress</p>
    <h1>{title}</h1>
    <span class="redline" aria-hidden="true"></span>
    <p class="lead">{e(intro)}</p>
  </div>
</section>
<section>
  <div class="wrap">
    <h2>What moves in <em>here</em></h2>
    <ul class="plan">{lis}</ul>
    <p><a class="btn" href="{root}">Back to the first gate</a></p>
  </div>
</section>
'''
    page(path, f'{title_plain(title)} · Clara Francesca', intro, gate, body)


def title_plain(t):
    return t.replace('<em>', '').replace('</em>', '')


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for d in ('css', 'js'):
        shutil.copytree(os.path.join(HERE, 'site-' + d), os.path.join(OUT, d), dirs_exist_ok=True)
    shutil.copytree(os.path.join(HERE, 'logos'), os.path.join(OUT, 'media', 'logos'), dirs_exist_ok=True)
    home()
    for s in C.STUBS:
        stub(*s)
    print('built', OUT)
