'use strict';

const find = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const menu = find('.menu');
const nav = find('#nav');

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  toggleMenu(open);
  if (open) nav.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const scenes = [
  { finish: 'Дуб и слоновая кость', layout: 1 },
  { finish: 'Графит и мрамор', layout: 0 },
  { finish: 'Орех и травертин', layout: 3 },
];
const pictures = all('.scenes img');
let current = 0;
function slide(by) {
  current = (current + by + scenes.length) % scenes.length;
  pictures.forEach((picture, index) => {
    picture.classList.toggle('current', index === current);
    picture.setAttribute('aria-hidden', String(index !== current));
  });
  find('#material').textContent = scenes[current].finish;
  find('#number').textContent = String(current + 1).padStart(2, '0');
}
find('.next').addEventListener('click', () => slide(1));
find('.prev').addEventListener('click', () => slide(-1));
let start;
find('.hero').addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
find('.hero').addEventListener('touchend', event => {
  if (!start) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(end.clientY - start.clientY)) slide(dx < 0 ? 1 : -1);
  start = null;
});

const plans = [
  ['Прямая кухня', 'Вся рабочая зона вдоль одной стены. В узкой комнате остаётся свободный проход, а в студии появляется место для обеденного стола.',
    'Идея отделки — гладкие матовые фасады и светлая столешница с тонким рисунком камня.'],
  ['Угловая кухня', 'Две смежные стены дают больше места для готовки. Мойку и варочную панель можно разнести по разным сторонам, оставив между ними рабочую поверхность.',
    'Для нижних шкафов подойдёт декор под дуб, для верхних — эмаль в тёплом белом оттенке.'],
  ['П-образная кухня', 'Три стороны удобно разделить на зоны хранения, мойки и готовки. Важно оставить в центре место для открытых ящиков и дверцы посудомоечной машины.',
    'Светлый матовый МДФ и столешница под известняк помогут сохранить ощущение простора.'],
  ['Кухня с островом', 'В просторной кухне-гостиной остров отделяет зону готовки от места отдыха. Со стороны гостиной можно предусмотреть места для завтрака.',
    'Для контраста попробуйте шпон ореха на фасадах и светлый кварцевый агломерат на острове.'],
  ['Кухня до потолка', 'На самый верх можно убрать сезонную посуду и редко используемую технику. Такую высоту шкафов можно выбрать и для прямой, и для угловой кухни.',
    'Для верхнего ряда подойдёт матовая эмаль в тон стен, для нижнего — фасады с текстурой дерева.'],
];

