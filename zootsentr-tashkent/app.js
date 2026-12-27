(() => {
  'use strict';

  const fields = document.querySelector('.fields');
  const reason = document.querySelector('#reason');
  const petName = document.querySelector('#pet-name');
  const comment = document.querySelector('#comment');
  const message = document.querySelector('#message');
  const messengerLinks = document.querySelectorAll('[data-messenger]');
  const instaLinks = document.querySelectorAll('[data-copy-insta]');
  const copyStatus = document.querySelector('#copy-status');
  const baseUrls = new Map();
  messengerLinks.forEach(link => {
    baseUrls.set(link, link.getAttribute('href').split('?')[0]);
  });

  const tips = {
    exam: 'Вспомните, когда заметили первые изменения в поведении или аппетите.',
    vaccine: 'Если есть ветпаспорт, возьмите его с собой. Если нет, уточните даты прошлых прививок.',
    pulse: 'Захватите прошлые результаты обследований. Подготовку лучше уточнить заранее.'
  };

  let lastPet;
  let lastReason;

  function buildMessage() {
    const pet = fields.querySelector('input[name="pet"]:checked').value;
    const isFood = reason.value === 'food';
    const isShop = reason.value === 'shop';
    const isStore = isFood || isShop;
    const name = petName.value.trim();
    const note = comment.value.trim();
    const topic = reason.options[reason.selectedIndex].textContent;

    const greeting = isFood
      ? 'Здравствуйте! Нужна помощь с подбором корма в зоомагазине.'
      : isShop
        ? 'Здравствуйте! Хочу уточнить наличие товаров для ухода в зоомагазине.'
        : 'Здравствуйте! Хочу записать питомца на приём.';

    const lines = [
      greeting,
      'Питомец: ' + pet.toLowerCase() + (name ? ', ' + name : ''),
      'Повод: ' + topic,
      note ? 'Комментарий: ' + note : '',
      isStore ? 'Подскажите, что есть в наличии?' : 'Когда можно прийти?'
    ];

    return { text: lines.filter(Boolean).join('\n'), pet, isFood, isShop, isStore };
  }

  function updateRequest() {
    const { text, pet, isFood, isShop, isStore } = buildMessage();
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

    document.querySelector('#tip-title').textContent = isStore ? 'Для зоомагазина' : 'Перед приёмом';
    document.querySelector('#tip-text').textContent = isFood
      ? 'Укажите возраст питомца, особенности питания и привычный бренд корма.'
      : isShop
        ? 'Напишите, какое средство или аксессуар нужен, чтобы мы проверили наличие.'
        : travel + ' ' + tips[reason.value];

    comment.placeholder = isFood
      ? 'Возраст, бренд корма или рекомендации врача'
      : isShop
        ? 'Название товара для ухода'
        : 'Что вас беспокоит?';

    document.querySelector('#next-step').textContent = isStore
      ? 'В Telegram текст подставится сам. Для Instagram @Zoocentertashkent он скопируется при нажатии — дождитесь ответа о наличии перед поездкой.'
      : 'В Telegram текст подставится сам. Для Instagram @Zoocentertashkent он скопируется при нажатии — согласуйте удобное время приёма.';
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      if (message.textContent === text) copyStatus.textContent = successMsg;
      return true;
    } catch {
      if (message.textContent !== text) return false;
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
        return false;
      }
      selection.removeAllRanges();
      copyStatus.textContent = successMsg;
      return true;
    }
  }

  fields.addEventListener('input', updateRequest);
  fields.addEventListener('change', updateRequest);
  document.querySelectorAll('[data-service]').forEach(link => {
    link.addEventListener('click', () => {
      reason.value = link.dataset.service;
      updateRequest();
    });
  });

  document.querySelector('#copy-request').addEventListener('click', () => {
    copyText(message.textContent, 'Текст заявки скопирован');
  });

  instaLinks.forEach(link => {
    link.addEventListener('click', () => {
      copyText(message.textContent, 'Текст скопирован — вставьте его в Direct Instagram @Zoocentertashkent');
    });
  });

  updateRequest();
  window.addEventListener('pageshow', updateRequest);
})();
