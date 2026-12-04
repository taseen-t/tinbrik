// Lab section. Styles 1-5 are a TEMP review switcher (?l=, Taseen 4 Dec 2026); keep the picked one, delete the rest.
const lab = document.getElementById('lab');
const list = lab.querySelector('.lb-list');
const items = [...list.children];
const l = Number(new URLSearchParams(location.search).get('l') || 1);
lab.dataset.l = l;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (l === 3) {
  // Feature + rail: one big stage, the list becomes a thumbnail rail that picks what the stage shows.
  const stage = document.createElement('div');
  stage.className = 'lb-stage';
  stage.innerHTML = '<a class="lb-stage-img" target="_blank" rel="noopener"><img alt=""></a><div class="lb-stage-cap"><span class="lb-no"></span><b></b><span class="lb-meta"></span><a class="lb-go" target="_blank" rel="noopener">See it on X <span aria-hidden="true">↗</span></a></div>';
  list.before(stage);
  let cur = 0, timer;
  const show = (i) => {
    cur = (i + items.length) % items.length;
    const a = items[cur].querySelector('a');
    stage.querySelector('img').src = a.querySelector('img').src;
    stage.querySelector('img').alt = a.querySelector('b').textContent;
    stage.querySelectorAll('a').forEach((x) => (x.href = a.href));
    stage.querySelector('b').textContent = a.querySelector('b').textContent;
    stage.querySelector('.lb-meta').textContent = a.querySelector('.lb-cap > span').textContent;
    stage.querySelector('.lb-no').textContent = String(cur + 1).padStart(2, '0') + ' / ' + items.length;
    items.forEach((li, k) => li.toggleAttribute('data-on', k === cur));
    stage.classList.remove('swap'); void stage.offsetWidth; stage.classList.add('swap');
  };
  items.forEach((li, k) => li.querySelector('a').addEventListener('click', (e) => { e.preventDefault(); show(k); restart(); }));
  const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => { if (!lab.matches(':hover') && !document.documentElement.dataset.paused) show(cur + 1); }, 6000); };
  show(0); restart();
}

if (l === 5) {
  // Two rows sliding opposite ways; each track holds its half twice so the loop is seamless.
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half)];
  const wrap = document.createElement('div');
  wrap.className = 'lb-rows';
  rows.forEach((row, r) => {
    const track = document.createElement('ul');
    track.className = 'lb-track' + (r ? ' rev' : '');
    row.forEach((li) => track.append(li));
    row.forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelector('a').tabIndex = -1; track.append(c); });
    wrap.append(track);
  });
  list.replaceWith(wrap);
}

if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  const names = ['Bento', 'Masonry', 'Feature + rail', 'Dark lab', 'Two rows'];
  const bar = document.createElement('nav');
  bar.className = 'lb-sw';
  bar.setAttribute('aria-label', 'Review styles');
  bar.innerHTML = '<span>Lab style</span>' + names.map((n, i) => `<a href="?l=${i + 1}#lab" title="${n}" ${i + 1 === l ? 'aria-current="true"' : ''}>${i + 1}</a>`).join('');
  document.body.append(bar);
  if (location.hash === '#lab') addEventListener('load', () => setTimeout(() => lab.scrollIntoView(), 300));
}
