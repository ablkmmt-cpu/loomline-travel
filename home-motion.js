(() => {
  if (!document.body.classList.contains('home-page')) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const hero = document.querySelector('.hero');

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
