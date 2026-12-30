(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  const form = sheet ? sheet.querySelector('form') : null;
  const preview = sheet ? sheet.querySelector('#message') : null;
  const copyStatus = sheet ? sheet.querySelector('#copy-status') : null;
  const toast = document.querySelector('#copy-toast');
  const defaultCopyNote = copyStatus ? copyStatus.textContent : '';
  let toastTimer = null;

  function buildMessage() {
    const lines = ['Здравствуйте! Хочу узнать стоимость кухни и корпусной мебели на заказ.'];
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

  function fallbackCopy(text) {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.top = '-9999px';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
    } catch (_) {
      /* ignore copy failure */
    }
    document.body.removeChild(temp);
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function showCopiedNote(inDialog) {
    const msg = 'Текст запроса скопирован — вставьте его в Telegram-канале.';
    if (inDialog && copyStatus) {
      copyStatus.textContent = msg;
      return;
    }
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3600);
  }

  document.querySelectorAll('[data-copy-tg]').forEach(link => {
    link.addEventListener('click', () => {
      const text = updateMessage();
      copyText(text);
      showCopiedNote(Boolean(sheet && sheet.contains(link)));
    });
  });

  if (!sheet || typeof sheet.showModal !== 'function' || !form) return;

  const body = sheet.querySelector('.sheet-body');

  document.querySelectorAll('[data-brief]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', sheet.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.dataset.plan) form.elements.plan.value = link.dataset.plan;
      if (link.dataset.finish) form.elements.finish.value = link.dataset.finish;
      if (copyStatus) copyStatus.textContent = defaultCopyNote;
      updateMessage();
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  form.addEventListener('input', () => {
    if (copyStatus) copyStatus.textContent = defaultCopyNote;
    updateMessage();
  });
  form.addEventListener('reset', () => requestAnimationFrame(() => {
    if (copyStatus) copyStatus.textContent = defaultCopyNote;
    updateMessage();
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
