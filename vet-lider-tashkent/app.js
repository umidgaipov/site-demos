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
    exam: 'Вспомните, когда заметили первые изменения.',
    vaccine: 'Если есть ветпаспорт, возьмите его с собой. Если нет, уточните даты прошлых прививок.',
    pulse: 'Захватите прошлые результаты обследований. Подготовку лучше уточнить заранее.',
    care: 'Возьмите назначения врача и запишите, какие препараты сейчас получает питомец.'
  };

  let lastPet;
  let lastReason;

  function updateRequest() {
    const pet = fields.querySelector('input[name="pet"]:checked').value;
    const pharmacy = reason.value === 'pill';
    const name = petName.value.trim();
    const note = comment.value.trim();
    const topic = reason.options[reason.selectedIndex].textContent;

    const lines = [
      pharmacy ? 'Здравствуйте! Хочу уточнить наличие препарата в ветаптеке.'
        : 'Здравствуйте! Хочу записать питомца на приём.',
      'Питомец: ' + pet.toLowerCase() + (name ? ', ' + name : ''),
      'Повод: ' + topic,
      note ? 'Комментарий: ' + note : '',
      pharmacy ? 'Подскажите, пожалуйста, есть ли в наличии?' : 'Когда можно прийти?'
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
    document.querySelector('#tip-title').textContent = pharmacy ? 'Для ветаптеки' : 'Перед приёмом';
    document.querySelector('#tip-text').textContent = pharmacy
      ? 'Укажите название препарата и дозировку из назначения. Фото назначения можно приложить в сообщении.'
      : travel + ' ' + tips[reason.value];
    comment.placeholder = pharmacy ? 'Название препарата и дозировка' : 'Что вас беспокоит?';
    document.querySelector('#next-step').textContent = pharmacy
      ? 'Проверьте текст и отправьте его в Telegram или WhatsApp. Дождитесь ответа о наличии перед поездкой.'
      : 'Проверьте текст и отправьте его в Telegram или WhatsApp. Время визита согласуйте с клиникой.';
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
    if (message.textContent === text) copyStatus.textContent = 'Текст заявки скопирован';
  });

  updateRequest();
  window.addEventListener('pageshow', updateRequest);
})();
