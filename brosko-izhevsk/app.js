(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  if (typeof sheet.showModal !== 'function') return;

  const form = sheet.querySelector('form');
  const body = sheet.querySelector('.sheet-body');
  const preview = sheet.querySelector('#message');

  function updateMessage() {
    const direction = form.querySelector('[name="direction"]:checked');
    const plan = form.querySelector('[name="plan"]:checked');
    const finish = form.querySelector('[name="finish"]:checked');
    const sizes = form.elements.sizes.value.trim();
    const notes = form.elements.notes.value.trim();

    const dirValue = direction ? direction.value : 'kitchen';
    const lines = [
      dirValue === 'dining'
        ? 'Здравствуйте! Интересуют столовые группы в салоне Brosko (Ижевск, СЦ «Гвоздь», офис 220).'
        : 'Здравствуйте! Хочу узнать стоимость в салоне Brosko (Ижевск, СЦ «Гвоздь», офис 219).'
    ];

    if (direction) lines.push('Направление — ' + direction.labels[0].textContent.trim() + '.');
    if (plan && dirValue === 'kitchen') lines.push('Планировка — ' + plan.labels[0].textContent.trim() + '.');
    if (finish) lines.push('По цвету и материалам нравится сочетание «' + finish.labels[0].textContent.trim() + '».');
    if (sizes) lines.push('Длина стен или ниши (см) — ' + sizes);
    if (notes) lines.push(notes);

    lines.push(
      dirValue === 'dining'
        ? 'Подскажите, пожалуйста, какие варианты можно посмотреть в салоне?'
        : 'Подскажите, пожалуйста, что ещё нужно для расчёта и бесплатного замера?'
    );

    preview.textContent = lines.join('\n');
  }

  document.querySelectorAll('[data-brief]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', sheet.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.dataset.direction) form.elements.direction.value = link.dataset.direction;
      if (link.dataset.plan) form.elements.plan.value = link.dataset.plan;
      if (link.dataset.finish) form.elements.finish.value = link.dataset.finish;
      updateMessage();
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  form.addEventListener('input', updateMessage);
  form.addEventListener('reset', () => requestAnimationFrame(updateMessage));
  form.addEventListener('submit', event => {
    event.preventDefault();
    updateMessage();
    window.open(form.action + '?text=' + encodeURIComponent(preview.textContent), '_blank', 'noopener');
  });
  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
})();
