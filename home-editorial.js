(() => {
  if (!document.body.classList.contains('home-page') || !('IntersectionObserver' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const motion = new Map();
  const watch = (selector, className) => {
    document.querySelectorAll(selector).forEach(el => motion.set(el, className));
  };
  watch('#products.home-promises', 'story-in');
  watch('#itineraries h2, #destinations .home-route-copy > h2, #reviews h2, #faq h2, #consultants h2, #about .about-copy > h2, #about .plan-panel > h2', 'story-heading-in');
  watch('#itineraries .home-itinerary-card-main > img', 'story-image-in');
  watch('#reviews .traveler-review-mark', 'story-quote-in');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      observer.unobserve(el);
      if (!reduced.matches) {
        const name = motion.get(el);
        el.classList.add(name);
        el.addEventListener('animationend', () => el.classList.remove(name), {once: true});
      }
    }
  }, {threshold: .08, rootMargin: '0px 0px -12px 0px'});
  motion.forEach((_, target) => observer.observe(target));
})();
