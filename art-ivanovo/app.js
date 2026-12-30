(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  const form = sheet ? sheet.querySelector('form') : null;
  const body = sheet ? sheet.querySelector('.sheet-body') : null;
  const preview = sheet ? sheet.querySelector('#message') : null;
  const status = sheet ? sheet.querySelector('#copy-status') : null;
  const toast = document.querySelector('#copy-toast');
  const defaultStatus = status ? status.textContent : '';
  let toastTimer = null;

  function fallbackCopy(text) {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    field.remove();
    return ok;
  }

  function copyMessage(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  }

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

  document.querySelectorAll('[data-copy-channel]').forEach(link => {
    link.addEventListener('click', () => {
      copyMessage(buildMessage()).then(copied => {
        showToast(
          copied
            ? 'Текст запроса скопирован для Telegram-канала.'
            : 'Откройте форму расчёта, чтобы скопировать текст запроса.'
        );
      });
    });
  });

  if (!sheet || !form || typeof sheet.showModal !== 'function') return;

  document.querySelectorAll('[data-brief]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', sheet.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.dataset.plan) form.elements.plan.value = link.dataset.plan;
      if (link.dataset.finish) form.elements.finish.value = link.dataset.finish;
      updateMessage();
      if (status) status.textContent = defaultStatus;
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  form.addEventListener('input', () => {
    updateMessage();
    if (status) status.textContent = defaultStatus;
  });
  form.addEventListener('reset', () => requestAnimationFrame(() => {
    updateMessage();
    if (status) status.textContent = defaultStatus;
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    updateMessage();
    copyMessage(preview.textContent).then(copied => {
      if (status) {
        status.textContent = copied
          ? 'Текст запроса скопирован — вставьте его в Telegram-канале.'
          : 'Не удалось скопировать автоматически — скопируйте текст из блока «Текст сообщения».';
      }
    });
    window.open(form.action, '_blank', 'noopener');
  });
  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
})();
