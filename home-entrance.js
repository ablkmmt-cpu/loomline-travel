(() => {
  if (!document.body.classList.contains('home-page') || !('IntersectionObserver' in window)) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const active = new Set();
  const observed = new Map();
  const groups = [
    '.home-promise',
    '.home-featured-routes-heading, .home-itinerary-card',
    '.home-city-gallery, .home-route-copy',
    '.traveler-reviews-intro, .traveler-review-card',
    '.faq-heading, .faq-item',
    '.home-consultants-heading, .home-consultant',
    '.about-copy, .plan-panel',
    '.footer-main, .footer-bottom',
  ];
  const entrance = new IntersectionObserver((entries, observer) => {
    entries.filter(entry => entry.isIntersecting).forEach((entry, i) => {
      const el = entry.target;
      observer.unobserve(el);
      if (motion.matches || typeof el.animate !== 'function') return;
      const small = matchMedia('(max-width: 760px)').matches;
      const animation = el.animate(
        [{opacity: 0.15, translate: '0 ' + (small ? 14 : 22) + 'px'}, {opacity: 1, translate: 'none'}],
        {duration: 650, delay: Math.min(i, 4) * 68, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards'}
      );
      active.add(animation);
      animation.onfinish = animation.oncancel = () => active.delete(animation);
    });
  }, {threshold: 0, rootMargin: '0px 0px -24px 0px'});
  groups.forEach(group => document.querySelectorAll(group).forEach(el => {
    if (observed.has(el)) return;
    observed.set(el, true);
    entrance.observe(el);
  }));
  motion.addEventListener?.('change', () => {
    if (motion.matches) active.forEach(animation => animation.cancel());
  });
})();
