'use strict';

const selection = document.querySelector('.selection');
const request = document.querySelector('#request');
const whatsapp = request.getAttribute('href');
const draft = document.querySelector('#draft');
const copy = document.querySelector('#copy');
const interior = document.querySelector('#interior');
const vista = document.querySelector('.vista');
const scenes = {
  flat: { src: interior.getAttribute('src'), alt: interior.alt },
  house: { src: vista.getAttribute('src'), alt: vista.alt },
  office: { src: 'assets/windows-loggia.webp', alt: 'Светлая комната с белыми оконными рамами' }
};
const subjects = {
  flat: 'Окна в квартиру',
  house: 'Окна в дом',
  office: 'Окна в офис'
};
const places = {
  flat: 'для квартиры',
  house: 'для дома',
  office: 'для офиса'
};

function messageFor(topic, task, count, extras) {
  const lines = ['Здравствуйте!'];
  lines.push('Интересуют окна ' + places[topic] + '.');
  lines.push(task || 'Нужна помощь с выбором.');
  if (count) lines.push('Всего нужно ' + count + '.');
  if (extras.length) lines.push('Могу прислать ' + extras.join(' и ') + '.');
  lines.push('Подскажите, какие варианты есть?');
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function updateSelection() {
  const topic = selected('topic');
  const extras = Array.from(selection.querySelectorAll('[name="extra"]:checked'), input => input.value);
  document.querySelector('#subject').textContent = subjects[topic];

  interior.parentElement.dataset.scene = topic;
  if (interior.getAttribute('src') !== scenes[topic].src) {
    interior.src = scenes[topic].src;
    interior.alt = scenes[topic].alt;
  }

  draft.textContent = messageFor(topic, selected('task'), selected('count'), extras);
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
