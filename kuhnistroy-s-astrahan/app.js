(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  const form = sheet ? sheet.querySelector('form') : null;
  const body = sheet ? sheet.querySelector('.sheet-body') : null;
  const preview = sheet ? sheet.querySelector('#message') : null;
  const copyStatus = sheet ? sheet.querySelector('#copy-status') : null;
  const defaultStatus = copyStatus ? copyStatus.textContent : '';

  function buildMessage() {
    const lines = ['Здравствуйте! Хочу узнать стоимость кухни на заказ.'];
    if (form) {
      const plan = form.querySelector('[name="plan"]:checked');
      const finish = form.querySelector('[name="finish"]:checked');
      const sizes = form.elements.sizes.value.trim();
      const notes = form.elements.notes.value.trim();

      if (plan) lines.push('Планировка — ' + plan.labels[0].textContent.trim() + '.');
      if (finish) lines.push('По цвету и материалам нравится сочетание «' + finish.labels[0].textContent.trim() + '».');
      if (sizes) lines.push('Длина стен (см) — ' + sizes);
      if (notes) lines.push(notes);
    }
    lines.push('Подскажите, пожалуйста, что ещё нужно для расчёта?');
    return lines.join('\n');
  }

  function updateMessage() {
    if (preview) preview.textContent = buildMessage();
  }

  function fallbackCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-9999px';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); } catch (_) {}
    area.remove();
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    fallbackCopy(text);
    return Promise.resolve();
  }

  document.querySelectorAll('[data-copy-open]').forEach(link => {
    link.addEventListener('click', () => {
      copyText(buildMessage());
    });
  });

  if (!sheet || typeof sheet.showModal !== 'function' || !form || !preview) return;

  document.querySelectorAll('[data-brief]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', sheet.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.dataset.plan) form.elements.plan.value = link.dataset.plan;
      if (link.dataset.finish) form.elements.finish.value = link.dataset.finish;
      if (copyStatus) copyStatus.textContent = defaultStatus;
      updateMessage();
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  form.addEventListener('input', updateMessage);
  form.addEventListener('reset', () => requestAnimationFrame(() => {
    if (copyStatus) copyStatus.textContent = defaultStatus;
    updateMessage();
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    updateMessage();
    window.open(form.action + '?text=' + encodeURIComponent(preview.textContent), '_blank', 'noopener');
  });

  const tgButton = sheet.querySelector('[data-tg-open]');
  if (tgButton) {
    tgButton.addEventListener('click', () => {
      updateMessage();
      copyText(preview.textContent).then(() => {
        if (copyStatus) copyStatus.textContent = 'Текст скопирован — вставьте его в Telegram-канал.';
      });
      window.open(tgButton.dataset.tgOpen, '_blank', 'noopener');
    });
  }

  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
})();
