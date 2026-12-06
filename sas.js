// TEMP (localhost only): switch between 6 looks of "Our specialties" with ?s=1..6 or the buttons bottom-right.
const link = document.createElement('link');
link.rel = 'stylesheet'; link.href = 'sas.css';
document.head.append(link);

const sp = document.querySelector('.sp');
const list = sp.querySelector('.sp-list');
const items = [...list.querySelectorAll('.sp-i')];

// 4 Marquee: one running strip per line (word, then its services), written twice so it loops.
items.forEach((li) => {
  const word = li.querySelector('.sp-w').textContent;
  const pills = [...li.querySelectorAll('.sp-tags b')].map((b) => `<i style="--c:${b.style.getPropertyValue('--c')}">${b.textContent}</i>`).join('');
  const once = `<span>${word}</span>${pills}`;
  li.insertAdjacentHTML('beforeend', `<span class="sp-mq" aria-hidden="true">${once.repeat(4)}</span>`);
});

// 5 Wheel: the list sits in a tall track; scrolling through it turns the drum.
const wheel = document.createElement('div'); wheel.className = 'sp-wheel';
const stage = document.createElement('div'); stage.className = 'sp-stage';
const turn = () => {
  if (document.documentElement.dataset.sa !== '5') return items.forEach((li) => (li.style.transform = ''));
  const r = wheel.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  const at = p * (items.length - 1);
  items.forEach((li, i) => {
    const k = i - at;
    li.style.transform = `translateY(calc(-50% + ${k * 1.05}em)) rotateX(${-k * 26}deg)`;
    li.style.opacity = String(Math.max(0, 1 - Math.abs(k) * 0.38));
  });
};
const placeWheel = (on) => {
  if (on && !wheel.contains(list)) { list.before(wheel); wheel.append(stage); stage.append(list); }
  if (!on && wheel.contains(list)) { wheel.before(list); wheel.remove(); items.forEach((li) => (li.style.opacity = '')); }
};
addEventListener('scroll', turn, { passive: true });

// 6 Spotlight: the lit line's pills follow the mouse.
sp.addEventListener('pointermove', (e) => {
  const li = list.querySelector('.sp-i.on'); if (!li) return;
  const r = li.getBoundingClientRect();
  li.querySelector('.sp-tags').style.setProperty('--mx', `${e.clientX - r.left - 130}px`);
  li.querySelector('.sp-tags').style.setProperty('--my', `${e.clientY - r.top}px`);
});

const bar = document.createElement('div');
bar.className = 'sas';
const set = (s) => {
  document.documentElement.dataset.sa = s;
  const u = new URL(location); u.searchParams.set('s', s); history.replaceState(null, '', u);
  bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === s));
  placeWheel(s === '5');
  turn();
  dispatchEvent(new Event('scroll'));
};
for (let i = 1; i <= 6; i++) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = String(i);
  b.onclick = () => set(String(i));
  bar.append(b);
}
document.body.append(bar);
link.onload = () => set(new URL(location).searchParams.get('s') || '1');
