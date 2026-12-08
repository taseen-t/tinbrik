// Team section: see the comment above .tm in style.css.
const tm = document.querySelector('.tm');
const list = tm.querySelector('.tm-list');
const ppl = [...tm.querySelectorAll('.tm-p')];
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Play the entrance once the group scrolls into view.
const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { tm.classList.add('in'); io.disconnect(); } }, { threshold: 0.25 });
io.observe(list);

// Names split into letters so they can rise in and wave (screen readers get the name from aria-label).
tm.querySelectorAll('.tm-n b').forEach((b) => {
  b.setAttribute('aria-label', b.textContent);
  b.innerHTML = [...b.textContent].map((c, k) => `<span class="ch" aria-hidden="true" style="--k:${k}">${c}</span>`).join('');
});

// Mouse: the group tilts and the chips lean (--px/--py); a photo near the mouse leans toward it (--gx/--gy).
tm.addEventListener('pointermove', (e) => {
  const r = tm.getBoundingClientRect();
  tm.style.setProperty('--px', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
  tm.style.setProperty('--py', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
  ppl.forEach((p) => {
    const q = p.querySelector('.tm-ph').getBoundingClientRect();
    const dx = e.clientX - (q.left + q.width / 2), dy = e.clientY - (q.top + q.height / 2);
    const near = fine && Math.hypot(dx, dy) < q.width;
    p.style.setProperty('--gx', `${near ? dx * 0.12 : 0}px`);
    p.style.setProperty('--gy', `${near ? dy * 0.12 : 0}px`);
  });
});
tm.addEventListener('pointerleave', () => {
  ['--px', '--py'].forEach((v) => tm.style.setProperty(v, 0));
  ppl.forEach((p) => { p.style.setProperty('--gx', '0px'); p.style.setProperty('--gy', '0px'); });
});

// Chips on all three: while the mouse is over the group; on touch screens while the group is in view.
if (fine) {
  list.addEventListener('pointerenter', () => tm.classList.add('all'));
  list.addEventListener('pointerleave', () => tm.classList.remove('all'));
} else new IntersectionObserver(([e]) => tm.classList.toggle('all', e.isIntersecting), { threshold: 0.4 }).observe(list);

// .on = the person under the mouse (lifts, name waves, role highlighted); on touch a tap picks one and it stays.
ppl.forEach((p) => {
  if (fine) {
    p.addEventListener('pointerenter', () => p.classList.add('on'));
    p.addEventListener('pointerleave', () => p.classList.remove('on'));
  } else p.addEventListener('click', () => ppl.forEach((q) => q.classList.toggle('on', q === p)));
});
