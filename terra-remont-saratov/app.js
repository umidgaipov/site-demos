'use strict';

const menu = document.querySelector('#menu');
const toggle = document.querySelector('.menu-toggle');

function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}

toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.header')) setMenu(false);
});

// Порядок совпадает с .frame в index.html: [гостиная, детали, санузел].
const detailsByPhoto = [
  [
    [0.372, 0.345, 'Фактурная штукатурка', 'Боковой свет подчёркивает рельеф. Образец отделки лучше посмотреть у окна и в глубине комнаты.'],
    [0.678, 0.718, 'Дубовый паркет', 'Рисунок ёлочки продолжается из гостиной в столовую. На границе двух зон нет порога.']
  ],
  [
    [0.345, 0.73, 'Теневой плинтус', 'Вместо выступающего бортика вдоль стены идёт тонкая тёмная линия. На длинном участке особенно заметна разница в ширине зазора.'],
    [0.5, 0.435, 'Скрытая дверь', 'Полотно и стена лежат в одной плоскости. Контур двери читается по узкому вертикальному зазору.']
  ],
  [
    [0.36, 0.42, 'Ниша в душевой', 'Чтобы по краям ниши не пришлось укладывать узкие полосы плитки, её размеры выбирают вместе с раскладкой облицовки.'],
    [0.662, 0.535, 'Скрытый смеситель', 'Излив выходит из стены над чашей. Его длину выбирают вместе с раковиной, чтобы струя попадала в чашу подальше от края.']
  ]
];

const gallery = document.querySelector('.gallery');
const frames = Array.from(gallery.querySelectorAll('.frame'));
const points = gallery.querySelector('.points');
const note = gallery.querySelector('.note');
const viewer = document.querySelector('#viewer');
const largePhoto = viewer.querySelector('img');
let slide = 0;
let activePoint = null;

function closeNote(restoreFocus = false) {
  if (!activePoint) return;
  activePoint.setAttribute('aria-expanded', 'false');
  note.hidden = true;
  if (restoreFocus) activePoint.focus({ preventScroll: true });
  activePoint = null;
}

function positionPoints() {
  const width = gallery.clientWidth;
  const height = gallery.clientHeight;
  const scale = Math.max(width / 1344, height / 756);
  detailsByPhoto[slide].forEach(([x, y], index) => {
    const point = points.children[index];
    const left = width / 2 + (x - 0.5) * 1344 * scale;
    const top = height / 2 + (y - 0.5) * 756 * scale;
    point.style.left = left + 'px';
    point.style.top = top + 'px';
    if (point !== activePoint) return;
    const offset = Math.min(width - note.offsetWidth - 16, left - note.offsetWidth / 2);
    note.style.left = Math.max(16, offset) + 'px';
    note.style.top = (top < height * 0.48 ? top + 32 : top - note.offsetHeight - 32) + 'px';
  });
}

function renderPoints() {
  closeNote();
  points.replaceChildren();
  detailsByPhoto[slide].forEach(([, , title, description]) => {
    const point = document.createElement('button');
    point.type = 'button';
    point.className = 'point';
    point.setAttribute('aria-label', title);
    point.setAttribute('aria-expanded', 'false');
    point.setAttribute('aria-controls', note.id);
    point.addEventListener('click', () => {
      const wasOpen = activePoint === point;
      closeNote();
      if (wasOpen) return;
      activePoint = point;
      point.setAttribute('aria-expanded', 'true');
      note.querySelector('strong').textContent = title;
      note.querySelector('p').textContent = description;
      note.hidden = false;
      positionPoints();
    });
    points.append(point);
  });
  positionPoints();
}

function syncViewer() {
  const frame = frames[slide];
  largePhoto.src = frame.src;
  largePhoto.alt = frame.alt;
  viewer.querySelector('.scene').textContent = frame.dataset.name;
}

function move(step) {
  if (points.contains(document.activeElement) || note.contains(document.activeElement)) {
    gallery.focus({ preventScroll: true });
  }
  slide = (slide + step + frames.length) % frames.length;
  frames.forEach((frame, index) => {
    frame.classList.toggle('current', index === slide);
    frame.setAttribute('aria-hidden', String(index !== slide));
  });
  gallery.querySelector('.scene').textContent = frames[slide].dataset.name;
  gallery.querySelector('.counter b').textContent = String(slide + 1).padStart(2, '0');
  gallery.style.setProperty('--progress', (slide + 1) / frames.length * 100 + '%');
  renderPoints();
  if (viewer.open) syncViewer();
}

