'use strict';

const demo = document.querySelector('.demo');
const tool = demo.querySelector('.tool');
const blade = document.querySelector('#blade');
const mobile = window.matchMedia('(max-width: 720px)');
const heading = document.querySelector('h1');
const lines = heading.querySelectorAll('.method, .word');

// Fit the type to the wall even when the device substitutes a wider font.
function fitTitle() {
  const width = heading.clientWidth;
  const widths = [0.77, 0.86, 0.405];
  lines.forEach((line, i) => {
    const ratio = width * widths[i] / line.offsetWidth;
    line.style.transform = 'scaleX(' + ratio + ')';
  });
}

function limits() {
  return mobile.matches ? [11, 89] : [61.5, 93];
}

function positionBlade() {
  const [start, end] = limits();
  const percent = start + (end - start) * blade.valueAsNumber / 100;
  demo.style.setProperty('--position', percent + '%');
}

function moveBlade() {
  demo.classList.add('moved');
  positionBlade();
}

let drag;
blade.addEventListener('input', moveBlade);
tool.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary) return;
  tool.setPointerCapture(event.pointerId);
  blade.focus({ preventScroll: true });
  drag = { id: event.pointerId, x: event.clientX, value: blade.valueAsNumber };
});
tool.addEventListener('pointermove', event => {
  if (!drag || event.pointerId !== drag.id) return;
  const [start, end] = limits();
  const delta = (event.clientX - drag.x) / demo.clientWidth;
  blade.value = drag.value + delta * 10000 / (end - start);
  moveBlade();
});
tool.addEventListener('pointerup', event => {
  if (!drag || event.pointerId !== drag.id) return;
  if (Math.abs(event.clientX - drag.x) < 3) {
    blade.value = drag.value < 60 ? 95 : 24;
    moveBlade();
  }
  drag = null;
});
tool.addEventListener('lostpointercapture', () => { drag = null; });

const form = document.querySelector('#project');
const fields = form.elements;
const message = document.querySelector('#message');
const error = document.querySelector('#area-error');
const chats = Array.from(document.querySelectorAll('.channels a'), link => ({
  link, url: link.href
}));

function compose() {
  const area = fields.area.value;
  const valid = !area || (fields.area.validity.valid && Number(area.replace(',', '.')) > 0);
  error.hidden = valid;
  fields.area.setAttribute('aria-invalid', String(!valid));
  const details = ['Здравствуйте! Хочу обсудить механизированную отделку стен в Брянске.'];
  if (fields.place.value) details.push('Объект: ' + fields.place.value.toLowerCase() + '.');
  if (valid && area) details.push('Площадь по полу около ' + area.replace('.', ',') + ' м².');
  if (fields.base.value) details.push('Стены: ' + fields.base.value.toLowerCase() + '.');
  if (fields.finish.value) details.push('Отделка: ' + fields.finish.value + '.');
  details.push('Какие замеры и фото нужны для расчёта?');
  if (fields.other.checked) details.push('Подскажите, какие ещё отделочные работы вы выполняете?');
  const text = details.join('\n');
  message.textContent = text;
  chats.forEach(({ link, url }) => {
    link.href = url + '?text=' + encodeURIComponent(text);
  });
}

form.addEventListener('input', compose);
form.addEventListener('reset', () => requestAnimationFrame(compose));
form.addEventListener('submit', event => event.preventDefault());
chats.forEach(({ link }) => link.addEventListener('click', event => {
  if (!error.hidden) {
    event.preventDefault();
    fields.area.focus();
  }
}));
compose();
fitTitle();
positionBlade();

// Stable multiscale noise keeps the plaster grain fixed while the blade moves.
const grit = new Float32Array(256 * 256);
let seed = 8201;
for (let i = 0; i < grit.length; i++) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  grit[i] = seed / 4294967296 - 0.5;
}

function noise(x, y) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  let u = x - i;
  let v = y - j;
  u *= u * (3 - 2 * u);
  v *= v * (3 - 2 * v);
  const a = (j & 255) << 8;
  const b = ((j + 1) & 255) << 8;
  const l = i & 255;
  const r = (i + 1) & 255;
  const top = grit[a + l] * (1 - u) + grit[a + r] * u;
  const bottom = grit[b + l] * (1 - u) + grit[b + r] * u;
  return top * (1 - v) + bottom * v;
}

