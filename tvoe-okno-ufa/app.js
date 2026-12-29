'use strict';

const selection = document.querySelector('.selection');
const request = document.querySelector('#request');
const telegram = request.getAttribute('href');
const draft = document.querySelector('#draft');
const copy = document.querySelector('#copy');
const interior = document.querySelector('#interior');
const subjects = {
  room: 'Окна',
  parts: 'Комплектующие'
};

function listOf(items) {
  if (items.length < 2) return items.join('');
  return items.slice(0, -1).join(', ') + ' и ' + items[items.length - 1];
}

function messageFor(topic, windowType, extras) {
  const lines = ['Здравствуйте!'];
  if (topic === 'parts') {
    lines.push('Хочу подобрать комплектующие для окна.');
  } else {
    lines.push(windowType ? 'Планирую поставить ' + windowType + '.' : 'Нужна помощь с выбором окон.');
    lines.push('Подскажите, что можно подобрать?');
  }
  if (extras.length) {
    lines.push('Расскажите, пожалуйста, про ' + listOf(extras) + '.');
  }
  if (topic === 'parts') lines.push('Какие размеры или фото вам прислать?');
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function updateSelection() {
  const topic = selected('topic');
  const windowType = selected('window');
  const extras = Array.from(selection.querySelectorAll('[name="extra"]:checked'), input => input.value);
  const partsOnly = topic === 'parts';
  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#room-options').hidden = partsOnly;
  document.querySelector('#extra-title').textContent = partsOnly ? 'О чём спросить?' : 'Что ещё уточнить?';

  interior.parentElement.dataset.scene = partsOnly ? 'detail' : 'room';

  draft.textContent = messageFor(topic, windowType, extras);
  copy.textContent = 'Скопировать';
  request.href = telegram + '?text=' + encodeURIComponent(draft.textContent);
  request.querySelector('span').textContent = partsOnly ? 'Уточнить в Telegram' : 'Написать в Telegram';
}

selection.addEventListener('change', updateSelection);
document.querySelectorAll('[data-pick]').forEach(link => {
  link.addEventListener('click', () => {
    selection.querySelector('input[value="' + link.dataset.pick + '"]').checked = true;
    updateSelection();
  });
});
document.querySelector('.intro .action').addEventListener('click', () => {
  if (selected('topic') === 'parts') {
    selection.querySelector('input[value="room"]').checked = true;
    updateSelection();
  }
});
updateSelection();
selection.hidden = false;
window.addEventListener('pageshow', updateSelection);

if (navigator.clipboard && navigator.clipboard.writeText) {
  copy.hidden = false;
  copy.addEventListener('click', () => {
    const message = draft.textContent;
    navigator.clipboard.writeText(message).then(() => {
      if (draft.textContent === message) copy.textContent = 'Скопировано';
    }).catch(() => {
      copy.textContent = 'Выделите и скопируйте текст вручную';
    });
  });
}

const preview = document.querySelector('dialog');
if (typeof preview.showModal === 'function') {
  const photo = preview.querySelector('img');
  document.querySelectorAll('.zoom').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const source = button.parentElement.querySelector('img');
      photo.src = source.src;
      photo.alt = source.alt;
      preview.showModal();
    });
  });
  preview.addEventListener('click', event => {
    if (event.target === preview) preview.close();
  });
}
