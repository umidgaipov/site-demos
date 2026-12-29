(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  const form = sheet ? sheet.querySelector('form') : null;
  const body = sheet ? sheet.querySelector('.sheet-body') : null;
  const preview = sheet ? sheet.querySelector('#message') : null;
  const status = sheet ? sheet.querySelector('#channel-status') : null;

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

  function copyFallback(text) {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      return ok;
    } catch {
      return false;
    }
  }

  function showStatus(text) {
    if (!status) return;
    status.textContent = text;
    status.hidden = false;
  }

  function copyMessage(inDialog) {
    const text = buildMessage();
    updateMessage();
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(
        () => {
          if (inDialog) showStatus('Текст скопирован. Открываем Telegram-канал.');
        },
        () => {
          const ok = copyFallback(text);
          if (inDialog) {
            showStatus(ok ? 'Текст скопирован. Открываем Telegram-канал.' : 'Не удалось скопировать автоматически — выделите текст выше.');
          }
        }
      );
      return;
    }
    const ok = copyFallback(text);
    if (inDialog) {
      showStatus(ok ? 'Текст скопирован. Открываем Telegram-канал.' : 'Не удалось скопировать автоматически — выделите текст выше.');
    }
  }

  document.querySelectorAll('[data-copy-tg]').forEach(link => {
    link.addEventListener('click', () => {
      copyMessage(Boolean(sheet && sheet.contains(link)));
    });
  });

  if (!sheet || typeof sheet.showModal !== 'function' || !form) return;

  updateMessage();

  document.querySelectorAll('[data-brief]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', sheet.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.dataset.plan) form.elements.plan.value = link.dataset.plan;
      if (link.dataset.finish) form.elements.finish.value = link.dataset.finish;
      if (status) status.hidden = true;
      updateMessage();
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  form.addEventListener('input', () => {
    if (status) status.hidden = true;
    updateMessage();
  });
  form.addEventListener('reset', () => requestAnimationFrame(() => {
    if (status) status.hidden = true;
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
