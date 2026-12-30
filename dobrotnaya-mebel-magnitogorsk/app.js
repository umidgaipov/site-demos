(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  if (!sheet || typeof sheet.showModal !== 'function') return;

  const form = sheet.querySelector('form');
  const body = sheet.querySelector('.sheet-body');
  const preview = sheet.querySelector('#message');
  const hint = sheet.querySelector('#sheet-hint');
  const defaultHint = hint ? hint.textContent : '';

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
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    try {
      document.execCommand('copy');
    } catch (_) {}
    helper.remove();
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  document.querySelectorAll('[data-brief]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', sheet.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.dataset.plan) form.elements.plan.value = link.dataset.plan;
      if (link.dataset.finish) form.elements.finish.value = link.dataset.finish;
      if (hint) hint.textContent = defaultHint;
      updateMessage();
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  document.querySelectorAll('[data-telegram-channel]').forEach(link => {
    link.addEventListener('click', () => {
      updateMessage();
      copyText(preview.textContent);
      if (hint && sheet.open) {
        hint.textContent = 'Текст запроса скопирован в буфер. Открываем Telegram-канал.';
      }
    });
  });

  form.addEventListener('input', updateMessage);
  form.addEventListener('reset', () => requestAnimationFrame(() => {
    if (hint) hint.textContent = defaultHint;
    updateMessage();
  }));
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
