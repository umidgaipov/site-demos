const dialog = document.querySelector('dialog');
const topic = document.querySelector('#topic');
const message = document.querySelector('#message');
const hint = document.querySelector('#hint');
const copyButton = document.querySelector('#copy');
const statusLine = document.querySelector('#status');
const waLink = document.querySelector('#wa-link');
const waBase = waLink.getAttribute('href');
const vkLink = document.querySelector('#vk-link');

const drafts = {
  general: {
    text: 'Здравствуйте! Я из Магнитогорска. Хочу проконсультироваться по окнам и остеклению. Какие фотографии и размеры вам прислать?',
    hint: 'Можно добавить свой вопрос или выбрать тему выше.'
  },
  balcony: {
    text: 'Здравствуйте! Интересует остекление балкона в Магнитогорске. Что нужно измерить, чтобы обсудить варианты и стоимость?',
    hint: 'Уточните, балкон у вас или лоджия, есть ли сейчас остекление и для чего хотите использовать это пространство.'
  },
  repair: {
    text: 'Здравствуйте! Интересует ремонт фурнитуры, жалюзи или рулонные шторы в Магнитогорске. Подскажите, какие данные нужны для расчёта?',
    hint: 'Опишите задачу и приложите фото створки или проёма с примерными размерами.'
  },
  new: {
    text: 'Здравствуйте! Хочу заказать окна или двери ПВХ, либо алюминиевые конструкции в Магнитогорске. Какие данные нужны, чтобы узнать стоимость?',
    hint: 'Добавьте количество проёмов и примерные размеры, если они известны.'
  }
};

const instructions = 'В WhatsApp текст подставится сам. Для ВКонтакте скопируйте текст кнопкой выше и вставьте в переписку.';
let revision = 0;

function updateWaLink() {
  const text = message.value.trim();
  const url = new URL(waBase);
  url.search = text ? '?text=' + encodeURIComponent(text) : '';
  waLink.href = url.href;
}

function resetCopy() {
  revision += 1;
  copyButton.textContent = 'Скопировать текст';
  statusLine.textContent = instructions;
  updateWaLink();
}

function showDraft() {
  const draft = drafts[topic.value];
  message.value = draft.text;
  hint.textContent = draft.hint;
  resetCopy();
}

if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('[data-topic]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      topic.value = link.dataset.topic;
      showDraft();
      dialog.showModal();
      topic.focus();
    });
  });
}

dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
topic.addEventListener('change', showDraft);
message.addEventListener('input', () => {
  drafts[topic.value].text = message.value;
  resetCopy();
});

async function copyMessage(onSuccessText) {
  const text = message.value.trim();
  if (!text) {
    statusLine.textContent = 'Сначала напишите свой вопрос.';
    message.focus();
    return;
  }
  const current = ++revision;
  try {
    await navigator.clipboard.writeText(text);
    if (current !== revision) return;
    copyButton.textContent = 'Текст скопирован';
    statusLine.textContent = onSuccessText;
  } catch {
    if (current !== revision) return;
    message.focus();
    message.select();
    statusLine.textContent = 'Не удалось скопировать автоматически. Скопируйте выделенный текст вручную и вставьте его в сообщение.';
  }
}

copyButton.addEventListener('click', () => {
  copyMessage('Откройте WhatsApp или ВКонтакте, вставьте текст и отправьте сообщение. Фото можно прикрепить там же.');
});

if (vkLink) {
  vkLink.addEventListener('click', () => {
    const text = message.value.trim();
    if (text && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        copyButton.textContent = 'Текст скопирован';
        statusLine.textContent = 'Текст скопирован. Вставьте его в сообщение ВКонтакте.';
      }).catch(() => {});
    }
  });
}
