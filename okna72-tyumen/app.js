'use strict';

const selection = document.querySelector('.selection');
const request = document.querySelector('#request');
const draft = document.querySelector('#draft');
const copy = document.querySelector('#copy');
const note = document.querySelector('#note');
const noteText = note.textContent;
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
  loggia: 'Остекление лоджии',
  aluminium: 'Алюминиевые конструкции'
};

function messageFor(topic, windowType, glass, work, extras) {
  const lines = ['Здравствуйте!'];
  if (topic === 'aluminium') {
    lines.push('Интересуют алюминиевые конструкции.');
    lines.push(work ? 'Планируется ' + work + '.' : 'Подскажите, какой вариант выбрать.');
  } else if (topic === 'room') {
    lines.push(windowType ? 'Планирую поставить ' + windowType + ' в комнате.' : 'Нужна помощь с выбором окон для комнаты.');
  } else {
    const place = topic === 'balcony' ? 'балкон' : 'лоджию';
    lines.push('Хочу остеклить ' + place + '.');
    lines.push(glass ? 'Рассматриваю ' + glass + ' остекление.' : 'Подскажите, какой тип остекления выбрать.');
  }
  lines.push('Можно договориться о замере?');
  if (extras.length) {
    lines.push('Есть ли у вас ' + extras.join(' и ') + '?');
  }
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function updateSelection() {
  const topic = selected('topic');
  const windowType = selected('window');
  const aluminium = topic === 'aluminium';
  const extras = aluminium ? [] : Array.from(selection.querySelectorAll('[name="extra"]:checked'), input => input.value);
  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#room-options').hidden = topic !== 'room';
  document.querySelector('#glass-options').hidden = topic !== 'balcony' && topic !== 'loggia';
  document.querySelector('#aluminium-options').hidden = !aluminium;
  document.querySelector('#extra-options').hidden = aluminium;

  let scene = 'loggia';
  if (topic === 'room') scene = windowType === 'панорамные окна' ? 'panoramic' : 'room';
  if (aluminium) scene = 'panoramic';
  interior.parentElement.dataset.scene = scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  draft.textContent = messageFor(topic, windowType, selected('glass'), selected('work'), extras);
  copy.textContent = 'Скопировать';
  note.textContent = noteText;
}

selection.addEventListener('change', updateSelection);
document.querySelectorAll('[data-pick]').forEach(link => {
  link.addEventListener('click', () => {
    selection.querySelector('input[value="' + link.dataset.pick + '"]').checked = true;
    updateSelection();
  });
});
document.querySelector('.intro .action').addEventListener('click', () => {
  if (selected('topic') === 'aluminium') {
    selection.querySelector('input[value="room"]').checked = true;
    updateSelection();
  }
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

// MAX не принимает готовый текст в ссылке: копируем его, ссылка открывается обычным переходом.
function showManualCopy() {
  request.parentElement.querySelector('details').open = true;
  note.textContent = 'Не удалось скопировать. Выделите текст сообщения выше и вставьте его в чат MAX.';
}

document.querySelectorAll('[data-max]').forEach(link => {
  link.addEventListener('click', () => {
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      showManualCopy();
      return;
    }
    navigator.clipboard.writeText(draft.textContent).then(() => {
      note.textContent = 'Текст скопирован. Вставьте его в чат MAX и отправьте.';
    }).catch(showManualCopy);
  });
});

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
