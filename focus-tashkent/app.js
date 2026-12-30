(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  const form = sheet ? sheet.querySelector('form') : null;
  const body = sheet ? sheet.querySelector('.sheet-body') : null;
  const preview = sheet ? sheet.querySelector('#message') : null;
  const status = sheet ? sheet.querySelector('#copy-status') : null;

  function buildMessage() {
    const lines = ['Здравствуйте! Хочу узнать стоимость кухни на заказ в Focus.'];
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
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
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

  function copyText(text) {
    const setStatus = msg => {
      if (status) status.textContent = msg;
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(
        () => setStatus('Текст скопирован. Вставьте его при отправке.'),
        () => {
          setStatus(fallbackCopy(text) ? 'Текст скопирован. Вставьте его при отправке.' : 'Скопируйте текст из блока выше вручную.');
        }
      );
      return;
    }
    setStatus(fallbackCopy(text) ? 'Текст скопирован. Вставьте его при отправке.' : 'Скопируйте текст из блока выше вручную.');
  }

  updateMessage();

  document.querySelectorAll('a[href="https://t.me/focus_mebel"]:not([data-brief]), a[href="https://instagram.com/focus.mebel"]:not([data-brief])').forEach(link => {
    link.addEventListener('click', () => {
      copyText(buildMessage());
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
      if (status) status.textContent = '';
      updateMessage();
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  form.addEventListener('input', updateMessage);
  form.addEventListener('reset', () => requestAnimationFrame(() => {
    if (status) status.textContent = '';
    updateMessage();
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = buildMessage();
    if (preview) preview.textContent = text;
    copyText(text);
    window.open(form.action, '_blank', 'noopener');
  });
  sheet.querySelectorAll('[data-channel]').forEach(button => {
    button.addEventListener('click', () => {
      const text = buildMessage();
      if (preview) preview.textContent = text;
      copyText(text);
      window.open(button.dataset.channel, '_blank', 'noopener');
    });
  });
  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
})();
