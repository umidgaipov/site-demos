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
const { service, shade, pane, car } = form.elements;
const message = form.querySelector('output');
const chats = ['telegram', 'whatsapp'].map(id => {
  const link = document.getElementById(id);
  return { link, base: link.href };
});

function compose() {
  const tint = service.value === 'tint';
  document.getElementById('shade-field').hidden = !tint;
  document.getElementById('pane-field').hidden = tint;
  const vehicle = car.value.trim();
  const parts = ['Здравствуйте!'];
  if (vehicle) parts.push('Моя машина — ' + vehicle + '.');
  if (tint) {
    parts.push('Интересует тонировка.');
    parts.push(shade.value === 'help'
      ? 'Помогите выбрать затемнение.'
      : 'Хочу ' + labels[shade.value].toLowerCase() + ' затемнение.');
  } else {
    parts.push('Интересует ' + pane.selectedOptions[0].textContent.toLowerCase() + ' стекло.');
  }
  parts.push('Подскажите, пожалуйста, какие есть варианты и сколько это стоит?');
  message.textContent = parts.join(' ');
  for (const { link, base } of chats) {
    link.href = base + '?text=' + encodeURIComponent(message.textContent);
  }
}

for (const trigger of document.querySelectorAll('[data-request]')) {
  trigger.addEventListener('click', event => {
    if (typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    service.value = trigger.dataset.request;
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
