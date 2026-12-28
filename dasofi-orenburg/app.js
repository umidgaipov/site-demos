'use strict';

const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const hero = one('.hero');
const photo = one('#photo');
const pins = all('.spot');
const dialog = one('#detail');
const brief = one('#brief');
const zones = all('[name="zone"]');
const preview = one('#preview');
const messengers = all('a[data-messenger]').map(link => ({
  link, base: link.getAttribute('href').split('?')[0]
}));
const feedback = one('#status');

const rooms = [
  {
    name: 'Гардеробная',
    title: 'Гардеробные',
    src: 'assets/wardrobe.webp',
    alt: 'Концепт гардеробной с подсветкой полок, тонированным стеклом и островом',
    summary: 'Открытые полки, закрытые секции и ящики для мелочей. Спланируем хранение под ваши вещи и размеры комнаты.',
    details: [
      {
        name: 'Остров с ящиками', x: 52, y: 61, zoom: 1.9,
        text: 'На каменной столешнице удобно разложить одежду, а в ящиках под ней хранить аксессуары. Для острова нужен проход со всех сторон с учётом открытых ящиков.'
      },
      {
        name: 'Вертикальные ручки', x: 57.5, y: 49, zoom: 3.5,
        text: 'Узкие тёмные ручки подчёркивают стык дверей. Высоту крепления стоит выбирать с учётом роста тех, кто будет пользоваться шкафом.'
      },
      {
        name: 'Подсветка полок', x: 32, y: 27, zoom: 3,
        text: 'Световая линия проходит под передним краем дубовой полки. Свет попадает на вещи по всей ширине секции.'
      },
      {
        name: 'Тонированное стекло', x: 17, y: 42, zoom: 2.2,
        text: 'Сквозь затемнённые дверцы видны силуэты одежды. За стеклом можно разместить штанги для рубашек, а мелкие вещи убрать в глухие ящики.'
      }
    ]
  },
  {
    name: 'Спальня',
    title: 'Спальни',
    src: 'assets/bedroom.webp',
    alt: 'Концепт спальни с ореховым шкафом и льняным изголовьем',
    summary: 'Шкафы до потолка и прикроватные тумбы по размерам вашей комнаты. Мебель на заказ в Оренбурге.',
    details: [
      {
        name: 'Мягкое изголовье', x: 50, y: 53, zoom: 2.5,
        text: 'Здесь изголовье обито льняной тканью в тон стене. При планировке важно оставить по бокам место для тумб и свободный доступ к выключателям.'
      },
      {
        name: 'Подвесная тумба', x: 65.4, y: 64, zoom: 3.5,
        text: 'Тумба закреплена на стене, поэтому под ней легко убрать пыль. Удобную высоту можно подобрать по верхнему краю матраса.'
      },
      {
        name: 'Фрезерованные фасады', x: 15, y: 55, zoom: 2.4,
        text: 'Вертикальные бороздки на ореховых фасадах продолжают линии длинных ручек. Для шкафа в потолок стоит учесть перепады высоты вдоль всей стены.'
      }
    ]
  }
];

let currentRoom = 0;
let currentDetail = 0;

function fade(element) {
  element.classList.remove('appear');
  requestAnimationFrame(() => requestAnimationFrame(() => element.classList.add('appear')));
}

function showRoom(index) {
  currentRoom = index;
  const room = rooms[index];
  const next = rooms[(index + 1) % rooms.length];
  hero.dataset.room = index;
  photo.src = room.src;
  photo.alt = room.alt;
  one('#subject').textContent = room.title;
  one('#summary').textContent = room.summary;
  one('#number').textContent = '0' + (index + 1);
  one('#next-room').textContent = next.name;
  one('.next img').src = next.src;
  pins.forEach((pin, i) => {
    const detail = room.details[i];
    pin.style.setProperty('--x', detail.x + '%');
    pin.style.setProperty('--y', detail.y + '%');
    pin.setAttribute('aria-label', detail.name);
  });
  one('.tag').textContent = room.details[0].name;
  fade(photo);
  fade(one('.intro'));
}

function setCrop(frame, room, detail) {
  const image = frame.querySelector('img');
  image.src = room.src;
  image.alt = detail.name;
  frame.style.setProperty('--focus', detail.x + '% ' + detail.y + '%');
  frame.style.setProperty('--zoom', detail.zoom);
  fade(image);
}

