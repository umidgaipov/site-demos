'use strict';

const selection = document.querySelector('.selection');
const request = document.querySelector('#request');
const draft = document.querySelector('#draft');
const copy = document.querySelector('#copy');
const copyNote = document.querySelector('#copy-note');
const interior = document.querySelector('#interior');
const vista = document.querySelector('.vista');
const scenes = {
  room: { src: interior.getAttribute('src'), alt: interior.alt },
  panoramic: { src: vista.getAttribute('src'), alt: vista.alt },
  loggia: { src: 'assets/windows-loggia.webp', alt: 'Светлая комната с белыми оконными рамами' }
};
const subjects = {
  room: 'Окна ПВХ в комнату',
  alum: 'Алюминиевые окна',
  balcony: 'Остекление и отделка балконов'
};

function messageFor(topic, windowType, alum, balcony) {
  const lines = ['Здравствуйте!'];
  if (topic === 'balcony') {
    lines.push(balcony || 'Нужна помощь с выбором остекления и отделки балкона или лоджии.');
    lines.push('Какие размеры или фото вам прислать?');
  } else if (topic === 'alum') {
    lines.push(alum || 'Нужна консультация по алюминиевым окнам.');
  } else {
    lines.push(windowType ? 'Планирую поставить ' + windowType + ' в комнате.' : 'Нужна помощь с выбором окон ПВХ для комнаты.');
  }
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function copyDraft(showNote) {
  const message = draft.textContent;
  if (!navigator.clipboard || !navigator.clipboard.writeText) {
    if (showNote && copyNote) {
      copyNote.textContent = 'Откройте «Текст сообщения» выше и скопируйте заявку вручную.';
    }
    return;
  }
  navigator.clipboard.writeText(message).then(() => {
    if (draft.textContent === message) {
      copy.textContent = 'Скопировано';
      if (showNote && copyNote) {
        copyNote.textContent = 'Текст заявки скопирован — вставьте его в сообщения группы ВКонтакте.';
      }
    }
  }).catch(() => {
    copy.textContent = 'Выделите и скопируйте текст вручную';
  });
}

function updateSelection() {
  const topic = selected('topic');
  const windowType = selected('window');
  const balconyOnly = topic === 'balcony';
  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#room-options').hidden = topic !== 'room';
  document.querySelector('#alum-options').hidden = topic !== 'alum';
  document.querySelector('#balcony-options').hidden = topic !== 'balcony';

  let scene = 'loggia';
  if (topic === 'room') scene = windowType === 'панорамные окна ПВХ' ? 'panoramic' : 'room';
  if (topic === 'alum') scene = 'panoramic';
  interior.parentElement.dataset.scene = balconyOnly ? 'loggia' : scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  draft.textContent = messageFor(topic, windowType, selected('alum'), selected('balcony'));
  copy.textContent = 'Скопировать';
  if (copyNote) {
    copyNote.textContent = 'По нажатию текст заявки скопируется в буфер — вставьте его в сообщения группы ВКонтакте.';
  }
}

selection.addEventListener('change', updateSelection);
document.querySelectorAll('[data-pick]').forEach(link => {
  link.addEventListener('click', () => {
    selection.querySelector('input[value="' + link.dataset.pick + '"]').checked = true;
    updateSelection();
  });
});
request.addEventListener('click', () => copyDraft(true));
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
