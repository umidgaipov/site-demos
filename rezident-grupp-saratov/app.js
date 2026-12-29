(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  if (typeof sheet.showModal !== 'function') return;

  const form = sheet.querySelector('form');
  const body = sheet.querySelector('.sheet-body');
  const preview = sheet.querySelector('#message');
  const status = sheet.querySelector('#copy-status');

  // У канала нет предзаполнения сообщения, поэтому текст заявки кладём в буфер.
  function copyMessage() {
    const failed = () => {
      status.textContent = 'Не удалось скопировать. Выделите текст сообщения вручную.';
      preview.closest('details').open = true;
    };
    if (!navigator.clipboard) return failed();
    navigator.clipboard.writeText(preview.textContent).then(() => {
      status.textContent = 'Текст заявки скопирован.';
    }, failed);
  }

  function updateMessage() {
    const lines = ['Здравствуйте! Хочу узнать стоимость мебели для кухни.'];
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
      status.textContent = '';
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  document.querySelectorAll('[data-channel]').forEach(link => {
    link.addEventListener('click', () => {
      updateMessage();
      copyMessage();
    });
  });

  form.addEventListener('input', () => {
    status.textContent = '';
    updateMessage();
  });
  form.addEventListener('reset', () => requestAnimationFrame(updateMessage));
  form.addEventListener('submit', event => {
    event.preventDefault();
    updateMessage();
    copyMessage();
    window.open(form.action, '_blank', 'noopener');
  });
  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
})();
