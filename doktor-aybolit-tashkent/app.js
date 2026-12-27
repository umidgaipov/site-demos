(() => {
  'use strict';

  const fields = document.querySelector('.fields');
  const reason = document.querySelector('#reason');
  const petName = document.querySelector('#pet-name');
  const comment = document.querySelector('#comment');
  const message = document.querySelector('#message');
  const messengerLinks = document.querySelectorAll('[data-messenger]');
  const copyStatus = document.querySelector('#copy-status');
  const baseUrls = new Map();
  messengerLinks.forEach(link => {
    baseUrls.set(link, link.getAttribute('href').split('?')[0]);
  });

  const tips = {
    exam: 'Вспомните, когда заметили первые изменения в поведении или аппетите.',
    pulse: 'Возьмите с собой результаты прошлых обследований, если они есть.',
    vaccine: 'Если есть ветпаспорт, возьмите его. Если нет, уточните даты прошлых прививок.',
    care: 'Запишите, какие препараты сейчас получает питомец и как он себя чувствует.'
  };

  let lastPet;
  let lastReason;

  function updateRequest() {
    const pet = fields.querySelector('input[name="pet"]:checked').value;
    const isLab = reason.value === 'lab';
    const name = petName.value.trim();
    const note = comment.value.trim();
    const topic = reason.options[reason.selectedIndex].textContent;

    const lines = [
      isLab ? 'Здравствуйте! Хочу уточнить сдачу анализов в лаборатории.'
        : 'Здравствуйте! Хочу записать питомца на приём.',
      'Питомец: ' + pet.toLowerCase() + (name ? ', ' + name : ''),
      'Повод: ' + topic,
      note ? 'Комментарий: ' + note : '',
      isLab ? 'Подскажите, какая нужна подготовка и когда можно прийти?' : 'Когда можно прийти?'
    ];

    const text = lines.filter(Boolean).join('\n');
    message.textContent = text;
    const encoded = encodeURIComponent(text);
    messengerLinks.forEach(link => {
      link.href = baseUrls.get(link) + '?text=' + encoded;
    });
    copyStatus.textContent = '';

    if (pet === lastPet && reason.value === lastReason) return;
    lastPet = pet;
    lastReason = reason.value;

    const travel = pet === 'Кошка'
      ? 'Подготовьте переноску со знакомой подстилкой.'
      : 'Возьмите поводок для собаки.';
    document.querySelector('#tip-title').textContent = isLab ? 'Для лаборатории' : 'Перед приёмом';
    document.querySelector('#tip-text').textContent = isLab
      ? 'Укажите, какие анализы назначил врач. Перед сдачей уточните, нужно ли выдерживать голодную паузу.'
      : travel + ' ' + tips[reason.value];
    comment.placeholder = isLab
      ? 'Какие анализы нужны или есть ли направление?'
      : 'Что вас беспокоит?';
    document.querySelector('#next-step').textContent = isLab
      ? 'Проверьте текст и отправьте его в Telegram (@D_Aybolit) или WhatsApp (+998 90 987-43-33). Подготовку уточните заранее.'
      : 'Проверьте текст и отправьте его в Telegram (@D_Aybolit) или WhatsApp (+998 90 987-43-33). Время приёма согласуйте с клиникой.';
  }

  fields.addEventListener('input', updateRequest);
  fields.addEventListener('change', updateRequest);
  document.querySelectorAll('[data-service]').forEach(link => {
    link.addEventListener('click', () => {
      reason.value = link.dataset.service;
      updateRequest();
    });
  });

  document.querySelector('#copy-request').addEventListener('click', async () => {
    const text = message.textContent;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (message.textContent !== text) return;
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(message);
      selection.removeAllRanges();
      selection.addRange(range);
      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch {
        // Оставляем текст выделенным при запрете на копирование.
      }
      if (!copied) {
        copyStatus.textContent = 'Текст выделен. Выберите «Копировать» на устройстве.';
        return;
      }
      selection.removeAllRanges();
    }
    if (message.textContent === text) copyStatus.textContent = 'Заявка скопирована';
  });

  updateRequest();
  window.addEventListener('pageshow', updateRequest);
})();
