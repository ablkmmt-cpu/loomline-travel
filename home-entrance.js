(() => {
  if (!document.body.classList.contains('home-page') || !('IntersectionObserver' in window)) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;
  const targets = document.querySelectorAll([
    '#featured-routes-title',
    '.home-city-gallery',
    '.home-route-copy > h2',
    '#traveler-reviews-title',
    '.faq-heading > h2',
    '#consultants-title',
    '.about-copy > h2',
    '.plan-panel > h2',
  ].join(', '));
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!motion.matches) entry.target.classList.add('home-entry-detail');
    }
  }, {threshold: 0.08});
  targets.forEach(target => observer.observe(target));
})();
