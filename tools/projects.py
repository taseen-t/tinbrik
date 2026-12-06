"""Build the project pages and the home page's Selected work list from projects.json.

    python3 tools/projects.py

Writes projects/<slug>/index.html for every project, sitemap.xml, and replaces the block between
<!--work--> and <!--/work--> in index.html. Edit projects.json, then run this again.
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
(root / 'index.html').write_text(home)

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
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Instrument+Serif:ital@1&display=swap" rel="stylesheet">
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

# ---------- sitemap.xml: home, legal pages, every project page ----------
urls = ['/', '/privacy.html', '/terms.html'] + [f'/projects/{p["slug"]}/' for p in projects]
(root / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                  + ''.join(f'  <url><loc>https://tinbrik.com{u}</loc></url>\n' for u in urls) + '</urlset>\n')
