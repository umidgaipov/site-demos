'use strict';

const menu = document.querySelector('.menu');
const navigation = document.querySelector('#mobile');
function setMenu(open) {
  navigation.hidden = !open;
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => setMenu(navigation.hidden));
navigation.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !navigation.hidden) {
    setMenu(false);
    menu.focus();
  }
});
window.matchMedia('(min-width: 916px)').addEventListener('change', () => setMenu(false));

const drawing = document.querySelector('#drawing');
const tabs = [...document.querySelectorAll('[role="tab"]')];
const layers = [...drawing.querySelectorAll('[data-layer]')];
const sheet = document.querySelector('#sheet');
const drawingTitle = document.querySelector('#drawing-title');
let current = 0;

function showStage(index, moveFocus = false) {
  current = (index + tabs.length) % tabs.length;
  tabs.forEach((tab, i) => {
    const selected = i === current;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  });
  layers.forEach(layer => layer.classList.toggle('current', Number(layer.dataset.layer) === current));
  const name = tabs[current].querySelector('span').textContent;
  drawingTitle.textContent = 'Пример планировки квартиры. ' + name;
  sheet.textContent = 'Рис. 0' + (current + 1);
  if (moveFocus) tabs[current].focus({ preventScroll: true });
  const bounds = drawing.getBoundingClientRect();
  if (bounds.top < -bounds.height / 2) drawing.scrollIntoView({ block: 'start' });
}

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => showStage(i));
  tab.addEventListener('keydown', event => {
    const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
    if (Object.prototype.hasOwnProperty.call(keys, event.key)) {
      event.preventDefault();
      showStage(keys[event.key], true);
    }
  });
});
document.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => showStage(current + Number(button.dataset.step)));
});

const form = document.querySelector('#options');
const area = document.querySelector('#area');
const error = document.querySelector('#error');
const message = document.querySelector('#message');
const chat = document.querySelector('#chat');
const telegram = chat.href;
const wa = document.querySelector('#wa');
const whatsapp = wa.href;
const statusLine = document.querySelector('#status');
const copyButton = document.querySelector('#copy');

function readArea(value) {
  const number = value.trim().replace(',', '.');
  if (!/^\d+(?:\.\d+)?$/.test(number) || Number(number) <= 0) return '';
  return number.replace(/^0+(?=\d)/, '').replace('.', ',');
}

function fitMessage() {
  message.style.height = 'auto';
  message.style.height = message.scrollHeight + 'px';
}

function updateBrief() {
  const fields = new FormData(form);
  const size = readArea(area.value);
  const scope = fields.get('scope');
  const request = scope === 'Дизайн-проект'
    ? 'Здравствуйте! Хочу уточнить стоимость дизайн-проекта.'
    : 'Здравствуйте! Прошу рассчитать смету на ремонт.';
  const lines = [
    request, '',
    'Объект — ' + fields.get('housing'),
    'Площадь — ' + (size ? size + ' м²' : 'укажите площадь'),
    'Формат работ — ' + scope,
    'Дизайн-проект — ' + fields.get('design').toLowerCase()
  ];
  message.value = lines.join('\n');
  fitMessage();
  statusLine.textContent = '';
  const encoded = encodeURIComponent(message.value);
  chat.href = size ? telegram + '?text=' + encoded : '#area';
  wa.href = size ? whatsapp + '?text=' + encoded : '#area';
  if (size) {
    error.hidden = true;
    area.removeAttribute('aria-invalid');
  }
}

function checkArea() {
  if (readArea(area.value)) return true;
  error.hidden = false;
  area.setAttribute('aria-invalid', 'true');
  area.focus();
  return false;
}

form.addEventListener('input', updateBrief);
form.addEventListener('submit', event => {
  event.preventDefault();
  if (checkArea()) chat.focus();
});
area.addEventListener('blur', () => {
  const invalid = area.value !== '' && !readArea(area.value);
  error.hidden = !invalid;
  area.setAttribute('aria-invalid', String(invalid));
});
chat.addEventListener('click', event => {
  if (!checkArea()) event.preventDefault();
});
wa.addEventListener('click', event => {
  if (!checkArea()) event.preventDefault();
});
copyButton.addEventListener('click', async () => {
  if (!checkArea()) return;
  try {
    await navigator.clipboard.writeText(message.value);
    statusLine.textContent = 'Заявка скопирована';
  } catch {
    message.focus();
    message.select();
    statusLine.textContent = 'Текст выделен. Нажмите «Копировать» в меню выделения.';
  }
});
window.addEventListener('pageshow', updateBrief);
window.addEventListener('resize', fitMessage);
updateBrief();
