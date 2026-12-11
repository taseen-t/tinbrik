"""Build the project and service pages, the home page's Selected work list and footer Services column, and sitemap.xml.

    python3 tools/projects.py

Writes projects/<slug>/index.html for every project, services/<slug>/index.html for every entry in services.json,
sitemap.xml, and replaces the <!--work--> and <!--svc--> blocks in index.html (Selected work list, footer Services column).
Edit projects.json or services.json, then run this again.
"""
import json
import pathlib
import re
from html import escape as e

root = pathlib.Path(__file__).resolve().parent.parent
projects = json.loads((root / 'projects.json').read_text())
BOOK = 'https://calendly.com/tinbrik/30min'


def kind(p):
    """The project's field for titles and alt text, lower-cased unless it starts with an acronym (AI, SQL)."""
    f = p['field']
    return f if f[:2].isupper() else f[0].lower() + f[1:]


def count(p):
    n, label = len(p['versions']), p['versions'][0]['label']
    return f' · {n} versions' if n > 1 else ' · Hero section' if label == 'Hero' else ''


def scroll(slug, poster):
    """The card's scroll-through: portfolio/projects/<slug>.mp4, a 60 fps recording of the live site that stops at each
    section while its animations play (1440 wide). The hero image is its poster, so a dark first frame never shows as a black card. world.js loads it on first play; the corner button pauses and plays it."""
    return (f'<span class="pg" aria-hidden="true"><video data-src="portfolio/projects/{slug}.mp4" poster="{poster}" muted loop playsinline preload="none"></video>'
            '<span class="pg-pp" title="Pause"></span></span>')


def og(p):
    """Link-preview picture for a project page: the top of its hero, 1200x630 JPEG (made once)."""
    from PIL import Image
    out = root / f'portfolio/projects/{p["slug"]}-og.jpg'
    if not out.exists():
        im = Image.open(root / p['versions'][0]['hero']).convert('RGB')
        im.crop((0, 0, im.width, round(im.width * 630 / 1200))).resize((1200, 630), Image.LANCZOS).save(out, quality=82, optimize=True)
    return f'portfolio/projects/{p["slug"]}-og.jpg'


# ---------- Home: Selected work list ----------
cards = ''.join(
    f'<li><a href="projects/{p["slug"]}/"><span class="wk-img"><img src="{p["versions"][0]["hero"]}" alt="{e(p["name"])} website concept ({e(kind(p))})" '
    f'width="1440" height="960" loading="lazy" decoding="async">{scroll(p["slug"], p["versions"][0]["hero"])}</span><span class="wk-cap"><b>{e(p["name"])}</b>'
    f'<span class="wk-line">{e(p["line"])}</span><span class="wk-meta">{e(p["field"])}{count(p)}</span></span></a></li>'
    for p in projects)
home = (root / 'index.html').read_text()
home, n = re.subn(r'<!--work-->.*?<!--/work-->', lambda _: f'<!--work--><ul class="wk-list">{cards}</ul><!--/work-->', home, flags=re.S)
assert n == 1, 'index.html needs one <!--work--><!--/work--> block'

# ---------- One page per project ----------
for i, p in enumerate(projects):
    nxt = projects[(i + 1) % len(projects)]
    v0 = p['versions'][0]
    tabs = ''
    if len(p['versions']) > 1:
        tabs = '<div class="pj-tabs" role="group" aria-label="Versions">' + ''.join(
            f'<button type="button" aria-pressed="{str(j == 0).lower()}" data-url="{v["url"]}" data-full="../../{v["full"]}" data-h="{v["h"]}">{e(v["label"])}</button>'
            for j, v in enumerate(p['versions'])) + '</div>'
    page = f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{e(p["name"])} website concept ({e(kind(p))}) · Tinbrik</title>
  <meta name="description" content="A website concept for {e(p["name"])} by Tinbrik. {e(p["line"])}">
  <link rel="canonical" href="https://tinbrik.com/projects/{p["slug"]}/">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Tinbrik">
  <meta property="og:title" content="{e(p["name"])} website concept · Tinbrik">
  <meta property="og:description" content="A website concept for {e(p["name"])} by Tinbrik. {e(p["line"])}">
  <meta property="og:url" content="https://tinbrik.com/projects/{p["slug"]}/">
  <meta property="og:image" content="https://tinbrik.com/{og(p)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="icon" href="../../favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../../style.css">
  <link rel="stylesheet" href="../../project.css">
