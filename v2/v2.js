// Tinbrik v2. Heroes 0–1 are Taseen's picks (Huy Phan, AIM), 2–6 the fresh-reference round; ?h= picks one while Taseen reviews (TEMP switcher, localhost only).
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const lerp = (a, b, t) => a + (b - a) * t;

const heroes = [...document.querySelectorAll('[data-h]')];
const h = Number(new URLSearchParams(location.search).get('h') || 0);
heroes.forEach((s) => { s.hidden = Number(s.dataset.h) !== h; });
// Scroll progress 0..1 through a tall section with a sticky stage, and a frame loop that stops when hidden.
const prog = (el) => { const b = el.getBoundingClientRect(); return Math.min(1, Math.max(0, -b.top / (b.height - innerHeight))); };
const loop = (el, fn) => { const f = (now) => { if (!el.hidden) { fn(now); requestAnimationFrame(f); } }; requestAnimationFrame(f); };
const shown = (sel) => [...document.querySelectorAll(sel)].find((el) => !el.hidden);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const work = ['001', '004', '007', '010', '026', '029', '032', '040', '042', '045', '047'].map((id) => `../portfolio/x${id}.webp`);
document.body.classList.toggle('dark', h === 4 || h === 5);

// ---------- Hero 0 · Huy Phan index: hover a row, a black band rises with the row's word as a ghost ----------
const h1 = document.querySelector('.h1x');
if (h1 && !h1.hidden) {
  const ghost = h1.querySelector('.h1-band span');
  h1.querySelectorAll('.h1-index a').forEach((a) => {
    const on = () => { ghost.textContent = a.dataset.g; h1.classList.add('on'); };
    a.addEventListener('pointerenter', on);
    a.addEventListener('focus', on);
  });
  h1.querySelector('.h1-index').addEventListener('pointerleave', () => h1.classList.remove('on'));
}

// ---------- Hero 1 · AIM: letters squash up, the paragraph wipes in from below ----------
const h2 = document.querySelector('.h2x');
if (h2 && !h2.hidden) {
  const word = h2.querySelector('.h2-word'), para = h2.querySelector('.h2-para');
  const fit = () => { word.style.fontSize = ''; word.style.fontSize = parseFloat(getComputedStyle(word).fontSize) * word.parentNode.clientWidth / word.scrollWidth * .99 + 'px'; };
  document.fonts.ready.then(fit); addEventListener('resize', fit);
  loop(h2, () => {
    const p = prog(h2);
    word.style.transform = `scaleY(${lerp(1, .35, ease(p / .6)).toFixed(3)})`;
    para.style.clipPath = `inset(${(100 - ease((p - .35) / .5) * 100).toFixed(1)}% 0 0 0)`;
  });
}

// ---------- Hero 2 · Art Gallery: scattered photos drift outward, a black panel rises, the quote types out ----------
const ga = shown('.ga');
if (ga) {
  const box = ga.querySelector('.ga-pics'), curtain = ga.querySelector('.ga-curtain'), q = ga.querySelector('.ga-q b');
  const spots = [[8, 14], [24, 8], [70, 10], [88, 18], [4, 46], [92, 50], [14, 78], [30, 86], [66, 84], [84, 76], [50, 6]];
  const pics = spots.map(([x, y], i) => {
    const im = document.createElement('img');
    im.src = work[i % work.length]; im.alt = '';
    im.style.cssText = `left:${x}%;top:${y}%;animation-delay:${(.15 + i * .07).toFixed(2)}s;rotate:${((i % 3) - 1) * 4}deg`;
    box.append(im);
    return [im, x - 50, y - 50];
  });
  const full = q.textContent;
  let shownChars = -1;
  loop(ga, () => {
    const p = prog(ga);
    pics.forEach(([im, dx, dy]) => { im.style.translate = `${(dx * p * 1.6).toFixed(1)}vw ${(dy * p * 1.6).toFixed(1)}vh`; });
    curtain.style.translate = `0 ${(100 - ease((p - .35) / .3) * 100).toFixed(1)}%`;
    const n = Math.round(Math.min(1, Math.max(0, (p - .62) / .3)) * full.length);
    if (n !== shownChars) { shownChars = n; q.innerHTML = full.slice(0, n) + `<span style="opacity:0">${full.slice(n)}</span>`; }
  });
}

