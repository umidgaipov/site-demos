'use strict';

const selection = document.querySelector('.selection');
const request = document.querySelector('#request');
const telegram = request.getAttribute('href');
const requestWa = document.querySelector('#request-wa');
const whatsapp = requestWa.getAttribute('href');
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
  parts: 'Комплектующие'
};

function messageFor(topic, windowType, glass, extras) {
  const lines = ['Здравствуйте!'];
  if (topic === 'parts') {
    lines.push('Хочу подобрать комплектующие для окна.');
  } else {
    if (topic === 'room') {
      lines.push(windowType ? 'Планирую поставить ' + windowType + ' в комнате.' : 'Нужна помощь с выбором окон для комнаты.');
    } else {
      const place = topic === 'balcony' ? 'балкон' : 'лоджию';
      lines.push('Хочу остеклить ' + place + '.');
      lines.push(glass ? 'Рассматриваю ' + glass + ' остекление.' : 'Подскажите, какой тип остекления выбрать.');
    }
    lines.push('Можно договориться о замере?');
  }
  if (extras.length) {
    lines.push('Есть ли у вас ' + extras.join(' и ') + '?');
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
  document.querySelector('#room-options').hidden = topic !== 'room';
  document.querySelector('#glass-options').hidden = topic !== 'balcony' && topic !== 'loggia';
  document.querySelector('#extra-title').textContent = partsOnly ? 'О чём спросить?' : 'Что ещё учесть при замере?';

  let scene = 'loggia';
  if (topic === 'room') scene = windowType === 'панорамные окна' ? 'panoramic' : 'room';
  if (partsOnly) scene = 'room';
  interior.parentElement.dataset.scene = partsOnly ? 'detail' : scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  draft.textContent = messageFor(topic, windowType, selected('glass'), extras);
  copy.textContent = 'Скопировать';
  const text = '?text=' + encodeURIComponent(draft.textContent);
  const verb = partsOnly ? 'Уточнить' : 'Запросить замер';
  request.href = telegram + text;
  request.querySelector('span').textContent = verb + ' в Telegram';
  requestWa.href = whatsapp + text;
  requestWa.querySelector('span').textContent = verb + ' в WhatsApp';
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
