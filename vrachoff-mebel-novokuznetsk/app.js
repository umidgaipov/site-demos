(() => {
  'use strict';

  const TG_URL = 'https://t.me/Stoliardobryi';
  const VK_URL = 'https://vk.com/vrachoff_mebel';

  const sheet = document.querySelector('#brief');
  if (!sheet || typeof sheet.showModal !== 'function') return;

  const form = sheet.querySelector('form');
  const body = sheet.querySelector('.sheet-body');
  const preview = sheet.querySelector('#message');
  const previewDetails = sheet.querySelector('#preview-details');
  const copyStatus = sheet.querySelector('#copy-status');
  const copyOnlyBtn = sheet.querySelector('#copy-only');
  const vkLink = sheet.querySelector('[data-channel="vk"]');

  function updateMessage() {
    const lines = ['Здравствуйте! Хочу узнать стоимость корпусной мебели на заказ в «Врачофф мебель» (Новокузнецк).'];
    const item = form.querySelector('[name="item"]:checked');
    const finish = form.querySelector('[name="finish"]:checked');
    const sizes = form.elements.sizes.value.trim();
    const notes = form.elements.notes.value.trim();

    if (item) lines.push('Изделие — ' + item.labels[0].textContent.trim() + '.');
    if (finish) lines.push('По цвету и материалам нравится сочетание «' + finish.labels[0].textContent.trim() + '».');
    if (sizes) lines.push('Размеры ниши или стен (см) — ' + sizes);
    if (notes) lines.push(notes);
    lines.push('Подскажите, пожалуйста, что ещё нужно для расчёта?');

    preview.textContent = lines.join('\n');
  }

  function showStatus(text) {
    copyStatus.textContent = text;
    copyStatus.hidden = false;
  }

  function fallbackCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    area.style.pointerEvents = 'none';
    document.body.appendChild(area);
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

  function copyMessage(channelLabel) {
    const text = preview.textContent;
    const okMsg = channelLabel
      ? 'Текст заявки скопирован — вставьте его в ' + channelLabel + '.'
      : 'Текст заявки скопирован в буфер обмена.';
    const failMsg = 'Не удалось скопировать автоматически — скопируйте текст из блока «Текст сообщения» и вставьте в чат.';

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(
        () => showStatus(okMsg),
        () => {
          if (fallbackCopy(text)) {
            showStatus(okMsg);
          } else {
            previewDetails.open = true;
            showStatus(failMsg);
          }
        }
      );
      return;
    }

    if (fallbackCopy(text)) {
      showStatus(okMsg);
    } else {
      previewDetails.open = true;
      showStatus(failMsg);
    }
  }

  document.querySelectorAll('[data-brief]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', sheet.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.dataset.item) form.elements.item.value = link.dataset.item;
      if (link.dataset.finish) form.elements.finish.value = link.dataset.finish;
      copyStatus.hidden = true;
      updateMessage();
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  form.addEventListener('input', () => {
    copyStatus.hidden = true;
    updateMessage();
  });

  form.addEventListener('reset', () => {
    copyStatus.hidden = true;
    requestAnimationFrame(updateMessage);
  });

  copyOnlyBtn.addEventListener('click', () => {
    updateMessage();
    copyMessage('');
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    updateMessage();
    copyMessage('Telegram');
    window.open(TG_URL, '_blank', 'noopener');
  });

  if (vkLink) {
    vkLink.addEventListener('click', () => {
      updateMessage();
      copyMessage('ВКонтакте');
      vkLink.href = VK_URL;
    });
  }

  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
})();
