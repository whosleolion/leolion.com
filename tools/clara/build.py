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
    depth = path.count('/')
    root = '../' * depth
    nav = ''.join(
        f'<li><a href="{root}{u}"{" aria-current=" + chr(34) + "page" + chr(34) if g == gate else ""}>'
        f'<span class="num">{g}</span>{e(n)}</a></li>' for g, n, u in GATES[1:])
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
<div class="thread" aria-hidden="true"><i></i></div>
<header class="top">
  <div class="wrap">
    <a class="mark" href="{root}" aria-label="Clara Francesca, home">{STAR}<span>Clara Francesca</span></a>
    <button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" aria-label="Main"><ul>{nav}</ul></nav>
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
    r = ''
    H = C.HOME
    roles = ''.join(f'<li>{e(x)}</li>' for x in H['roles'])
    doors = ''.join(f'''
      <a class="door" href="{d['href']}">
        <div class="door-photo">{img(d['img'], d['alt'])}</div>
        <div class="door-text"><span class="num">{d['gate']}</span><h3>{e(d['title'])}</h3><p>{e(d['text'])}</p><span class="go">{e(d['go'])}</span></div>
      </a>''' for d in H['doors'])
    rows = ''.join(f'''
      <li><a href="{g['href']}" data-photo="{i}"><span class="num">{g['gate']}</span><span class="row-title">{e(g['title'])}</span><span class="row-note">{e(g['note'])}</span></a></li>'''
                   for i, g in enumerate(H['gates']))
    photos = ''.join(img(g['img'], '', cls='on' if i == 0 else '') for i, g in enumerate(H['gates']))
    press = ''.join(f'<figure><blockquote>{e(q)}</blockquote><figcaption>{e(s)}</figcaption></figure>' for q, s in H['press'])
    body = f'''
<section class="hero" data-ember>
  <div class="hero-photo">{img(H['hero_img'], 'Clara Francesca, headshot by Ahron R. Foster', lazy=False)}</div>
  <div class="ember" aria-hidden="true"></div>
  <div class="wrap hero-text">
    <p class="gate-no" data-enter><span class="num">I</span> Actor and speech coach, New York</p>
    <h1 data-enter="2">Fire with <em>technique.</em></h1>
    <span class="redline" aria-hidden="true"></span>
    <p class="lead" data-enter="3">{e(H['lead'])}</p>
    <div class="actions" data-enter="3">
      <a class="btn solid" href="actor/">I'm casting</a>
      <a class="btn" href="speech-coach/">I want to be heard</a>
    </div>
  </div>
</section>

<section class="forces">
  <div class="wrap split">
    <div>
      <h2>Clara Francesca is… <em>powerful cosmic forces!</em></h2>
      <p class="lead">{e(H['forces'])}</p>
      <ul class="roles">{roles}</ul>
      <a class="text-link" href="actor/">Reels, resume and headshot</a>
    </div>
    {video('vimeo', H['reel'], 'Clara Francesca reel', H['reel_img'])}
  </div>
</section>

<section class="doors">
  <div class="wrap">
    <h2>So, who's <em>asking?</em></h2>
    <div class="door-grid">{doors}</div>
  </div>
</section>

<section class="gate-list">
  <div class="wrap">
    <h2>She does it all. <em>(Almost.)</em></h2>
    <div class="split">
      <ol class="rows">{rows}</ol>
      <div class="row-photo" aria-hidden="true">{photos}</div>
    </div>
  </div>
</section>

<section class="press">
  <div class="wrap">
    <h2>What they <em>said</em></h2>
    <div class="quotes">{press}</div>
  </div>
</section>
'''
    page('', 'Clara Francesca · Actor and speech coach', H['desc'], 'I', body, 'home')


def stub(path, gate, title, intro, items):
    """A gate that is mapped but not built yet: says what will live here, from the inventory."""
    root = '../' * path.count('/')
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
    home()
    for s in C.STUBS:
        stub(*s)
    print('built', OUT)
