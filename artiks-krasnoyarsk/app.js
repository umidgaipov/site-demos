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
  loggia: { src: 'assets/windows-loggia.webp', alt: 'Светлая лоджия с белыми оконными рамами' },
  doors: { src: vista.getAttribute('src'), alt: 'Стеклянная дверь с тёмной рамой в светлой гостиной' }
};
const subjects = {
  room: 'Окна в комнату',
  balcony: 'Остекление балкона',
  loggia: 'Остекление лоджии',
  doors: 'Двери'
};

function messageFor(topic, windowType, glass, extras) {
  const lines = ['Здравствуйте!'];
  if (topic === 'doors') {
    lines.push('Хочу подобрать двери.');
  } else if (topic === 'room') {
    lines.push(windowType ? 'Планирую поставить ' + windowType + ' в комнате.' : 'Нужна помощь с выбором окон для комнаты.');
  } else {
    const place = topic === 'balcony' ? 'балкон' : 'лоджию';
    lines.push('Хочу остеклить ' + place + '.');
    lines.push(glass ? 'Рассматриваю ' + glass + ' остекление.' : 'Подскажите, какой тип остекления выбрать.');
  }
  if (extras.length) {
    lines.push('Заодно хочу обсудить ' + extras.join(' и ') + '.');
  }
  lines.push('Можно договориться о замере?');
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function updateSelection() {
  const topic = selected('topic');
  const windowType = selected('window');
  selection.querySelectorAll('[name="extra"]').forEach(input => {
    const skip = input.dataset.skip.split(' ').includes(topic);
    input.parentElement.hidden = skip;
    if (skip) input.checked = false;
  });
  const extras = Array.from(selection.querySelectorAll('[name="extra"]:checked'), input => input.value);
  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#room-options').hidden = topic !== 'room';
  document.querySelector('#glass-options').hidden = topic !== 'balcony' && topic !== 'loggia';

  let scene = 'loggia';
  if (topic === 'room') scene = windowType === 'панорамные окна' ? 'panoramic' : 'room';
  if (topic === 'doors') scene = 'doors';
  interior.parentElement.dataset.scene = scene;
  if (interior.getAttribute('src') !== scenes[scene].src) interior.src = scenes[scene].src;
  interior.alt = scenes[scene].alt;

  draft.textContent = messageFor(topic, windowType, selected('glass'), extras);
  copy.textContent = 'Скопировать';
  request.href = whatsapp + '?text=' + encodeURIComponent(draft.textContent);
}

selection.addEventListener('change', updateSelection);
document.querySelectorAll('[data-pick]').forEach(link => {
  link.addEventListener('click', () => {
    selection.querySelector('input[value="' + link.dataset.pick + '"]').checked = true;
    updateSelection();
  });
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
