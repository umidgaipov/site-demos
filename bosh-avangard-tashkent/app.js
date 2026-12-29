'use strict';

const loadPanel = document.querySelector('.load');
const choices = [...loadPanel.querySelectorAll('button')];
const vehicle = document.querySelector('#vehicle');
const issue = document.querySelector('#issue');
const preview = document.querySelector('#message');
const whatsapp = document.querySelector('#wa');
const whatsappBase = whatsapp.href;
const hint = document.querySelector('.hint');
const instructions = hint.textContent;
const manual = document.querySelector('#manual');

const conditions = {
  empty: 'Проблема заметна без груза.',
  full: 'Проблема заметна с грузом.',
  both: 'Проблема заметна и с грузом, и без него.'
};

function updateRequest() {
  const selected = choices.find(button => button.getAttribute('aria-pressed') === 'true');
  const mode = selected ? selected.dataset.mode : '';
  loadPanel.dataset.load = mode;
  const text = [
    'Здравствуйте! Хочу уточнить насчёт ремонта грузовика.',
    vehicle.value.trim() && 'Машина: ' + vehicle.value.trim(),
    issue.value.trim() && 'Что случилось: ' + issue.value.trim(),
    conditions[mode],
    'Подскажите, когда можно показать вам машину?'
  ].filter(Boolean).join('\n');

  preview.textContent = text;
  whatsapp.href = whatsappBase + '?text=' + encodeURIComponent(text);
  hint.textContent = instructions;
  manual.hidden = true;
}

choices.forEach(button => {
  button.addEventListener('click', () => {
    const active = button.getAttribute('aria-pressed') === 'true';
    choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button && !active)));
    updateRequest();
  });
});

[vehicle, issue].forEach(field => field.addEventListener('input', updateRequest));

function manualCopy(text) {
  manual.value = text;
  manual.hidden = false;
  manual.select();
  try {
    if (document.execCommand('copy')) {
      manual.hidden = true;
      return true;
    }
  } catch {
    // The selected text stays available when the browser blocks copying.
  }
  return false;
}

function copyRequest() {
  const text = preview.textContent;
  const done = () => {
    hint.textContent = 'Заявка скопирована. Вставьте её в чат и нажмите «Отправить».';
  };
  const fallback = () => {
    if (manualCopy(text)) {
      done();
    } else {
      hint.textContent = 'Автоматическое копирование недоступно. Скопируйте текст ниже и вставьте его в чат.';
    }
  };

  // Start copying in the click handler and let the original link open normally.
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, fallback);
  } else {
    fallback();
  }
}

document.querySelector('#tg').addEventListener('click', copyRequest);
document.querySelector('#ig').addEventListener('click', copyRequest);
window.addEventListener('pageshow', updateRequest);
updateRequest();