function drawSurface(canvas, kind) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  const density = Math.min(window.devicePixelRatio || 1, 1.65, Math.sqrt(1450000 / (w * h)));
  const width = Math.round(w * density);
  const height = Math.round(h * density);
  if (canvas.width === width && canvas.height === height && canvas.dataset.drawn) return;
  canvas.width = width;
  canvas.height = height;
  const image = ctx.createImageData(width, height);
  const pixels = image.data;
  const wet = kind === 'wet';
  const light = kind === 'flat';
  const unit = (canvas.dataset.finish ? 1.7 : 1) / density;
  const relief = new Float32Array(width);
  let index = 0;
  for (let row = 0; row < height; row++) {
    const y = row * unit;
    let previous = 0;
    for (let col = 0; col < width; col++) {
      const x = col * unit;
      const fine = grit[(row * 7919 + col * 373) & 65535];
      const grains = noise(x * .48, y * .48);
      const clumps = noise(x * .1, y * .1);
      const cloud = noise(x * .018, y * .018);
      let value;
      let red = 0;
      let blue = 0;
      if (light) {
        const sweep = noise(x * .006, y * .02 + x * .006);
        const pits = Math.max(0, grains + clumps * .28 - .34);
        value = 233 + 9 * sweep + 5 * cloud + 4 * clumps + 10 * fine + 6 * grains - 124 * pits;
        value += 6 * (1 - col / width) - 9 * row / height;
        blue = -2;
      } else {
        let level;
        if (wet) {
          // Overlapping horizontal passes of the spray lance, lit from above.
          const warp = noise(x * .004, y * .008) * 50 + 17 * cloud + 5 * clumps + 2 * grains;
          const band = (y + .045 * x + warp) / 64;
          const phase = band - Math.floor(band);
          const crest = Math.sqrt(Math.max(0, 1 - (phase * 2 - 1) ** 2));
          const pores = Math.max(0, grains + clumps * .42 - .27);
          level = 18 * crest + 6 * cloud + 2.6 * clumps + 1.2 * grains - 9 * pores;
          value = 73 + 42 * crest + 24 * cloud + 15 * clumps - 72 * pores + 29 * fine;
          red = -5;
          blue = 5;
        } else {
          const yy = y + 3 * clumps + grains;
          const course = Math.floor(yy / 88);
          const xx = x + 113 * (course & 1) + 4 * cloud + 2 * clumps;
          const seam = Math.min(Math.abs(yy - Math.round(yy / 88) * 88), Math.abs(xx - Math.round(xx / 226) * 226));
          const face = Math.min(1, Math.max(0, (seam - 5) / 4));
          const tint = noise(Math.floor(xx / 226), course);
          level = 5 * face + 2 * clumps + grains;
          value = 157 - 49 * face + 30 * tint * face + cloud * 23 + 18 * fine;
          red = 7 + face * 44;
          blue = -7 - face * 20;
          if (kind === 'guide') {
            const edge = Math.abs(x - width * unit * .5);
            if (edge < 44 + cloud * 30 + clumps * 10 + grains * 7) {
              level = 11 + 5 * cloud + 2 * clumps + grains;
              value = 180 + clumps * 24 + fine * 18;
              red = 1;
              blue = -3;
            }
            if (edge < 23 && !(edge > 9 && edge < 18 && y % 23 < 14)) {
              level = 12 + Math.max(0, 8 - edge);
              value = (edge < 4 ? 225 : 153) + 35 * edge / 23 + fine * 20;
              red = -7;
              blue = 9;
            }
          }
        }
        const dx = col ? (level - previous) / unit : 0;
        const dy = row ? (level - relief[col]) / unit : 0;
        value += (dx * 35 + dy * 78) / Math.sqrt(1 + dx * dx + dy * dy);
        relief[col] = previous = level;
      }
      pixels[index++] = value + red;
      pixels[index++] = value;
      pixels[index++] = value + blue;
      pixels[index++] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  canvas.dataset.drawn = 'true';
}

const skim = document.querySelector('.skim');
const mortar = document.querySelector('.mortar canvas');
const samples = document.querySelectorAll('[data-finish]');
function paint() {
  drawSurface(mortar, 'wet');
  drawSurface(skim, 'flat');
  samples.forEach(sample => drawSurface(sample, sample.dataset.finish));
}

let repaint;
window.addEventListener('resize', () => {
  fitTitle();
  positionBlade();
  clearTimeout(repaint);
  repaint = setTimeout(paint, 150);
});
requestAnimationFrame(paint);
