'use strict';

const selection = document.querySelector('.selection');
const request = document.querySelector('#request');
const telegram = 'https://t.me/lipetskieokna';
const draft = document.querySelector('#draft');
const copy = document.querySelector('#copy');
const interior = document.querySelector('#interior');
const vista = document.querySelector('.vista');
const scenes = {
  room: { src: interior.getAttribute('src'), alt: interior.alt },
  panoramic: { src: vista.getAttribute('src'), alt: vista.alt },
  loggia: { src: 'assets/windows-loggia.webp', alt: 'Светлая лоджия с белыми оконными рамами' }
};
const subjects = {
  room: 'Окна в комнату',
  balcony: 'Остекление балкона',
  loggia: 'Остекление лоджии',
  parts: 'Жалюзи, шторы и сетки'
};

function messageFor(topic, windowType, glass, extras) {
  const lines = ['Здравствуйте!'];
  if (topic === 'parts') {
    lines.push('Хочу подобрать жалюзи, рулонные шторы или москитные сетки.');
  } else {
    if (topic === 'room') {
      lines.push(windowType ? 'Планирую поставить ' + windowType + ' в комнате.' : 'Нужна помощь с выбором окон в Липецке.');
    } else {
      const place = topic === 'balcony' ? 'балкон' : 'лоджию';
      lines.push('Интересует ' + (glass || 'остекление') + ' (' + place + ').');
    }
    lines.push('Можно договориться о замере?');
  }
  if (extras.length) {
    lines.push('Также интересуют: ' + extras.join(', ') + '.');
  }
  if (topic === 'parts') lines.push('Какие размеры нужно сообщить?');
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function copyMessage() {
  const message = draft.textContent;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(message).then(() => {
      if (draft.textContent === message) copy.textContent = 'Скопировано';
    }).catch(() => {
      copy.textContent = 'Выделите и скопируйте текст вручную';
    });
  }
}

function updateSelection() {
  const topic = selected('topic');
  const windowType = selected('window');
  const extras = Array.from(selection.querySelectorAll('[name="extra"]:checked'), input => input.value);
  const partsOnly = topic === 'parts';
  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#room-options').hidden = topic !== 'room';
  document.querySelector('#glass-options').hidden = topic !== 'balcony' && topic !== 'loggia';
  document.querySelector('#extra-title').textContent = partsOnly ? 'Что именно нужно?' : 'Что ещё учесть при замере?';

  let scene = 'loggia';
  if (topic === 'room') scene = windowType === 'алюминиевые окна' ? 'panoramic' : 'room';
  if (partsOnly) scene = 'room';
  interior.parentElement.dataset.scene = partsOnly ? 'detail' : scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  draft.textContent = messageFor(topic, windowType, selected('glass'), extras);
  copy.textContent = 'Скопировать текст';
  request.href = telegram;
  request.querySelector('span').textContent = partsOnly ? 'Открыть Telegram-канал' : 'Скопировать и открыть Telegram';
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
request.addEventListener('click', copyMessage);
updateSelection();
selection.hidden = false;
window.addEventListener('pageshow', updateSelection);

if (navigator.clipboard && navigator.clipboard.writeText) {
  copy.hidden = false;
  copy.addEventListener('click', copyMessage);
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