// Axonometric furniture sketch. Coordinates are relative, not production dimensions.
function drawKitchen(index) {
  const svg = find('#sketch');
  svg.setAttribute('viewBox', '0 -14 600 394');
  const tall = index === 4;
  const corner = index === 1 || index === 2;
  const depth = 54;
  const width = 378;
  const height = tall ? 209 : 175;
  const x0 = [95, 72, 52, 63, 95][index];
  const y0 = [290, 264, 248, 250, 303][index];
  const point = ([x, y, z]) => [x0 + x + y * .55, y0 - x * .19 + y * .43 - z]
    .map(n => n.toFixed(1)).join(',');
  svg.replaceChildren();
  function path(points, fill = 'none', stroke = '#2c4a68', weight = 1) {
    const shape = document.createElementNS(svg.namespaceURI, 'path');
    shape.setAttribute('d', 'M' + points.map(point).join('L') + (fill === 'none' ? '' : 'Z'));
    shape.setAttribute('fill', fill);
    shape.setAttribute('stroke', stroke);
    shape.setAttribute('stroke-width', weight);
    svg.append(shape);
  }
  function top(x, y, z, w, d, color, edge, weight) {
    path([[x,y,z], [x+w,y,z], [x+w,y+d,z], [x,y+d,z]], color, edge, weight);
  }
  function box(x, y, z, w, d, h, front, side = '#94a9be', lid = '#dde5ec') {
    const f = y + d;
    const t = z + h;
    path([[x,y,z], [x,f,z], [x,f,t], [x,y,t]], side);
    path([[x,f,z], [x+w,f,z], [x+w,f,t], [x,f,t]], front);
    top(x,y,t,w,d,lid);
  }
  const oak = '#b98e66';
  const cream = '#f4f6f8';
  const stone = '#ffffff';
  const shadow = '#cbd5de';
  const graphite = '#14324f';
  const light = '#8ea2b5';
  top(-8,0,0,width+10,depth+9,shadow,'none');
  if (corner) top(316,40,0,68,168,shadow,'none');
  if (index === 2) top(-8,40,0,65,163,shadow,'none');
  if (index === 3) top(90,119,0,220,87,shadow,'none');
  // Dimension lines
  const end = corner ? 201 : depth;
  path([[-17,-7,0], [-17,-7,height]],'none',light);
  for (const z of [0,height]) {
    path([[-26,-7,z], [0,-7,z]],'none',light);
    path([[-21,-7,z-4], [-13,-7,z+4]],'none',light);
  }
  path([[0,end+24,0], [width,end+24,0]],'none',light);
  for (const x of [0,width]) {
    path([[x,end+10,0], [x,end+36,0]],'none',light);
    path([[x-5,end+20,0], [x+5,end+28,0]],'none',light);
  }
  box(2,2,0,width-4,47,7,graphite,graphite);
  box(54,0,70,324,2,46,'#e2e8ee');
  // Paint the farthest cabinets first so the adjoining side panels stay hidden.
  for (let x = width - 54; x >= 54; x -= 54) {
    box(x,0,7,54,depth,61,oak);
    if (x === 108 || x === 270) {
      for (const z of [26,47]) path([[x,depth,z],[x+54,depth,z]]);
    }
    for (let j = 5; j < 54; j += 5) {
      path([[x+j,depth,8],[x+j,depth,67]],'none','#956c48',.45);
    }
    box(x,0,116,54,32,59,cream,'#c3ced9');
  }
  box(54,0,68,325,56,5,cream,'#cdd8e2',stone);
  top(220,8,73,46,39,graphite);
  for (const x of [224,245]) for (const y of [12,29]) top(x,y,73,15,13,'none','#aebdcb',.8);
  top(112,13,73,43,34,'#c9d4de');
  path([[133,8,73],[133,8,101],[133,24,101],[133,24,94]],'none',graphite,2.6);
  box(0,0,6,54,depth,169,cream,'#bfcbd7');
  path([[0,depth,60],[54,depth,60]]);
  box(2,54,76,50,1,43,graphite);
  path([[7,55,109],[47,55,109]],'none',stone,2);
  if (tall) for (let x=width-54; x>=0; x-=54) box(x,0,175,54,depth,34,cream,'#bfcbd7');
  function wing(x) {
    box(x+3,54,0,48,144,7,graphite,graphite);
    for (let y=54; y<201; y+=49) box(x,y,7,54,49,61,oak,'#a8805c');
    box(x-1,56,68,56,147,5,cream,'#cdd8e2',stone);
  }
  if (corner) wing(324);
  if (index === 2) wing(0);
  if (index === 3) {
    box(105,125,0,196,66,70,oak);
    for (let x=109; x<301; x+=4) path([[x,191,0],[x,191,70]],'none','#74502f');
    box(92,119,0,12,79,71,cream,'#d5dee6');
    box(92,119,70,220,79,7,cream,'#d5dee6',stone);
  }
}

const tabs = all('[role="tab"]');
let selectedPlan = 0;
function selectPlan(index) {
  selectedPlan = index;
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
  });
  find('#plan').setAttribute('aria-labelledby', tabs[index].id);
  find('#sheet').textContent = 'Эскиз 0' + (index + 1) + ' / 05';
  ['#layout', '#scenario', '#finish'].forEach((selector, i) => {
    find(selector).textContent = plans[index][i];
  });
  drawKitchen(index);
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectPlan(index));
  tab.addEventListener('keydown', event => {
    const move = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
    if (!(event.key in move)) return;
    event.preventDefault();
    selectPlan((move[event.key] + tabs.length) % tabs.length);
    tabs[selectedPlan].focus();
  });
});
selectPlan(0);

const modal = find('#calc');
const question = find('#question');
const lengthInput = find('#length');
const choices = find('#choices');
const advance = find('#advance');
const back = find('.back');
const send = find('#send');
const titles = ['Форма кухни', 'Примерная длина', 'Стиль фасадов', 'Столешница', 'Запрос готов'];
const options = [
  plans.map(plan => plan[0]), null,
  ['Гладкие матовые', 'С текстурой дерева', 'Рамочные', 'Нужен совет'],
  ['Ламинированная', 'Кварцевый агломерат', 'Акриловый камень', 'Нужен совет'],
];
let step = 0;
let answers = [];
let opener;

