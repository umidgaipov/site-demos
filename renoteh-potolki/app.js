'use strict';

const get = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const icon = (button, name) => button.querySelector('use').setAttribute('href', '#' + name);

const menu = get('.menu');
const nav = get('#nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  if (open) nav.querySelector('a').focus({ preventScroll: true });
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && !nav.contains(event.target)) setMenu(false);
});

// Координаты меток в процентах от полного кадра. Значения света служат для визуализации.
const scenes = [
  {
    title: 'Магнитные треки', room: 'Гостиная', level: 75, kelvin: 3000,
    points: [
      [52, 13, 'Магнитный трек', 'Чёрная линия объединяет светильники. Их положение можно менять вдоль трека.'],
      [35, 38, 'Подсветка по периметру', 'Свет отражается от стены, и край потолка кажется приподнятым.']
    ]
  },
  {
    title: 'Световые линии', room: 'Гостиная', level: 90, kelvin: 4200,
    points: [
      [42, 28, 'Световая линия', 'Светильник встроен в плоскость потолка. На виду остаётся только полоса света.'],
      [60, 42, 'Теневой профиль', 'Тонкий зазор отделяет полотно от стены и подчёркивает контур комнаты.']
    ]
  },
  {
    title: 'Скрытый карниз', room: 'Спальня', level: 65, kelvin: 3000,
    points: [
      [60, 21, 'Ниша для штор', 'Крепление спрятано выше края полотна. Шторы словно спускаются из потолка.'],
      [46, 29, 'Мягкий свет', 'Подсветка внутри ниши выделяет фактуру ткани вдоль окна.']
    ]
  }
];

const viewer = get('.viewer');
const theatre = get('#theatre');
const zoom = get('.zoom');
const photos = all('.photos img');
const markers = all('.point');
const detail = get('#detail');
const brightness = get('#brightness');
const temperature = get('#temperature');
const reset = get('.reset');
let current = 0;
let selectedPoint = null;

function showPoint(index) {
  selectedPoint = index;
  detail.hidden = index === null;
  markers.forEach((button, i) => button.setAttribute('aria-expanded', String(index === i)));
  if (detail.hidden) return;
  const [, y, title, description] = scenes[current].points[index];
  detail.style.setProperty('--point-y', y + '%');
  detail.classList.toggle('above', y > 34);
  get('#detail strong').textContent = title;
  get('#detail p').textContent = description;
}

markers.forEach((button, i) => {
  button.addEventListener('click', () => showPoint(selectedPoint === i ? null : i));
});
get('#detail button').addEventListener('click', () => {
  markers[selectedPoint].focus();
  showPoint(null);
});
document.addEventListener('click', event => {
  if (!detail.contains(event.target) && !event.target.closest('.point')) showPoint(null);
});

function renderLight() {
  const scene = scenes[current];
  const value = Number(brightness.value);
  const kelvin = Number(temperature.value);
  const shift = kelvin - scene.kelvin;
  const tint = shift < 0 ? '255, 150, 44' : '92, 179, 214';
  const intensity = Math.min(.56, Math.abs(shift) / (shift < 0 ? 3000 : 6000));
  viewer.style.setProperty('--tint', 'rgba(' + tint + ', ' + intensity + ')');
  viewer.style.setProperty('--brightness', String(1 + (value - scene.level) / 100));
  brightness.style.setProperty('--fill', (value - 10) / 90 * 100 + '%');
  get('#level').textContent = value + '%';
  get('#kelvin').textContent = kelvin + ' K';
  brightness.setAttribute('aria-valuetext', value + '%');
  temperature.setAttribute('aria-valuetext', kelvin + ' K');
  reset.disabled = value === scene.level && shift === 0;
}

function restoreLight() {
  brightness.value = scenes[current].level;
  temperature.value = scenes[current].kelvin;
  renderLight();
}

brightness.addEventListener('input', renderLight);
temperature.addEventListener('input', renderLight);
reset.addEventListener('click', restoreLight);

function showScene(index) {
  current = (index + scenes.length) % scenes.length;
  const scene = scenes[current];
  showPoint(null);
  photos.forEach((photo, i) => {
    photo.classList.toggle('active', i === current);
    photo.setAttribute('aria-hidden', String(i !== current));
  });
  markers.forEach((button, i) => {
    const [x, y, name] = scene.points[i];
    button.style.setProperty('--x', x + '%');
    button.style.setProperty('--y', y + '%');
    button.setAttribute('aria-label', name);
  });
  get('#number').textContent = '0' + (current + 1);
  get('#room').textContent = scene.room;
  get('#scene-name').textContent = scene.title;
  restoreLight();
}

