(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  if (!sheet || typeof sheet.showModal !== 'function') return;

  const form = sheet.querySelector('form');
  const body = sheet.querySelector('.sheet-body');
  const preview = sheet.querySelector('#message');
  const copyStatus = sheet.querySelector('#copy-status');

  function clearStatus() {
    if (copyStatus) copyStatus.textContent = '';
  }

  function updateMessage() {
    const service = form.querySelector('[name="service"]:checked');
    const plan = form.querySelector('[name="plan"]:checked');
    const finish = form.querySelector('[name="finish"]:checked');
    const sizes = form.elements.sizes.value.trim();
    const notes = form.elements.notes.value.trim();

    const lines = [
      service
        ? 'Здравствуйте! Хочу обсудить заказ в студии «Диэль»: ' + service.labels[0].textContent.trim() + '.'
        : 'Здравствуйте! Хочу узнать стоимость кухни или мебели на заказ в студии «Диэль».'
    ];

    if (plan) lines.push('Планировка — ' + plan.labels[0].textContent.trim() + '.');
    if (finish) lines.push('По цвету и материалам нравится сочетание «' + finish.labels[0].textContent.trim() + '».');
    if (sizes) lines.push('Размеры (см) — ' + sizes);
    if (notes) lines.push(notes);
    lines.push('Подскажите, пожалуйста, что ещё нужно для расчёта?');

    preview.textContent = lines.join('\n');
    clearStatus();
  }

  async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback below
      }
    }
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
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(helper);
    return ok;
  }

  document.querySelectorAll('[data-brief]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', sheet.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.dataset.service) {
        form.elements.service.value = link.dataset.service;
        if (link.dataset.service !== 'kitchen' && !link.dataset.plan) {
          form.querySelectorAll('[name="plan"]').forEach(el => { el.checked = false; });
        }
      }
      if (link.dataset.plan) form.elements.plan.value = link.dataset.plan;
      if (link.dataset.finish) form.elements.finish.value = link.dataset.finish;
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
    window.open(form.action + '?text=' + encodeURIComponent(preview.textContent), '_blank', 'noopener');
  });

  sheet.querySelectorAll('[data-copy-open]').forEach(button => {
    button.addEventListener('click', async () => {
      updateMessage();
      const targetUrl = button.dataset.copyOpen;
      const label = button.dataset.channelLabel || 'чат';
      const copied = await copyText(preview.textContent);
      if (copyStatus) {
        copyStatus.textContent = copied
          ? 'Текст заявки скопирован — вставьте его в ' + label + '.'
          : 'Скопируйте текст выше вручную и вставьте его в ' + label + '.';
      }
      if (targetUrl) {
        window.open(targetUrl, '_blank', 'noopener');
      }
    });
  });

  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
})();
