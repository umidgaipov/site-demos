(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  if (typeof sheet.showModal !== 'function') return;

  const form = sheet.querySelector('form');
  const body = sheet.querySelector('.sheet-body');
  const preview = sheet.querySelector('#message');
  const status = sheet.querySelector('#status');
  const hint = status.textContent;

  function updateMessage() {
    const lines = ['Здравствуйте! Хочу узнать стоимость кухни на заказ.'];
    const plan = form.querySelector('[name="plan"]:checked');
    const finish = form.querySelector('[name="finish"]:checked');
    const sizes = form.elements.sizes.value.trim();
    const notes = form.elements.notes.value.trim();

    if (plan) lines.push('Планировка — ' + plan.labels[0].textContent.trim() + '.');
    if (finish) lines.push('По цвету и материалам нравится сочетание «' + finish.labels[0].textContent.trim() + '».');
    if (sizes) lines.push('Длина стен (см) — ' + sizes);
    if (notes) lines.push(notes);
    lines.push('Подскажите, пожалуйста, что ещё нужно для расчёта?');

    preview.textContent = lines.join('\n');
    status.textContent = hint;
  }

  document.querySelectorAll('[data-brief]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', sheet.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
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
    // ВК не принимает готовый текст в ссылке: копируем до открытия вкладки, пока страница в фокусе.
    const copied = navigator.clipboard
      ? navigator.clipboard.writeText(preview.textContent)
      : Promise.reject(new Error('clipboard unavailable'));
    window.open(form.action, '_blank', 'noopener');
    copied.then(
      () => { status.textContent = 'Текст скопирован. Вставьте его в сообщение и отправьте.'; },
      () => {
        preview.closest('details').open = true;
        status.textContent = 'Не получилось скопировать. Выделите текст сообщения и скопируйте вручную.';
      }
    );
  });
  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
})();
