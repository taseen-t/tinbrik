// Selected work: three TEMP looks for Taseen to pick from (5 Dec 2026). The list in index.html is the
// source (written by tools/projects.py); looks 2 and 3 are built from it.
//   1 Grid:      baked.design's two-column case grid (his first reference site).
//   2 Spotlight: Pinterest pin 160088961741878822, the chosen project fills a dark panel, names pick it.
//   3 Pile:      Halvo (Pinterest pin 1082693566763677606), project index left, diagonal pile of cards right.
// Switcher ?w=1..3, bottom-right, on localhost only. Delete the losers and the switcher once he picks.
const sec = document.getElementById('work');
const items = [...sec.querySelectorAll('.wk-list > li > a')].map((a) => ({
  href: a.getAttribute('href'), img: a.querySelector('img').getAttribute('src'),
  name: a.querySelector('b').textContent, line: a.querySelector('.wk-line').textContent, meta: a.querySelector('.wk-meta').textContent,
}));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- 2 Spotlight ----------
const spot = document.createElement('div');
spot.className = 'wk-spot';
spot.innerHTML = `<a class="wk-sp-panel" href="${items[0].href}">
    <span class="wk-sp-text"><span class="wk-sp-meta"></span><b class="wk-sp-name"></b><span class="wk-sp-line"></span><span class="wk-sp-go">See the project <span aria-hidden="true">→</span></span></span>
    <span class="wk-sp-img">${items.map((it, i) => `<img src="${it.img}" alt="" loading="lazy" decoding="async" data-i="${i}">`).join('')}</span>
  </a>
  <div class="wk-sp-pick" role="group" aria-label="Projects">${items.map((it, i) => `<button type="button" data-i="${i}">${it.name}</button>`).join('')}</div>`;
let cur = 0, timer = 0;
const panel = spot.querySelector('.wk-sp-panel');
const show = (i) => {
  cur = (i + items.length) % items.length;
  const it = items[cur];
  panel.href = it.href;
  spot.querySelector('.wk-sp-meta').textContent = it.meta;
  spot.querySelector('.wk-sp-name').textContent = it.name;
  spot.querySelector('.wk-sp-line').textContent = it.line;
  spot.querySelectorAll('.wk-sp-img img').forEach((im) => im.toggleAttribute('data-on', +im.dataset.i === cur));
  spot.querySelectorAll('.wk-sp-pick button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.i === cur));
};
const tick = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => sec.dataset.w === '2' && show(cur + 1), 6000); };
spot.querySelector('.wk-sp-pick').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { show(+b.dataset.i); tick(); } });
spot.addEventListener('pointerenter', () => clearInterval(timer));
spot.addEventListener('pointerleave', tick);
show(0); tick();

// ---------- 3 Pile ----------
const pile = document.createElement('div');
pile.className = 'wk-pile';
pile.innerHTML = `<ol class="wk-pl-index">${items.map((it, i) => `<li><a href="${it.href}" data-i="${i}"><span class="wk-pl-n">${String(i + 1).padStart(2, '0')}</span><b>${it.name}</b><span class="wk-pl-f">${it.meta.split(' · ')[0]}</span><span class="wk-pl-arr" aria-hidden="true">→</span></a></li>`).join('')}</ol>
  <div class="wk-pl-stage" aria-hidden="true">${items.map((it, i) => `<img src="${it.img}" alt="" loading="lazy" decoding="async" style="--i:${i}">`).join('')}</div>`;
const cardsP = [...pile.querySelectorAll('.wk-pl-stage img')];
const pull = (i) => {
  cardsP.forEach((c, j) => c.toggleAttribute('data-on', j === i));
  pile.querySelectorAll('.wk-pl-index a').forEach((a) => a.toggleAttribute('data-on', +a.dataset.i === i));
};
pile.addEventListener('pointerover', (e) => { const a = e.target.closest('.wk-pl-index a'); if (a) pull(+a.dataset.i); });
pile.addEventListener('focusin', (e) => { const a = e.target.closest('.wk-pl-index a'); if (a) pull(+a.dataset.i); });
pull(0);

sec.querySelector('.wk-list').after(spot, pile);

// ---------- TEMP switcher ----------
const w = new URLSearchParams(location.search).get('w') || '1';
sec.dataset.w = w;
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  const sw = document.createElement('div');
  sw.className = 'wk-sw';
  sw.innerHTML = '<span>Work look</span>' + [['1', 'Grid'], ['2', 'Spotlight'], ['3', 'Pile']].map(([k, n]) => `<button type="button" data-w="${k}" aria-pressed="${k === w}">${k} ${n}</button>`).join('');
  sw.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    sec.dataset.w = b.dataset.w;
    sw.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    history.replaceState(null, '', `?w=${b.dataset.w}#work`);
  });
  document.body.append(sw);
}
