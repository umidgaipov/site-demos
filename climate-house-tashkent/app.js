'use strict';

const drawing = document.querySelector('.drawing');
const motion = drawing.querySelector('.motion');
const air = drawing.querySelector('.air');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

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

let currentLang = 'uz';
const metaDesc = document.querySelector('meta[name="description"]');
const uzTitle = document.title;
const ruTitle = 'Climate House — кондиционеры и вентиляция в Ташкенте';
const uzDesc = metaDesc ? metaDesc.content : '';
const ruDesc = 'Кондиционеры и системы вентиляции в Ташкенте. Опишите свою задачу или позвоните в Climate House.';
const i18nNodes = Array.from(document.querySelectorAll('[data-ru], [data-ru-html], [data-ru-placeholder], [data-ru-aria]'));
i18nNodes.forEach(el => {
  if (el.hasAttribute('data-ru')) el.dataset.uz = el.textContent;
  if (el.hasAttribute('data-ru-html')) el.dataset.uzHtml = el.innerHTML;
  if (el.hasAttribute('data-ru-placeholder')) el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
  if (el.hasAttribute('data-ru-aria')) el.dataset.uzAria = el.getAttribute('aria-label') || '';
});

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
  const isRu = currentLang === 'ru';
  const getVal = el => (isRu && el.dataset.ruValue ? el.dataset.ruValue : el.value);
  const needs = Array.from(questions.querySelectorAll('[name="need"]:checked'), getVal);
  const lastNeed = needs.pop();
  const conj = isRu ? ' и ' : ' va ';
  const task = needs.length ? needs.join(', ') + conj + lastNeed : lastNeed;
  const lines = [isRu ? 'Здравствуйте!' : 'Assalomu alaykum!'];
  if (place) {
    lines.push(isRu
      ? 'Объект: ' + getVal(place).toLowerCase() + ', Ташкент.'
      : 'Obyekt: ' + getVal(place) + ', Toshkent.');
  }
  lines.push(task
    ? (isRu ? 'Хочу обсудить ' + task + '.' : task + ' masalasini muhokama qilmoqchiman.')
    : (isRu ? 'Нужна консультация по кондиционированию и вентиляции.' : "Konditsionerlash va ventilyatsiya bo'yicha maslahat kerak."));
  if (stage) lines.push(getVal(stage));
  if (note.value.trim()) lines.push(note.value.trim());
  lines.push(isRu ? 'Какие данные вам нужны для начала работы?' : "Ishni boshlash uchun sizga qanday ma'lumotlar kerak?");
  message.textContent = lines.join('\n');
  statusLine.textContent = '';
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = currentLang === 'ru' ? ruTitle : uzTitle;
  if (metaDesc) metaDesc.setAttribute('content', currentLang === 'ru' ? ruDesc : uzDesc);
  i18nNodes.forEach(el => {
    if (el.hasAttribute('data-ru')) el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    if (el.hasAttribute('data-ru-html')) el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
    if (el.hasAttribute('data-ru-placeholder')) el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
    if (el.hasAttribute('data-ru-aria')) el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  setRunning(drawing.classList.contains('running'));
  renderRequest();
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

questions.addEventListener('input', renderRequest);
document.querySelectorAll('[data-need]').forEach(link => {
  link.addEventListener('click', () => {
    document.getElementById(link.dataset.need).checked = true;
    renderRequest();
  });
});
setLang('uz');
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
      statusLine.textContent = success
        ? (currentLang === 'ru' ? 'Заявка скопирована. Вставьте текст в сообщение.' : "Ariza nusxalandi. Matnni xabarga joylashtiring.")
        : (currentLang === 'ru' ? 'Скопируйте текст заявки вручную — браузер не дал доступ к буферу.' : "Ariza matnini qo'lda nusxalang — brauzer buferga ruxsat bermadi.");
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
