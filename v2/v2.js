// Tinbrik v2. Hero 0 after Huy Phan, hero 1 after AIM; ?h= picks one while Taseen reviews (TEMP switcher, localhost only).
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const lerp = (a, b, t) => a + (b - a) * t;

const heroes = [...document.querySelectorAll('[data-h]')];
const h = Number(new URLSearchParams(location.search).get('h') || 0);
heroes.forEach((s) => { s.hidden = Number(s.dataset.h) !== h; });

// Scroll progress 0..1 through a tall section with a sticky stage.
const prog = (el) => { const b = el.getBoundingClientRect(); return Math.min(1, Math.max(0, -b.top / (b.height - innerHeight))); };
const loop = (el, fn) => { const f = () => { if (!el.hidden) { fn(); requestAnimationFrame(f); } }; requestAnimationFrame(f); };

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

// ---------- Review switcher (localhost only) ----------
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  const names = ['Huy Phan index', 'AIM grid'];
  const bar = document.createElement('nav');
  bar.className = 'hsw';
  bar.setAttribute('aria-label', 'Review heroes');
  bar.innerHTML = '<span>Hero</span>' + names.map((n, i) => `<a href="?h=${i}" title="${n}" ${i === h ? 'aria-current="true"' : ''}>${i}</a>`).join('');
  document.body.append(bar);
}