function clearError() {
  lengthInput.removeAttribute('aria-invalid');
  find('#error').textContent = '';
}
lengthInput.addEventListener('input', clearError);
function renderStep() {
  const ready = step === 4;
  find('#progress').textContent = ready ? 'Расчёт проекта' : 'Шаг ' + (step + 1) + ' из 4';
  question.textContent = titles[step];
  find('#length-step').hidden = step !== 1;
  choices.hidden = !options[step];
  find('#result').hidden = !ready;
  send.hidden = !ready;
  advance.hidden = ready;
  back.hidden = step === 0;
  advance.textContent = step === 3 ? 'Подготовить запрос' : 'Далее';
  clearError();
  choices.replaceChildren();
  if (options[step]) {
    options[step].forEach((text, index) => {
      const label = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'option';
      radio.required = true;
      radio.checked = answers[step] === index;
      radio.addEventListener('change', () => { answers[step] = index; });
      label.append(radio, text);
      choices.append(label);
    });
  }
  if (ready) {
    const message = [
      'Здравствуйте! Хочу рассчитать кухню в Брянске.',
      'Планировка — ' + options[0][answers[0]].toLowerCase() + '.',
      'Примерная длина — ' + answers[1] + ' м.',
      'Фасады — ' + options[2][answers[2]].toLowerCase() + '.',
      'Столешница — ' + options[3][answers[3]].toLowerCase() + '.',
      'Подскажите, когда можно договориться о замере?',
    ].join('\n');
    find('#message').textContent = message;
    find('#status').textContent = 'Демо · Сообщение подготовлено. Нажмите кнопку: текст скопируется, вставьте его в чат с ботом.';
  }
  modal.scrollTop = 0;
  if (modal.open) question.focus({ preventScroll: true });
}
all('[data-calc]').forEach(button => button.addEventListener('click', () => {
  opener = nav.contains(button) ? menu : button;
  step = 0;
  answers = [button.dataset.calc === 'catalog' ? selectedPlan : scenes[current].layout, '', 3, 3];
  lengthInput.value = '';
  renderStep();
  modal.showModal();
  question.focus();
}));
find('#brief').addEventListener('submit', event => {
  event.preventDefault();
  if (step >= 4) return;
  if (step === 1) {
    const value = lengthInput.value.trim().replace(',', '.');
    if (!/^\d+(?:\.\d{1,2})?$/.test(value) || Number(value) <= 0) {
      lengthInput.setAttribute('aria-invalid', 'true');
      find('#error').textContent = 'Укажите длину больше нуля, например 3,5 или 4.';
      lengthInput.focus();
      return;
    }
    answers[1] = String(Number(value)).replace('.', ',');
  }
  step++;
  renderStep();
});
back.addEventListener('click', () => {
  if (step > 0) {
    step--;
    renderStep();
  }
});
find('.close').addEventListener('click', () => modal.close());
modal.addEventListener('click', event => {
  if (event.target === modal) modal.close();
});
modal.addEventListener('close', () => opener?.focus({ preventScroll: true }));

// The bot cannot receive prefilled text, so the request goes through the clipboard.
const toast = find('#toast');
const greeting = 'Здравствуйте! Хочу рассчитать кухню в Брянске.';
let toastTimer;

function legacyCopy(text, host) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  host.append(area);
  area.select();
  let done = false;
  try { done = document.execCommand('copy'); } catch { done = false; }
  area.remove();
  return done;
}

async function copyText(text, host) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return legacyCopy(text, host);
  }
}

all('[data-bot]').forEach(link => link.addEventListener('click', async () => {
  const inDialog = link === send;
  const text = inDialog ? find('#message').textContent : greeting;
  const copied = await copyText(text, inDialog ? modal : document.body);
  const note = copied
    ? 'Текст заявки скопирован. Вставьте его в чат с ботом и отправьте.'
    : 'Скопируйте текст вручную и вставьте в чат с ботом: ' + (inDialog ? 'он показан выше.' : text);
  if (inDialog) {
    find('#status').textContent = note;
    return;
  }
  toast.textContent = note;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 12000);
}));

// Keep content visible when motion is reduced or the observer is unavailable.
if (typeof IntersectionObserver === 'function' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.replace('reveal', 'revealed');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px 80px 0px' });
  all('.steps li, .trust, .faq').forEach(section => {
    section.classList.add('reveal');
    observer.observe(section);
  });
}
