const dialog = document.querySelector('dialog');
const topic = document.querySelector('#topic');
const message = document.querySelector('#message');
const hint = document.querySelector('#hint');
const copyButton = document.querySelector('#copy');
const statusLine = document.querySelector('#status');
const tgLink = document.querySelector('#tg-link');

const TG_BASE = 'https://t.me/Nikolay5466';

const drafts = {
  general: {
    text: 'Здравствуйте! Я из Барнаула. Хочу проконсультироваться по окнам, ремонту или остеклению. Какие фотографии и размеры вам прислать?',
    hint: 'Можно добавить свой вопрос или выбрать нужную тему выше.'
  },
  repair: {
    text: 'Здравствуйте! Нужен ремонт и регулировка окон в Барнауле. Подскажите, какие фото прислать для оценки работы?',
    hint: 'Опишите задачу: регулировка створки, продувание или замена комплектующих.'
  },
  windows: {
    text: 'Здравствуйте! Интересуют окна или москитные сетки в Барнауле. Какие данные нужны, чтобы обсудить варианты?',
    hint: 'Укажите примерные размеры проёма и количество створок или сеток.'
  },
  balcony: {
    text: 'Здравствуйте! Интересует остекление балкона или лоджии в Барнауле. Что нужно измерить для расчёта?',
    hint: 'Уточните, балкон у вас или лоджия.'
  }
};

const instructions = 'Скопируйте текст и вставьте его в сообщение в Telegram.';
let revision = 0;

function resetCopy() {
  revision += 1;
  copyButton.textContent = 'Скопировать текст';
  statusLine.textContent = instructions;
  tgLink.href = TG_BASE;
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
    statusLine.textContent = 'Откройте Telegram, вставьте текст и отправьте сообщение. Фото можно прикрепить там же.';
  } catch {
    if (current !== revision) return;
    message.focus();
    message.select();
    statusLine.textContent = 'Не удалось скопировать автоматически. Скопируйте выделенный текст вручную и вставьте его в Telegram.';
  }
});

tgLink.addEventListener('click', () => {
  const text = message.value.trim();
  if (text && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
});
