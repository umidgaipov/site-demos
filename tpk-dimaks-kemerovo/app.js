(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  if (typeof sheet.showModal !== 'function') return;

  const form = sheet.querySelector('form');
  const body = sheet.querySelector('.sheet-body');
  const preview = sheet.querySelector('#message');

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

  function fallbackCopy(text, host) {
    const area = document.createElement('textarea');
    area.value = text;
    host.append(area);
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    return copied;
  }

  // В канал нельзя передать текст ссылкой, поэтому копируем его перед переходом.
  document.querySelectorAll('[data-copy]').forEach(link => {
    link.addEventListener('click', () => {
      updateMessage();
      const text = preview.textContent;
      const host = link.parentElement;
      const copy = navigator.clipboard
        ? navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text, host))
        : Promise.resolve(fallbackCopy(text, host));
      copy.then(copied => {
        host.querySelector('[role="status"]').textContent = copied ? 'Текст запроса скопирован.' : 'Не удалось скопировать текст.';
      });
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
      updateMessage();
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  form.addEventListener('input', () => {
    updateMessage();
    sheet.querySelector('[role="status"]').textContent = '';
  });
  form.addEventListener('reset', () => requestAnimationFrame(updateMessage));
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
