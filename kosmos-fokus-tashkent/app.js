'use strict';

const nav = document.querySelector('#nav');
const menu = document.querySelector('.menu');

function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  showMenu(open);
  if (open) nav.querySelector('a').focus();
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) showMenu(false);
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});

const cabin = document.querySelector('.cabin');
const caption = cabin.querySelector('figcaption');
const compare = document.querySelector('.compare');
const tones = document.querySelectorAll('[data-tone]');
const labels = { light: 'Лёгкое', medium: 'Умеренное', deep: 'Глубокое' };

function showOriginal(original) {
  cabin.classList.toggle('original', original);
  compare.setAttribute('aria-pressed', String(original));
  compare.querySelector('span').textContent = original
    ? 'Вернуть затемнение'
    : 'Сравнить с исходным фото';
  caption.textContent = original
    ? 'Исходное фото'
    : labels[document.body.dataset.shade] + ' затемнение';
}

function setShade(shade) {
  document.body.dataset.shade = shade;
  document.querySelector('[data-shade-label]').textContent = labels[shade];
  for (const button of tones) {
    button.setAttribute('aria-pressed', String(button.dataset.tone === shade));
  }
  showOriginal(false);
}

for (const button of tones) {
  button.addEventListener('click', () => setShade(button.dataset.tone));
}
compare.addEventListener('click', () => showOriginal(!cabin.classList.contains('original')));

const dialog = document.querySelector('dialog');
const form = dialog.querySelector('form');
const { shade, pane, car } = form.elements;
const message = form.querySelector('output');
const fallback = 'Здравствуйте! Хочу узнать стоимость тонировки.';

function draftText() {
  return message.textContent.trim() || fallback;
}

function copyDraft() {
  navigator.clipboard?.writeText(draftText()).catch(() => {});
}

for (const link of document.querySelectorAll('a[href^="https://t.me/"], a[href^="https://www.instagram.com/"]')) {
  link.addEventListener('click', copyDraft);
}

function compose() {
  const vehicle = car.value.trim();
  const parts = ['Здравствуйте!'];
  if (vehicle) parts.push('Моя машина: ' + vehicle + '.');
  parts.push('Интересует тонировка.');
  parts.push(shade.value === 'help'
    ? 'Помогите выбрать затемнение.'
    : 'Хочу ' + labels[shade.value].toLowerCase() + ' затемнение.');
  parts.push(pane.value === 'help'
    ? 'Подскажите, какие стёкла лучше затемнить.'
    : 'Стекло: ' + pane.selectedOptions[0].textContent.toLowerCase() + '.');
  parts.push('Подскажите, пожалуйста, какие есть варианты и сколько это стоит?');
  message.textContent = parts.join(' ');
}

for (const trigger of document.querySelectorAll('[data-request]')) {
  trigger.addEventListener('click', event => {
    if (typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    if (trigger.dataset.pane) pane.value = trigger.dataset.pane;
    shade.value = document.body.dataset.shade;
    compose();
    dialog.showModal();
  });
}

form.addEventListener('input', event => {
  if (event.target === shade && shade.value !== 'help') setShade(shade.value);
  compose();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (event.submitter?.classList.contains('close')) dialog.close();
});
car.addEventListener('keydown', event => {
  if (event.key === 'Enter') event.preventDefault();
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
