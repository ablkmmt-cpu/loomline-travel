(() => {
  if (!document.body.classList.contains('home-page')) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const running = new Set();
  const groups = [
    [...document.querySelectorAll('.home-promise')],
    [...document.querySelectorAll('.traveler-reviews-intro > *, .traveler-review-card')],
    [...document.querySelectorAll('.about-copy > p, .about-copy > h2, .founder-profile, .about-social')],
    [...document.querySelectorAll('.plan-panel > .about-kicker, .plan-panel > h2, .plan-panel > .form-intro')]
  ];
  const delays = new Map();
  groups.forEach(group => group.forEach((element, index) => delays.set(element, (index % 4) * 65)));
  const enter = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      enter.unobserve(entry.target);
      if (reduced.matches || entry.boundingClientRect.bottom < 0) return;
      const animation = entry.target.animate([
        {opacity: 0, transform: 'translateY(8px)'},
        {opacity: 1, transform: 'translateY(0)'}
      ], {duration: 440, delay: delays.get(entry.target), easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards'});
      running.add(animation);
      animation.finished.catch(() => {}).finally(() => { running.delete(animation); animation.cancel(); });
    });
  }, {threshold: .12});
  delays.forEach((_, element) => enter.observe(element));
  reduced.addEventListener('change', () => {
    if (reduced.matches) running.forEach(animation => animation.cancel());
  });

  const form = document.querySelector('[data-trip-form]');
  if (!form) return;
  const button = form.querySelector('button[type="submit"]');
  const originalLabel = button.textContent;
  const oldFeedback = document.querySelector('[data-form-feedback]');
  if (oldFeedback) { oldFeedback.inert = true; oldFeedback.setAttribute('aria-hidden', 'true'); }
  const fields = [...form.querySelectorAll('input[required], select[required], textarea[required]')];
  const errors = new Map();
  const touched = new Set();
  fields.forEach((field, index) => {
    const label = field.closest('label')?.querySelector('span');
    if (label && !field.hasAttribute('aria-label') && !field.hasAttribute('aria-labelledby')) {
      label.id ||= `home-inquiry-label-${index}`;
      field.setAttribute('aria-labelledby', label.id);
    }
    const error = document.createElement('small');
    error.className = 'home-field-error';
    error.id = `home-inquiry-error-${index}`;
    error.hidden = true;
    error.setAttribute('aria-live', 'polite');
    field.after(error);
    field.setAttribute('aria-describedby', [field.getAttribute('aria-describedby'), error.id].filter(Boolean).join(' '));
    errors.set(field, error);
  });
  const validate = field => {
    let message = '';
    if (!field.value.trim()) {
      message = field.name === 'name' ? 'Please enter your name.' : field.name === 'email' ? 'Please enter your email address.' : 'Please choose an option. Not sure yet is welcome.';
    } else if (!field.validity.valid) {
      message = field.type === 'email' ? 'Enter an email address such as you@example.com.' : 'Please check this field.';
    }
    const error = errors.get(field);
    error.textContent = message;
    error.hidden = !message;
    field.setAttribute('aria-invalid', String(!!message));
    return !message;
  };
  fields.forEach(field => {
    field.addEventListener('blur', () => { touched.add(field); validate(field); });
    field.addEventListener('input', () => { if (touched.has(field)) validate(field); });
    field.addEventListener('change', () => { touched.add(field); validate(field); });
  });
  const feedback = document.createElement('div');
  feedback.className = 'home-inquiry-feedback';
  feedback.hidden = true;
  feedback.tabIndex = -1;
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-live', 'polite');
  feedback.setAttribute('aria-atomic', 'true');
  const title = document.createElement('strong');
  const message = document.createElement('p');
  feedback.append(title, message);
  button.after(feedback);
  form.noValidate = true;
  form.addEventListener('submit', event => {
    const invalid = fields.filter(field => { touched.add(field); return !validate(field); });
    if (!invalid.length) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    feedback.hidden = false;
    feedback.dataset.state = 'error';
    title.textContent = 'A few details need checking.';
    message.textContent = 'Please check the marked fields before sending.';
    invalid[0].focus();
  }, true);
  form.addEventListener('trip-feedback', event => {
    const {type, title: heading, message: body} = event.detail;
    const sending = !type;
    form.setAttribute('aria-busy', String(sending));
    button.textContent = sending ? 'Sending your inquiry…' : originalLabel;
    feedback.hidden = false;
    feedback.dataset.state = sending ? 'sending' : type;
    title.textContent = heading;
    message.textContent = body;
    if (!sending) feedback.focus({preventScroll: true});
    if (!reduced.matches) feedback.animate([{opacity: .4, transform: 'translateY(4px)'}, {opacity: 1, transform: 'none'}], {duration: 200});
  });
  form.addEventListener('reset', () => {
    touched.clear();
    fields.forEach(field => { field.removeAttribute('aria-invalid'); errors.get(field).hidden = true; });
  });
})();
