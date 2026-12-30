'use strict';

const questions = {
  price: 'Сколько стоит обучение и что входит в стоимость?',
  timing: 'Когда начинается набор и в какое время проходят занятия?',
  theory: 'Как проходят занятия по теории? Разбираете ли вы ситуации на перекрёстках?',
  practice: 'Где и как проходит первое занятие по вождению?',
  signup: 'Как записаться и какие документы понадобятся?'
};

const topics = document.querySelector('#topics');
const choices = [...topics.querySelectorAll('input')];
const draft = document.querySelector('#draft');
const message = document.querySelector('#message');
const instagram = document.querySelector('#instagram');
const copyButton = document.querySelector('#copy-message');
const statusLine = document.querySelector('#status');
const initialStatus = statusLine.textContent;
let edited = false;
let topicsTouched = false;
let manualCopy = false;

function resetCopyState() {
  manualCopy = false;
  statusLine.textContent = initialStatus;
}

function buildDraft() {
  const selected = choices.filter(choice => choice.checked);
  message.value = selected.length
    ? ['Здравствуйте! Хочу узнать об обучении в Ташкентской автошколе.', ...selected.map(choice => questions[choice.value])].join('\n')
    : '';
  resetCopyState();
}

function changeTopic(choice) {
  if (!edited) {
    buildDraft();
    return;
  }

  // При ручной правке убираем только целую, не изменённую пользователем строку.
  const question = questions[choice.value];
  const lines = message.value ? message.value.split('\n') : [];
  if (choice.checked && !lines.includes(question)) lines.push(question);
  message.value = (choice.checked ? lines : lines.filter(line => line !== question)).join('\n');
  resetCopyState();
}

choices.forEach(choice => {
  choice.addEventListener('change', () => {
    topicsTouched = true;
    changeTopic(choice);
  });
});

document.querySelectorAll('[data-topic]').forEach(link => {
  link.addEventListener('click', () => {
    const selected = choices.find(choice => choice.value === link.dataset.topic);
    if (!topicsTouched && !edited) {
      choices.forEach(choice => { choice.checked = choice === selected; });
      buildDraft();
    } else if (!selected.checked) {
      selected.checked = true;
      changeTopic(selected);
    }
    topicsTouched = true;
  });
});

message.addEventListener('input', () => {
  edited = true;
  resetCopyState();
});

async function copyMessage(openProfile) {
  const text = message.value.trim();
  if (!text) {
    message.focus();
    statusLine.textContent = 'Сначала напишите вопрос или выберите тему.';
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
  } catch {
    message.focus();
    message.select();
    manualCopy = true;
    statusLine.textContent = 'Скопируйте выделенный текст вручную. Затем нажмите «В Instagram».';
    return;
  }

  statusLine.textContent = 'Текст скопирован. Вставьте его в переписку.';
  if (openProfile) window.location.assign(instagram.href);
}

copyButton.addEventListener('click', () => copyMessage(false));
instagram.addEventListener('click', event => {
  if (manualCopy || !message.value.trim()) return;
  event.preventDefault();
  copyMessage(true);
});

buildDraft();
topics.hidden = false;
draft.hidden = false;
