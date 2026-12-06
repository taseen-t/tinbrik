// TEMP (localhost only): switch between 5 styles of "Everything we do" with ?s=1..5 or the buttons bottom-right.
const link = document.createElement('link');
link.rel = 'stylesheet'; link.href = 'sas.css';
document.head.append(link);

const cards = [...document.querySelectorAll('.sa-card')];
cards.forEach((c, n) => {
  c.style.setProperty('--n', n);
  const h = c.querySelector('h3');
  h.innerHTML = `<span>${h.textContent}</span>`;
  c.querySelectorAll('li').forEach((li, i) => li.style.setProperty('--i', i));
});
const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.3 });
cards.forEach((c) => io.observe(c));

const bar = document.createElement('div');
bar.className = 'sas';
const set = (s) => {
  document.documentElement.dataset.sa = s;
  const u = new URL(location); u.searchParams.set('s', s); history.replaceState(null, '', u);
  bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === s));
  link.onload = () => dispatchEvent(new Event('resize'));
  dispatchEvent(new Event('resize'));
};
for (let i = 1; i <= 5; i++) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = String(i);
  b.onclick = () => set(String(i));
  bar.append(b);
}
document.body.append(bar);
set(new URL(location).searchParams.get('s') || '1');
