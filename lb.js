// Lab section. Styles 1-3 are a TEMP review switcher (?l=, Taseen 4 Dec 2026), each copied from a reference he can open:
// 1 Scatter: Pinterest pin 873557658955176380 (Art Gallery, "Find Inspiration Wherever You Are")
// 2 Fan: Dribbble shot 24215521 (Chirag Madhu, "My Visual Diary" gallery)
// 3 Wall: Pinterest pin 418905202861344160 (Phantom Studios curved wall)
// 4 Pile: Pinterest pin 1082693566763677606 (Halvo, "Every project starts as a pile of ideas")
// 5 Spotlight: Pinterest pin 160088961741878822 ("Saint Antonien" interactive cards)
// 6 Hand: Pinterest pin 737183032788146890 ("A place to display your masterpiece")
// 7 Shuffle: Pinterest pin 926052742136483757 (orange photo stack)
// 8 Coverflow: Pinterest pin 581457001936223935 ("Journal" carousel)
// Keep the picked one, delete the rest.
const lab = document.getElementById('lab');
const list = lab.querySelector('.lb-list');
const items = [...list.children];
const l = Number(new URLSearchParams(location.search).get('l') || 1);
lab.dataset.l = l;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const paused = () => document.documentElement.hasAttribute('data-paused');

if (l === 1) {
  // Pictures scattered around the headline at fixed spots; nearer ones (bigger z) drift more as you scroll.
  const spots = [[5, 6, 230, 3], [30, 2, 150, 1], [63, 4, 170, 2], [83, 12, 200, 3], [1, 42, 150, 1], [86, 44, 170, 2], [9, 72, 190, 2], [33, 80, 140, 1], [58, 76, 210, 3], [81, 74, 150, 1], [73, 30, 120, 1]];
  items.forEach((li, i) => { const [x, y, w, z] = spots[i]; li.style.cssText = `--x:${x}%;--y:${y}%;--w:${w}px;--z:${z}`; });
  if (fine && !reduce) {
    let mx = 0, my = 0, raf = 0;
    const draw = () => {
      raf = 0;
      const r = lab.getBoundingClientRect();
      const p = (innerHeight / 2 - (r.top + r.height / 2)) / innerHeight; // -1..1 around the middle of the screen
      for (const li of items) { const z = +li.style.getPropertyValue('--z'); li.style.translate = `${(mx * z * 6).toFixed(1)}px ${(p * z * 60 + my * z * 6).toFixed(1)}px`; }
    };
    const ask = () => { if (!raf && !paused()) raf = requestAnimationFrame(draw); };
    addEventListener('scroll', ask, { passive: true });
    lab.addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; ask(); });
    draw();
  }
}

