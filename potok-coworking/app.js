'use strict';

const $ = selector => document.querySelector(selector);
const langButtons = [...document.querySelectorAll('[data-set-lang]')];
const metaDesc = $('meta[name="description"]');
const titleEl = $('title');

const ruTextEls = [...document.querySelectorAll('[data-ru]')];
const ruAriaEls = [...document.querySelectorAll('[data-ru-aria]')];
const ruTitleEls = [...document.querySelectorAll('[data-ru-title]')];
const ruAltEls = [...document.querySelectorAll('[data-ru-alt]')];

ruTextEls.forEach(el => {
  if (el === metaDesc) el.dataset.uz = el.getAttribute('content') || '';
  else el.dataset.uz = el.textContent;
});
ruAriaEls.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
ruTitleEls.forEach(el => { el.dataset.uzTitle = el.getAttribute('title') || ''; });
ruAltEls.forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

let currentLang = 'uz';

const localTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
const ruDayLabel = new Intl.DateTimeFormat('ru', {
  timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric'
});
const ruShortDate = new Intl.DateTimeFormat('ru', { timeZone: 'UTC', day: 'numeric', month: 'long' });
const ruMonthLabel = new Intl.DateTimeFormat('ru', { timeZone: 'UTC', month: 'long' });
const ruWeekday = new Intl.DateTimeFormat('ru', { timeZone: 'UTC', weekday: 'short' });

const UZ_MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const UZ_WEEKDAYS = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];

const day = 86400000;
const week = 7 * day;
const chat = $('#send').href;
let today;
let selected;
let guests = 1;

function formatMonth(ts) {
  if (currentLang === 'ru') return ruMonthLabel.format(ts);
  return UZ_MONTHS[new Date(ts).getUTCMonth()];
}

function formatWeekday(ts) {
  if (currentLang === 'ru') return ruWeekday.format(ts);
  return UZ_WEEKDAYS[new Date(ts).getUTCDay()];
}

function formatShortDate(ts) {
  if (currentLang === 'ru') return ruShortDate.format(ts) + '.';
  const d = new Date(ts);
  return `${d.getUTCDate()}-${UZ_MONTHS[d.getUTCMonth()]}`;
}

function formatDayLabel(ts) {
  if (currentLang === 'ru') return ruDayLabel.format(ts);
  const d = new Date(ts);
  return `${d.getUTCDate()}-${UZ_MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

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
  if (!today) return;
  const start = today + Math.floor((selected - today) / week) * week;
  const end = start + week - day;
  const firstMonth = formatMonth(start);
  const lastMonth = formatMonth(end);
  const startYear = new Date(start).getUTCFullYear();
  const endYear = new Date(end).getUTCFullYear();
  const range = firstMonth === lastMonth ? firstMonth : firstMonth + ' — ' + lastMonth;
  $('#month').textContent = startYear === endYear
    ? range[0].toUpperCase() + range.slice(1) + ' ' + endYear
    : (currentLang === 'ru' ? `Дек. ${startYear} — янв. ${endYear}` : `Dek. ${startYear} — yanv. ${endYear}`);
  $('#previous').disabled = start === today;

  const todayPrefix = currentLang === 'ru' ? 'Сегодня, ' : 'Bugun, ';
  const buttons = Array.from({ length: 7 }, (_, index) => {
    const date = start + index * day;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = formatWeekday(date);
    button.dataset.date = date;
    button.setAttribute('aria-label', (date === today ? todayPrefix : '') + formatDayLabel(date));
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
  if (!selected || !today) return;
  for (const button of $('#days').children) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.date) === selected));
  }
  $('#people').value = guests;
  $('#less').disabled = guests === 1;
  const sameYear = new Date(selected).getUTCFullYear() === new Date(today).getUTCFullYear();
  const date = sameYear ? formatShortDate(selected) : formatDayLabel(selected);
  let text;
  if (currentLang === 'ru') {
    const plan = guests === 1 ? `Хочу поработать у вас ${date}` : `Планируем прийти к вам ${date} Нас будет ${guests}.`;
    const question = $('#room').checked
      ? 'Есть ли у вас переговорная на эту дату и сколько стоит её аренда?'
      : 'Подскажите, есть ли свободные места и сколько стоит визит?';
    text = `Здравствуйте! ${plan} ${question}`;
  } else {
    const plan = guests === 1
      ? `${date} kuni sizda ishlamoqchiman.`
      : `${date} kuni bormoqchimiz. Biz ${guests} kishi bo'lamiz.`;
    const question = $('#room').checked
      ? "Shu kunga muzokara xonasi bo'shmi va ijarasi qancha?"
      : "Bo'sh joy bormi va tashrif narxi qancha, aytib bera olasizmi?";
    text = `Assalomu alaykum! ${plan} ${question}`;
  }
  $('#message').textContent = text;
  $('#feedback').textContent = '';
  $('#send').href = chat + '?text=' + encodeURIComponent(text);
}

async function copyDraft() {
  const message = $('#message');
  const text = message.textContent;
  try {
    await navigator.clipboard.writeText(text);
    if (text === message.textContent) {
      $('#feedback').textContent = currentLang === 'ru' ? 'Сообщение скопировано' : 'Xabar nusxalandi';
    }
  } catch {
    if (text !== message.textContent) return;
    const selection = window.getSelection();
    selection?.selectAllChildren(message);
    $('#feedback').textContent = currentLang === 'ru' ? 'Скопируйте текст вручную' : "Matnni qo'lda nusxalang";
  }
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;

  langButtons.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });

  ruTextEls.forEach(el => {
    const val = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    if (el === metaDesc) el.setAttribute('content', val);
    else el.textContent = val;
  });
  if (titleEl) {
    document.title = currentLang === 'ru' ? titleEl.dataset.ru : titleEl.dataset.uz;
  }
  ruAriaEls.forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  ruTitleEls.forEach(el => {
    el.setAttribute('title', currentLang === 'ru' ? el.dataset.ruTitle : el.dataset.uzTitle);
  });
  ruAltEls.forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });

  renderDays();
}

langButtons.forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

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
setLang('uz');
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
