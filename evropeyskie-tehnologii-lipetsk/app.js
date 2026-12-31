const dialog = document.querySelector('dialog');
const topic = document.querySelector('#topic');
const message = document.querySelector('#message');
const hint = document.querySelector('#hint');
const copyButton = document.querySelector('#copy');
const statusLine = document.querySelector('#status');

const drafts = {
  general: {
    text: 'Здравствуйте! Я из Липецка. Хочу проконсультироваться по окнам или остеклению. Какие фотографии и размеры вам прислать?',
    hint: 'Можно добавить свой вопрос или выбрать тему выше.'
  },
  balcony: {
    text: 'Здравствуйте! Интересует остекление балкона или лоджии в Липецке. Что нужно измерить, чтобы обсудить варианты?',
    hint: 'Уточните, балкон у вас или лоджия, нужно ли безрамное остекление и есть ли сейчас рамы.'
  },
  windows: {
    text: 'Здравствуйте! Интересуют окна, двери или перегородки в Липецке. Какие данные нужны для обсуждения заказа?',
    hint: 'Добавьте тип конструкции (окна, мансардные окна, двери, алюминиевые конструкции или межкомнатные перегородки) и примерные размеры.'
  },
  repair: {
    text: 'Здравствуйте! Нужен ремонт или обслуживание окна в Липецке. Подскажите, как лучше показать задачу?',
    hint: 'Опишите, что происходит со створкой или фурнитурой. Например, откуда дует или в какой момент заедает ручка.'
  }
};

const instructions = 'Скопируйте текст, откройте ВКонтакте или WhatsApp и вставьте его в сообщение.';
let revision = 0;

function resetCopy() {
  revision += 1;
  copyButton.textContent = 'Скопировать текст';
  statusLine.textContent = instructions;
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
    statusLine.textContent = 'Откройте ВКонтакте или WhatsApp, вставьте текст и отправьте сообщение. Фото можно прикрепить там же.';
  } catch {
    if (current !== revision) return;
    message.focus();
    message.select();
    statusLine.textContent = 'Не удалось скопировать автоматически. Скопируйте выделенный текст вручную и вставьте его в сообщение.';
  }
});
