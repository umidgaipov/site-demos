'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);

function setupNavigation() {
  const menu = $('.menu');
  const nav = $('#nav');
  function toggle(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggle(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggle(false);
      menu.focus();
    }
  });
}

function setupGallery() {
  const scene = $('.scene');
  const main = $('.scene img');
  const thumb = $('.snapshot img');
  const viewer = $('#viewer');
  const full = $('#viewer img');
  const slides = [main, thumb].map((img, index) => ({
    src: img.getAttribute('src'), alt: img.alt,
    title: index ? 'Робототехника' : 'Кампус'
  }));
  let index = 0;

  function render() {
    const active = slides[index];
    const other = slides[1 - index];
    for (const img of [main, full]) {
      img.src = active.src;
      img.alt = active.alt;
    }
    main.classList.toggle('robot', index === 1);
    thumb.src = other.src;
    thumb.alt = other.alt;
    $('.snapshot b').textContent = other.title;
    $('.counter b').textContent = '0' + (index + 1);
    scene.setAttribute('aria-label', active.title + '. На весь экран');
    $('.lightbar span').textContent = active.title + ' · ' + (index + 1) + ' / 2';
  }
  function change(direction) {
    index = (index + direction + slides.length) % slides.length;
    render();
    if (main.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      (viewer.open ? full : main).animate([
        { opacity: .6, transform: 'scale(1.035)' }, { opacity: 1, transform: 'scale(1)' }
      ], { duration: 280, easing: 'ease-out' });
    }
  }

  all('.next, .snapshot').forEach(button => button.addEventListener('click', () => change(1)));
  all('.prev').forEach(button => button.addEventListener('click', () => change(-1)));
  for (const region of [$('.gallery'), viewer]) {
    region.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        change(event.key === 'ArrowRight' ? 1 : -1);
      }
    });
  }
  for (const surface of [scene, full]) {
    let start = null;
    let swiped = false;
    surface.addEventListener('touchstart', event => {
      swiped = false;
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    surface.addEventListener('touchcancel', () => { start = null; });
    surface.addEventListener('touchend', event => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        swiped = true;
        change(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
    surface.addEventListener('click', event => {
      if (surface === scene && (!swiped || !event.detail)) viewer.showModal();
      swiped = false;
    });
  }
  $('.close').addEventListener('click', () => viewer.close());
  render();
}

function setupStudio() {
  const grid = $('.grid');
  const undo = $('.undo');
  const colors = ['#ffffff', '#151831', '#4946f7', '#c3f544', '#ff704d', '#f57acb'];
  const names = ['Белый, ластик', 'Тёмно-синий', 'Синий', 'Лаймовый', 'Оранжевый', 'Розовый'];
  const size = 12;
  const pixels = [
    '000000000000', '000000000000', '000111111000', '001333333100',
    '013111111310', '013125521310', '413125521314', '013111111310',
    '001333333100', '000111111000', '000110011000', '000000000000'
  ].join('').split('').map(Number);
  const history = [];
  const cells = [];
  let brush = 4;
  let last = null;

  colors.forEach((color, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'swatch';
    button.style.setProperty('--paint', color);
    button.setAttribute('aria-label', names[i]);
    button.setAttribute('aria-pressed', String(i === brush));
    button.addEventListener('click', () => {
      $('.swatch[aria-pressed=true]').setAttribute('aria-pressed', 'false');
      brush = i;
      button.setAttribute('aria-pressed', 'true');
    });
    $('.palette').append(button);
  });

  function paint(i, color) {
    pixels[i] = color;
    cells[i].style.setProperty('--paint', colors[color]);
    cells[i].setAttribute('aria-label', `Ряд ${Math.floor(i / size) + 1}, клетка ${i % size + 1}, ${names[color]}`);
  }
  function remember() {
    history.push(pixels.slice());
    if (history.length > 80) history.shift();
    undo.disabled = false;
  }
  pixels.forEach((color, i) => {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'pixel';
    cell.tabIndex = i === 0 ? 0 : -1;
    cell.addEventListener('click', event => {
      if (event.detail === 0) {
        remember();
        paint(i, brush);
      }
    });
    cell.addEventListener('keydown', event => {
      const delta = { ArrowUp: -size, ArrowDown: size, ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!delta) return;
      event.preventDefault();
      const next = cells[i + delta];
      if (next) {
        cell.tabIndex = -1;
        next.tabIndex = 0;
        next.focus();
      }
    });
    cells.push(cell);
    grid.append(cell);
    paint(i, color);
  });

  function draw(event) {
    const rect = grid.getBoundingClientRect();
    const coord = ratio => Math.max(0, Math.min(size - 1, Math.floor(size * ratio)));
    const x = coord((event.clientX - rect.left) / rect.width);
    const y = coord((event.clientY - rect.top) / rect.height);
    const dx = last ? x - last.x : 0;
    const dy = last ? y - last.y : 0;
    const steps = Math.max(1, Math.abs(dx), Math.abs(dy));
    for (let n = 0; n < steps; n++) {
      paint(Math.round(y - dy * n / steps) * size + Math.round(x - dx * n / steps), brush);
    }
    last = { x, y };
  }
  grid.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return;
    grid.setPointerCapture(event.pointerId);
    remember();
    last = null;
    draw(event);
  });
  grid.addEventListener('pointermove', event => {
    if (grid.hasPointerCapture(event.pointerId)) draw(event);
  });
  undo.addEventListener('click', () => {
    history.pop().forEach((color, i) => paint(i, color));
    undo.disabled = !history.length;
  });
  $('.clear').addEventListener('click', () => {
    remember();
    pixels.forEach((_, i) => paint(i, 0));
  });
  $('.download').addEventListener('click', () => {
    const canvas = document.createElement('canvas');
    const unit = 64;
    canvas.width = canvas.height = size * unit;
    const ctx = canvas.getContext('2d');
    pixels.forEach((color, i) => {
      ctx.fillStyle = colors[color];
      ctx.fillRect(i % size * unit, Math.floor(i / size) * unit, unit, unit);
    });
    const link = document.createElement('a');
    link.download = 'pdp-junior.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });
}

function buildMessage({ age, course, experience, time }) {
  const groups = {
    junior: 'Ребёнок учится в младших классах.',
    middle: 'Ребёнок учится в средних классах.',
    teen: 'Хочу подобрать курс для подростка.'
  };
  const topics = {
    code: 'программирование', robot: 'робототехника',
    design: 'дизайн и графика', basic: 'базовые цифровые навыки'
  };
  const level = experience === 'tried' ? 'Уже есть небольшой опыт.' : 'Начинаем с нуля.';
  const schedule = time.trim() ? 'Удобное время — ' + time.trim() : 'Время пока не выбрали.';
  return [
    'Здравствуйте, PDP Junior!', groups[age],
    'Интересует направление «' + topics[course] + '». ' + level,
    schedule, '', 'Какой курс подойдёт и когда можно заниматься?'
  ].join('\n');
}

async function copyText(field, preferLegacy = false) {
  function legacy() {
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, field.value.length);
    try {
      return Boolean(document.execCommand && document.execCommand('copy'));
    } catch {
      return false;
    }
  }
  // Instagram opens in a new tab. Try copying before the page loses focus.
  if (preferLegacy && legacy()) return true;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(field.value);
      return true;
    } catch {
      // The browser may deny clipboard access even on HTTPS.
    }
  }
  return preferLegacy ? false : legacy();
}

