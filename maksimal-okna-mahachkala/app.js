'use strict';

const selection = document.querySelector('.selection');
const request = document.querySelector('#request');
const whatsappBase = 'https://wa.me/79882044444';
const draft = document.querySelector('#draft');
const copy = document.querySelector('#copy');
const interior = document.querySelector('#interior');
const vista = document.querySelector('.vista');
const scenes = {
  room: { src: interior.getAttribute('src'), alt: interior.alt },
  panoramic: { src: vista.getAttribute('src'), alt: vista.alt },
  loggia: { src: 'assets/windows-loggia.webp', alt: 'Светлый интерьер с белыми оконными рамами и дверьми' }
};
const subjects = {
  windows: 'Пластиковые и алюминиевые окна',
  doors: 'Пластиковые и алюминиевые двери',
  aluminum: 'Алюминиевые конструкции',
  parts: 'Комплектующие для окон и дверей'
};

function messageFor(topic, material, extras) {
  const lines = ['Здравствуйте!'];
  if (topic === 'windows') {
    lines.push('Интересуют окна в Махачкале' + (material ? ' (' + material + ').' : '.'));
  } else if (topic === 'doors') {
    lines.push('Интересуют двери в Махачкале' + (material ? ' (' + material + ').' : '.'));
  } else if (topic === 'aluminum') {
    lines.push('Нужны алюминиевые конструкции в Махачкале.');
  } else {
    lines.push('Нужны комплектующие для окон и дверей.');
  }
  if (extras.length) {
    lines.push('Также интересует: ' + extras.join(', ') + '.');
  }
  lines.push('Подскажите, пожалуйста, как обсудить детали заказа?');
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
  const material = selected('material');
  const extras = Array.from(selection.querySelectorAll('[name="extra"]:checked'), input => input.value);
  const showMaterial = topic === 'windows' || topic === 'doors';
  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#material-options').hidden = !showMaterial;
  document.querySelector('#extra-title').textContent = topic === 'parts' ? 'Что уточнить по заказу?' : 'Что ещё нужно для заказа?';

  let scene = 'room';
  if (topic === 'windows' && material === 'алюминиевый профиль') scene = 'panoramic';
  if (topic === 'doors') scene = 'loggia';
  if (topic === 'aluminum') scene = 'panoramic';
  interior.parentElement.dataset.scene = topic === 'parts' ? 'detail' : scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  const text = messageFor(topic, showMaterial ? material : '', extras);
  draft.textContent = text;
  copy.textContent = 'Скопировать текст';
  request.href = whatsappBase + '?text=' + encodeURIComponent(text);
  request.querySelector('span').textContent = 'Написать в WhatsApp';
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
    selection.querySelector('input[value="windows"]').checked = true;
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
