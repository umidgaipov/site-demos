'use strict';

const form = document.querySelector('#rental');
const start = document.querySelector('#start');
const end = document.querySelector('#end');
const trip = document.querySelector('#trip');
const dialog = document.querySelector('#request');
const message = document.querySelector('#message');
const statusLine = document.querySelector('#status');
const feedback = document.querySelector('#feedback');
const metaDesc = document.querySelector('meta[name="description"]');

const TITLE_UZ = document.title;
const TITLE_RU = 'Прокат автомобилей в Ташкенте — Es Rent Car';
const DESC_UZ = metaDesc ? metaDesc.content : '';
const DESC_RU = 'Выберите даты и уточните наличие машин и стоимость аренды в Es Rent Car. Ташкент, ул. Карасу, 11.';

let currentLang = 'uz';
let statusKey = '';

const day = 86400000;
const localDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tashkent' });
const dayAndMonthRu = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', timeZone: 'UTC'
});
const monthRu = new Intl.DateTimeFormat('ru-RU', { month: 'short', timeZone: 'UTC' });
const weekdayRu = new Intl.DateTimeFormat('ru-RU', { weekday: 'short', timeZone: 'UTC' });
const pluralsRu = new Intl.PluralRules('ru');
const endingsRu = { one: 'день', few: 'дня', many: 'дней' };

const uzMonthsShort = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
const uzMonthsLong = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
const uzWeekdaysShort = ['yak', 'dush', 'sesh', 'chor', 'pay', 'jum', 'shan'];

const purposeByLang = {
  uz: {
    city: "shahar bo'ylab yurish uchun",
    country: 'shahar tashqarisiga chiqish uchun',
    family: 'oila bilan safar uchun',
    business: 'ish yuzasidan safarlar uchun',
    '': ''
  },
  ru: {
    city: 'для поездок по городу',
    country: 'для поездки за город',
    family: 'для поездки с семьёй',
    business: 'для деловых поездок',
    '': ''
  }
};

const statusMessages = {
  uz: {
    intro: 'Chatni tanlang. Matn nusxalanadi — uni joylashtirib yuborish qoladi.',
    copied: 'Matn nusxalandi. Uni chatga joylashtirib yuboring.',
    manual: "Matnni qo'lda belgilab nusxalang, so'ng chatga joylashtiring."
  },
  ru: {
    intro: 'Выберите чат. Текст скопируется, останется вставить его и отправить.',
    copied: 'Текст скопирован. Вставьте его в чат и отправьте.',
    manual: 'Выделите и скопируйте текст вручную, затем вставьте его в чат.'
  }
};

document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
document.querySelectorAll('[data-ru-placeholder]').forEach(el => { el.dataset.uzPlaceholder = el.getAttribute('placeholder') || ''; });
document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });

function shortDate(date) {
  if (currentLang === 'ru') {
    const name = monthRu.format(date).replace('.', '').slice(0, 3);
    return date.getUTCDate() + ' ' + name + ', ' + weekdayRu.format(date);
  }
  return date.getUTCDate() + ' ' + uzMonthsShort[date.getUTCMonth()] + ', ' + uzWeekdaysShort[date.getUTCDay()];
}

function longDate(date) {
  if (currentLang === 'ru') {
    return dayAndMonthRu.format(date) + ' ' + date.getUTCFullYear();
  }
  return date.getUTCFullYear() + '-yil ' + date.getUTCDate() + '-' + uzMonthsLong[date.getUTCMonth()];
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
  document.querySelector('#duration').textContent = currentLang === 'ru'
    ? days + ' ' + endingsRu[pluralsRu.select(days)]
    : days + ' kun';
  document.querySelector('#trip-label').textContent = trip.selectedOptions[0].text;
}

function requestText() {
  const first = longDate(start.valueAsDate);
  const last = longDate(end.valueAsDate);
  const purpose = purposeByLang[currentLang][trip.value] || '';
  if (currentLang === 'ru') {
    const range = first === last ? 'на ' + first : 'с ' + first + ' до ' + last;
    return 'Здравствуйте! Хочу взять машину в Ташкенте ' + range + (purpose ? ' ' + purpose : '') +
      '. Какие автомобили свободны и сколько будет стоить аренда на весь срок?';
  }
  const range = first === last ? first + ' kuniga' : first + ' dan ' + last + ' gacha';
  return 'Assalomu alaykum! Toshkentda ' + range + (purpose ? ' ' + purpose : '') +
    " avtomobil ijaraga olmoqchiman. Qaysi mashinalar bo'sh va butun muddatga ijara narxi qancha bo'ladi?";
}

function showRequest() {
  message.textContent = requestText();
  statusKey = 'intro';
  statusLine.textContent = statusMessages[currentLang].intro;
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
      statusKey = 'manual';
      statusLine.textContent = statusMessages[currentLang].manual;
      return;
    }
    window.getSelection().removeAllRanges();
  }
  statusKey = 'copied';
  const target = dialog.open ? statusLine : feedback;
  target.textContent = statusMessages[currentLang].copied;
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = currentLang === 'ru' ? TITLE_RU : TITLE_UZ;
  if (metaDesc) metaDesc.content = currentLang === 'ru' ? DESC_RU : DESC_UZ;
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
    el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  updateDates();
  if (dialog.open || message.textContent) {
    message.textContent = requestText();
  }
  if (statusKey) {
    statusLine.textContent = statusMessages[currentLang][statusKey];
  }
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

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