function setupApplication() {
  const form = $('#choices');
  const field = $('#message');
  const send = $('.send');
  const hint = $('.hint');
  const defaultHint = hint.textContent;
  const toast = $('.toast');
  let timer;

  function fitMessage() {
    field.style.height = 'auto';
    field.style.height = field.scrollHeight + 'px';
  }
  function update() {
    const message = buildMessage(Object.fromEntries(new FormData(form)));
    if (field.value === message) return;
    field.value = message;
    send.href = 'https://t.me/pdpjunior?text=' + encodeURIComponent(message);
    fitMessage();
    hint.textContent = defaultHint;
    toast.classList.remove('active');
  }
  async function copy(instagram) {
    const ok = await copyText(field, instagram);
    const success = instagram ? 'Текст скопирован. Вставьте его в директ Instagram.' : 'Текст скопирован!';
    const status = ok ? success : 'Текст выделен в заявке. Скопируйте его вручную и вставьте в сообщение.';
    hint.textContent = status;
    toast.textContent = status;
    toast.classList.add('active');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('active'), 5000);
    if (!ok) field.scrollIntoView({ block: 'center' });
  }

  all('[data-course]').forEach(card => card.addEventListener('click', () => {
    form.elements.course.value = card.dataset.course;
    update();
  }));
  form.addEventListener('input', update);
  form.addEventListener('submit', event => event.preventDefault());
  $('.copy').addEventListener('click', () => copy(false));
  all('a.instagram').forEach(link => link.addEventListener('click', () => copy(true)));
  window.addEventListener('resize', fitMessage);
  if (document.fonts) document.fonts.ready.then(fitMessage);
  window.addEventListener('pageshow', update);
  update();
}

setupNavigation();
setupGallery();
setupStudio();
setupApplication();
