// TEMP review switcher for the Selected work spot (Taseen, 4 Dec 2026): 0 keeps Selected work, 1-3 replace it, 4 removes it.
// Delete this file and the losers once he picks.
const names = ['Selected work (now)', 'Lab · basement.studio', 'Seen on X · Framer', 'Team · Clay', 'Remove'];
const s = Number(new URLSearchParams(location.search).get('s') || 0);
document.getElementById('work').hidden = s !== 0;
for (const v of document.querySelectorAll('.sx')) v.hidden = Number(v.dataset.s) !== s;
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  const bar = document.createElement('nav');
  bar.className = 'sx-sw';
  bar.setAttribute('aria-label', 'Review options');
  bar.innerHTML = '<span>Work spot</span>' + names.map((n, i) => `<a href="?s=${i}#opt" title="${n}" ${i === s ? 'aria-current="true"' : ''}>${i}</a>`).join('');
  document.body.append(bar);
  if (location.hash === '#opt') addEventListener('load', () => setTimeout(() => (document.querySelector('.sx:not([hidden])') || document.getElementById(s === 0 ? 'work' : 'services')).scrollIntoView(), 300));
}