</head>
<body>
  <header class="pj-nav">
    <a class="pill" href="../../">tinbrik</a>
    <nav><a class="pill" href="../../#work">all work</a><a class="pill go" href="{BOOK}" target="_blank" rel="noopener">book a call</a></nav>
  </header>
  <main>
    <section class="pj-top">
      <p class="pj-k">Concept · {e(p["field"])}</p>
      <h1 class="pj-h">{e(p["name"])}</h1>
      <p class="pj-line">{e(p["line"])}</p>
      <div class="pj-act">{tabs}<a class="pill go pj-live" href="{v0["url"]}" target="_blank" rel="noopener">See it live <span aria-hidden="true">↗</span></a></div>
    </section>
    <figure class="pj-frame">
      <div class="pj-bar" aria-hidden="true"><i></i><i></i><i></i><span class="pj-url">{e(v0["url"].split("//")[1])}</span></div>
      <img class="pj-full" src="../../{v0["full"]}" width="1200" height="{v0["h"]}" alt="The {e(p["name"])} concept site, top to bottom" decoding="async">
      <figcaption>A concept redesign made by Tinbrik. {e(p["name"])} did not commission it.</figcaption>
    </figure>
    <a class="pj-next" href="../{nxt["slug"]}/">
      <span class="pj-k">Next project</span>
      <span class="pj-next-name">{e(nxt["name"])} <span aria-hidden="true">→</span></span>
      <img src="../../{nxt["versions"][0]["hero"]}" alt="" width="1440" height="960" loading="lazy" decoding="async">
    </a>
    <section class="pj-cta">
      <h2>Want a site like this for your startup?</h2>
      <p>Tell us what you need on a 30-minute call, and we'll send you a written quote.</p>
      <a class="pill go pj-live" href="{BOOK}" target="_blank" rel="noopener">Book a call <span aria-hidden="true">↗</span></a>
    </section>
  </main>
  <script type="module">
    // Versions swap in place: same frame, new picture, new live link.
    const tabs = document.querySelector('.pj-tabs');
    tabs?.addEventListener('click', (ev) => {{
      const b = ev.target.closest('button'); if (!b) return;
      tabs.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      const img = document.querySelector('.pj-full');
      img.src = b.dataset.full; img.height = b.dataset.h;
      document.querySelector('.pj-live').href = b.dataset.url;
      document.querySelector('.pj-url').textContent = b.dataset.url.split('//')[1];
    }});
  </script>
  <script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
