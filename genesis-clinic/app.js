'use strict';

const menu = document.querySelector('#menu');
const toggle = document.querySelector('.menu-button');

function showMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}

toggle.addEventListener('click', () => showMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    showMenu(false);
    toggle.focus();
  }
});

const gallery = document.querySelector('.gallery');
const slides = Array.from(gallery.querySelectorAll('.slide'));
let frame = 0;

function move(step) {
  frame = (frame + step + slides.length) % slides.length;
  slides.forEach((slide, index) => {
    slide.classList.toggle('current', frame === index);
    slide.setAttribute('aria-hidden', String(frame !== index));
  });
  gallery.classList.toggle('second', frame === 1);
  gallery.querySelector('#number').textContent = '0' + (frame + 1);
  gallery.querySelector('#caption').textContent = slides[frame].dataset.caption;
}

gallery.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => move(Number(button.dataset.step)));
});
gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') move(1);
  if (event.key === 'ArrowLeft') move(-1);
});
let touch;
gallery.addEventListener('touchstart', event => {
  touch = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
gallery.addEventListener('touchend', event => {
  if (!touch) return;
  const dx = event.changedTouches[0].clientX - touch.clientX;
  const dy = event.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy))) move(dx < 0 ? 1 : -1);
  touch = null;
}, { passive: true });

const booking = document.querySelector('#booking');
const preview = booking.querySelector('#message');
const messengers = booking.querySelectorAll('a[data-messenger]');
const copyButton = booking.querySelector('#copy-button');
const copyLabel = copyButton.querySelector('span');
const visits = {
  skin: 'к косметологу',
  health: 'к гинекологу',
  first: 'на первичную консультацию'
};
const times = { morning: 'утром', day: 'днём', evening: 'вечером', any: '' };
let resetLabel;

function updateMessage() {
  const visit = visits[booking.querySelector('input[name="direction"]:checked').value];
  const time = times[booking.querySelector('input[name="time"]:checked').value];
  const preference = time ? ' Мне удобно ' + time + '.' : ' Время можно подобрать любое.';
  const text = 'Здравствуйте! Хочу записаться ' + visit + ' в Genesis Clinic.' +
    preference + ' Подскажите, пожалуйста, ближайшие свободные даты и время.';
  preview.textContent = text;
  messengers.forEach(link => {
    const url = new URL(link.href);
    url.search = '?text=' + encodeURIComponent(text);
    link.href = url.href;
  });
  clearTimeout(resetLabel);
  copyLabel.textContent = 'Скопировать';
}

booking.addEventListener('change', updateMessage);
document.querySelectorAll('[data-choice]').forEach(link => {
  link.addEventListener('click', () => {
    booking.querySelector('input[value="' + link.dataset.choice + '"]').checked = true;
    updateMessage();
  });
});
copyButton.addEventListener('click', async () => {
  const message = preview.textContent;
  try {
    await navigator.clipboard.writeText(message);
    if (preview.textContent !== message) return;
    copyLabel.textContent = 'Скопировано';
  } catch {
    if (preview.textContent !== message) return;
    const range = document.createRange();
    range.selectNodeContents(preview);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyLabel.textContent = 'Скопируйте вручную';
  }
  clearTimeout(resetLabel);
  resetLabel = setTimeout(() => { copyLabel.textContent = 'Скопировать'; }, 3500);
});

updateMessage();
window.addEventListener('pageshow', updateMessage);
