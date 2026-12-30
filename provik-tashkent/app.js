'use strict';

const drawing = document.querySelector('.drawing');
const motion = drawing.querySelector('.motion');
const air = drawing.querySelector('.air');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const metaDesc = document.querySelector('meta[name="description"]');

const TITLE_UZ = document.title;
const TITLE_RU = 'ПРОВиК — вентиляция и кондиционеры в Ташкенте';
const DESC_UZ = metaDesc ? metaDesc.content : '';
const DESC_RU = 'Проектирование систем вентиляции и кондиционирования в Ташкенте. Опишите свою задачу или позвоните в ПРОВиК.';

let currentLang = 'uz';
let statusKey = '';

const placeMap = {
  uz: { apartment: 'kvartira', house: 'uy', office: 'ofis', other: 'boshqa xona' },
  ru: { apartment: 'квартира', house: 'дом', office: 'офис', other: 'другое помещение' }
};
const needMap = {
  uz: { supply: 'toza havo kiritish', exhaust: 'havo chiqarish', cooling: 'konditsionerlash' },
  ru: { supply: 'приток свежего воздуха', exhaust: 'вытяжку', cooling: 'кондиционирование' }
};
const stageMap = {
  uz: {
    before: "Ta'mir hali boshlanmagan.",
    during: "Hozir ta'mir ishlari ketmoqda.",
    after: 'Pardozlash ishlari yakunlangan.'
  },
  ru: {
    before: 'Ремонт ещё не начался.',
    during: 'Сейчас идёт ремонт.',
    after: 'Отделка уже готова.'
  }
};
const statusMap = {
  uz: {
    copied: 'Ariza nusxalandi. Matnni xabarga joylashtiring.',
    manual: "Ariza matnini qo'lda nusxalang — brauzer buferga ruxsat bermadi."
  },
  ru: {
    copied: 'Заявка скопирована. Вставьте текст в сообщение.',
    manual: 'Скопируйте текст заявки вручную — браузер не дал доступ к буферу.'
  }
};

document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
document.querySelectorAll('[data-ru-placeholder]').forEach(el => { el.dataset.uzPlaceholder = el.getAttribute('placeholder') || ''; });
document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });

// Отдельные струи расходятся от сечения канала и расширяются к краю схемы.
for (let i = 0; i < 38; i++) {
  const t = i / 37;
  const bend = Math.sin(t * Math.PI * 2) * 38;
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const curve = [
    'M' + (-385 + t * 146), 588 + t * 254,
    'C', 162 + bend, 590 + t * 90,
    210 + t * 75, 358 + t * 183 + bend,
    550 + t * 32, 256 + t * 190
  ];
  line.setAttribute('d', curve.join(' '));
  line.setAttribute('stroke', 'url(#wind)');
  line.setAttribute('stroke-width', i % 5 === 0 ? '2.2' : '1.25');
  line.setAttribute('opacity', String(0.42 + (i % 7) * 0.07));
  air.appendChild(line);
  if (i % 2 === 0) {
    const trace = line.cloneNode();
    trace.setAttribute('class', 'trace');
    trace.setAttribute('stroke-dasharray', '42 508');
    trace.setAttribute('stroke-width', '3.5');
    trace.setAttribute('opacity', '1');
    trace.style.setProperty('--offset', -(i * 0.37) + 's');
    trace.style.setProperty('--duration', (3.1 + (i % 5) * 0.45) + 's');
    air.appendChild(trace);
  }
}

function setRunning(running) {
  drawing.classList.toggle('running', running);
  const label = currentLang === 'ru'
    ? (running ? 'Остановить движение воздуха' : 'Показать движение воздуха')
    : (running ? "Havo harakatini to'xtatish" : "Havo harakatini ko'rsatish");
  motion.setAttribute('aria-label', label);
  motion.title = label;
}

motion.hidden = false;
setRunning(!reduced.matches);
motion.addEventListener('click', () => setRunning(!drawing.classList.contains('running')));
if (reduced.addEventListener) {
  reduced.addEventListener('change', () => setRunning(!reduced.matches));
}

const questions = document.querySelector('.questions');
const message = document.querySelector('.message');
const statusLine = document.querySelector('.status');
const note = questions.querySelector('textarea');
document.querySelector('.builder').hidden = false;

function renderRequest() {
  const place = questions.querySelector('[name="place"]:checked');
  const stage = questions.querySelector('[name="stage"]:checked');
  const needs = Array.from(questions.querySelectorAll('[name="need"]:checked'), input => needMap[currentLang][input.value]);
  const lastNeed = needs.pop();
  const joinWord = currentLang === 'ru' ? ' и ' : ' va ';
  const task = needs.length ? needs.join(', ') + joinWord + lastNeed : lastNeed;
  const lines = currentLang === 'ru' ? ['Здравствуйте!'] : ['Assalomu alaykum!'];
  if (place) {
    lines.push(currentLang === 'ru'
      ? 'Объект: ' + placeMap.ru[place.value] + ', Ташкент.'
      : 'Obyekt: ' + placeMap.uz[place.value] + ', Toshkent.');
  }
  if (currentLang === 'ru') {
    lines.push(task ? 'Хочу обсудить ' + task + '.' : 'Нужна консультация по вентиляции и кондиционированию.');
  } else {
    lines.push(task ? task + ' masalasini muhokama qilmoqchiman.' : "Ventilyatsiya va konditsionerlash bo'yicha maslahat kerak.");
  }
  if (stage) lines.push(stageMap[currentLang][stage.value]);
  if (note.value.trim()) lines.push(note.value.trim());
  lines.push(currentLang === 'ru'
    ? 'Какие данные вам нужны для начала работы?'
    : "Ishni boshlash uchun sizga qanday ma'lumotlar kerak?");
  message.textContent = lines.join('\n');
  statusKey = '';
  statusLine.textContent = '';
}

questions.addEventListener('input', renderRequest);
document.querySelectorAll('[data-need]').forEach(link => {
  link.addEventListener('click', () => {
    document.getElementById(link.dataset.need).checked = true;
    renderRequest();
  });
});
renderRequest();
window.addEventListener('pageshow', renderRequest);

function copySelection() {
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(message);
  selection.removeAllRanges();
  selection.addRange(range);
  try {
    if (document.execCommand('copy')) {
      selection.removeAllRanges();
      return true;
    }
  } catch {
    // При отказе браузера оставляем заявку выделенной.
  }
  return false;
}

function copyRequest() {
  const draft = message.textContent;
  function report(success) {
    if (draft === message.textContent) {
      statusKey = success ? 'copied' : 'manual';
      statusLine.textContent = statusMap[currentLang][statusKey];
    }
  }
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(draft).then(() => report(true), () => {
      if (draft === message.textContent) report(copySelection());
    });
  } else {
    report(copySelection());
  }
}

// Ссылку открывает сам браузер в рамках клика, без ожидания буфера обмена.
document.querySelectorAll('.copy, .links a').forEach(control => {
  control.addEventListener('click', copyRequest);
});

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
  setRunning(drawing.classList.contains('running'));
  const prevStatus = statusKey;
  renderRequest();
  if (prevStatus) {
    statusKey = prevStatus;
    statusLine.textContent = statusMap[currentLang][statusKey];
  }
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});
