'use strict';

const selection = document.querySelector('.selection');
const request = document.querySelector('#request');
const whatsappBase = request.getAttribute('href');
const draft = document.querySelector('#draft');
const copy = document.querySelector('#copy');
const copyNote = document.querySelector('#copy-note');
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
  parts: 'Двери, витражи и ремонт'
};

function messageFor(topic, windowType, glass, extras) {
  const lines = ['Здравствуйте!'];
  if (topic === 'parts') {
    lines.push('Хочу уточнить по дверям, витражам или ремонту окон в Набережных Челнах.');
  } else {
    if (topic === 'room') {
      lines.push(windowType ? 'Планирую поставить ' + windowType + ' в комнате.' : 'Нужна помощь с выбором окон для комнаты.');
    } else {
      const place = topic === 'balcony' ? 'балкон' : 'лоджию';
      lines.push('Хочу остеклить ' + place + ' в Набережных Челнах.');
      lines.push(glass ? 'Рассматриваю ' + glass + ' остекление.' : 'Подскажите, какой тип остекления выбрать.');
    }
    lines.push('Можно договориться о замере?');
  }
  if (extras.length) {
    lines.push('Также интересуют: ' + extras.join(' и ') + '.');
  }
  if (topic === 'parts') lines.push('Какие размеры или фото вам прислать?');
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function copyText(text) {
  if (!text) return Promise.resolve(false);
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

function updateSelection() {
  const topic = selected('topic');
  const windowType = selected('window');
  const extras = Array.from(selection.querySelectorAll('[name="extra"]:checked'), input => input.value);
  const partsOnly = topic === 'parts';
  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#room-options').hidden = topic !== 'room';
  document.querySelector('#glass-options').hidden = topic !== 'balcony' && topic !== 'loggia';
  document.querySelector('#extra-title').textContent = partsOnly ? 'Что ещё уточнить?' : 'Что ещё учесть при замере?';

  let scene = 'loggia';
  if (topic === 'room') scene = windowType === 'алюминиевые окна' ? 'panoramic' : 'room';
  if (partsOnly) scene = 'room';
  interior.parentElement.dataset.scene = partsOnly ? 'detail' : scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  draft.textContent = messageFor(topic, windowType, selected('glass'), extras);
  copy.textContent = 'Скопировать';
  request.href = whatsappBase + '?text=' + encodeURIComponent(draft.textContent);
  request.querySelector('span').textContent = partsOnly ? 'Уточнить в WhatsApp' : 'Запросить замер в WhatsApp';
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
    copyText(message).then(ok => {
      if (draft.textContent === message) {
        copy.textContent = ok ? 'Скопировано' : 'Выделите и скопируйте текст вручную';
      }
    });
  });
}

document.querySelectorAll('[data-vk-copy]').forEach(link => {
  link.addEventListener('click', () => {
    const text = draft.textContent.trim();
    if (!text) return;
    copyText(text).then(ok => {
      if (copyNote) {
        copyNote.textContent = ok
          ? 'Текст заявки скопирован. Вставьте его в сообщение во ВКонтакте.'
          : 'Не удалось скопировать автоматически. Скопируйте текст выше вручную.';
      }
    });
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