if (l === 2 || l === 8) {
  // A fan of cards: the current one in the middle, neighbours tilted behind it. Chips filter, arrows and side cards move it.
  const cats = [['all', 'All'], ['buttons', 'Buttons'], ['cards', 'Cards'], ['ui', 'UI'], ['icons', 'Icons and 3D']];
  const chips = document.createElement('div');
  chips.className = 'lb-chips';
  chips.innerHTML = cats.map(([k, n], i) => `<button type="button" data-k="${k}" aria-pressed="${i === 0}">${n}</button>`).join('');
  const ctl = document.createElement('div');
  ctl.className = 'lb-ctl';
  ctl.innerHTML = '<button type="button" class="lb-prev" aria-label="Previous">←</button><p class="lb-now" aria-live="polite"></p><button type="button" class="lb-next" aria-label="Next">→</button>';
  if (l === 2) list.before(chips);
  list.after(ctl);
  let shown = items, cur = 0;
  const lay = () => {
    items.forEach((li) => { if (!shown.includes(li)) { li.style.cssText = '--d:0;opacity:0;pointer-events:none;z-index:0'; li.querySelector('a').tabIndex = -1; } });
    shown.forEach((li, i) => {
      const d = i - cur, a = Math.abs(d);
      li.style.cssText = `--d:${d};--a:${a};z-index:${20 - a};opacity:${a > 2 ? 0 : 1};pointer-events:${a > 2 ? 'none' : 'auto'}`;
      li.toggleAttribute('data-on', d === 0);
      li.querySelector('a').tabIndex = d === 0 ? 0 : -1;
    });
    const a = shown[cur].querySelector('a');
    ctl.querySelector('.lb-now').innerHTML = `<b>${a.querySelector('b').textContent}</b><span>${a.querySelector('.lb-cap > span').textContent}</span>`;
  };
  const go = (i) => { cur = (i + shown.length) % shown.length; lay(); };
  items.forEach((li) => li.querySelector('a').addEventListener('click', (e) => { if (!li.hasAttribute('data-on')) { e.preventDefault(); go(shown.indexOf(li)); } }));
  ctl.querySelector('.lb-prev').addEventListener('click', () => go(cur - 1));
  ctl.querySelector('.lb-next').addEventListener('click', () => go(cur + 1));
  list.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(cur - 1); if (e.key === 'ArrowRight') go(cur + 1); });
  chips.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    chips.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    shown = b.dataset.k === 'all' ? items : items.filter((li) => li.dataset.c === b.dataset.k);
    cur = Math.floor((shown.length - 1) / 2);
    lay();
  });
  cur = 2;
  lay();
}

if (l === 3) {
  // The inside of a curved wall: two rows of cards on a cylinder that turns as the section scrolls past (and with a drag).
  const cols = Math.ceil(items.length / 2), step = 17;
  items.forEach((li, i) => { const col = i % cols, row = Math.floor(i / cols); li.style.cssText = `--a:${((col - (cols - 1) / 2) * step).toFixed(1)};--r:${row}`; });
  const ring = document.createElement('div');
  ring.className = 'lb-ring';
  list.before(ring);
  ring.append(list);
  if (!reduce) {
    let drag = 0, x0 = null, raf = 0;
    const draw = () => {
      raf = 0;
      const r = ring.getBoundingClientRect();
      const p = (innerHeight / 2 - (r.top + r.height / 2)) / innerHeight;
      list.style.setProperty('--rot', `${(p * 40 + drag).toFixed(2)}deg`);
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    if (fine) addEventListener('scroll', ask, { passive: true });
    ring.addEventListener('pointerdown', (e) => { x0 = e.clientX; ring.setPointerCapture(e.pointerId); });
    ring.addEventListener('pointermove', (e) => { if (x0 === null) return; drag += (e.clientX - x0) * .08; x0 = e.clientX; ask(); });
    ring.addEventListener('pointerup', () => { x0 = null; });
    draw();
  }
}


const cats = { buttons: 'Buttons', cards: 'Cards', ui: 'UI', icons: 'Icons and 3D' };
const capOf = (li) => li.querySelector('.lb-cap').innerHTML;

if (l === 4) {
  // A diagonal pile of cards; hovering a card or a category on the right pulls cards out of the pile.
  const stage = document.createElement('div');
  stage.className = 'lb-pile';
  const side = document.createElement('ul');
  side.className = 'lb-cats';
  side.innerHTML = '<li data-k="all">All</li>' + Object.entries(cats).map(([k, n]) => `<li data-k="${k}">${n}</li>`).join('');
  const now = document.createElement('p');
  now.className = 'lb-now';
  list.before(stage);
  stage.append(list, side, now);
  items.forEach((li, i) => { li.style.setProperty('--k', i); li.style.zIndex = items.length - i; });
  const pull = (pred) => items.forEach((li) => li.toggleAttribute('data-out', pred(li)));
  items.forEach((li) => li.addEventListener('pointerenter', () => { pull((x) => x === li); now.innerHTML = capOf(li); }));
  list.addEventListener('pointerleave', () => { pull(() => false); now.textContent = ''; });
  side.querySelectorAll('li').forEach((c) => c.addEventListener('pointerenter', () => pull((x) => c.dataset.k === 'all' || x.dataset.c === c.dataset.k)));
  side.addEventListener('pointerleave', () => pull(() => false));
}

if (l === 5) {
  // The chosen experiment fills the background; small cards along the bottom choose it. Moves on every 6 s.
  const bg = document.createElement('div');
  bg.className = 'lb-bg';
  bg.innerHTML = '<img alt=""><img alt="">';
  const now = document.createElement('p');
  now.className = 'lb-now';
  lab.prepend(bg);
  list.before(now);
  const imgs = bg.querySelectorAll('img');
  let cur = -1, flip = 0, timer;
  const show = (i) => {
    cur = (i + items.length) % items.length; flip ^= 1;
    imgs[flip].src = items[cur].querySelector('img').src;
    imgs.forEach((im, k) => im.classList.toggle('on', k === flip));
    items.forEach((li, k) => li.toggleAttribute('data-on', k === cur));
    now.innerHTML = capOf(items[cur]);
  };
  const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => { if (!lab.matches(':hover') && !paused()) show(cur + 1); }, 6000); };
  items.forEach((li, k) => { li.addEventListener('pointerenter', () => { show(k); restart(); }); li.querySelector('a').addEventListener('focus', () => show(k)); });
  show(0); restart();
}