get('.prev').addEventListener('click', () => showScene(current - 1));
get('.next').addEventListener('click', () => showScene(current + 1));
viewer.addEventListener('keydown', event => {
  if (event.target.matches('input')) return;
  if (event.key === 'ArrowLeft') showScene(current - 1);
  if (event.key === 'ArrowRight') showScene(current + 1);
});

let start = null;
viewer.addEventListener('touchstart', event => {
  start = event.touches.length === 1 && !event.target.closest('button, .console, #detail')
    ? event.touches[0] : null;
}, { passive: true });
viewer.addEventListener('touchend', event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  start = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    showScene(current + (dx < 0 ? 1 : -1));
  }
}, { passive: true });

zoom.addEventListener('click', () => {
  if (theatre.open) {
    theatre.close();
    return;
  }
  theatre.append(viewer);
  icon(zoom, 'cross');
  zoom.setAttribute('aria-label', 'Закрыть фото');
  theatre.showModal();
  zoom.focus({ preventScroll: true });
});
theatre.addEventListener('close', () => {
  get('#studio').append(viewer);
  icon(zoom, 'expand');
  zoom.setAttribute('aria-label', 'Развернуть фото');
  showPoint(null);
  zoom.focus({ preventScroll: true });
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (selectedPoint !== null) {
    event.preventDefault();
    markers[selectedPoint].focus();
    showPoint(null);
  } else if (nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
showScene(0);

const form = get('#request');
const choices = all('.choice');
const options = all('.options input');
const preview = get('#message');
const greeting = preview.textContent;
const feedback = get('#feedback');
const copy = get('#copy-text');
const waLinks = all('a[data-messenger="whatsapp"]').map(link => ({
  link, base: link.getAttribute('href')
}));
const tgBotLinks = all('a[data-tg-bot]');

async function copyMessage(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Переходим к запасному способу копирования ниже.
    }
  }
  const helper = document.createElement('textarea');
  helper.value = text;
  helper.setAttribute('readonly', '');
  helper.style.position = 'fixed';
  helper.style.opacity = '0';
  document.body.append(helper);
  helper.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  helper.remove();
  return ok;
}

function selectPreviewText() {
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(preview);
  selection.removeAllRanges();
  selection.addRange(range);
}

function compose() {
  const parts = [greeting];
  const space = get('#space').value;
  const area = Number(get('#area').value);
  const wishes = get('#wishes').value.trim();
  const selected = options.filter(option => option.checked).map(option => option.value);
  if (space) parts.push('Помещение: ' + space + '.');
  if (Number.isFinite(area) && area > 0) {
    parts.push('Площадь: ' + String(area).replace('.', ',') + ' м².');
  }
  if (selected.length) parts.push('Интересуют решения: ' + selected.join(', ') + '.');
  if (wishes) parts.push('Пожелания: ' + wishes);
  preview.textContent = parts.join('\n');
  const encoded = encodeURIComponent(preview.textContent);
  waLinks.forEach(({ link, base }) => link.setAttribute('href', base + '?text=' + encoded));
  choices.forEach(button => {
    const active = get('#' + button.dataset.choice).checked;
    button.setAttribute('aria-pressed', String(active));
    icon(button, active ? 'check' : 'plus');
  });
  feedback.textContent = '';
  icon(copy, 'copy');
}

choices.forEach(button => {
  button.addEventListener('click', () => {
    const option = get('#' + button.dataset.choice);
    option.checked = !option.checked;
    compose();
  });
});
form.addEventListener('input', compose);
form.addEventListener('change', compose);
form.addEventListener('submit', event => event.preventDefault());
window.addEventListener('pageshow', compose);
compose();

tgBotLinks.forEach(link => {
  link.addEventListener('click', () => {
    const text = preview.textContent;
    // Чистая ссылка на Telegram-бот без query-параметра: копируем текст заявки в буфер.
    copyMessage(text).then(ok => {
      if (preview.textContent !== text) return;
      if (ok) {
        icon(copy, 'check');
        feedback.textContent = 'Текст заявки скопирован — вставьте его в бот @renoteh_bot.';
      } else {
        selectPreviewText();
        feedback.textContent = 'Текст выделен — скопируйте (Ctrl+C) и вставьте его в бот @renoteh_bot.';
      }
    });
  });
});

copy.addEventListener('click', async () => {
  const text = preview.textContent;
  const ok = await copyMessage(text);
  if (preview.textContent !== text) return;
  if (ok) {
    icon(copy, 'check');
    feedback.textContent = 'Сообщение скопировано';
  } else {
    selectPreviewText();
    feedback.textContent = 'Текст выделен. Выберите «Копировать» в меню или нажмите Ctrl+C.';
  }
});
