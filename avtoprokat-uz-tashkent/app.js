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
const dayAndMonthRu = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', timeZone: 'UTC'
});
const monthRu = new Intl.DateTimeFormat('ru-RU', { month: 'short', timeZone: 'UTC' });
const weekdayRu = new Intl.DateTimeFormat('ru-RU', { weekday: 'short', timeZone: 'UTC' });
const plurals = new Intl.PluralRules('ru');
const endings = { one: 'день', few: 'дня', many: 'дней' };
const uzMonths = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const uzMonthsShort = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
const uzWeekdays = ['yak', 'dush', 'sesh', 'chor', 'pay', 'jum', 'shan'];

let currentLang = 'uz';
let statusKind = '';

const PAGE_META = {
  uz: {
    title: document.title,
    description: document.querySelector('meta[name="description"]').content
  },
  ru: {
    title: 'Прокат автомобилей в Ташкенте — Avtoprokat.uz',
    description: 'Выберите даты и уточните наличие машин и стоимость аренды в Avtoprokat.uz. Ташкент, Яккасарайский район, массив Кушбеги, 1А, этаж 1.'
  }
};

const STATUS = {
  uz: {
    choose: "Chatni tanlang. Matn nusxalanadi, uni joylab yuborish qoladi.",
    copied: "Matn nusxalandi. Uni chatga joylab yuboring.",
    manual: "Matnni belgilab qo'lda nusxalang, so'ng chatga joylang."
  },
  ru: {
    choose: 'Выберите чат. Текст скопируется, останется вставить его и отправить.',
    copied: 'Текст скопирован. Вставьте его в чат и отправьте.',
    manual: 'Выделите и скопируйте текст вручную, затем вставьте его в чат.'
  }
};

function cacheUzTexts() {
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.dataset.uz = el.textContent;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.dataset.uzHtml = el.innerHTML;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.dataset.uzAria = el.getAttribute('aria-label') || '';
  });
  document.querySelectorAll('#trip option').forEach(el => {
    el.dataset.uzValue = el.value;
  });
}

function shortDate(date) {
  if (currentLang === 'ru') {
    const name = monthRu.format(date).replace('.', '').slice(0, 3);
    return date.getUTCDate() + ' ' + name + ', ' + weekdayRu.format(date);
  }
  return date.getUTCDate() + ' ' + uzMonthsShort[date.getUTCMonth()] + ', ' + uzWeekdays[date.getUTCDay()];
}

function longDate(date) {
  if (currentLang === 'ru') {
    return dayAndMonthRu.format(date) + ' ' + date.getUTCFullYear();
  }
  return date.getUTCDate() + ' ' + uzMonths[date.getUTCMonth()] + ' ' + date.getUTCFullYear();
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
    ? days + ' ' + endings[plurals.select(days)]
    : days + ' kun';
  document.querySelector('#trip-label').textContent = trip.selectedOptions[0].text;
}

function requestText() {
  const first = longDate(start.valueAsDate);
  const last = longDate(end.valueAsDate);
  const purpose = trip.value ? ' ' + trip.value : '';
  if (currentLang === 'ru') {
    const range = first === last ? 'на ' + first : 'с ' + first + ' до ' + last;
    return 'Здравствуйте! Хочу взять машину в Ташкенте ' + range + purpose +
      '. Какие автомобили свободны и сколько будет стоить аренда на весь срок?';
  }
  const range = first === last ? first + ' kuni' : first + ' dan ' + last + ' gacha';
  return "Assalomu alaykum! Toshkentda " + range + purpose +
    " mashina olmoqchiman. Qaysi avtomobillar bo'sh va butun muddat uchun ijara qancha turadi?";
}

function showRequest() {
  message.textContent = requestText();
  statusKind = 'choose';
  statusLine.textContent = STATUS[currentLang].choose;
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
      statusKind = 'manual';
      statusLine.textContent = STATUS[currentLang].manual;
      return;
    }
    window.getSelection().removeAllRanges();
  }
  const target = dialog.open ? statusLine : feedback;
  statusKind = 'copied';
  target.textContent = STATUS[currentLang].copied;
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = PAGE_META[currentLang].title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', PAGE_META[currentLang].description);
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('#trip option').forEach(el => {
    el.value = currentLang === 'ru' ? (el.dataset.ruValue || '') : (el.dataset.uzValue || '');
  });
  updateDates();
  if (dialog.open) {
    message.textContent = requestText();
    if (statusKind) statusLine.textContent = STATUS[currentLang][statusKind];
  }
}

cacheUzTexts();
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
  link.addEventListener('click', () => {
    if (!dialog.open) updateDates();
    copyRequest();
  });
});
