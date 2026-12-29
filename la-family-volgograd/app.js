(() => {
  'use strict';

  const sheet = document.querySelector('#brief');

  const form = sheet.querySelector('form');
  const body = sheet.querySelector('.sheet-body');
  const preview = sheet.querySelector('#message');
  const status = sheet.querySelector('#copy-status');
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
  }

  function fallbackCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0';
    // Modal dialog makes the rest of the page inert, so the field must live inside it.
    (sheet.open ? sheet : document.body).append(area);
    area.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { copied = false; }
    area.remove();
    return copied;
  }

  // WhatsApp message links and Telegram channels accept no prefilled text.
  function copyMessage() {
    updateMessage();
    const text = preview.textContent;
    const report = copied => {
      status.textContent = copied
        ? 'Текст запроса скопирован. Вставьте его в сообщение и отправьте.'
        : 'Не удалось скопировать. Откройте «Текст сообщения» и скопируйте вручную.';
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => report(true), () => report(fallbackCopy(text)));
    } else {
      report(fallbackCopy(text));
    }
  }

  document.querySelectorAll('[data-copy]').forEach(link => link.addEventListener('click', copyMessage));

  if (typeof sheet.showModal !== 'function') {
    document.querySelectorAll('[data-brief]').forEach(link => link.addEventListener('click', copyMessage));
    return;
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
      status.textContent = hint;
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  form.addEventListener('input', updateMessage);
  form.addEventListener('reset', () => {
    status.textContent = hint;
    requestAnimationFrame(updateMessage);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    sheet.querySelector('.sheet-bottom [data-copy]').click();
  });
  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
})();