// ---------- Hero 3 · Graydon: word rows with small pictures, alternate directions, faster while scrolling ----------
const gr = shown('.gr');
if (gr) {
  const rows = [['Brand identity', 'Websites', 'Mobile apps', 'Logos'], ['AI chatbots', 'Landing pages', 'Online stores', 'Dashboards'], ['Motion', 'Pitch decks', 'UI design', 'Packaging'], ['Web apps', 'Social posts', 'Icons', 'Prototypes']];
  let k = 0;
  const els = rows.map((words) => {
    const r = document.createElement('div');
    r.className = 'gr-row';
    const once = words.map((w) => `<span>${w}<img src="${work[k++ % work.length]}" alt="">,</span>`).join('');
    r.innerHTML = once + once + once;
    gr.querySelector('.gr-rows').append(r);
    return r;
  });
  let x = 0, last = scrollY, boost = 0;
  loop(gr, () => {
    boost = boost * .9 + Math.abs(scrollY - last) * .4; last = scrollY;
    x += reduce ? 0 : .5 + boost;
    els.forEach((r, i) => {
      const third = r.scrollWidth / 3;
      const off = ((x * (1 + i * .15)) % third);
      r.style.transform = `translate3d(${(i % 2 ? off - third : -off).toFixed(1)}px,0,0)`;
    });
  });
}

// ---------- Hero 4 · Dear Freeda: the picture opens out from the centre and its caption fades in ----------
const fr = shown('.fr');
if (fr) {
  const pic = fr.querySelector('.fr-pic'), cap = pic.querySelector('figcaption'), title = fr.querySelector('.fr-title');
  const small = innerWidth < 760;
  loop(fr, () => {
    const e = ease(prog(fr) / .8);
    pic.style.clipPath = `inset(${lerp(small ? 40 : 38, 0, e).toFixed(2)}% ${lerp(small ? 22 : 36, 0, e).toFixed(2)}% round ${lerp(8, 0, e).toFixed(1)}px)`;
    pic.style.opacity = Math.min(1, e * 4).toFixed(2);
    cap.style.opacity = Math.max(0, (e - .6) / .4).toFixed(2);
    title.style.opacity = (1 - e * 1.5).toFixed(2);
  });
}

// ---------- Hero 5 · Developer of the Year: Menu opens a full-screen list of stacked words ----------
const dv = shown('.dv');
if (dv) {
  const btn = dv.querySelector('.dv-menu'), list = dv.querySelector('.dv-list');
  btn.addEventListener('click', () => {
    const open = list.hidden;
    list.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !list.hidden) btn.click(); });
}

// ---------- Hero 6 · MAI: warm gradient turns cream, pictures slide in beside the statement ----------
const ma = shown('.ma');
if (ma) {
  const cream = ma.querySelector('.ma-cream'), top = ma.querySelector('.ma-top'), next = ma.querySelector('.ma-next');
  const [l, r] = next.querySelectorAll('img');
  loop(ma, () => {
    const p = prog(ma), e = ease((p - .1) / .5);
    cream.style.opacity = e.toFixed(3);
    top.style.opacity = (1 - e * 1.6).toFixed(3);
    top.style.translate = `0 ${(-e * 60).toFixed(1)}px`;
    next.style.opacity = Math.max(0, (e - .4) / .6).toFixed(3);
    l.style.translate = `${lerp(-60, 0, e).toFixed(1)}vw 0`;
    r.style.translate = `${lerp(60, 0, e).toFixed(1)}vw 0`;
  });
}

// ---------- Review switcher (localhost only) ----------
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  const names = ['Huy Phan index', 'AIM grid', 'Art Gallery', 'Word rows', 'Dear Freeda', 'Developer menu', 'MAI warm light'];
  const bar = document.createElement('nav');
  bar.className = 'hsw';
  bar.setAttribute('aria-label', 'Review heroes');
  bar.innerHTML = '<span>Hero</span>' + names.map((n, i) => `<a href="?h=${i}" title="${n}" ${i === h ? 'aria-current="true"' : ''}>${i}</a>`).join('');
  document.body.append(bar);
}
