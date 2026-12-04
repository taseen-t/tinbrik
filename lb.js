// From the lab: Talha's experiments as a fan of cards (Taseen's pick, 4 Dec 2026), after Dribbble shot 24215521
// (Chirag Madhu, "My Visual Diary"). The current card sits in the middle, neighbours tilt behind it;
// chips filter, arrows, arrow keys and the side cards move it.
const lab = document.getElementById('lab');
const list = lab.querySelector('.lb-list');
const items = [...list.children];

const cats = [['all', 'All'], ['buttons', 'Buttons'], ['cards', 'Cards'], ['ui', 'UI'], ['icons', 'Icons and 3D']];
const chips = document.createElement('div');
chips.className = 'lb-chips';
chips.innerHTML = cats.map(([k, n], i) => `<button type="button" data-k="${k}" aria-pressed="${i === 0}">${n}</button>`).join('');
const ctl = document.createElement('div');
ctl.className = 'lb-ctl';
ctl.innerHTML = '<button type="button" class="lb-prev" aria-label="Previous">←</button><p class="lb-now" aria-live="polite"></p><button type="button" class="lb-next" aria-label="Next">→</button>';
list.before(chips);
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