if (l === 6) {
  // Cards held like a hand of playing cards; the one under the mouse lifts out.
  const mid = (items.length - 1) / 2;
  items.forEach((li, i) => { const d = i - mid; li.style.cssText = `--d:${d};--a:${Math.abs(d)};z-index:${i + 1}`; });
}

if (l === 7) {
  // A loose stack of photos; clicking the top one (or Next) sends it to the back.
  const order = [...items];
  const ctl = document.createElement('div');
  ctl.className = 'lb-ctl';
  ctl.innerHTML = '<p class="lb-now" aria-live="polite"></p><button type="button" class="lb-next" aria-label="Next">→</button>';
  list.after(ctl);
  const tilt = items.map((_, i) => [((i * 37) % 15) - 7, ((i * 53) % 21) - 10, ((i * 29) % 17) - 8]);
  const lay = () => order.forEach((li, i) => {
    const [r, x, y] = tilt[items.indexOf(li)];
    li.style.cssText = `z-index:${order.length - i};rotate:${i ? r : 0}deg;translate:calc(-50% + ${i ? x : 0}px) ${i ? y : 0}px;opacity:${i > 5 ? 0 : 1}`;
    li.toggleAttribute('data-on', i === 0);
    li.querySelector('a').tabIndex = i ? -1 : 0;
  });
  const next = () => {
    const top = order[0];
    top.classList.add('lb-out');
    setTimeout(() => { top.classList.remove('lb-out'); order.push(order.shift()); lay(); ctl.querySelector('.lb-now').innerHTML = capOf(order[0]); }, reduce ? 0 : 380);
  };
  items.forEach((li) => li.querySelector('a').addEventListener('click', (e) => { if (li === order[0] && !e.metaKey) { e.preventDefault(); next(); } }));
  ctl.querySelector('.lb-next').addEventListener('click', next);
  lay();
  ctl.querySelector('.lb-now').innerHTML = capOf(order[0]);
}

if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  const names = ['Scatter · Pinterest art gallery', 'Fan · Dribbble Chirag Madhu', 'Curved wall · Phantom Studios', 'Pile · Halvo', 'Spotlight · Saint Antonien', 'Hand of cards · Masterpiece', 'Shuffle stack · orange collage', 'Coverflow · Journal'];
  const bar = document.createElement('nav');
  bar.className = 'lb-sw';
  bar.setAttribute('aria-label', 'Review styles');
  bar.innerHTML = '<span>Lab style</span>' + names.map((n, i) => `<a href="?l=${i + 1}#lab" title="${n}" ${i + 1 === l ? 'aria-current="true"' : ''}>${i + 1}</a>`).join('');
  document.body.append(bar);
  if (location.hash === '#lab') addEventListener('load', () => setTimeout(() => lab.scrollIntoView(), 300));
}
