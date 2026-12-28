'use strict';

const TG_BASE = 'https://t.me/+998991030808';
const IG_HANDLE = '@dr.alievscentre';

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
  consult: 'Хочу записаться на приём к специалисту.',
  diag: 'Хочу записаться на диагностику.',
  lab: 'Хочу уточнить анализы и сдать их в центре.',
  checkup: 'Хочу пройти плановое обследование.',
  general: 'Хочу записаться на приём.'
};
const times = {
  any: 'Подскажите, пожалуйста, ближайшее свободное время.',
  am: 'Есть ли свободное время утром?',
  day: 'Есть ли свободное время днём?',
  pm: 'Есть ли свободное время вечером?'
};

function composeMessage(reason, time) {
  const preparation = (reason === 'diag' || reason === 'lab')
    ? ' Подскажите, пожалуйста, нужна ли подготовка.'
    : '';
  return `Здравствуйте! ${requests[reason]} ${times[time]}${preparation}`;
}

const booking = document.querySelector('#booking');
const preview = document.querySelector('#message');
const statusLine = document.querySelector('#status');
const toast = document.querySelector('.toast');
const tgLinks = document.querySelectorAll('a[data-messenger="telegram"]');
const igLinks = document.querySelectorAll('a[data-messenger="instagram"]');
let toastTimer;

function showToast(text) {
  if (!toast) return;
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 5000);
}

function refreshMessage() {
  const reason = booking.querySelector('input[name="reason"]:checked').value;
  const time = booking.querySelector('input[name="time"]:checked').value;
  const message = composeMessage(reason, time);
  preview.textContent = message;
  statusLine.textContent = '';
  const encoded = encodeURIComponent(message);
  tgLinks.forEach(link => {
    link.href = `${TG_BASE}?text=${encoded}`;
  });
}

async function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  document.body.append(field);
  try {
    field.select();
    field.setSelectionRange(0, text.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
  }
}

async function handleCopy(instagram) {
  const message = preview.textContent;
  const copied = await copyText(message);
  if (preview.textContent !== message) return;
  if (!copied) {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(preview);
    selection.removeAllRanges();
    selection.addRange(range);
  }
  const tip = copied
    ? (instagram ? `Заявка скопирована. Вставьте её в директ ${IG_HANDLE}.` : 'Сообщение скопировано.')
    : (instagram ? `Скопируйте выделенный текст и отправьте в директ ${IG_HANDLE}.` : 'Текст выделен. Выберите «Копировать» в меню устройства.');
  statusLine.textContent = tip;
  if (instagram) showToast(tip);
}

document.querySelectorAll('a[data-reason]').forEach(link => {
  link.addEventListener('click', () => {
    booking.querySelector(`input[value="${link.dataset.reason}"]`).checked = true;
    refreshMessage();
  });
});

booking.addEventListener('change', refreshMessage);
window.addEventListener('pageshow', refreshMessage);
document.querySelector('#copy-message').addEventListener('click', () => handleCopy(false));
igLinks.forEach(link => link.addEventListener('click', () => handleCopy(true)));
refreshMessage();
