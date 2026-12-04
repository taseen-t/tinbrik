// TEMP review switcher for the section after services (Taseen, 4 Dec 2026). Delete with the losers once he picks.
const names = ['Lab · basement.studio', 'Seen on X · Framer', 'Team · Clay', 'Fields · Ramotion'];
const s = Number(new URLSearchParams(location.search).get('s') || 1);
for (const v of document.querySelectorAll('.sx')) v.hidden = Number(v.dataset.s) !== s;
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  const bar = document.createElement('nav');
  bar.className = 'sx-sw';
  bar.setAttribute('aria-label', 'Review options');
  bar.innerHTML = '<span>New section</span>' + names.map((n, i) => `<a href="?s=${i + 1}#opt" title="${n}" ${i + 1 === s ? 'aria-current="true"' : ''}>${i + 1}</a>`).join('');
  document.body.append(bar);
  if (location.hash === '#opt') addEventListener('load', () => setTimeout(() => document.querySelector('.sx:not([hidden])').scrollIntoView(), 300));
}
