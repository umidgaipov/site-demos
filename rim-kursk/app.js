'use strict';

const inquiryText = 'Здравствуйте! Хочу подобрать шторы и карниз по фото окна. Могу прислать снимок.';
const copyNote = document.querySelector('.copy-note');
const copyToast = document.querySelector('.copy-toast');
let toastTimer;

function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
  area.remove();
  return ok;
}

function notifyCopy(target, message) {
  if (!target) return;
  target.textContent = message;
  target.hidden = false;
  if (target === copyToast) {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { target.hidden = true; }, 3500);
  }
}

document.querySelectorAll('[data-copy-channel]').forEach(link => {
  link.addEventListener('click', () => {
    const insideDialog = Boolean(link.closest('dialog'));
    const targetNote = insideDialog ? copyNote : copyToast;
    const message = 'Текст обращения скопирован в буфер — открываем Telegram-канал.';
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(inquiryText)
        .then(() => notifyCopy(targetNote, message))
        .catch(() => {
          if (fallbackCopy(inquiryText)) notifyCopy(targetNote, message);
        });
    } else if (fallbackCopy(inquiryText)) {
      notifyCopy(targetNote, message);
    }
  });
});

const chat = document.querySelector('dialog');
if (typeof chat.showModal === 'function') {
  document.querySelectorAll('[data-chat]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      if (copyNote) copyNote.hidden = true;
      chat.showModal();
    });
  });
  chat.addEventListener('click', event => {
    if (event.target !== chat) return;
    const rect = chat.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) chat.close();
  });
}

const scene = document.querySelector('.scene');
const canvas = document.querySelector('#drapes');
const ctx = canvas.getContext('2d');
const draw = document.querySelector('.draw');
const label = draw.querySelector('span');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const cloth = document.createElement('canvas');
const weave = cloth.getContext('2d');
const tau = Math.PI * 2;
let width, height, scale, drop, folds, mobile, grain;
let position = 0;
let target = 0;
let frame;

function gradient(c, x1, y1, x2, y2, stops) {
  const paint = c.createLinearGradient(x1, y1, x2, y2);
  stops.forEach(([offset, color]) => paint.addColorStop(offset, color));
  return paint;
}

// A two-colour woodcut repeat, printed before the fabric is gathered.
function sprig(c, x, y, size, tilt) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(size, size);
  c.strokeStyle = '#b7c9ff';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(-16, 39, 21, 45, 0, 93);
  c.stroke();
  for (let i = 0; i < 5; i++) {
    c.save();
    c.translate([-5, -2, 3, 7, 6][i], 27 + i * 13);
    c.scale(i % 2 ? -1 : 1, 1);
    c.fillStyle = i % 2 ? '#afbbfa' : '#d0d6ff';
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(5, -22, 35 - i, -24);
    c.quadraticCurveTo(24, -6, 0, 0);
    c.fill();
    c.restore();
  }
  c.fillStyle = '#fff3cf';
  for (let i = 0; i < 9; i++) {
    c.rotate(tau / 9);
    c.beginPath();
    c.moveTo(-2, -5);
    c.bezierCurveTo(-16, -29, 8, -37, 3, -6);
    c.fill();
  }
  c.fillStyle = '#ffbe60';
  c.beginPath();
  c.arc(0, 0, 4.5, 0, tau);
  c.fill();
  c.restore();
}

function printFabric() {
  const w = cloth.width;
  const h = cloth.height;
  const pitch = w / folds;
  weave.fillStyle = '#4051b3';
  weave.fillRect(0, 0, w, h);
  weave.save();
  weave.scale(1.62, 1);
  const unit = Math.min(pitch / 73, h / 490);
  for (let j = 0; j * 155 * unit < h + 100 * unit; j++) {
    for (let i = -1; i < w / (170 * unit); i++) {
      const x = (i * 112 + (j % 2 ? 68 : 12)) * unit;
      const y = (j * 155 + 52) * unit;
      sprig(weave, x, y, unit, (i + j) % 2 ? .32 : -.32);
      weave.fillStyle = '#ffda85';
      weave.beginPath();
      weave.ellipse(x + 53 * unit, y + 25 * unit, 3 * unit, 8 * unit, .6, 0, tau);
      weave.fill();
    }
  }
  weave.restore();
  // Shadows and highlights turn with the print on each pleat.
  for (let i = 0; i < folds; i++) {
    const x = i * pitch;
    weave.fillStyle = gradient(weave, x, 0, x + pitch, 0, [
      [0, '#090d50dc'], [.12, '#11145388'], [.36, '#aabfff44'],
      [.52, '#adceff61'], [.72, '#4459c527'], [.9, '#09115898'], [1, '#090d50dc']
    ]);
    weave.fillRect(Math.floor(x), 0, Math.ceil(pitch) + 1, h);
  }
  weave.fillStyle = gradient(weave, 0, 0, 0, h, [
    [0, '#1715489e'], [.06, '#30378f00'], [.63, '#11144a33'], [1, '#0c174177']
  ]);
  weave.fillRect(0, 0, w, h);
  weave.fillStyle = '#e7c67e';
  weave.fillRect(w - .12 * pitch, 0, .022 * pitch, h);
  weave.fillRect(w - .21 * pitch, 0, .009 * pitch, h);
  weave.fillStyle = '#f8eabd96';
  weave.fillRect(0, 12 * scale, w, scale);
  weave.fillRect(0, 16 * scale, w, scale * .65);
  weave.fillStyle = '#ffffff12';
  for (let y = 0; y < h; y += 3) weave.fillRect(0, y, w, 1);
}

