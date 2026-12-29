(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  const form = sheet ? sheet.querySelector('form') : null;
  const body = sheet ? sheet.querySelector('.sheet-body') : null;
  const preview = sheet ? sheet.querySelector('#message') : null;
  const sheetStatus = sheet ? sheet.querySelector('#sheet-status') : null;
  const toast = document.querySelector('#copy-toast');
  const DEFAULT_STATUS = sheetStatus ? sheetStatus.textContent : '';
  let toastTimer = 0;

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
    const text = buildMessage();
    if (preview) preview.textContent = text;
    return text;
  }

  function showNotice(message, inSheet) {
    if (inSheet && sheetStatus) {
      sheetStatus.textContent = message;
      return;
    }
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  }

  function copyFallback(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
    } catch {
      // Clipboard fallback ignored if blocked by browser policy.
    }
    document.body.removeChild(area);
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).catch(() => copyFallback(text));
      return;
    }
    copyFallback(text);
  }

  document.querySelectorAll('[data-tg-channel]').forEach(link => {
    link.addEventListener('click', () => {
      const text = updateMessage();
      copyText(text);
      showNotice(
        'Текст запроса скопирован в буфер — открываем Telegram-канал.',
        Boolean(sheet && sheet.open && sheet.contains(link))
      );
    });
  });

  if (!sheet || typeof sheet.showModal !== 'function' || !form) return;

  document.querySelectorAll('[data-brief]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', sheet.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.dataset.plan) form.elements.plan.value = link.dataset.plan;
      if (link.dataset.finish) form.elements.finish.value = link.dataset.finish;
      if (sheetStatus) sheetStatus.textContent = DEFAULT_STATUS;
      updateMessage();
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  form.addEventListener('input', () => {
    updateMessage();
    if (sheetStatus) sheetStatus.textContent = DEFAULT_STATUS;
  });
  form.addEventListener('reset', () => requestAnimationFrame(() => {
    updateMessage();
    if (sheetStatus) sheetStatus.textContent = DEFAULT_STATUS;
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = updateMessage();
    window.open(form.action + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });
  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
})();