'''
    out = root / 'projects' / p['slug']
    out.mkdir(parents=True, exist_ok=True)
    (out / 'index.html').write_text(page)
print(f'{len(projects)} project pages + the home list written')

# ---------- One page per service (services.json): the searches clients make ----------
services = json.loads((root / 'services.json').read_text())
by_slug = {p['slug']: p for p in projects}
# Price, process and ownership answers are the home FAQ's, word for word, so the site says one thing.
SHARED_FAQ = [
    ('How much does it cost?', "Every project is different, so we don't list prices. Tell us what you need on a call or by email and we'll send a written quote before anything starts."),
    ('Who owns the files?', 'You do. Once the project is paid, every file, design and line of code is yours, and we hand it all over.'),
]
links = ''.join(f'<li><a href="services/{s["slug"]}/">{e(s["nav"])}</a></li>' for s in services)
home, n = re.subn(r'<!--svc-->.*?<!--/svc-->', lambda _: f'<!--svc--><div><h3>Services</h3><ul>{links}</ul></div><!--/svc-->', home, flags=re.S)
assert n == 1, 'index.html needs one <!--svc--><!--/svc--> block'
(root / 'index.html').write_text(home)

for s in services:
    url = f'https://tinbrik.com/services/{s["slug"]}/'
    work = ''.join(
        f'<li><a href="../../projects/{p["slug"]}/"><img src="../../{p["versions"][0]["hero"]}" alt="{e(p["name"])} website concept ({e(kind(p))})" '
        f'width="1440" height="960" loading="lazy" decoding="async"><b>{e(p["name"])}</b><span>Concept · {e(p["field"])}</span></a></li>'
        for p in (by_slug[x] for x in s['picks']))
    get = ''.join(f'<li><h3>{e(t)}</h3><p>{e(d)}</p></li>' for t, d in s['get'])
    faq = ''.join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in s['faq'] + SHARED_FAQ)
    others = ''.join(f'<a class="pill" href="../{o["slug"]}/">{e(o["nav"])}</a>' for o in services if o is not s)
    ld = json.dumps({'@context': 'https://schema.org', '@graph': [
        {'@type': 'Service', 'name': s['title'], 'description': s['description'], 'url': url, 'areaServed': 'Worldwide',
         'provider': {'@type': 'ProfessionalService', 'name': 'Tinbrik', 'url': 'https://tinbrik.com/'}},
        {'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Tinbrik', 'item': 'https://tinbrik.com/'},
            {'@type': 'ListItem', 'position': 2, 'name': s['title'], 'item': url}]}]})
    page = f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{e(s["title"])} · Tinbrik</title>
  <meta name="description" content="{e(s["description"])}">
  <link rel="canonical" href="{url}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Tinbrik">
  <meta property="og:title" content="{e(s["title"])} · Tinbrik">
  <meta property="og:description" content="{e(s["description"])}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="https://tinbrik.com/og.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">{ld}</script>
  <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="icon" href="../../favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../../style.css">
  <link rel="stylesheet" href="../../project.css">
</head>
<body>
  <header class="pj-nav">
    <a class="pill" href="../../">tinbrik</a>
    <nav><a class="pill" href="../../#work">all work</a><a class="pill go" href="{BOOK}" target="_blank" rel="noopener">book a call</a></nav>
  </header>
  <main>
    <section class="pj-top">
      <p class="pj-k">Services</p>
      <h1 class="pj-h svc-h">{e(s["h1"])}</h1>
      <p class="pj-line">{e(s["line"])}</p>
      <div class="pj-act"><a class="pill go pj-live" href="{BOOK}" target="_blank" rel="noopener">Book a call <span aria-hidden="true">↗</span></a></div>
    </section>
    <section class="svc-work" aria-labelledby="svc-work-h">
      <h2 class="pj-k svc-k" id="svc-work-h">Sites we designed and built</h2>
      <ul>{work}</ul>
      <p class="svc-note">Concepts we made for real companies to show our work. They did not commission them.</p>
    </section>
    <section class="svc-get" aria-labelledby="svc-get-h">
      <h2 class="pj-k svc-k" id="svc-get-h">What you get</h2>
      <ul>{get}</ul>
    </section>
    <section class="svc-faq" aria-labelledby="svc-faq-h">
      <h2 class="pj-k svc-k" id="svc-faq-h">Questions</h2>
      {faq}
    </section>
    <nav class="svc-more" aria-label="Other services"><span class="pj-k">Also</span>{others}</nav>
    <section class="pj-cta">
      <h2>Tell us what you're building</h2>
      <p>A 30-minute call, then a written plan and quote. Nothing starts until you agree to it.</p>
      <a class="pill go pj-live" href="{BOOK}" target="_blank" rel="noopener">Book a call <span aria-hidden="true">↗</span></a>
    </section>
  </main>
  <script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
'''
    out = root / 'services' / s['slug']
    out.mkdir(parents=True, exist_ok=True)
    (out / 'index.html').write_text(page)
print(f'{len(services)} service pages + the footer links written')

# ---------- sitemap.xml: home, service pages, legal pages, every project page ----------
urls = ['/'] + [f'/services/{s["slug"]}/' for s in services] + ['/privacy.html', '/terms.html'] + [f'/projects/{p["slug"]}/' for p in projects]
(root / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                  + ''.join(f'  <url><loc>https://tinbrik.com{u}</loc></url>\n' for u in urls) + '</urlset>\n')
