'use strict';

const selection = document.querySelector('.selection');
const request = document.querySelector('#request');
const telegram = request.getAttribute('href');
const draft = document.querySelector('#draft');
const copy = document.querySelector('#copy');
const interior = document.querySelector('#interior');
const vista = document.querySelector('.vista');
const scenes = {
  room: { src: interior.getAttribute('src'), alt: interior.alt },
  panoramic: { src: vista.getAttribute('src'), alt: vista.alt },
  interior: { src: 'assets/windows-loggia.webp', alt: 'Светлый интерьер с белыми оконными рамами' }
};
const subjects = {
  room: 'Окна в комнату',
  blinds: 'Жалюзи',
  roller: 'Рулонные шторы',
  shutters: 'Рольставни'
};

function messageFor(topic, windowType) {
  const lines = ['Здравствуйте!'];
  if (topic === 'room') {
    lines.push(windowType ? 'Планирую поставить ' + windowType + ' в комнате.' : 'Нужна помощь с выбором окон для комнаты.');
    lines.push('Можно договориться о замере?');
  } else if (topic === 'blinds') {
    lines.push('Интересуют жалюзи.');
    lines.push('Подскажите, как лучше подобрать?');
  } else if (topic === 'roller') {
    lines.push('Интересуют рулонные шторы.');
    lines.push('Подскажите, как лучше подобрать?');
  } else {
    lines.push('Интересуют рольставни.');
    lines.push('Подскажите, как лучше подобрать?');
  }
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function updateSelection() {
  const topic = selected('topic');
  const windowType = selected('window');
  const windowsOnly = topic === 'room';
  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#room-options').hidden = !windowsOnly;

  let scene = 'interior';
  if (windowsOnly) scene = windowType === 'панорамные окна' ? 'panoramic' : 'room';
  interior.parentElement.dataset.scene = scene === 'interior' ? 'loggia' : scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  draft.textContent = messageFor(topic, windowType);
  copy.textContent = 'Скопировать';
  request.href = telegram + '?text=' + encodeURIComponent(draft.textContent);
  request.querySelector('span').textContent = windowsOnly ? 'Запросить замер в Telegram' : 'Написать в Telegram';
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
