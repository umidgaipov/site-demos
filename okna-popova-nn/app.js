'use strict';

const find = selector => document.querySelector(selector);
const menu = find('.menu');
const nav = find('#nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const view = find('.view');
const slides = ['Две створки', 'Три створки', 'Остекление лоджии'];
document.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => {
    const next = (Number(view.dataset.slide) + Number(button.dataset.step) + slides.length) % slides.length;
    view.dataset.slide = next;
    find('#caption').textContent = slides[next];
  });
});

const modes = document.querySelectorAll('button[data-mode]');
function showMode(mode) {
  find('.explore').dataset.mode = mode;
  modes.forEach(button => {
    const active = button.dataset.mode === mode;
    button.setAttribute('aria-expanded', String(active));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
  });
}
modes.forEach(button => button.addEventListener('click', () => showMode(button.dataset.mode)));
document.querySelectorAll('[data-show]').forEach(link => {
  link.addEventListener('click', () => showMode(link.dataset.show));
});

const picker = find('#picker');
const count = find('#count');
const minus = find('#minus');
const plus = find('#plus');
const message = find('#message');
const statusLine = find('.status');
const copy = find('.copy');
const send = find('#send');
const sendWa = find('#send-wa');
const chat = send.href;
const waChat = sendWa.href;

function updateRequest() {
  const amount = count.valueAsNumber;
  const valid = Number.isSafeInteger(amount) && amount > 0;
  minus.disabled = !valid || amount === 1;
  plus.disabled = amount === Number.MAX_SAFE_INTEGER;
  copy.disabled = !valid;
  statusLine.textContent = '';

  if (!valid) {
    message.textContent = 'Укажите целое количество проёмов от 1.';
    send.removeAttribute('href');
    send.setAttribute('aria-disabled', 'true');
    sendWa.removeAttribute('href');
    sendWa.setAttribute('aria-disabled', 'true');
    return;
  }

  const fields = new FormData(picker);
  const object = fields.get('object');
  const parts = object === 'Замена комплектующих';
  const extras = fields.getAll('extra');
  const lines = [
    parts ? 'Здравствуйте! Хочу обсудить замену комплектующих.' : 'Здравствуйте! Хочу договориться о замере.',
    '',
    ...(parts ? [] : ['Объект: ' + object.toLowerCase() + '.']),
    (parts ? 'Сейчас стоит: ' : 'Конструкция: ') + fields.get('type').toLowerCase() + '.',
    'Количество проёмов: ' + amount + '.'
  ];
  if (extras.length) lines.push('Дополнительно: ' + extras.join(', ').toLowerCase() + '.');
  lines.push('', parts ? 'Подскажите, нужен ли замер и какие данные прислать?' : 'Когда можно провести замер?');

  message.textContent = lines.join('\n');
  const encoded = encodeURIComponent(message.textContent);
  send.removeAttribute('aria-disabled');
  send.href = chat + '?text=' + encoded;
  sendWa.removeAttribute('aria-disabled');
  sendWa.href = waChat + '?text=' + encoded;
}

picker.addEventListener('submit', event => event.preventDefault());
picker.addEventListener('input', event => {
  if (event.target.name === 'object') {
    const types = picker.elements.namedItem('type');
    if (event.target.value === 'Балкон или лоджия') types[3].checked = true;
    else if (event.target.value !== 'Замена комплектующих' && types[3].checked) types[0].checked = true;
  }
  updateRequest();
});

function changeCount(step) {
  const current = count.valueAsNumber;
  count.value = Number.isSafeInteger(current) ? Math.max(1, current + step) : 1;
  updateRequest();
}
minus.addEventListener('click', () => changeCount(-1));
plus.addEventListener('click', () => changeCount(1));

copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(message.textContent);
    statusLine.textContent = 'Текст скопирован';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(message);
    selection.removeAllRanges();
    selection.addRange(range);
    statusLine.textContent = 'Текст выделен. Выберите «Копировать».';
  }
});

window.addEventListener('pageshow', updateRequest);
updateRequest();
