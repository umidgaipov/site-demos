const dialog = document.querySelector('dialog');
const topic = document.querySelector('#topic');
const message = document.querySelector('#message');
const hint = document.querySelector('#hint');
const copyButton = document.querySelector('#copy');
const statusLine = document.querySelector('#status');
const waLink = document.querySelector('#wa-link');
const waBase = waLink.getAttribute('href');

const drafts = {
  general: {
    text: 'Здравствуйте! Я из Астрахани. Хочу проконсультироваться по окнам и остеклению. Какие фотографии и размеры вам прислать?',
    hint: 'Можно добавить свой вопрос или выбрать тему выше.'
  },
  balcony: {
    text: 'Здравствуйте! Интересует остекление в Астрахани. Что нужно измерить, чтобы обсудить варианты и стоимость?',
    hint: 'Уточните, балкон у вас или лоджия, есть ли сейчас остекление и для чего хотите использовать это пространство.'
  },
  doors: {
    text: 'Здравствуйте! Интересуют входные двери, рольставни или жалюзи в Астрахани. Подскажите, какие данные нужны для расчёта?',
    hint: 'Опишите, что именно планируете поставить, и приложите примерные размеры проёма.'
  },
  new: {
    text: 'Здравствуйте! Хочу заказать новые пластиковые или алюминиевые окна в Астрахани. Какие данные нужны, чтобы узнать стоимость?',
    hint: 'Добавьте количество окон и примерные размеры, если они известны.'
  }
};

const instructions = 'В WhatsApp текст подставится сам. При желании его можно скопировать выше.';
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

copyButton.addEventListener('click', async () => {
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
    statusLine.textContent = 'Откройте WhatsApp, вставьте текст и отправьте сообщение. Фото можно прикрепить там же.';
  } catch {
    if (current !== revision) return;
    message.focus();
    message.select();
    statusLine.textContent = 'Не удалось скопировать автоматически. Скопируйте выделенный текст вручную и вставьте его в сообщение.';
  }
});
