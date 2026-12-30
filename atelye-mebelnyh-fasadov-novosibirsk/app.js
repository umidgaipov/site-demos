'use strict';

const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const tray = one('.tray');
const samples = all('.sample');
const finishes = all('.finishes button');
const rooms = all('.rooms button');
const tasks = all('.tasks button');
const scenes = all('[data-scene]');
const details = one('#details');
const send = one('#send');
const chat = send.href;
const svgNS = 'http://www.w3.org/2000/svg';

// Длинные волокна с изгибами вокруг сердцевины древесины.
const fibres = one('#fibres');
for (let i = 0; i < 234; i++) {
  const line = document.createElementNS(svgNS, 'path');
  const u = i / 234;
  const x = u * 220 + Math.sin(i * 7.31) * 0.8;
  const wave = Math.sin(u * 24) * 5 + Math.sin(u * 52);
  const crown = Math.exp(-Math.pow((u - 0.42) * 6, 2)) * 24;
  line.setAttribute('d', `M${x} -2 q${wave} 70 ${crown} 146 t${-crown} 171`);
  line.setAttribute('stroke-width', 0.36 + 0.28 * Math.cos(i * 3.7));
  line.setAttribute('opacity', 0.17 + 0.12 * Math.sin(i * 0.26));
  fibres.appendChild(line);
}

// Координаты створок на трёх эскизах. Парные ручки обращены друг к другу.
function row(scene, x, y, width, height, count) {
  const group = one(`[data-scene="${scene}"] .fronts`);
  for (let i = 0; i < count; i++) {
    const leaf = document.createElementNS(svgNS, 'use');
    const mirror = i % 2 === 1;
    const left = x + i * (width + 2) + (mirror ? width : 0);
    leaf.setAttribute('transform', `translate(${left} ${y}) scale(${(mirror ? -width : width) / 220} ${height / 312})`);
    group.appendChild(leaf);
  }
}

row('kitchen', 228, 33, 90.5, 130, 4);
row('kitchen', 44, 240, 90, 121, 2);
row('kitchen', 321, 240, 90, 121, 3);
row('closet', 138, 19, 89.5, 341, 4);
row('dresser', 88, 218, 114.5, 138, 4);

const leaves = all('.fronts use');
const objects = ['кухни', 'шкафа', 'комода'];
const furniture = ['кухню', 'шкаф', 'комод'];
const reliefs = {
  linear: 'Рельеф идёт от кромки до кромки. В соседних створках повторяется один и тот же шаг реек.',
  frame: 'Ступенчатая фрезеровка обрамляет ровную середину. При боковом свете видна каждая ступень.',
  arch: one('#relief').textContent,
  plain: 'Плоскость без фрезеровки. На древесных оттенках хорошо виден рисунок волокон.',
  edge: 'Тонкий кант вдоль кромки очерчивает каждую створку. Середина остаётся гладкой.'
};
const placeholders = [
  'Например, ширина и высота дверец, сколько штук нужно',
  'Например, ширина и высота ниши, расположение секций',
  'Например, размеры каждой позиции и количество деталей'
];
let sample = samples[2];
let room = 0;
let task = 0;

function mark(group, selected) {
  group.forEach(item => item.setAttribute('aria-pressed', String(item === selected)));
}

function message() {
  const request = [
    `Нужны фасады для ${objects[room]} на замену старым.`,
    `Хочу заказать ${furniture[room]} целиком.`,
    `Нужна партия фасадов для ${objects[room]}.`
  ][task];
  const lines = [
    'Здравствуйте! ' + request,
    `На сайте понравился образец «${sample.textContent.trim()}», оттенок «${one('#tone').textContent}».`,
    details.value.trim(),
    'Можно сделать такие фасады? Что нужно для расчёта?'
  ];
  send.href = chat + '?text=' + encodeURIComponent(lines.filter(Boolean).join('\n'));
}

function render() {
  const index = samples.indexOf(sample);
  const profile = sample.textContent.trim();
  const finish = finishes.find(item => item.dataset.tone === sample.dataset.tone);
  mark(samples, sample);
  mark(finishes, finish);
  mark(rooms, rooms[room]);
  mark(tasks, tasks[task]);
  tray.style.setProperty('--offset', 2 - index);
  one('#tone').textContent = finish.title;
  one('#choice').textContent = profile + ' · ' + finish.title;
  one('#relief').textContent = reliefs[sample.dataset.model];
  one('.elevation').dataset.tone = sample.dataset.tone;
  one('#sketch-title').textContent = `${rooms[room].textContent} с фасадами «${profile}», оттенок «${finish.title}»`;
  scenes.forEach(scene => {
    if (scene.dataset.scene === rooms[room].dataset.set) scene.removeAttribute('hidden');
    else scene.setAttribute('hidden', '');
  });
  leaves.forEach(leaf => leaf.setAttribute('href', '#' + sample.dataset.model));
  details.placeholder = placeholders[task];
  one('#hint').textContent = [
    `Можно начать с фото ${objects[room]}. Прикрепите его в чате.`,
    'В чате можно приложить эскиз или фото места для мебели.',
    'Если есть список деталей, прикрепите его в чате.'
  ][task];
  message();
}

function select(item) {
  sample = item;
  render();
}

samples.forEach(item => {
  item.addEventListener('click', () => select(item));
  item.addEventListener('focus', () => {
    if (item.matches(':focus-visible')) select(item);
  });
});
finishes.forEach(item => item.addEventListener('click', () => {
  sample.dataset.tone = item.dataset.tone;
  render();
}));
rooms.forEach((item, index) => item.addEventListener('click', () => {
  room = index;
  render();
}));
tasks.forEach((item, index) => item.addEventListener('click', () => {
  task = index;
  render();
}));

function step(delta) {
  select(samples[(samples.indexOf(sample) + delta + samples.length) % samples.length]);
}

all('.arrows button').forEach((item, index) => item.addEventListener('click', () => step(index ? 1 : -1)));
let start;
tray.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
tray.addEventListener('touchend', event => {
  if (!start || !window.matchMedia('(max-width: 739px)').matches) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) {
    step(dx < 0 ? 1 : -1);
  }
  start = null;
}, { passive: true });
details.addEventListener('input', message);
window.addEventListener('pageshow', render);
render();
