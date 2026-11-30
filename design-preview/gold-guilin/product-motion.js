(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = document.querySelector('.journey-nav');
  if (!nav) return;
  const links = [...nav.querySelectorAll('nav a')];
  const items = links.map(a => [a, document.getElementById(a.hash.slice(1))]).filter(([,el]) => el);
  let scheduled = false;
  function sync() {
    scheduled = false;
    const height = document.documentElement.scrollHeight - innerHeight;
    nav.style.setProperty('--read', height > 0 ? Math.min(1, scrollY/height) : 0);
    const line = nav.getBoundingClientRect().bottom + 84;
    let active;
    for (const item of items) if (item[1].getBoundingClientRect().top < line) active = item[0];
    for (const a of links) {
      if (a === active) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  }
  const queue = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(sync); } };
  addEventListener('scroll', queue, {passive:true});
  addEventListener('resize', queue, {passive:true});
  queue();
  if ('IntersectionObserver' in window && !reduce.matches) {
    const reveal = new IntersectionObserver((rows, obs) => {
      for (const row of rows) if (row.isIntersecting) { row.target.classList.add('reveal'); obs.unobserve(row.target); }
    }, {threshold:.13});
    document.querySelectorAll('[data-reveal]').forEach(el => { if (el.getBoundingClientRect().top > innerHeight) reveal.observe(el); });
  }
  document.querySelectorAll('.timeline details').forEach(el => {
    el.addEventListener('click', e => { if (e.target.closest('summary')) el.setAttribute('data-animate',''); });
    el.addEventListener('toggle', queue);
  });
  const desktop = matchMedia('(min-width:900px) and (hover:hover) and (pointer:fine)');
  const section = document.querySelector('.with-day-gallery');
  if (!section) return;
  const scroller = section.querySelector('.day-scroll');
  const entries = [...section.querySelectorAll('.day-entry')];
  const frames = [...section.querySelectorAll('.day-shot')];
  const gallery = section.querySelector('.day-gallery');
  const caption = section.querySelector('[data-photo-caption]');
  const index = section.querySelector('[data-photo-index]');
  let active = 0;
  let frame = 0;
  function updateDay() {
    frame = 0;
    if (!desktop.matches || !scroller.clientHeight || !entries.length) return;
    const top = scroller.scrollTop;
    const max = scroller.scrollHeight - scroller.clientHeight;
    let next = 0;
    if (max > 2 && top >= max - 2) next = entries.length - 1;
    else if (top > 2) {
      const line = scroller.getBoundingClientRect().top + scroller.clientHeight * .28;
      for (let i=1; i<entries.length; i++) if (entries[i].getBoundingClientRect().top <= line) next = i;
    }
    if (next === active) return;
    gallery.dataset.stepped = next > active ? 'forward' : 'backward';
    for (let i=0; i<entries.length; i++) {
      const current = i === next;
      entries[i].classList.toggle('is-current', current);
      frames[i].classList.toggle('is-leaving', i === active);
      frames[i].classList.toggle('is-current', current);
      frames[i].setAttribute('aria-hidden', String(!current));
      if (current) entries[i].setAttribute('aria-current', 'step');
      else entries[i].removeAttribute('aria-current');
    }
    caption.textContent = entries[next].dataset.caption;
    index.textContent = String(next+1).padStart(2,'0');
    active = next;
  }
  const requestDay = () => { if (!frame) frame = requestAnimationFrame(updateDay); };
  scroller.addEventListener('scroll', requestDay, {passive:true});
  desktop.addEventListener('change', requestDay);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(requestDay);
    observer.observe(scroller);
    observer.observe(section.querySelector('.day-list'));
  } else addEventListener('resize', requestDay, {passive:true});
  requestDay();
})();
