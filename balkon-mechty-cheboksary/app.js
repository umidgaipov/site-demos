'use strict';

const selection = document.querySelector('.selection');
const requestWa = document.querySelector('#request-wa');
const requestTg = document.querySelector('#request-tg');
const whatsapp = requestWa.getAttribute('href');
const draft = document.querySelector('#draft');
const copy = document.querySelector('#copy');
const channelNote = document.querySelector('#channel-note');
const defaultNote = channelNote.textContent;
const interior = document.querySelector('#interior');
const vista = document.querySelector('.vista');

const scenes = {
  balcony: { src: 'assets/windows-loggia.webp', alt: 'Светлый остеклённый балкон с белыми рамами и отделкой' },
  loggia: { src: 'assets/windows-loggia.webp', alt: 'Светлая лоджия с остеклением и отделкой стен' },
  panoramic: { src: vista.getAttribute('src'), alt: vista.alt },
  room: { src: 'assets/windows-room.webp', alt: 'Светлый интерьер после отделочных работ с трёхстворчатым остеклением' }
};

const subjects = {
  balcony: 'Остекление балкона',
  loggia: 'Остекление лоджии',
  finishing: 'Отделка и строительные работы'
};

function joinList(items) {
  if (items.length <= 1) return items[0] || '';
  return items.slice(0, -1).join(', ') + ' и ' + items[items.length - 1];
}

function messageFor(topic, glass, place, works) {
  const lines = ['Здравствуйте!'];
  if (topic === 'finishing') {
    lines.push(place
      ? 'Интересуют строительные и отделочные работы ' + place + '.'
      : 'Интересуют строительные и отделочные работы.');
    if (works.length) {
      lines.push('Нужно обсудить ' + joinList(works) + '.');
    }
    lines.push('Можно договориться о замере?');
  } else {
    const target = topic === 'balcony' ? 'балкон' : 'лоджию';
    lines.push('Хочу остеклить ' + target + '.');
    lines.push(glass
      ? 'Рассматриваю ' + glass + ' остекление.'
      : 'Подскажите, какой тип остекления выбрать.');
    if (works.length) {
      lines.push('Также нужно обсудить ' + joinList(works) + '.');
    }
    lines.push('Можно договориться о замере?');
  }
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function checkedValues(name) {
  return Array.from(selection.querySelectorAll('input[name="' + name + '"]:checked'), input => input.value);
}

function updateSelection() {
  const topic = selected('topic');
  const glass = selected('glass');
  const place = selected('place');
  const isFinishing = topic === 'finishing';
  const works = checkedValues(isFinishing ? 'finishing-work' : 'glazing-work');

  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#glass-options').hidden = isFinishing;
  document.querySelector('#place-options').hidden = !isFinishing;
  document.querySelector('#glazing-works').hidden = isFinishing;
  document.querySelector('#finishing-works').hidden = !isFinishing;

  let scene = topic;
  if (!isFinishing && glass === 'панорамное') scene = 'panoramic';
  if (isFinishing) scene = place === 'на балконе' ? 'balcony' : (place === 'на лоджии' ? 'loggia' : 'room');

  interior.parentElement.dataset.scene = scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
  }
  interior.alt = scenes[scene].alt;

  draft.textContent = messageFor(topic, glass, place, works);
  copy.textContent = 'Скопировать';
  channelNote.textContent = defaultNote;
  requestWa.href = whatsapp + '?text=' + encodeURIComponent(draft.textContent);
  requestWa.querySelector('span').textContent = isFinishing
    ? 'Обсудить в WhatsApp'
    : 'Запросить замер в WhatsApp';
}

selection.addEventListener('change', updateSelection);
document.querySelectorAll('[data-pick]').forEach(link => {
  link.addEventListener('click', () => {
    const input = selection.querySelector('input[name="topic"][value="' + link.dataset.pick + '"]');
    if (input) {
      input.checked = true;
      updateSelection();
    }
  });
});

updateSelection();
selection.hidden = false;
window.addEventListener('pageshow', updateSelection);

function copyDraft(onCopied) {
  if (!navigator.clipboard || !navigator.clipboard.writeText) return;
  const message = draft.textContent;
  navigator.clipboard.writeText(message).then(() => {
    if (draft.textContent === message && onCopied) onCopied();
  }).catch(() => {
    copy.textContent = 'Выделите и скопируйте текст вручную';
  });
}

if (navigator.clipboard && navigator.clipboard.writeText) {
  copy.hidden = false;
  copy.addEventListener('click', () => {
    copyDraft(() => {
      copy.textContent = 'Скопировано';
    });
  });
}

requestTg.addEventListener('click', () => {
  copyDraft(() => {
    copy.textContent = 'Скопировано';
    channelNote.textContent = 'Текст заявки скопирован в буфер обмена — открывается Telegram-канал.';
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
