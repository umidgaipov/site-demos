'use strict';

const selection = document.querySelector('.selection');
const request = document.querySelector('#request');
const whatsapp = request.getAttribute('href');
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
  stained: 'Изготовление витражей'
};

function messageFor(topic, windowType, glass, place) {
  const lines = ['Здравствуйте!'];
  if (topic === 'stained') {
    lines.push(place ? 'Интересует изготовление витражей ' + place + '.' : 'Интересует изготовление витражей.');
    lines.push('Какие размеры или фото вам прислать?');
  } else {
    if (topic === 'room') {
      lines.push(windowType ? 'Планирую поставить ' + windowType + ' в комнате.' : 'Нужна помощь с выбором окон для комнаты.');
    } else {
      const target = topic === 'balcony' ? 'балкон' : 'лоджию';
      lines.push('Хочу остеклить ' + target + '.');
      lines.push(glass ? 'Рассматриваю ' + glass + ' остекление.' : 'Подскажите, какой тип остекления выбрать.');
    }
    lines.push('Можно договориться о замере?');
  }
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function updateSelection() {
  const topic = selected('topic');
  const windowType = selected('window');
  const stainedOnly = topic === 'stained';
  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#room-options').hidden = topic !== 'room';
  document.querySelector('#glass-options').hidden = topic !== 'balcony' && topic !== 'loggia';
  document.querySelector('#stained-options').hidden = !stainedOnly;

  let scene = 'loggia';
  if (topic === 'room') scene = windowType === 'панорамные окна' ? 'panoramic' : 'room';
  if (stainedOnly) scene = 'panoramic';
  interior.parentElement.dataset.scene = scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  draft.textContent = messageFor(topic, windowType, selected('glass'), selected('place'));
  copy.textContent = 'Скопировать';
  request.href = whatsapp + '?text=' + encodeURIComponent(draft.textContent);
  request.querySelector('span').textContent = stainedOnly ? 'Уточнить в WhatsApp' : 'Запросить замер в WhatsApp';
}

selection.addEventListener('change', updateSelection);
document.querySelectorAll('[data-pick]').forEach(link => {
  link.addEventListener('click', () => {
    selection.querySelector('input[value="' + link.dataset.pick + '"]').checked = true;
    updateSelection();
  });
});
document.querySelector('.intro .action').addEventListener('click', () => {
  if (selected('topic') === 'stained') {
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
