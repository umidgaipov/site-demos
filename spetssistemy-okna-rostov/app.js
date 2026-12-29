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
const preview = document.querySelector('dialog');
const canPreview = typeof preview.showModal === 'function';
const scenes = {
  room: { src: interior.getAttribute('src'), alt: interior.alt },
  panoramic: { src: vista.getAttribute('src'), alt: vista.alt },
  loggia: { src: 'assets/windows-loggia.webp', alt: 'Светлая лоджия с белыми оконными рамами' }
};
const subjects = {
  room: 'Окна в комнату',
  aluminium: 'Алюминиевые конструкции',
  door: 'Автоматические двери',
  gate: 'Автоматические ворота'
};

function messageFor(topic, windowType, glass, extras) {
  const lines = ['Здравствуйте!'];
  if (topic === 'room') {
    lines.push(windowType ? 'Интересуют ' + windowType + ' в комнату.' : 'Нужна помощь с выбором окон для комнаты.');
  } else if (topic === 'aluminium') {
    lines.push('Интересуют алюминиевые конструкции.');
    lines.push(glass ? 'Рассматриваю ' + glass + ' исполнение.' : 'Подскажите, какое исполнение выбрать.');
  } else {
    lines.push('Интересуют автоматические ' + (topic === 'door' ? 'двери.' : 'ворота.'));
  }
  lines.push('Можно договориться о замере?');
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
  const windowType = selected('window');
  const extras = Array.from(selection.querySelectorAll('[name="extra"]:checked'), input => input.value);
  const schematic = topic === 'door' || topic === 'gate';
  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#room-options').hidden = topic !== 'room';
  document.querySelector('#glass-options').hidden = topic !== 'aluminium';

  let scene = 'loggia';
  if (topic === 'room') scene = windowType === 'панорамные окна' ? 'panoramic' : 'room';
  interior.parentElement.dataset.scene = schematic ? 'scheme' : scene;
  interior.hidden = schematic;
  interior.parentElement.querySelector('.zoom').hidden = schematic || !canPreview;
  interior.parentElement.querySelectorAll('.scheme').forEach(scheme => {
    scheme.toggleAttribute('hidden', scheme.dataset.for !== topic);
  });
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  draft.textContent = messageFor(topic, windowType, selected('glass'), extras);
  copy.textContent = 'Скопировать';
  request.href = telegram + '?text=' + encodeURIComponent(draft.textContent);
  requestWa.href = whatsapp + '?text=' + encodeURIComponent(draft.textContent);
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

if (canPreview) {
  const photo = preview.querySelector('img');
  document.querySelectorAll('.zoom').forEach(button => {
    button.hidden = button.parentElement.dataset.scene === 'scheme';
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
