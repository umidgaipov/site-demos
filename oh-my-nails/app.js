'use strict';

const find = selector => document.querySelector(selector);
const menu = find('.menu');
const nav = find('#nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
    closeNotice();
  }
});

const gallery = find('.gallery');
const photos = [...gallery.querySelectorAll('img')];
const captions = ['Глянцевый нюд', 'В студии'];
let frame = 0;

function changeFrame(step) {
  frame = (frame + step + photos.length) % photos.length;
  photos.forEach((photo, index) => photo.setAttribute('aria-hidden', String(index !== frame)));
  find('#number').textContent = '0' + (frame + 1);
  find('#caption').textContent = captions[frame];
}

gallery.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => changeFrame(Number(button.dataset.step)));
});
let startX = null;
gallery.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch' && !event.target.closest('button')) startX = event.clientX;
});
gallery.addEventListener('pointercancel', () => { startX = null; });
gallery.addEventListener('pointerup', event => {
  if (startX !== null && Math.abs(event.clientX - startX) > 44) {
    changeFrame(event.clientX < startX ? 1 : -1);
  }
  startX = null;
});

const form = find('#services');
const swatches = [...document.querySelectorAll('[data-color]')];
const telegram = document.querySelectorAll('[data-messenger="telegram"]');
const telegramBase = telegram[0].getAttribute('href');
const preview = find('#preview');
const shade = find('#shade');
const clear = find('#clear');
let color = null;

function buildMessage(service, finish, removal, time, tone) {
  const parts = ['Здравствуйте! Хочу записаться на ' + service + (finish ? ' ' + finish : '') + '.'];
  if (tone) parts.push('Оттенок — ' + tone.toLowerCase() + '.');
  if (removal) parts.push(removal);
  parts.push(time, 'Подскажите, пожалуйста, ближайшие свободные даты.');
  return parts.join(' ');
}

function updateBooking() {
  const fields = form.elements;
  const onlyRemoval = fields.service.value === 'снятие покрытия';
  const withColor = !onlyRemoval && fields.finish.value !== 'без покрытия';
  find('#finish').hidden = onlyRemoval;
  find('#removal').hidden = onlyRemoval;
  find('.chosen').hidden = !withColor;

  const tone = color ? color.textContent : '';
  swatches.forEach(button => button.setAttribute('aria-pressed', String(button === color)));
  clear.hidden = !color;
  find('#shade-status').textContent = color ? 'В заявке: ' + tone : 'Можно решить и на месте';
  if (color && !withColor) {
    find('#shade-status').textContent = 'Для добавления оттенка выберите услугу с покрытием';
  }
  shade.textContent = tone || 'Оттенок по желанию';
  if (color) shade.dataset.color = color.dataset.color;
  else delete shade.dataset.color;
  find('#edit-shade').textContent = color ? 'Изменить' : 'Выбрать';

  const message = buildMessage(
    fields.service.value,
    onlyRemoval ? '' : fields.finish.value,
    onlyRemoval ? '' : fields.removal.value,
    fields.time.value,
    withColor ? tone : ''
  );
  preview.textContent = message;
  telegram.forEach(link => {
    link.href = telegramBase + '?text=' + encodeURIComponent(message);
  });
}

swatches.forEach(button => {
  button.addEventListener('click', () => {
    color = button;
    updateBooking();
  });
});
clear.addEventListener('click', () => {
  color.focus();
  color = null;
  updateBooking();
});
form.addEventListener('change', updateBooking);
form.addEventListener('submit', event => event.preventDefault());
updateBooking();

const notice = find('.notice');
const statusText = notice.querySelector('p');
const manual = notice.querySelector('textarea');
let hideTimer;

function closeNotice() {
  clearTimeout(hideTimer);
  notice.hidden = true;
}

async function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Some browsers restrict the Clipboard API in local files and background tabs.
  }
  const field = document.createElement('textarea');
  const previous = document.activeElement;
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px';
  document.body.appendChild(field);
  try {
    field.select();
    field.setSelectionRange(0, text.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    if (previous) previous.focus({ preventScroll: true });
  }
}

async function copyRequest(forInstagram) {
  const text = preview.textContent;
  closeNotice();
  const copied = await copyText(text);
  manual.hidden = copied;
  statusText.textContent = copied
    ? 'Заявка скопирована.'
    : 'Скопируйте текст вручную.';
  if (forInstagram) statusText.textContent += ' Вставьте текст в директ @ohmynails.uz.';
  notice.hidden = false;
  if (!copied) {
    manual.value = text;
    manual.focus({ preventScroll: true });
    manual.select();
  } else if (!forInstagram) {
    hideTimer = setTimeout(closeNotice, 4000);
  }
}

notice.querySelector('button').addEventListener('click', closeNotice);
find('#copy-button').addEventListener('click', () => copyRequest(false));
document.querySelectorAll('[data-messenger="instagram"]').forEach(link => {
  link.addEventListener('click', () => copyRequest(true));
});
