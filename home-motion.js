(() => {
  if (!document.body.classList.contains('home-page')) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Decode the next scene while the current one remains visible. Pause off screen.
  const slides = [...document.querySelectorAll('.hero-slide')];
  const hero = document.querySelector('.hero');
  let index = Math.max(0, slides.findIndex(slide => slide.classList.contains('is-active')));
  let timer;
  let inView = true;
  let generation = 0;
  const ready = new WeakMap();
  const prepare = slide => {
    if (ready.has(slide)) return ready.get(slide);
    if (slide.dataset.srcset) { slide.srcset = slide.dataset.srcset; delete slide.dataset.srcset; }
    if (slide.dataset.src) { slide.src = slide.dataset.src; delete slide.dataset.src; }
    const decoded = slide.decode().then(() => true).catch(() => { ready.delete(slide); return false; });
    ready.set(slide, decoded);
    return decoded;
  };
  const schedule = () => {
    clearTimeout(timer);
    const run = ++generation;
    if (reduced.matches || document.hidden || !inView || slides.length < 2) return;
    const next = (index + 1) % slides.length;
    const loaded = prepare(slides[next]);
    timer = setTimeout(async () => {
      const success = await loaded;
      if (run !== generation) return;
      if (success) {
        const previous = slides[index];
        const incoming = slides[next];
        previous.classList.add('is-outgoing');
        previous.classList.remove('is-active');
        index = next;
        incoming.classList.add('is-active');
        // The incoming image fades over a fully visible photo, never a dark gap.
        const clearPrevious = () => previous.classList.remove('is-outgoing');
        incoming.addEventListener('transitionend', clearPrevious, {once: true});
        setTimeout(() => {
          incoming.removeEventListener('transitionend', clearPrevious);
          clearPrevious();
        }, 1000);
      }
      schedule();
    }, 6800);
  };
  if (hero) new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting && entries[0].intersectionRatio >= .35;
    schedule();
  }, {threshold: .35}).observe(hero);
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', schedule);

  // Native anchor navigation, with an offset measured from the actual header.
  const header = document.querySelector('.site-header');
  const links = [...document.querySelectorAll('.site-header .nav-links > a[href^="#"]')];
  const targets = links.map(link => document.getElementById(link.hash.slice(1)));
  let navObserver;
  let offset = 110;
  const updateCurrent = () => {
    // Match the observer's lower boundary so entering sections highlight immediately.
    const line = Math.max(offset + 1, innerHeight * .5 + 2);
    let selected = -1;
    targets.forEach((target, i) => {
      if (target && target.getBoundingClientRect().top <= line) selected = i;
    });
    links.forEach((link, i) => {
      if (i === selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  const measureHeader = () => {
    offset = Math.ceil(header?.getBoundingClientRect().height || 88) + 18;
    document.documentElement.style.scrollPaddingTop = `${offset}px`;
    targets.forEach(target => { if (target) target.style.scrollMarginTop = '0px'; });
    navObserver?.disconnect();
    navObserver = new IntersectionObserver(updateCurrent, {rootMargin: `-${offset}px 0px -50% 0px`, threshold: 0});
    targets.forEach(target => { if (target) navObserver.observe(target); });
    if (hero) navObserver.observe(hero);
    updateCurrent();
  };
  if (header) new ResizeObserver(measureHeader).observe(header);
  window.addEventListener('resize', measureHeader);
  links.forEach((link, i) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !targets[i]) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    targets[i].scrollIntoView({block: 'start', behavior: reduced.matches ? 'instant' : 'smooth'});
  }));
  measureHeader();

  // Animate native details without replacing their semantics or closing other answers.
  document.querySelectorAll('.faq-item').forEach(item => {
    const summary = item.querySelector('summary');
    let animation;
    let intendedOpen = item.open;
    const finish = open => {
      item.open = open;
      item.style.removeProperty('height');
      item.classList.remove('is-animating', 'is-closing');
      animation = undefined;
    };
    summary.addEventListener('click', event => {
      event.preventDefault();
      intendedOpen = animation ? !intendedOpen : !item.open;
      const start = item.getBoundingClientRect().height;
      animation?.cancel();
      if (reduced.matches) { finish(intendedOpen); return; }
      item.open = true;
      item.style.removeProperty('height');
      const border = parseFloat(getComputedStyle(item).borderBottomWidth) || 0;
      const end = intendedOpen ? item.getBoundingClientRect().height : summary.getBoundingClientRect().height + border;
      item.classList.add('is-animating');
      item.classList.toggle('is-closing', !intendedOpen);
      animation = item.animate([{height: `${start}px`}, {height: `${end}px`}], {
        duration: 280, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both'
      });
      const activeAnimation = animation;
      animation.onfinish = () => {
        finish(intendedOpen);
        activeAnimation.cancel();
      };
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches && animation) { animation.cancel(); finish(intendedOpen); }
    });
  });
})();
