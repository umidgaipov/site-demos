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
  loggia: { src: 'assets/windows-loggia.webp', alt: 'Светлое помещение с белыми оконными рамами' }
};
const topics = {
  repair: {
    subject: 'Ремонт окон',
    field: 'issue',
    intro: 'Нужен ремонт окна.',
    fallback: 'Можно проконсультироваться?',
    scene: 'room',
    action: 'Обсудить ремонт в WhatsApp'
  },
  windows: {
    subject: 'Окна',
    field: 'window',
    intro: 'Интересуют окна.',
    fallback: 'Подскажите, какие окна выбрать.',
    scene: 'panoramic',
    action: 'Обсудить окна в WhatsApp'
  },
  screen: {
    subject: 'Москитные сетки',
    field: 'count',
    intro: 'Интересуют москитные сетки.',
    fallback: 'Подскажите, какая сетка подойдёт.',
    scene: 'loggia',
    action: 'Обсудить сетки в WhatsApp'
  }
};

function messageFor(topic, extras) {
  const info = topics[topic];
  const lines = ['Здравствуйте!', info.intro, selected(info.field) || info.fallback];
  if (extras.length) {
    lines.push('Могу прислать ' + extras.join(' и ') + '.');
  }
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function updateSelection() {
  const topic = selected('topic');
  const info = topics[topic];
  const extras = Array.from(selection.querySelectorAll('[name="extra"]:checked'), input => input.value);
  document.querySelector('#subject').textContent = info.subject;
  Object.keys(topics).forEach(key => {
    document.querySelector('#' + key + '-options').hidden = key !== topic;
  });

  const scene = info.scene;
  interior.parentElement.dataset.scene = topic === 'repair' ? 'detail' : scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  draft.textContent = messageFor(topic, extras);
  copy.textContent = 'Скопировать';
  request.href = whatsapp + '?text=' + encodeURIComponent(draft.textContent);
  request.querySelector('span').textContent = info.action;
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