renderPoints();
new ResizeObserver(positionPoints).observe(gallery);
note.querySelector('.close').addEventListener('click', () => closeNote(true));
document.addEventListener('click', event => {
  if (!event.target.closest('.point, .note')) closeNote();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  closeNote(true);
  if (menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
gallery.querySelector('.enlarge').addEventListener('click', () => {
  closeNote();
  syncViewer();
  viewer.showModal();
});
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});

document.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => move(Number(button.dataset.step)));
});
[gallery, viewer].forEach(surface => {
  surface.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  });
  let start;
  surface.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || event.target.closest('button, .note')) return;
    start = event.isPrimary ? event : null;
  });
  surface.addEventListener('pointercancel', () => { start = null; });
  surface.addEventListener('pointerup', event => {
    if (!start) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
  });
});

const stages = document.querySelectorAll('.stage-list details');
const sample = document.querySelector('.sample img');
stages.forEach(stage => {
  stage.addEventListener('toggle', () => {
    if (!stage.open) return;
    stages.forEach(other => {
      if (other !== stage) other.open = false;
    });
    const photo = frames[Number(stage.dataset.photo)];
    sample.src = photo.src;
    sample.alt = photo.alt;
    document.querySelector('figcaption').textContent = stage.dataset.caption;
  });
});

const form = document.querySelector('#builder');
const area = document.querySelector('#area');
const range = document.querySelector('#range');
const areaError = document.querySelector('#area-error');
const preview = document.querySelector('#preview');
const messengers = Array.from(document.querySelectorAll('a[data-messenger]')).map(link => ({
  el: link,
  base: link.getAttribute('href')
}));
const copy = document.querySelector('#copy');
const feedback = document.querySelector('.feedback');

function updateDraft(fromRange = false) {
  const raw = area.value.trim();
  const size = Number(raw.replace(',', '.'));
  const valid = /^\d+([.,]\d+)?$/.test(raw) && size > 0;
  areaError.hidden = valid;
  area.setAttribute('aria-invalid', String(!valid));
  feedback.textContent = '';
  copy.disabled = !valid;
  if (!valid) {
    messengers.forEach(({ el }) => {
      el.removeAttribute('href');
      el.setAttribute('aria-disabled', 'true');
    });
    preview.textContent = 'Укажите площадь квартиры, чтобы подготовить заявку.';
    return;
  }

  if (!fromRange) {
    range.min = String(Math.min(1, size));
    range.max = String(Math.max(200, Math.ceil(size)));
  }
  range.value = String(size);
  const housing = form.elements.housing.value;
  const service = form.elements.service.value;
  const meters = raw.replace('.', ',').replace(/^0+(?=\d)/, '');
  const message = [
    'Здравствуйте, студия Terra! Хочу получить расчёт сметы для квартиры в Саратове.',
    '',
    'Тип жилья — ' + housing,
    'Площадь — ' + meters + ' м²',
    'Формат работ — ' + service,
    '',
    'Что нужно для расчёта?'
  ].join('\n');

  preview.textContent = message;
  const encoded = '?text=' + encodeURIComponent(message);
  messengers.forEach(({ el, base }) => {
    el.removeAttribute('aria-disabled');
    el.href = base + encoded;
  });
}

form.addEventListener('input', event => {
  const fromRange = event.target === range;
  if (fromRange) area.value = String(Math.max(1, Math.round(Number(range.value))));
  updateDraft(fromRange);
});
form.addEventListener('submit', event => event.preventDefault());
updateDraft();

copy.addEventListener('click', async () => {
  const message = preview.textContent;
  try {
    await navigator.clipboard.writeText(message);
    if (preview.textContent === message) feedback.textContent = 'Заявка скопирована';
  } catch {
    if (preview.textContent !== message) return;
    preview.focus();
    const selection = window.getSelection();
    selection.selectAllChildren(preview);
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {
      // Выделение остаётся доступным для ручного копирования.
    }
    if (copied) selection.removeAllRanges();
    feedback.textContent = copied ? 'Заявка скопирована' : 'Текст выделен. Скопируйте его через меню устройства.';
  }
});
