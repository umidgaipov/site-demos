'use strict';

const find = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));

const scenes = [
  {
    key: 'loggia',
    caption: 'Балкон и лоджия',
    label: 'Угловое остекление',
    detail: 'В этой лоджии свет идёт с двух сторон. Если рядом с окном будет кресло или стол, заранее продумайте открывание створок и москитные сетки.'
  },
  {
    key: 'panoramic',
    caption: 'Панорамные окна',
    label: 'Антрацитовый профиль',
    detail: 'Тёмные вертикали подчёркивают высоту окон. При подборе обсудите цвет профиля со стороны комнаты и фасада.'
  },
  {
    key: 'room',
    caption: 'Окно в комнату',
    label: 'Три створки',
    detail: 'Здесь центральная часть шире боковых. Подумайте, какие створки удобно открывать для проветривания и мытья окна.'
  }
];

const stage = find('.stage');
const photos = all('.scene');
const choices = all('[data-scene]');
const point = find('.point');
const viewer = find('#viewer');
const fullPhoto = find('#full-photo');
const form = find('#options');
const kinds = all('[name="kind"]');
const preview = find('#preview');
const previewPhoto = find('#preview-photo');
const messengers = all('[data-messenger]').map(el => ({
  el,
  base: el.getAttribute('href')
}));
const feedback = find('#feedback');
const hint = feedback.textContent;
const burger = find('.burger');
const nav = find('#nav');
let current = 0;

function buildMessage(kind, place, wishes, note) {
  const lines = [
    'Здравствуйте, Оконная сфера! Помогите, пожалуйста, с подбором.',
    '',
    'Запрос: ' + kind + '.',
    'Объект: ' + place + '.'
  ];
  if (wishes.length) lines.push('Важно: ' + wishes.join(', ') + '.');
  if (note.trim()) lines.push('Детали: ' + note.trim());
  return lines.join('\n');
}

function updateDraft() {
  const data = new FormData(form);
  const message = buildMessage(data.get('kind'), data.get('place'), data.getAll('wish'), data.get('note'));
  const encoded = encodeURIComponent(message);
  preview.textContent = message;
  messengers.forEach(({ el, base }) => {
    el.href = base + '?text=' + encoded;
  });
  previewPhoto.hidden = !kinds[current].checked;
  previewPhoto.src = photos[current].src;
  feedback.textContent = hint;
}

function setDetail(open) {
  point.setAttribute('aria-expanded', String(open));
  find('#detail').hidden = !open;
}

function selectScene(index) {
  current = (index + scenes.length) % scenes.length;
  const scene = scenes[current];
  setDetail(false);
  stage.dataset.index = String(current);
  stage.dataset.photo = scene.key;
  photos.forEach((photo, i) => {
    photo.classList.toggle('active', i === current);
    photo.setAttribute('aria-hidden', String(i !== current));
    choices[i].setAttribute('aria-pressed', String(i === current));
  });
  find('[data-current]').textContent = '0' + (current + 1);
  all('[data-caption]').forEach(caption => { caption.textContent = scene.caption; });
  find('#detail-name').textContent = scene.label;
  find('#detail-body').textContent = scene.detail;
  fullPhoto.src = photos[current].src;
  fullPhoto.alt = photos[current].alt;
  kinds[current].checked = true;
  updateDraft();
}

choices.forEach(button => {
  button.addEventListener('click', () => {
    selectScene(Number(button.dataset.scene));
    if (stage.getBoundingClientRect().bottom < stage.clientHeight * .65) {
      stage.scrollIntoView({ block: 'center' });
    }
  });
});

all('[data-step]').forEach(button => {
  button.addEventListener('click', () => selectScene(current + Number(button.dataset.step)));
});

form.addEventListener('input', event => {
  const index = kinds.indexOf(event.target);
  if (index >= 0 && index < scenes.length) selectScene(index);
  else updateDraft();
});

point.addEventListener('click', () => setDetail(find('#detail').hidden));
find('.detail a').addEventListener('click', () => selectScene(current));

find('.enlarge').addEventListener('click', () => {
  setDetail(false);
  viewer.showModal();
});
find('.close').addEventListener('click', () => viewer.close());

all('[data-swipe]').forEach(surface => {
  let start = null;
  surface.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  surface.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) {
      selectScene(current + (dx < 0 ? 1 : -1));
    }
  });
});

function setMenu(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
}

burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!burger.contains(event.target)) setMenu(false);
  if (!find('.annotation').contains(event.target)) setDetail(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (nav.classList.contains('open')) burger.focus();
    if (!find('#detail').hidden) point.focus();
    setDetail(false);
    setMenu(false);
  }
  if (viewer.open || find('.showcase').contains(event.target)) {
    if (event.key === 'ArrowRight') selectScene(current + 1);
    if (event.key === 'ArrowLeft') selectScene(current - 1);
  }
});

find('#copy-request').addEventListener('click', async () => {
  const message = preview.textContent;
  try {
    await navigator.clipboard.writeText(message);
    if (preview.textContent === message) feedback.textContent = 'Заявка скопирована.';
  } catch {
    if (preview.textContent !== message) return;
    preview.focus();
    const selection = window.getSelection();
    selection.selectAllChildren(preview);
    feedback.textContent = 'Текст выделен. Выберите «Копировать» в меню или нажмите Ctrl+C.';
  }
});

selectScene(0);
