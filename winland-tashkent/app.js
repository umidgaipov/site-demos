'use strict';

const selection = document.querySelector('.selection');
const request = document.querySelector('#request');
const instagram = request.getAttribute('href');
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
  loggia: 'Остекление лоджии'
};

function messageFor(topic, windowType, glass, scope) {
  const lines = ['Здравствуйте!'];
  if (topic === 'room') {
    lines.push(windowType ? 'Планирую поставить ' + windowType + ' в комнате.' : 'Нужна помощь с выбором окон для комнаты.');
  } else {
    const place = topic === 'balcony' ? 'балкон' : 'лоджию';
    lines.push('Хочу остеклить ' + place + '.');
    lines.push(glass ? 'Рассматриваю ' + glass + ' остекление.' : 'Подскажите, какой тип остекления выбрать.');
  }
  if (scope) {
    lines.push('Объём: ' + scope + '.');
  }
  lines.push('Можно уточнить варианты и договориться о замере?');
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function copyDraft(silent) {
  const message = draft.textContent;
  if (!navigator.clipboard || !navigator.clipboard.writeText) {
    if (!silent) copy.textContent = 'Выделите и скопируйте текст вручную';
    return;
  }
  navigator.clipboard.writeText(message).then(() => {
    if (draft.textContent === message) copy.textContent = 'Скопировано';
  }).catch(() => {
    if (!silent) copy.textContent = 'Выделите и скопируйте текст вручную';
  });
}

function updateSelection() {
  const topic = selected('topic');
  const windowType = selected('window');
  const scope = selected('scope');
  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#room-options').hidden = topic !== 'room';
  document.querySelector('#glass-options').hidden = topic !== 'balcony' && topic !== 'loggia';

  let scene = 'loggia';
  if (topic === 'room') scene = windowType === 'панорамные окна' ? 'panoramic' : 'room';
  interior.parentElement.dataset.scene = scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  draft.textContent = messageFor(topic, windowType, selected('glass'), scope);
  copy.textContent = 'Скопировать';
}

selection.addEventListener('change', updateSelection);
document.querySelectorAll('[data-pick]').forEach(link => {
  link.addEventListener('click', () => {
    selection.querySelector('input[value="' + link.dataset.pick + '"]').checked = true;
    updateSelection();
  });
});
document.querySelectorAll('a[href="' + instagram + '"]').forEach(link => {
  link.addEventListener('click', () => copyDraft(link !== request));
});
updateSelection();
selection.hidden = false;
window.addEventListener('pageshow', updateSelection);

if (navigator.clipboard && navigator.clipboard.writeText) {
  copy.hidden = false;
  copy.addEventListener('click', () => copyDraft(false));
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
