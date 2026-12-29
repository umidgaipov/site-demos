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
  room: 'Окна',
  balcony: 'Остекление балкона',
  loggia: 'Остекление лоджии',
  doors: 'Двери'
};

function messageFor(topic, place, glass, door, extras) {
  const lines = ['Здравствуйте!'];
  if (topic === 'doors') {
    lines.push(door || 'Нужна помощь с выбором дверей.');
  } else if (topic === 'room') {
    lines.push(place ? 'Нужны окна ' + place + '.' : 'Нужна помощь с выбором окон.');
  } else {
    lines.push('Хочу остеклить ' + (topic === 'balcony' ? 'балкон' : 'лоджию') + '.');
    lines.push(glass || 'Нужен совет по остеклению.');
  }
  if (extras.length) {
    lines.push('Могу прислать ' + extras.join(' и ') + '.');
  }
  lines.push('Подскажите, какие варианты есть?');
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function updateSelection() {
  const topic = selected('topic');
  const place = selected('window');
  const extras = Array.from(selection.querySelectorAll('[name="extra"]:checked'), input => input.value);
  const doors = topic === 'doors';
  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#room-options').hidden = topic !== 'room';
  document.querySelector('#glass-options').hidden = topic !== 'balcony' && topic !== 'loggia';
  document.querySelector('#door-options').hidden = !doors;

  let scene = 'loggia';
  if (topic === 'room') scene = place === 'в частный дом' ? 'panoramic' : 'room';
  if (doors) scene = 'panoramic';
  interior.parentElement.dataset.scene = doors ? 'doors' : scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  draft.textContent = messageFor(topic, place, selected('glass'), selected('door'), extras);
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
