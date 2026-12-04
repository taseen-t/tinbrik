// Tinbrik v2. Hero 0 is Halvo's; ?h= picks a hero while Taseen reviews (TEMP switcher, localhost only).
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pics = ['003', '018', '036', '063', '093', '001', '071', '020', '045', '066', '015', '040', '024', '047', '002', '026', '017', '070'];
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const lerp = (a, b, t) => a + (b - a) * t;

const heroes = [...document.querySelectorAll('[data-h]')];
const h = Number(new URLSearchParams(location.search).get('h') || 0);
heroes.forEach((s) => { s.hidden = Number(s.dataset.h) !== h; });
document.body.classList.toggle('dark', h === 4 || h === 5);

// ---------- Hero 0 · Halvo ribbon ----------
const hh = document.querySelector('.hh');
if (hh && !hh.hidden) {
  const ring = hh.querySelector('.hh-ring'), spin = hh.querySelector('.hh-spin'), cue = hh.querySelector('.hh-cue');
  const small = innerWidth < 760;
  const w = small ? 150 : Math.min(260, Math.max(180, innerWidth * .16));
  const n = pics.length, step = 360 / n, r = (w * 1.06) / (2 * Math.sin(Math.PI / n));
  spin.style.setProperty('--w', w + 'px');
  pics.forEach((p, i) => {
    const c = document.createElement('div');
    c.className = 'hh-card';
    c.style.transform = `rotateY(${i * step}deg) translateZ(${r.toFixed(0)}px) translateY(${((i - n / 2) * 10).toFixed(0)}px)`;
    c.innerHTML = `<img src="img/${p}.webp" alt="">`;
    c.style.backfaceVisibility = 'hidden';
    spin.append(c);
  });
  const t0 = performance.now();
  const frame = (now) => {
    const box = hh.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)));
    const intro = reduce ? 0 : -.35 * (1 - ease((now - t0) / 1800));
    const e = ease((p + intro) / .85);
    const vw = innerWidth, vh = innerHeight;
    ring.style.transform = `translate3d(${lerp(-.34 * vw, 0, e).toFixed(1)}px, ${lerp(.4 * vh, .03 * vh, e).toFixed(1)}px, ${lerp(-r * 1.25, -r * .32, e).toFixed(1)}px)`
      + ` rotateZ(${lerp(-36, -4, e).toFixed(2)}deg) rotateX(${lerp(-14, -5, e).toFixed(2)}deg)`;
    const turn = reduce ? 0 : (now - t0) / 1000 * 7;
    spin.style.transform = `rotateY(${(-turn - p * 140).toFixed(2)}deg)`;
    cue.style.opacity = p > .04 ? 0 : 1;
    if (!hh.hidden) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Scroll progress 0..1 through a tall section with a sticky stage.
const prog = (el) => { const b = el.getBoundingClientRect(); return Math.min(1, Math.max(0, -b.top / (b.height - innerHeight))); };
const loop = (el, fn) => { const f = (now) => { if (!el.hidden) { fn(now); requestAnimationFrame(f); } }; requestAnimationFrame(f); };

// ---------- Hero 1 · Huy Phan index: hover a row, a black band rises with the row's word as a ghost ----------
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

// ---------- Hero 2 · AIM: letters squash up, the paragraph wipes in from below ----------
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

// ---------- Hero 3 · Auren: the picture inside the letters pans, the two photos drift past the text ----------
const h3 = document.querySelector('.h3x');
if (h3 && !h3.hidden) {
  const word = h3.querySelector('.h3-word'), [a, b] = h3.querySelectorAll('.h3-p');
  loop(h3, () => {
    const p = prog(h3);
    word.style.backgroundPosition = `50% ${(30 + p * 50).toFixed(1)}%`;
    a.style.transform = `translate(${(-p * 70).toFixed(0)}px, ${(p * 50).toFixed(0)}px)`;
    b.style.transform = `translate(${(p * 80).toFixed(0)}px, ${(-p * 90).toFixed(0)}px)`;
  });
}

// ---------- Hero 4 · Campione: a deck in depth, tilted by the mouse, dealt forward by scroll ----------
const h4 = document.querySelector('.h4x');
if (h4 && !h4.hidden) {
  const deck = h4.querySelector('.h4-deck'), count = h4.querySelector('.h4-count b');
  const set = pics.slice(0, 9);
  h4.querySelector('.h4-count i').textContent = String(set.length).padStart(2, '0');
  const cards = set.map((p) => {
    const c = document.createElement('div');
    c.className = 'h4-card';
    c.innerHTML = `<img src="img/${p}.webp" alt="">`;
    deck.append(c);
    return c;
  });
  const dx = innerWidth < 760 ? 16 : 46;
  let mx = 0, my = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  loop(h4, () => {
    const at = prog(h4) * (cards.length - 1);
    cards.forEach((c, i) => {
      const d = i - at; // <0 = already dealt past the viewer
      const gone = d < -.6;
      c.style.transform = `translate3d(${(d * dx).toFixed(1)}px, ${(d * -18).toFixed(1)}px, ${(d * -140 + (d < 0 ? -d * 700 : 0)).toFixed(1)}px) rotateY(${(-18 + d * 4).toFixed(1)}deg)`;
      c.style.opacity = gone ? Math.max(0, 1 + (d + .6) * 3).toFixed(2) : 1;
      c.style.zIndex = 100 - i;
    });
    count.textContent = String(Math.min(cards.length, Math.round(at) + 1)).padStart(2, '0');
    if (!reduce) deck.style.transform = `rotateY(${(mx * 24).toFixed(2)}deg) rotateX(${(-my * 16).toFixed(2)}deg)`;
  });
}

// ---------- Hero 5 · horizontal strip driven by vertical scroll ----------
const h5 = document.querySelector('.h5x');
if (h5 && !h5.hidden) {
  const track = h5.querySelector('.h5-track'), bar = h5.querySelector('.h5-bar i'), num = h5.querySelector('.h5-num');
  const set = pics.slice(6, 14);
  track.innerHTML = set.map((p, i) => `<figure><img src="img/${p}.webp" alt=""><figcaption><span>${String(i + 1).padStart(2, '0')}</span><span>Tinbrik lab</span></figcaption></figure>`).join('');
  loop(h5, () => {
    const p = prog(h5);
    const span = track.scrollWidth - innerWidth + 44;
    track.style.transform = `translate3d(${(-p * span).toFixed(1)}px,0,0)`;
    bar.style.scale = `${p.toFixed(3)} 1`;
    const n = String(Math.min(set.length, Math.floor(p * set.length) + 1));
    if (num.textContent !== n) num.textContent = n;
  });
}

// ---------- Review switcher (localhost only) ----------
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  const names = ['Halvo', 'Huy Phan index', 'AIM grid', 'Auren cut-out', 'Campione deck', 'Horizontal strip'];
  const bar = document.createElement('nav');
  bar.className = 'hsw';
  bar.setAttribute('aria-label', 'Review heroes');
  bar.innerHTML = '<span>Hero</span>' + names.map((n, i) => `<a href="?h=${i}" title="${n}" ${i === h ? 'aria-current="true"' : ''}>${i}</a>`).join('');
  document.body.append(bar);
}
