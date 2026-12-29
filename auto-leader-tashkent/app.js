'use strict';

const topics = {
  buy: {
    opening: 'Здравствуйте! Хочу купить автомобиль. Какие машины сейчас есть в салоне?',
    questions: [
      ['Цена', 'Сколько они стоят?'],
      ['Пробег', 'Какой у них пробег?'],
      ['Осмотр', 'Когда можно приехать и посмотреть машины?']
    ]
  },
  sell: {
    opening: 'Здравствуйте! Хочу продать вам свой автомобиль. Что нужно сообщить о машине для оценки?',
    questions: [
      ['Фото', 'Какие фотографии понадобятся?'],
      ['Документы', 'Какие документы взять с собой?'],
      ['Осмотр', 'Как договориться об осмотре?']
    ]
  }
};

const modes = document.querySelectorAll('[data-mode]');
const questions = document.querySelectorAll('.questions button');
const message = document.getElementById('message');
const statusLine = document.getElementById('status');
const selected = { buy: new Set(), sell: new Set() };
let mode = 'buy';

function render() {
  const topic = topics[mode];
  const parts = [topic.opening];
  modes.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  });
  questions.forEach((button, index) => {
    const [title, phrase] = topic.questions[index];
    const active = selected[mode].has(index);
    button.textContent = title;
    button.setAttribute('aria-pressed', String(active));
    if (active) parts.push(phrase);
  });
  message.textContent = parts.join(' ');
  statusLine.textContent = '';
}

document.querySelectorAll('[data-route], [data-mode]').forEach(control => {
  control.addEventListener('click', () => {
    mode = control.dataset.route || control.dataset.mode;
    render();
  });
});

questions.forEach((button, index) => {
  button.addEventListener('click', () => {
    const items = selected[mode];
    if (items.has(index)) items.delete(index);
    else items.add(index);
    render();
  });
});

async function copyMessage() {
  const text = message.textContent;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    if (text !== message.textContent) return;
    const range = document.createRange();
    range.selectNodeContents(message);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try {
      if (!document.execCommand('copy')) throw new Error('copy unavailable');
    } catch {
      statusLine.textContent = 'Текст выделен. Скопируйте его вручную.';
      return;
    }
    selection.removeAllRanges();
  }
  if (text === message.textContent) statusLine.textContent = 'Текст скопирован.';
}

document.getElementById('copy').addEventListener('click', copyMessage);
// Keep the link's native navigation so the channel opens from the original click.
document.getElementById('channel').addEventListener('click', copyMessage);
render();
