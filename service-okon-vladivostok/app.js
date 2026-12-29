'use strict';

const selection = document.querySelector('.selection');
const requestTg = document.querySelector('#request-tg');
const requestWa = document.querySelector('#request-wa');
const telegram = requestTg.getAttribute('href');
const whatsapp = requestWa.getAttribute('href');
const draft = document.querySelector('#draft');
const copy = document.querySelector('#copy');
const interior = document.querySelector('#interior');
const scenes = {
  room: { src: interior.getAttribute('src'), alt: interior.alt },
  detail: { src: interior.getAttribute('src'), alt: 'Фурнитура и рама белого окна в комнате' },
  frames: { src: 'assets/windows-loggia.webp', alt: 'Оконные створки с ручками в светлой комнате' }
};
const subjects = {
  repair: 'Ремонт окон',
  parts: 'Комплектующие для окон',
  screen: 'Москитные сетки'
};
const extraTitles = {
  repair: 'Что ещё уточнить?',
  parts: 'Что приложить или уточнить?',
  screen: 'Что ещё учесть?'
};

function messageFor(topic, issue, part, screenNeed, extras) {
  const lines = ['Здравствуйте!'];
  if (topic === 'repair') {
    lines.push(issue ? 'Обращаюсь по ремонту окна: ' + issue + '.' : 'Нужен ремонт окна, хотелось бы уточнить по диагностике.');
  } else if (topic === 'parts') {
    lines.push(part ? 'Ищу комплектующие для окон: ' + part + '.' : 'Нужна помощь с подбором комплектующих для окон.');
  } else {
    lines.push(screenNeed ? 'Интересует ' + screenNeed + '.' : 'Нужна консультация по москитной сетке.');
  }
  if (extras.length) {
    lines.push('Дополнительно: ' + extras.join(', ') + '.');
  }
  lines.push(topic === 'repair' ? 'Как лучше передать детали и договориться о визите?' : 'Какие размеры или фото вам прислать?');
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function updateSelection() {
  const topic = selected('topic');
  const issue = selected('issue');
  const part = selected('part');
  const screenNeed = selected('screen');
  const extras = Array.from(selection.querySelectorAll('[name="extra"]:checked'), input => input.value);

  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#repair-options').hidden = topic !== 'repair';
  document.querySelector('#parts-options').hidden = topic !== 'parts';
  document.querySelector('#screen-options').hidden = topic !== 'screen';
  document.querySelector('#extra-title').textContent = extraTitles[topic];

  const scene = topic === 'parts' ? 'detail' : topic === 'screen' ? 'frames' : 'room';
  interior.parentElement.dataset.scene = scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
  }
  interior.alt = scenes[scene].alt;

  draft.textContent = messageFor(topic, issue, part, screenNeed, extras);
  copy.textContent = 'Скопировать';

  const query = '?text=' + encodeURIComponent(draft.textContent);
  requestTg.href = telegram + query;
  requestWa.href = whatsapp + query;
  requestTg.querySelector('span').textContent = topic === 'parts' ? 'Уточнить в Telegram' : 'Написать в Telegram';
  requestWa.querySelector('span').textContent = topic === 'parts' ? 'Уточнить в WhatsApp' : 'Написать в WhatsApp';
}

selection.addEventListener('change', updateSelection);
document.querySelectorAll('[data-pick]').forEach(link => {
  link.addEventListener('click', () => {
    selection.querySelector('input[value="' + link.dataset.pick + '"]').checked = true;
    updateSelection();
  });
});
document.querySelector('.intro .action').addEventListener('click', () => {
  updateSelection();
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
