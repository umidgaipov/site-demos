'use strict';

const $ = selector => document.querySelector(selector);
const localTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
const dayLabel = new Intl.DateTimeFormat('ru', {
  timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric'
});
const shortDate = new Intl.DateTimeFormat('ru', { timeZone: 'UTC', day: 'numeric', month: 'long' });
const monthLabel = new Intl.DateTimeFormat('ru', { timeZone: 'UTC', month: 'long' });
const weekday = new Intl.DateTimeFormat('ru', { timeZone: 'UTC', weekday: 'short' });
const day = 86400000;
const week = 7 * day;
const chat = $('#send').href;
let today;
let selected;
let guests = 1;

function updateClock() {
  const parts = Object.fromEntries(localTime.formatToParts(new Date()).map(p => [p.type, p.value]));
  const { year, month, day: date, hour, minute } = parts;
  $('#clock').textContent = hour + ':' + minute;
  $('#hour').setAttribute('transform', `rotate(${hour * 30 + minute / 2} 12 12)`);
  $('#minute').setAttribute('transform', `rotate(${minute * 6} 12 12)`);
  $('.local').hidden = false;

  // UTC midnight represents a calendar day in Tashkent, independent of the visitor's zone.
  const current = Date.UTC(year, month - 1, date);
  if (today !== current) {
    today = current;
    if (!selected || selected < today) selected = today;
    renderDays();
  }
}

function renderDays() {
  const start = today + Math.floor((selected - today) / week) * week;
  const end = start + week - day;
  const firstMonth = monthLabel.format(start);
  const lastMonth = monthLabel.format(end);
  const startYear = new Date(start).getUTCFullYear();
  const endYear = new Date(end).getUTCFullYear();
  const range = firstMonth === lastMonth ? firstMonth : firstMonth + ' — ' + lastMonth;
  $('#month').textContent = startYear === endYear
    ? range[0].toUpperCase() + range.slice(1) + ' ' + endYear
    : `Дек. ${startYear} — янв. ${endYear}`;
  $('#previous').disabled = start === today;

  const buttons = Array.from({ length: 7 }, (_, index) => {
    const date = start + index * day;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = weekday.format(date);
    button.dataset.date = date;
    button.setAttribute('aria-label', (date === today ? 'Сегодня, ' : '') + dayLabel.format(date));
    const number = document.createElement('strong');
    number.textContent = new Date(date).getUTCDate();
    button.append(number);
    button.addEventListener('click', () => {
      selected = date;
      updateRequest();
    });
    return button;
  });
  $('#days').replaceChildren(...buttons);
  updateRequest();
}

function updateRequest() {
  for (const button of $('#days').children) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.date) === selected));
  }
  $('#people').value = guests;
  $('#less').disabled = guests === 1;
  const sameYear = new Date(selected).getUTCFullYear() === new Date(today).getUTCFullYear();
  const date = sameYear ? shortDate.format(selected) + '.' : dayLabel.format(selected);
  const plan = guests === 1 ? `Хочу поработать у вас ${date}` : `Планируем прийти к вам ${date} Нас будет ${guests}.`;
  const question = $('#room').checked
    ? 'Есть ли у вас переговорная на эту дату и сколько стоит её аренда?'
    : 'Подскажите, есть ли свободные места и сколько стоит визит?';
  const text = `Здравствуйте! ${plan} ${question}`;
  $('#message').textContent = text;
  $('#feedback').textContent = '';
  $('#send').href = chat + '?text=' + encodeURIComponent(text);
}

async function copyDraft() {
  const message = $('#message');
  const text = message.textContent;
  try {
    await navigator.clipboard.writeText(text);
    if (text === message.textContent) $('#feedback').textContent = 'Сообщение скопировано';
  } catch {
    if (text !== message.textContent) return;
    const selection = window.getSelection();
    selection?.selectAllChildren(message);
    $('#feedback').textContent = 'Скопируйте текст вручную';
  }
}

$('#previous').addEventListener('click', () => {
  selected = Math.max(today, selected - week);
  renderDays();
});
$('#next').addEventListener('click', () => {
  selected += week;
  renderDays();
});
$('#less').addEventListener('click', () => {
  guests = Math.max(1, guests - 1);
  updateRequest();
});
$('#more').addEventListener('click', () => {
  guests++;
  updateRequest();
});
$('#room').addEventListener('change', updateRequest);
$('#copy').addEventListener('click', copyDraft);
updateClock();
setInterval(updateClock, 15000);
document.addEventListener('visibilitychange', updateClock);
$('#options').hidden = false;

const viewer = $('#viewer');
if (typeof viewer.showModal === 'function') {
  for (const button of document.querySelectorAll('.enlarge')) {
    button.hidden = false;
    button.addEventListener('click', () => {
      const image = button.parentElement.querySelector('img').cloneNode();
      image.loading = 'eager';
      viewer.append(image);
      viewer.showModal();
    });
  }
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => viewer.querySelector('img')?.remove());
}
