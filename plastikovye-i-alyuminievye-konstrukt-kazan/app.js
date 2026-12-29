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
  aluminum: { src: 'assets/windows-loggia.webp', alt: 'Угловое остекление с белыми многосекционными рамами' }
};
const subjects = {
  windows: 'Окна',
  stained: 'Изготовление витражей',
  aluminum: 'Алюминиевые конструкции'
};

function messageFor(topic, windowType, stainedType, aluminumType, extras) {
  const lines = ['Здравствуйте!'];
  if (topic === 'windows') {
    lines.push(windowType ? 'Интересуют ' + windowType + '.' : 'Нужна помощь с выбором окон.');
  } else if (topic === 'stained') {
    lines.push(stainedType ? 'Интересует ' + stainedType + '.' : 'Интересует изготовление витражей.');
  } else {
    lines.push('Интересуют алюминиевые конструкции.');
    lines.push(aluminumType ? 'Рассматриваю ' + aluminumType + ' исполнение.' : 'Подскажите, какой вариант выбрать.');
  }
  if (extras.length) {
    lines.push('У меня есть ' + extras.join(' и ') + '.');
  }
  lines.push('Можно договориться о замере и расчёте?');
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function updateSelection() {
  const topic = selected('topic');
  const windowType = selected('window');
  const stainedType = selected('stained');
  const aluminumType = selected('aluminum');
  const extras = Array.from(selection.querySelectorAll('[name="extra"]:checked'), input => input.value);

  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#window-options').hidden = topic !== 'windows';
  document.querySelector('#stained-options').hidden = topic !== 'stained';
  document.querySelector('#aluminum-options').hidden = topic !== 'aluminum';

  let scene = 'room';
  if (topic === 'windows') scene = windowType === 'панорамные окна' ? 'panoramic' : 'room';
  if (topic === 'stained') scene = 'panoramic';
  if (topic === 'aluminum') scene = 'aluminum';
  interior.parentElement.dataset.scene = scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  draft.textContent = messageFor(topic, windowType, stainedType, aluminumType, extras);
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
