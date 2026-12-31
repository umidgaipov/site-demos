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
    text: 'Здравствуйте! Я из Улан-Удэ. Хочу проконсультироваться по окнам. Какие фотографии и размеры вам прислать?',
    hint: 'Можно добавить свой вопрос или выбрать тему выше.'
  },
  balcony: {
    text: 'Здравствуйте! Интересует остекление в Улан-Удэ. Что нужно измерить, чтобы обсудить варианты и стоимость?',
    hint: 'Уточните, балкон у вас или лоджия, есть ли сейчас остекление и для чего хотите использовать это пространство.'
  },
  repair: {
    text: 'Здравствуйте! Нужен ремонт окна в Улан-Удэ. Подскажите, что можно сделать и от чего зависит стоимость?',
    hint: 'Опишите, что происходит со створкой. Например, откуда дует или в какой момент заедает ручка.'
  },
  new: {
    text: 'Здравствуйте! Хочу заказать новые окна в Улан-Удэ. Какие данные нужны, чтобы узнать стоимость?',
    hint: 'Добавьте количество окон и примерные размеры, если они известны.'
  }
};

const instructions = 'Нажмите «Открыть WhatsApp» — сообщение подставится само, либо скопируйте текст выше.';
let revision = 0;

function syncWaLink() {
  const text = message.value.trim();
  waLink.href = text ? waBase + '?text=' + encodeURIComponent(text) : waBase;
}

function resetCopy() {
  revision += 1;
  copyButton.textContent = 'Скопировать текст';
  statusLine.textContent = instructions;
  syncWaLink();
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
