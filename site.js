// The page is a day: the sky moves from morning to night and the small Bapo in the bar ripens while you scroll.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const ripen = (svg, count) => { if (svg && svg.dataset.ripe !== String(count)) { svg.dataset.ripe = count; for (const k of svg.querySelectorAll('[data-k]')) k.classList.toggle('on', +k.dataset.k < count); } };
const mini = document.querySelector('.brand .bapo'), count = document.querySelector('.count span'), skies = [...document.querySelectorAll('.sky i')];
const end = document.querySelector('[data-end]');
if (mini) {
  let waiting;
  const day = () => {
    waiting = false;
    const last = end.offsetTop - innerHeight * .35, way = Math.min(1, Math.max(0, scrollY / Math.max(1, last))), ripe = Math.round(way * 200);
    ripen(mini, ripe); count.textContent = ripe;
    skies.forEach((sky, i) => { sky.style.opacity = i === 0 ? 1 : Math.min(1, Math.max(0, way * 3 - i + 1)); });
  };
  const later = () => { if (!waiting) requestAnimationFrame(day); waiting = true; };
  addEventListener('scroll', later, { passive: true }); addEventListener('resize', later); day();
  // One set to say hello: twenty kernels ripen, one after the other.
  const hello = document.querySelector('.friend .bapo');
  if (!calm.matches) { let n = 0; ripen(hello, 0); setTimeout(function next() { ripen(hello, ++n); if (n < 20) setTimeout(next, 90); }, 700); }
}

// The wall of 200 comes apart into ten sets, which ripen from morning to evening.
const split = document.querySelector('[data-split]');
if (split && !calm.matches) {
  split.classList.add('whole');
  new IntersectionObserver((seen, watch) => { if (seen.some((s) => s.isIntersecting)) { watch.disconnect(); setTimeout(() => split.classList.replace('whole', 'apart'), 650); } }, { threshold: .7 }).observe(split.querySelector('ol'));
}
if (end) new IntersectionObserver((seen) => end.classList.toggle('pop', seen[0].isIntersecting), { threshold: .4 }).observe(end.querySelector('.field'));

// The product story: on wide screens one phone stays in view and follows the step being read.
for (const story of document.querySelectorAll('[data-story]')) {
  const steps = [...story.querySelectorAll('[data-step]')], preview = story.querySelector('[data-preview]');
  const wide = matchMedia('(min-width: 800px) and (prefers-reduced-motion: no-preference)');
  let active, pending;
  const update = () => {
    pending = false; story.classList.toggle('enhanced', wide.matches); if (!wide.matches) return;
    const distance = (el) => { const r = el.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - innerHeight / 2); };
    const next = steps.reduce((a, b) => (distance(a) <= distance(b) ? a : b)); if (active === next) return;
    active = next; steps.forEach((s) => s.classList.toggle('now', s === next));
    const img = next.querySelector('img').cloneNode(); img.loading = 'eager'; img.alt = '';
    preview.replaceChildren(img); img.animate?.([{ opacity: .4, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  const schedule = () => { if (!pending) requestAnimationFrame(update); pending = true; };
  addEventListener('scroll', schedule, { passive: true }); addEventListener('resize', schedule); wide.addEventListener('change', schedule); update();
}

const shots = document.querySelector('.shots'), viewer = document.querySelector('dialog');
if (shots && viewer) {
  shots.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]; if (!step) return;
    const buttons = [...shots.querySelectorAll('button')], next = buttons[buttons.indexOf(document.activeElement) + step]; if (!next) return;
    event.preventDefault(); next.focus({ preventScroll: true }); next.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
  });
  shots.addEventListener('click', (event) => {
    const button = event.target.closest('button'); if (!button) return;
    const img = button.querySelector('img').cloneNode(); img.loading = 'eager'; viewer.querySelector('div').replaceChildren(img); viewer.showModal();
  });
  viewer.addEventListener('click', (event) => { if (!event.target.closest('img')) viewer.close(); });
}

const menu = document.querySelector('.lang');
if (menu) {
  document.addEventListener('click', (event) => { if (!menu.contains(event.target)) menu.open = false; });
  menu.addEventListener('keydown', (event) => { if (event.key === 'Escape') { menu.open = false; menu.querySelector('summary').focus(); } });
}