function showDetail(index) {
  currentDetail = index;
  const room = rooms[currentRoom];
  const detail = room.details[index];
  setCrop(one('dialog .crop'), room, detail);
  one('#detail-count').textContent = (index + 1) + ' / ' + room.details.length;
  one('#detail-name').textContent = detail.name;
  one('#detail-copy').textContent = detail.text;
  if (!dialog.open) dialog.showModal();
}

one('.next').addEventListener('click', () => showRoom((currentRoom + 1) % rooms.length));
pins.forEach(pin => pin.addEventListener('click', () => showDetail(Number(pin.dataset.detail))));
one('#more').addEventListener('click', () => showDetail((currentDetail + 1) % rooms[currentRoom].details.length));
one('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});

function chooseZone(index) {
  zones[index].checked = true;
  updateRequest();
}

one('#hero-request').addEventListener('click', () => chooseZone(currentRoom));
one('#add').addEventListener('click', () => {
  const name = rooms[currentRoom].details[currentDetail].name;
  let input = all('[name="extra"]').find(item => item.value === name);
  if (!input) {
    const label = document.createElement('label');
    input = document.createElement('input');
    input.type = 'checkbox';
    input.name = 'extra';
    input.value = name;
    const text = document.createElement('span');
    text.textContent = name;
    label.append(input, text);
    one('.extras').append(label);
  }
  input.checked = true;
  chooseZone(currentRoom);
  dialog.close();
  one('#request').scrollIntoView();
  feedback.textContent = 'В заявку добавлено «' + name + '».';
});

const crops = [
  { room: 0, x: 21, y: 37, zoom: 1.12, name: 'Стекло и подсветка полок' },
  { room: 1, x: 12, y: 65, zoom: 1.42, name: 'Орех и вертикальная фрезеровка' },
  { room: 1, x: 18, y: 28, zoom: 1.07, name: 'Примыкание шкафа к потолку' },
  { room: 0, x: 82, y: 53, zoom: 1.35, name: 'Зеркало рядом с закрытой секцией' },
  { room: 1, x: 67, y: 64, zoom: 2, name: 'Подвесная тумба без ножек' }
];
const items = all('.items details');
items.forEach((item, index) => {
  item.addEventListener('toggle', () => {
    if (!item.open) return;
    items.forEach(other => {
      if (other !== item) other.open = false;
    });
    const crop = crops[index];
    setCrop(one('figure .crop'), rooms[crop.room], crop);
    one('figcaption span').textContent = crop.name;
  });
  item.querySelector('a').addEventListener('click', () => chooseZone(index));
});

function buildMessage(data) {
  const size = data.get('size').trim();
  const note = data.get('note').trim();
  const extras = data.getAll('extra');
  const lines = [
    'Здравствуйте! Хочу узнать стоимость мебели на заказ.',
    '',
    'Мебель: ' + data.get('zone'),
    'Размеры: ' + (size || 'нужен замер'),
    'Фасады: ' + data.get('finish')
  ];
  if (extras.length) lines.push('Фурнитура и детали: ' + extras.join(', '));
  if (note) lines.push('Пожелания: ' + note);
  lines.push('', 'Подскажите, какие ещё данные нужны для расчёта?');
  return lines.join('\n');
}

function updateRequest() {
  const message = buildMessage(new FormData(brief));
  preview.textContent = message;
  const encoded = encodeURIComponent(message);
  messengers.forEach(({ link, base }) => link.setAttribute('href', base + '?text=' + encoded));
  feedback.textContent = '';
}

brief.addEventListener('input', updateRequest);
brief.addEventListener('submit', event => event.preventDefault());
window.addEventListener('pageshow', updateRequest);
updateRequest();

one('#copy-text').addEventListener('click', async () => {
  const message = preview.textContent;
  try {
    await navigator.clipboard.writeText(message);
    feedback.textContent = 'Заявка скопирована.';
  } catch {
    preview.focus();
    const range = document.createRange();
    range.selectNodeContents(preview);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = 'Текст выделен. Выберите «Скопировать» в меню устройства.';
  }
});

const menu = one('.menu');
const nav = one('#nav');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
