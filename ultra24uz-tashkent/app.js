'use strict';

const form = document.querySelector('#rental');
const start = document.querySelector('#start');
const end = document.querySelector('#end');
const trip = document.querySelector('#trip');
const dialog = document.querySelector('#request');
const message = document.querySelector('#message');
const statusLine = document.querySelector('#status');
const feedback = document.querySelector('#feedback');
const day = 86400000;
const localDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tashkent' });
const dayAndMonth = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', timeZone: 'UTC'
});
const month = new Intl.DateTimeFormat('ru-RU', { month: 'short', timeZone: 'UTC' });
const weekday = new Intl.DateTimeFormat('ru-RU', { weekday: 'short', timeZone: 'UTC' });
const plurals = new Intl.PluralRules('ru');
const endings = { one: 'день', few: 'дня', many: 'дней' };

function shortDate(date) {
  const name = month.format(date).replace('.', '').slice(0, 3);
  return date.getUTCDate() + ' ' + name + ', ' + weekday.format(date);
}

function updateDates() {
  feedback.textContent = '';
  start.min = localDate.format(new Date());
  if (!start.value || start.value < start.min) start.value = start.min;
  end.min = start.value;
  if (!end.value || end.value < end.min) {
    end.valueAsNumber = start.valueAsNumber + 3 * day;
  }

  const days = Math.max(1, (end.valueAsNumber - start.valueAsNumber) / day);
  document.querySelector('#start-label').textContent = shortDate(start.valueAsDate);
  document.querySelector('#end-label').textContent = shortDate(end.valueAsDate);
  document.querySelector('#duration').textContent = days + ' ' + endings[plurals.select(days)];
  document.querySelector('#trip-label').textContent = trip.selectedOptions[0].text;
}

function requestText() {
  const first = dayAndMonth.format(start.valueAsDate) + ' ' + start.valueAsDate.getUTCFullYear();
  const last = dayAndMonth.format(end.valueAsDate) + ' ' + end.valueAsDate.getUTCFullYear();
  const range = first === last ? 'на ' + first : 'с ' + first + ' до ' + last;
  const purpose = trip.value ? ' ' + trip.value : '';
  return 'Здравствуйте! Хочу взять машину в Ташкенте ' + range + purpose +
    '. Какие автомобили свободны и сколько будет стоить аренда на весь срок?';
}

function showRequest() {
  message.textContent = requestText();
  statusLine.textContent = 'Выберите чат. Текст скопируется, останется вставить его и отправить.';
  dialog.showModal();
}

function copySelection() {
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(message);
  selection.removeAllRanges();
  selection.addRange(range);
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  }
}

async function copyRequest() {
  const text = requestText();
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    if (!dialog.open) showRequest();
    if (!copySelection()) {
      statusLine.textContent = 'Выделите и скопируйте текст вручную, затем вставьте его в чат.';
      return;
    }
    window.getSelection().removeAllRanges();
  }
  const target = dialog.open ? statusLine : feedback;
  target.textContent = 'Текст скопирован. Вставьте его в чат и отправьте.';
}

updateDates();
form.addEventListener('change', updateDates);
form.addEventListener('submit', event => {
  event.preventDefault();
  updateDates();
  showRequest();
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
document.querySelector('#copy').addEventListener('click', copyRequest);
document.querySelectorAll('[data-chat]').forEach(link => {
  // Keep the native link activation in the click gesture, even with clipboard restrictions.
  link.addEventListener('click', () => {
    if (!dialog.open) updateDates();
    copyRequest();
  });
});
