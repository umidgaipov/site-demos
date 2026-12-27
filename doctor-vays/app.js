'use strict';

const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
});

const photos = document.querySelectorAll('.photos img');
const counter = document.querySelector('.counter');
const number = document.querySelector('#number');
const photoTitle = document.querySelector('#photo-title');
let current = 0;

function changePhoto(step) {
  current = (current + step + photos.length) % photos.length;
  photos.forEach((photo, index) => photo.setAttribute('aria-hidden', String(index !== current)));
  number.textContent = String(current + 1).padStart(2, '0');
  counter.classList.toggle('second', current === 1);
  photoTitle.textContent = photos[current].alt;
}

document.querySelectorAll('[data-shift]').forEach(button => {
  button.addEventListener('click', () => changePhoto(Number(button.dataset.shift)));
});

const requests = {
  consult: 'Хочу записаться на консультацию врача.',
  scan: 'Хочу записаться на УЗИ.',
  mammo: 'Хочу записаться к маммологу.',
  exam: 'Хочу записаться на профилактический осмотр.',
  general: 'Хочу записаться на приём.'
};
const times = {
  any: 'Подскажите, пожалуйста, ближайшее свободное время.',
  am: 'Есть ли свободное время утром?',
  day: 'Есть ли свободное время днём?',
  pm: 'Есть ли свободное время вечером?'
};

function composeMessage(reason, time) {
  const preparation = reason === 'scan' ? ' Как подготовиться к исследованию?' : '';
  return `Здравствуйте! ${requests[reason]} ${times[time]}${preparation}`;
}

const booking = document.querySelector('#booking');
const preview = document.querySelector('#message');
const statusLine = document.querySelector('#status');
const messengers = Array.from(booking.querySelectorAll('a[data-messenger]'), link => ({
  link,
  base: link.getAttribute('href')
}));

function refreshMessage() {
  const reason = booking.querySelector('input[name="reason"]:checked').value;
  const time = booking.querySelector('input[name="time"]:checked').value;
  const message = composeMessage(reason, time);
  preview.textContent = message;
  statusLine.textContent = '';
  messengers.forEach(({ link, base }) => {
    link.href = `${base}?text=${encodeURIComponent(message)}`;
  });
}

document.querySelectorAll('a[data-reason]').forEach(link => {
  link.addEventListener('click', () => {
    booking.querySelector(`input[value="${link.dataset.reason}"]`).checked = true;
    refreshMessage();
  });
});

booking.addEventListener('change', refreshMessage);
window.addEventListener('pageshow', refreshMessage);
refreshMessage();

document.querySelector('#copy-message').addEventListener('click', async () => {
  const message = preview.textContent;
  try {
    await navigator.clipboard.writeText(message);
    if (preview.textContent === message) statusLine.textContent = 'Сообщение скопировано';
  } catch {
    if (preview.textContent !== message) return;
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(preview);
    selection.removeAllRanges();
    selection.addRange(range);
    statusLine.textContent = 'Текст выделен. Выберите «Копировать» в меню устройства.';
  }
});
