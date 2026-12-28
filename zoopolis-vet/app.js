(() => {
  'use strict';

  const services = {
    "exam": {
      "hello": "Здравствуйте! Хочу записать питомца на приём.",
      "ask": "Когда можно прийти?",
      "tipTitle": "Перед приёмом",
      "tip": "Вспомните, когда заметили первые изменения.",
      "placeholder": "Что вас беспокоит?",
      "step": "Проверьте текст и отправьте сообщение. Время приёма согласуйте с клиникой."
    },
    "vaccine": {
      "hello": "Здравствуйте! Хочу записать питомца на приём.",
      "ask": "Когда можно прийти?",
      "tipTitle": "Перед приёмом",
      "tip": "Если есть ветпаспорт, возьмите его с собой. Если нет, уточните даты прошлых прививок.",
      "placeholder": "Что вас беспокоит?",
      "step": "Проверьте текст и отправьте сообщение. Время приёма согласуйте с клиникой."
    },
    "pulse": {
      "hello": "Здравствуйте! Хочу записать питомца на приём.",
      "ask": "Когда можно прийти?",
      "tipTitle": "Перед приёмом",
      "tip": "Захватите результаты прошлых обследований. Подготовку уточните у врача заранее.",
      "placeholder": "Что вас беспокоит?",
      "step": "Проверьте текст и отправьте сообщение. Время приёма согласуйте с клиникой."
    },
    "home": {
      "hello": "Здравствуйте! Хочу вызвать ветеринарного врача на дом.",
      "ask": "Когда врач сможет приехать?",
      "tipTitle": "Перед выездом",
      "tip": "Укажите в комментарии район и что беспокоит питомца. Точный адрес сообщите клинике в переписке.",
      "placeholder": "Район и что случилось",
      "step": "Проверьте текст и отправьте сообщение. Дождитесь подтверждения выезда."
    },
    "pill": {
      "hello": "Здравствуйте! Хочу уточнить наличие препарата в ветаптеке.",
      "ask": "",
      "tipTitle": "Для ветаптеки",
      "tip": "Укажите название препарата и дозировку из назначения. Фото назначения можно приложить в переписке.",
      "placeholder": "Название препарата и дозировка",
      "step": "Проверьте текст и отправьте сообщение. Перед поездкой дождитесь ответа о наличии."
    },
    "shop": {
      "hello": "Здравствуйте! Хочу уточнить наличие товара в зоомагазине.",
      "ask": "",
      "tipTitle": "Для зоомагазина",
      "tip": "Напишите марку, размер или вес упаковки. Так проще проверить наличие.",
      "placeholder": "Что ищете: марка, размер, вес",
      "step": "Проверьте текст и отправьте сообщение. Перед поездкой дождитесь ответа о наличии."
    }
  };

  const fields = document.querySelector('.fields');
  const reason = document.querySelector('#reason');
  const petName = document.querySelector('#pet-name');
  const comment = document.querySelector('#comment');
  const message = document.querySelector('#message');
  const messengers = Array.from(document.querySelectorAll('[data-messenger]'),
    link => ({ link, base: link.getAttribute('href') }));
  const copyStatus = document.querySelector('#copy-status');
  const notice = document.querySelector('#notice');
  let redirect;
  let clearNotice;

  function updateRequest() {
    const pet = fields.querySelector('input[name="pet"]:checked').value;
    const service = services[reason.value];
    const name = petName.value.trim();
    const note = comment.value.trim();
    const lines = [
      service.hello,
      'Питомец: ' + pet.toLowerCase() + (name ? ', ' + name : ''),
      'Повод: ' + reason.options[reason.selectedIndex].textContent,
      note ? 'Комментарий: ' + note : '',
      service.ask
    ];
    const text = lines.filter(Boolean).join('\n');
    message.textContent = text;
    messengers.forEach(({ link, base }) => {
      link.href = base + '?text=' + encodeURIComponent(text);
    });
    copyStatus.textContent = '';
    document.querySelector('#tip-title').textContent = service.tipTitle;
    const travel = service.tipTitle !== 'Перед приёмом' ? ''
      : pet === 'Кошка' ? 'Подготовьте переноску со знакомой подстилкой. ' : 'Возьмите поводок для собаки. ';
    document.querySelector('#tip-text').textContent = travel + service.tip;
    comment.placeholder = service.placeholder;
    document.querySelector('#next-step').textContent = service.step;
  }

  async function copyRequest() {
    const text = message.textContent;
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(message);
      selection.removeAllRanges();
      selection.addRange(range);
      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch {
        // При запрете на копирование оставляем текст выделенным.
      }
      if (copied) selection.removeAllRanges();
      return copied;
    }
  }

  function inform(text, href) {
    clearTimeout(clearNotice);
    notice.textContent = text;
    if (href) {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = 'Открыть Instagram';
      notice.append(link);
    }
    clearNotice = setTimeout(() => { notice.textContent = ''; }, href ? 12000 : 4000);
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
    copyStatus.textContent = await copyRequest()
      ? 'Заявка скопирована'
      : 'Текст выделен. Выберите «Копировать» на устройстве.';
  });

  document.querySelectorAll('[data-instagram]').forEach(link => {
    link.addEventListener('click', async event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      clearTimeout(redirect);
      if (await copyRequest()) {
        inform('Заявка скопирована. Вставьте её в Директ Instagram.');
        redirect = setTimeout(() => window.location.assign(link.href), 1500);
      } else {
        message.scrollIntoView({ block: 'center' });
        inform('Скопируйте выделенный текст и вставьте его в Директ.', link.href);
      }
    });
  });

  updateRequest();
  window.addEventListener('pageshow', updateRequest);
})();
