(() => {
  const section = document.querySelector('.home-consultants');
  if (!section) return;
  const dialog = section.querySelector('dialog');
  section.querySelectorAll('[data-contact-preview]').forEach(button => {
    button.addEventListener('click', () => dialog.showModal());
  });
})();