function metal(x, y, w, h) {
  return gradient(ctx, x, y, x + w, y + h, [
    [0, '#754321'], [.19, '#c79044'], [.38, '#fff2b9'], [.55, '#e5b668'], [1, '#754121']
  ]);
}

function tieback(edge, t) {
  const size = mobile ? .68 : 1;
  ctx.save();
  ctx.translate(-t * (edge + 50), drop + (height - drop) * .63);
  ctx.scale(size, size);
  const end = edge / size;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-8, -24 + i * 13);
    ctx.quadraticCurveTo(end * .52, 12 + i * 7, end, 0);
    ctx.quadraticCurveTo(end + 13, 12, end + 10 - i * 7, 34 + i * 10);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#754221';
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = i === 1 ? '#ecc076' : '#ffdf8c';
    ctx.stroke();
  }
  ctx.translate(end + 5, 41);
  ctx.rotate(-.11);
  ctx.fillStyle = metal(-13, 0, 26, 0);
  ctx.beginPath();
  ctx.moveTo(-5, 0);
  ctx.lineTo(-14, 62);
  ctx.quadraticCurveTo(0, 69, 14, 62);
  ctx.lineTo(5, 0);
  ctx.fill();
  ctx.strokeStyle = '#8d562e';
  ctx.lineWidth = .8;
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(i, 10);
    ctx.lineTo(i * 2.5, 63);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, tau);
  ctx.fill();
  ctx.fillRect(-8, 8, 16, 5);
  ctx.restore();
}

// The two edges converge at the cord and flare again below it.
function edgeAt(y, travel) {
  const waist = mobile ? .08 : .155;
  const flare = y < .63 ? (mobile ? .11 : .117) * Math.cos(y / .63 * Math.PI / 2)
    : (mobile ? .073 : .09) * Math.pow((y - .63) / .37, 1.4);
  const open = waist + flare;
  return width * (open + (.503 - open) * travel);
}

function panel(travel, release) {
  const end = edgeAt(0, travel);
  const radius = mobile ? 4.5 : 8;
  ctx.lineWidth = mobile ? 2 : 3.5;
  for (let i = 0; i < folds; i++) {
    const x = end * (i + .5) / folds;
    ctx.strokeStyle = metal(x - radius, 0, radius * 2, 0);
    ctx.beginPath();
    ctx.ellipse(x, drop * .59, radius, drop * .47, 0, 0, tau);
    ctx.stroke();
  }
  // Align strips to physical pixels, including at fractional display scaling.
  const top = Math.round(drop * scale);
  const h = canvas.height - top;
  const strip = position === target ? 1 : Math.ceil(3 * scale);
  ctx.save();
  ctx.scale(1 / scale, 1 / scale);
  for (let y = 0; y < h; y += strip) {
    const edge = edgeAt(y / h, travel) * scale;
    ctx.drawImage(cloth, 0, y, cloth.width, strip, 0, top + y, edge, strip);
  }
  ctx.restore();
  if (release < 1) tieback(edgeAt(.63, travel), release);
}

function paint() {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = grain;
  ctx.fillRect(0, 0, width, height);
  const bar = mobile ? 6 : 9;
  const y = Math.round(drop * .37);
  ctx.fillStyle = metal(0, y, 0, bar);
  ctx.fillRect(0, y, width, bar);
  const u = Math.max(0, (position - .18) / .82);
  const travel = u * u * (3 - 2 * u);
  const release = Math.min(1, position / .18);
  panel(travel, release);
  ctx.save();
  ctx.translate(width, 0);
  ctx.scale(-1, 1);
  panel(travel, release);
  ctx.restore();
}

function resize() {
  width = scene.clientWidth;
  height = scene.clientHeight;
  if (!width || !height) return;
  mobile = width <= 700;
  scale = Math.min(window.devicePixelRatio || 1, 2, 3840 / width);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  drop = mobile ? 26 : 38;
  folds = Math.max(5, Math.min(12, Math.round(width / 145)));
  cloth.width = Math.ceil(width * .51 * scale);
  cloth.height = canvas.height - Math.round(drop * scale);
  printFabric();
  const tile = document.createElement('canvas');
  tile.width = tile.height = 160;
  const g = tile.getContext('2d');
  for (let i = 0; i < 7000; i++) {
    g.fillStyle = i % 2 ? '#37146511' : '#ffffff45';
    g.fillRect(Math.random() * 160, Math.random() * 160, 1, 1);
  }
  grain = ctx.createPattern(tile, 'repeat');
  paint();
}

function animate() {
  cancelAnimationFrame(frame);
  const start = performance.now();
  const from = position;
  const duration = 1120 * Math.abs(target - from);
  function step(now) {
    const ratio = motion.matches || !duration ? 1 : Math.min(1, Math.max(0, (now - start) / duration));
    position = ratio === 1 ? target : from + (target - from) * ratio;
    paint();
    if (ratio < 1) frame = requestAnimationFrame(step);
    else scene.classList.toggle('shut', Boolean(target));
  }
  step(start);
}

if (ctx && weave) {
  resize();
  window.addEventListener('resize', resize);
  draw.hidden = false;
  draw.addEventListener('click', () => {
    target = 1 - target;
    if (!target) scene.classList.remove('shut');
    label.textContent = target ? 'Раздвинуть шторы' : 'Задвинуть шторы';
    animate();
  });
}
