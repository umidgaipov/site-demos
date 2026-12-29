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

function setRunning(running) {
  drawing.classList.toggle('running', running);
  const label = running ? 'Остановить движение воздуха' : 'Показать движение воздуха';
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
  const needs = Array.from(questions.querySelectorAll('[name="need"]:checked'), input => input.value);
  const lastNeed = needs.pop();
  const task = needs.length ? needs.join(', ') + ' и ' + lastNeed : lastNeed;
  const lines = ['Здравствуйте!'];
  if (place) lines.push('Объект: ' + place.value.toLowerCase() + ', Ташкент.');
  lines.push(task ? 'Хочу обсудить ' + task + '.' : 'Нужна консультация по кондиционированию и вентиляции.');
  if (stage) lines.push(stage.value);
  if (note.value.trim()) lines.push(note.value.trim());
  lines.push('Какие данные вам нужны для начала работы?');
  message.textContent = lines.join('\n');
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
      statusLine.textContent = success
        ? 'Заявка скопирована. Вставьте текст в сообщение.'
        : 'Скопируйте текст заявки вручную — браузер не дал доступ к буферу.';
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
