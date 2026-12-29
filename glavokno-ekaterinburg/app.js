'use strict';

const selection = document.querySelector('.selection');
const request = document.querySelector('#request');
const whatsapp = request.getAttribute('href');
const draft = document.querySelector('#draft');
const copy = document.querySelector('#copy');
const interior = document.querySelector('#interior');
const exampleZoom = interior.parentElement.querySelector('.zoom');
const vista = document.querySelector('.vista');
const scenes = {
  room: { src: interior.getAttribute('src'), alt: interior.alt, label: 'Пример интерьера' },
  panoramic: { src: vista.getAttribute('src'), alt: vista.alt, label: 'Панорамные окна' },
  stained: { src: 'assets/windows-loggia.webp', alt: 'Угловое многосекционное остекление в светлом помещении', label: 'Пример остекления' },
  doors: { src: vista.getAttribute('src'), alt: vista.alt, label: 'Пример остекления' }
};
const subjects = {
  windows: 'Окна',
  stained: 'Изготовление витражей',
  doors: 'Автоматические двери и ворота'
};

function messageFor(topic, windowType, place, doorType) {
  const lines = ['Здравствуйте!'];
  if (topic === 'windows') {
    lines.push(windowType ? 'Интересуют ' + windowType + '.' : 'Нужна консультация по выбору окон.');
  } else if (topic === 'stained') {
    lines.push(place ? 'Интересует изготовление витражей ' + place + '.' : 'Интересует изготовление витражей, нужна консультация.');
  } else {
    lines.push(doorType ? 'Интересуют ' + doorType + '.' : 'Нужна консультация по автоматическим дверям и воротам.');
  }
  lines.push('Подскажите, как обсудить задачу и уточнить детали?');
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function updateSelection() {
  const topic = selected('topic');
  const windowType = selected('window');
  const place = selected('place');
  const doorType = selected('door');
  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#window-options').hidden = topic !== 'windows';
  document.querySelector('#stained-options').hidden = topic !== 'stained';
  document.querySelector('#doors-options').hidden = topic !== 'doors';

  let scene = 'room';
  if (topic === 'windows') scene = windowType === 'панорамные окна' ? 'panoramic' : 'room';
  if (topic === 'stained') scene = 'stained';
  if (topic === 'doors') scene = 'doors';
  interior.parentElement.dataset.scene = scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }
  exampleZoom.querySelector('span').textContent = scenes[scene].label;
  exampleZoom.setAttribute('aria-label', 'Увеличить: ' + scenes[scene].label.toLowerCase());

  draft.textContent = messageFor(topic, windowType, place, doorType);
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
