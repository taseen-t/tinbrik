// Tinbrik v2. Heroes 0–1 are Taseen's picks, 2–6 the next round; ?h= picks one while Taseen reviews (TEMP switcher, localhost only).
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const lerp = (a, b, t) => a + (b - a) * t;

const heroes = [...document.querySelectorAll('[data-h]')];
const h = Number(new URLSearchParams(location.search).get('h') || 0);
heroes.forEach((s) => { s.hidden = Number(s.dataset.h) !== h; });
document.body.classList.toggle('dark', h === 4);

// Scroll progress 0..1 through a tall section with a sticky stage.
const prog = (el) => { const b = el.getBoundingClientRect(); return Math.min(1, Math.max(0, -b.top / (b.height - innerHeight))); };
const loop = (el, fn) => { const f = (now) => { if (!el.hidden) { fn(now); requestAnimationFrame(f); } }; requestAnimationFrame(f); };
// Size a one-line word so it fills its parent's content width exactly.
const fitWord = (word, max = () => Infinity) => {
  const fit = () => {
    const box = word.parentNode, cs = getComputedStyle(box);
    word.style.fontSize = '';
    word.style.fontSize = Math.min(max(), parseFloat(getComputedStyle(word).fontSize) * (box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) / word.scrollWidth * .99) + 'px';
  };
  document.fonts.ready.then(fit); addEventListener('resize', fit);
};
const shown = (sel) => [...document.querySelectorAll(sel)].find((el) => !el.hidden);

// ---------- Heroes 0 and 2 · Huy Phan index: hover a row, a black band rises with the row's word as a ghost ----------
const h1 = shown('.h1x');
if (h1) {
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
  fitWord(word);
  loop(h2, () => {
    const p = prog(h2);
    word.style.transform = `scaleY(${lerp(1, .35, ease(p / .6)).toFixed(3)})`;
    para.style.clipPath = `inset(${(100 - ease((p - .35) / .5) * 100).toFixed(1)}% 0 0 0)`;
  });
}

// ---------- Hero 2 · merge: the AIM word fitted to the width ----------
const hm = shown('.hm');
if (hm) fitWord(hm.querySelector('.hm-word'));

// ---------- Hero 3 · The Secret Project: the second digit rolls and the step text swaps with scroll ----------
const h3 = shown('.h3x');
if (h3) {
  const roll = h3.querySelector('.h3-roll'), steps = h3.querySelectorAll('.h3-steps article'), dots = h3.querySelectorAll('.h3-dots i');
  let at = -1;
  loop(h3, () => {
    const k = Math.min(steps.length - 1, Math.floor(prog(h3) * steps.length));
    if (k === at) return;
    at = k;
    roll.style.setProperty('--k', k);
    steps.forEach((s, i) => s.classList.toggle('on', i === k));
    dots.forEach((d, i) => d.classList.toggle('on', i === k));
  });
}

// ---------- Hero 4 · word wheel: words on a drum that turns with time and scroll; the front word is lit ----------
const h4 = shown('.h4x');
if (h4) {
  const wheel = h4.querySelector('.h4-wheel');
  const words = ['websites', 'apps', 'brands', 'AI tools', 'stores', 'dashboards', 'logos', 'chatbots', 'portfolios', 'landing pages'];
  const n = words.length, step = 360 / n;
  const els = words.map((w) => { const b = document.createElement('b'); b.textContent = w; wheel.append(b); return b; });
  const r = () => els[0].offsetHeight * .62 / Math.tan(Math.PI / n);
  const t0 = performance.now();
  loop(h4, (now) => {
    const turn = (reduce ? 0 : (now - t0) / 1000 * 6) + prog(h4) * 360, R = r();
    els.forEach((b, i) => {
      let a = ((i * step - turn) % 360 + 540) % 360 - 180; // -180..180, 0 = front
      const f = Math.max(0, 1 - Math.abs(a) / 90);
      b.style.transform = `rotateX(${-a}deg) translateZ(${R.toFixed(0)}px)`;
      b.style.opacity = (f * f).toFixed(2);
      b.style.filter = `blur(${((1 - f) * 6).toFixed(1)}px)`;
      b.classList.toggle('on', Math.abs(a) < step / 2);
    });
  });
}

// ---------- Hero 5 · Our Works: a strip of Talha's work by year (dates from his X posts), drag to scroll ----------
const h5 = shown('.h5x');
if (h5) {
  const strip = h5.querySelector('.h5-strip');
  const years = { 2025: ['001', '040', '026', '029', '032', '004', '007', '010'], 2024: ['045', '047', '042'] };
  let d = 0;
  strip.innerHTML = Object.keys(years).sort().reverse().map((y) => `<h3>${y}</h3>` + years[y].map((id) => `<img src="../portfolio/x${id}.webp" alt="" style="animation-delay:${(.3 + d++ * .06).toFixed(2)}s">`).join('')).join('');
  let x0 = null, s0 = 0;
  strip.addEventListener('pointerdown', (e) => { x0 = e.clientX; s0 = strip.scrollLeft; strip.setPointerCapture(e.pointerId); });
  strip.addEventListener('pointermove', (e) => { if (x0 !== null) strip.scrollLeft = s0 - (e.clientX - x0) * 1.4; });
  strip.addEventListener('pointerup', () => { x0 = null; });
}

// ---------- Hero 6 · Sunny Bonnell: feature cards slide up and stack over the giant headline ----------
const h6 = shown('.h6x');
if (h6) {
  fitWord(h6.querySelector('.h6-h'), () => (innerHeight - 170) / (3 * .84)); // three lines must fit the screen
  const box = h6.querySelector('.h6-cards');
  const cards = [['Brands', '001', 'Logos, colours, the whole kit'], ['Websites', '026', 'Designed and coded by us'], ['AI tools', '040', 'Answers, search, writing help']];
  const els = cards.map(([t, id, s], i) => {
    const c = document.createElement('article');
    c.className = 'h6-card';
    c.innerHTML = `<img src="../portfolio/x${id}.webp" alt=""><div><b>${t}</b><span>0${i + 1} — ${s}</span></div>`;
    box.append(c);
    return c;
  });
  loop(h6, () => {
    const p = prog(h6) * els.length;
    els.forEach((c, i) => {
      const e = ease(p - i); // 0 = below the screen, 1 = in the stack
      const y = lerp(innerHeight, i * -26, e), rot = lerp(6, (i - 1) * 2.5, e);
      c.style.transform = `translate3d(${(i - 1) * 18}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
    });
  });
}

// ---------- Review switcher (localhost only) ----------
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  const names = ['Huy Phan index', 'AIM grid', 'Merge of the two', 'Rolling number', 'Word wheel', 'Our Works strip', 'Stacked cards'];
  const bar = document.createElement('nav');
  bar.className = 'hsw';
  bar.setAttribute('aria-label', 'Review heroes');
  bar.innerHTML = '<span>Hero</span>' + names.map((n, i) => `<a href="?h=${i}" title="${n}" ${i === h ? 'aria-current="true"' : ''}>${i}</a>`).join('');
  document.body.append(bar);
}
