// TEMP review switcher for the slot after services (Taseen, 4 Dec 2026). ?x=0 is the current compare table,
// 1-6 are new options, 7 removes the section. Delete this file and the losers once he picks.
const names = ['Now · compare table', 'Steps · Pixel Point', 'Sticky stack · Ramotion', 'Path · dotted line', '3 cards · Superside', 'Monthly card · Designjoy', 'FAQ only · Clay', 'Remove'];
const x = Number(new URLSearchParams(location.search).get('x') || 0);
const hw = document.querySelector('.hw');
const faq = document.querySelector('.hw-faq');
for (const v of document.querySelectorAll('.hx')) {
  v.hidden = Number(v.dataset.x) !== x;
  if (!v.hidden) v.querySelector('.hx-faq')?.replaceWith(faq); // move the real FAQ in, so its handlers still apply
}
if (x !== 0) hw.hidden = true;
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  const bar = document.createElement('nav');
  bar.className = 'hx-sw';
  bar.setAttribute('aria-label', 'Review options');
  bar.innerHTML = '<span>Compare slot</span>' + names.map((n, i) => `<a href="?x=${i}#opt" ${i === x ? 'aria-current="true"' : ''} title="${n}">${i}</a>`).join('');
  document.body.append(bar);
}
if (location.hash === '#opt') addEventListener('load', () => setTimeout(() => (document.querySelector('.hx:not([hidden])') || hw).scrollIntoView(), 300));
