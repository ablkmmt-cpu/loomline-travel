(() => {
  const section = document.querySelector('#destinations');
  if (!section) return;
  // Short introductions adapted from the existing experience detail pages.
  const cities = [
    { slug: 'tea-culture', name: 'Tea Culture', copy: 'Take a seat at a Chengdu tea table and learn to brew with a gaiwan. Explore how water, timing, and repeated infusions change the flavor, with a host explaining teahouse customs along the way. Try the techniques yourself, discover which teas suit your taste, and learn what to look for when choosing tea to bring home.' },
    { slug: 'sichuan-cuisine-museum', name: 'Sichuan Cooking', copy: 'Trace the story of Sichuan flavor, then step behind the wok with a chef. Discover how chilies, Sichuan pepper, and fermented bean paste work together before practicing heat, timing, and seasoning yourself. The museum visit gives context to the ingredients, while the cooking session leaves you with practical methods and a recipe to try in your own kitchen.' },
    { slug: 'panda-volunteer', name: 'Panda Volunteer', copy: 'Join a supervised conservation day near Chengdu, helping prepare bamboo and simple enrichment tasks under professional keepers’ guidance. Learn about daily panda care and conservation, with clear boundaries and no holding or touching the animals. Discover how diet, behavior, habitat, and daily observation contribute to panda welfare, with the day organized around the animals’ needs.' },
    { slug: 'pottery-workshop', name: 'Pottery', copy: 'Sit at a wheel in a Chengdu studio and shape your own piece with an instructor beside you. Learn to center, pull, and shape the clay, then arrange glazing, firing, and delivery of your finished work. Along the way, hear how ceramics became part of Chinese art and everyday life, and see what local studios are making today.' },
    { slug: 'seal-carving', name: 'Seal Carving', copy: 'Render your name in Chinese characters and carve it into stone with a master’s guidance. Discover how seals have signed documents and artworks for centuries, and leave with a personal keepsake. Work through the carving yourself with guidance along the way, then take home your seal with ink and a box, ready to make its first impression.' },
    { slug: 'yunnan-tie-dye', name: 'Tie-Dye', copy: 'Bind, dip, and unfold your own scarf or napkin set in a hands-on Chengdu workshop. Learn about indigo and traditional patterns, then take home a finished piece made with your own hands. Discover how the folds create different designs and what the patterns mean, with practical advice on materials if you want to keep experimenting at home.' },
    { slug: 'sichuan-mahjong', name: 'Mahjong', copy: 'Learn Sichuan mahjong at a real Chengdu teahouse table. A host explains the rules, translates the table talk, and introduces the etiquette behind one of the city’s favorite afternoon pastimes. Play the local version with Chengdu players, learn how a round unfolds, and enjoy the conversation and teahouse atmosphere that make the game part of daily life.' },
    { slug: 'imperial-dinner-show', name: 'Dinner Show', copy: 'Pair a Sichuan dinner with live face-changing opera. Enjoy hotpot or a banquet with seats facing the stage, bringing local food and one of Chengdu’s best-known performance traditions into a single evening. Watch Bian Lian performed close to your table, with help choosing the meal and seating so the food and performance fit together comfortably.' },
    { slug: 'traditional-wellness', name: 'Wellness', copy: 'Make time for a slower session of tuina, cupping, or foot therapy in Chengdu. Your host helps explain the options, what to expect during the session, and practical aftercare. Ask about the pressure and techniques as you go, with plain-language explanations to help you understand the experience and decide what feels comfortable for you.' }
  ];
  const gallery = section.querySelector('.home-city-gallery');
  const picture = gallery.querySelector('picture');
  const description = section.querySelector('.home-city-description');
  const label = gallery.querySelector('.home-city-position');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let busy = false;
  let requested = 0;
  const runningAnimations = new Set();
  const imageCache = new Map();
  const status = document.createElement('span');
  status.className = 'home-city-status';
  status.setAttribute('role', 'status');
  gallery.append(status);
  const dots = document.createElement('div');
  dots.className = 'home-city-dots';
  dots.setAttribute('role', 'group');
  dots.setAttribute('aria-label', 'Choose an experience');
  cities.forEach((city, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Show ${city.name}`);
    dot.setAttribute('aria-pressed', String(index === 0));
    dot.addEventListener('click', () => {
      change(index > requested ? 1 : -1, index);
    });
    dots.append(dot);
  });
  gallery.append(dots);
  const prepare = index => {
    if (!imageCache.has(index)) {
      const image = new Image();
      image.src = `assets/experiences/${cities[index].slug}/hero.webp`;
      const ready = image.decode().then(() => image);
      imageCache.set(index, ready);
      ready.catch(() => imageCache.delete(index));
    }
    return imageCache.get(index);
  };
  const preloadNeighbors = () => {
    [1, -1].forEach(offset => prepare((current + offset + cities.length) % cities.length).catch(() => {}));
  };
  const preloadObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    preloadNeighbors();
    preloadObserver.disconnect();
  }, {rootMargin: '400px'});
  preloadObserver.observe(gallery);
  const animate = async (element, frames, options = {}) => {
    if (reduced.matches) return;
    const animation = element.animate(frames, { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards', ...options });
    runningAnimations.add(animation);
    try { await animation.finished; } catch {}
    runningAnimations.delete(animation);
    animation.cancel();
  };
  const change = async (direction, target) => {
    requested = target ?? (requested + direction + cities.length) % cities.length;
    if (busy) return;
    busy = true;
    try {
    while (requested !== current) {
    const next = requested;
    let incoming;
    try { incoming = await prepare(next); } catch {
      status.textContent = 'This experience could not load. Please try again.';
      if (requested === next) requested = current;
      continue;
    }
    if (requested !== next) continue;
    const img = picture.querySelector('img:not(.home-city-incoming)');
    const overlay = incoming.cloneNode();
    overlay.className = 'home-city-incoming';
    overlay.alt = '';
    overlay.setAttribute('aria-hidden', 'true');
    picture.append(overlay);
    current = next;
    const city = cities[current];
    description.querySelector('h3').textContent = city.name;
    description.querySelector('p').textContent = city.copy;
    const link = description.querySelector('a');
    link.href = `experiences/${city.slug}/`;
    link.textContent = `Explore ${city.name} →`;
    label.textContent = city.name;
    status.textContent = `${city.name}, experience ${current + 1} of ${cities.length}`;
    [...dots.children].forEach((dot, index) => dot.setAttribute('aria-pressed', String(index === current)));
    await Promise.all([
      animate(overlay, [{ opacity: 0, transform: 'scale(1.035)' }, { opacity: 1, transform: 'scale(1)' }], {duration: 460}),
      ...[...description.children].map((element, index) => animate(element,
        [{opacity: 0, transform: 'translateY(14px)'}, {opacity: 1, transform: 'translateY(0)'}], {delay: index * 45}))
    ]);
    picture.querySelector('source')?.remove();
    img.removeAttribute('srcset');
    img.src = incoming.src;
    img.alt = `${city.name} experience in Chengdu`;
    // Keep the decoded overlay until the base image has adopted the new source.
    try { await img.decode(); } catch {}
    overlay.remove();
    preloadNeighbors();
    }
    } finally { busy = false; }
  };
  reduced.addEventListener('change', () => {
    if (reduced.matches) runningAnimations.forEach(animation => animation.cancel());
  });
  gallery.querySelector('.home-city-prev').addEventListener('click', () => change(-1));
  gallery.querySelector('.home-city-next').addEventListener('click', () => change(1));
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      change(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  let start;
  let dragAnimation;
  const resetDrag = () => {
    dragAnimation?.cancel();
    dragAnimation = undefined;
    picture.style.removeProperty('transform');
  };
  picture.addEventListener('dragstart', event => event.preventDefault());
  gallery.addEventListener('pointerdown', event => {
    if (event.target.closest('button') || event.button !== 0) return;
    if (busy) return;
    start = { x: event.clientX, y: event.clientY };
    gallery.setPointerCapture(event.pointerId);
  });
  gallery.addEventListener('pointermove', event => {
    if (!start || reduced.matches) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) {
      picture.style.transform = `translateX(${Math.max(-18, Math.min(18, dx * .1))}px) scale(1.015)`;
    }
  });
  gallery.addEventListener('pointerup', event => {
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    const from = picture.style.transform;
    resetDrag();
    if (from && !reduced.matches) {
      dragAnimation = picture.animate([{transform: from}, {transform: 'none'}], {duration: 180, easing: 'ease-out'});
    }
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) change(dx < 0 ? 1 : -1);
  });
  gallery.addEventListener('pointercancel', () => { start = null; resetDrag(); });
  gallery.addEventListener('lostpointercapture', () => { if (start) { start = null; resetDrag(); } });
  // Trackpad horizontal scrolling: ignore vertical page scrolling and inertial tails.
  let wheelDistance = 0;
  let wheelVertical = 0;
  let lastWheel = 0;
  let wheelDirection = 0;
  let wheelLocked = false;
  let horizontal = false;
  section.querySelector('.home-route-layout').addEventListener('wheel', event => {
    if (event.ctrlKey) return;
    const now = performance.now();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? gallery.clientWidth : 1;
    const dx = event.deltaX * unit;
    const dy = event.deltaY * unit;
    const direction = Math.sign(dx);
    const reversed = direction && direction !== wheelDirection && Math.abs(dx) > 2;
    if (now - lastWheel > 160 || reversed) {
      wheelDistance = 0;
      wheelVertical = 0;
      wheelLocked = false;
      horizontal = false;
    }
    lastWheel = now;
    if (direction) wheelDirection = direction;
    wheelDistance += dx;
    wheelVertical += Math.abs(dy);
    if (!horizontal) {
      horizontal = Math.abs(wheelDistance) > 8 && Math.abs(wheelDistance) > wheelVertical * 1.15;
    }
    if (!horizontal) return;
    event.preventDefault();
    if (wheelLocked || Math.abs(wheelDistance) < 24) return;
    wheelLocked = true;
    change(wheelDistance > 0 ? 1 : -1);
  }, { passive: false });
})();
