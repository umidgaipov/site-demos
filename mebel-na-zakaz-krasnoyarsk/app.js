(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  if (!sheet || typeof sheet.showModal !== 'function') return;

  const form = sheet.querySelector('form');
  const body = sheet.querySelector('.sheet-body');
  const preview = sheet.querySelector('#message');
  const status = sheet.querySelector('#copy-status');
  const defaultStatus = status ? status.textContent : '';

  function updateMessage() {
    const plan = form.querySelector('[name="plan"]:checked');
    const finish = form.querySelector('[name="finish"]:checked');
    const sizes = form.elements.sizes.value.trim();
    const notes = form.elements.notes.value.trim();
    const hasKitchenDetails = Boolean(plan || finish || sizes);

    const lines = [
      hasKitchenDetails
        ? 'Здравствуйте! Хочу узнать стоимость кухни на заказ.'
        : 'Здравствуйте! Хочу узнать стоимость мебели на заказ.'
    ];

    if (plan) lines.push('Планировка — ' + plan.labels[0].textContent.trim() + '.');
    if (finish) lines.push('По цвету и материалам нравится сочетание «' + finish.labels[0].textContent.trim() + '».');
    if (sizes) lines.push('Длина стен (см) — ' + sizes);
    if (notes) lines.push(notes);
    lines.push('Подскажите, пожалуйста, что ещё нужно для расчёта?');

    preview.textContent = lines.join('\n');
  }

  function showStatus(copied) {
    if (!status) return;
    if (copied) {
      status.dataset.copied = 'true';
      status.textContent = 'Текст скопирован. Вставьте его в Telegram-канале.';
    } else {
      delete status.dataset.copied;
      status.textContent = 'Не удалось скопировать автоматически. Откройте «Текст сообщения» и скопируйте вручную.';
    }
  }

  function fallbackCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    (sheet.open ? sheet : document.body).appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }

  function copyText(text, announce) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        () => { if (announce) showStatus(true); },
        () => {
          const ok = fallbackCopy(text);
          if (announce) showStatus(ok);
        }
      );
      return;
    }
    const ok = fallbackCopy(text);
    if (announce) showStatus(ok);
  }

  updateMessage();

  document.querySelectorAll('[data-channel]').forEach(link => {
    link.addEventListener('click', () => {
      updateMessage();
      copyText(preview.textContent, false);
    });
  });

  document.querySelectorAll('[data-brief]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', sheet.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.dataset.plan) form.elements.plan.value = link.dataset.plan;
      if (link.dataset.finish) form.elements.finish.value = link.dataset.finish;
      if (status) {
        delete status.dataset.copied;
        status.textContent = defaultStatus;
      }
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
    copyText(preview.textContent, true);
    window.open(form.action, '_blank', 'noopener');
  });
  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
})();
