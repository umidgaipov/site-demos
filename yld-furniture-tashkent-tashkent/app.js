(() => {
  'use strict';

  const defaultGreeting = 'Здравствуйте! Хочу узнать стоимость кухни на заказ.';
  const sheet = document.querySelector('#brief');

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    helper.style.pointerEvents = 'none';
    document.body.appendChild(helper);
    helper.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    helper.remove();
    return ok;
  }

  document.querySelectorAll('a[href^="https://t.me/"]:not([data-brief])').forEach(link => {
    link.addEventListener('click', () => {
      const preview = document.querySelector('#message');
      copyText((preview && preview.textContent.trim()) || defaultGreeting);
    });
  });

  if (!sheet || typeof sheet.showModal !== 'function') return;

  const form = sheet.querySelector('form');
  const body = sheet.querySelector('.sheet-body');
  const preview = sheet.querySelector('#message');
  const status = sheet.querySelector('#copy-status');
  const defaultStatus = status ? status.textContent : '';

  function updateMessage() {
    const lines = [defaultGreeting];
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
    const copyPromise = copyText(preview.textContent);
    window.open(form.action, '_blank', 'noopener');
    copyPromise.then(copied => {
      if (!status) return;
      status.textContent = copied
        ? 'Текст скопирован в буфер. Вставьте его при обращении в Telegram-канале.'
        : 'Не удалось скопировать автоматически — возьмите текст из блока «Текст сообщения».';
    });
  });
  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
})();
