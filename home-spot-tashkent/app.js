'use strict';

const $ = selector => document.querySelector(selector);
const board = $('#board');
const size = 1440;
const surface = document.createElement('canvas');
surface.width = surface.height = size;
surface.setAttribute('aria-hidden', 'true');

const samples = {
  oak:   { rgb: [201, 150, 96], name: { uz: 'eman', ru: 'дуб' } },
  nut:   { rgb: [125, 78, 53], name: { uz: "yong'oq", ru: 'орех' } },
  stone: { rgb: [181, 182, 175], name: { uz: 'tosh', ru: 'камень' } },
  cork:  { rgb: [185, 118, 65], name: { uz: "po'kak", ru: 'пробка' } }
};
const rooms = {
  bedroom: {
    uz: {
      place: 'yotoqxona',
      tip: "Namuna ustida yalangoyoq yurib ko'ring. Agar yotoqxona ostida yashash xonasi bo'lsa, qoplamaga qaysi ostlik mos kelishi va u qadam tovushini qanday pasaytirishini aniqlashtiring.",
      ask: "Yalangoyoq yurish uchun yoqimli va qadam tovushi pastroq bo'ladigan variant qaysi?"
    },
    ru: {
      place: 'спальни',
      tip: 'Пройдитесь по образцу босиком. Если под спальней есть жилая комната, уточните, какая подложка подходит к покрытию и как она приглушает шаги.',
      ask: 'Какой вариант будет приятным босиком и тише при ходьбе?'
    }
  },
  kitchen: {
    uz: {
      place: 'oshxona',
      tip: "Ikki planka tutashgan chokni sinchiklab ko'ring. Rakovina yonidagi suv sachrashiga qanday chidashini va qoplamani nima bilan yuvish mumkinligini so'rang. Choklarni qo'shimcha himoyalash kerakmi, aniqlashtiring.",
      ask: 'Rakovina atrofi uchun qaysi variant mos keladi va choklarni suvdan qanday himoyalash mumkin?'
    },
    ru: {
      place: 'кухни',
      tip: 'Рассмотрите стык двух планок. Спросите, как он переносит брызги у мойки и чем можно мыть покрытие. Уточните, нужна ли дополнительная защита швов.',
      ask: 'Что подойдёт для зоны у мойки и как защитить стыки от воды?'
    }
  },
  living: {
    uz: {
      place: 'mehmonxona',
      tip: $('#tip').textContent,
      ask: "Naqsh va choklarni solishtirish uchun bir nechta plankani yonma-yon ko'rsa bo'ladimi?"
    },
    ru: {
      place: 'гостиной',
      tip: 'Положите рядом несколько планок и посмотрите на них от окна. На боковом свету лучше видно, как выделяются стыки и повторяется рисунок.',
      ask: 'Можно посмотреть несколько планок рядом, чтобы сравнить рисунок и стыки?'
    }
  },
  hall: {
    uz: {
      place: 'dahliz',
      tip: "Kirish eshigi ostidagi oraliqni tekshiring. Qoplamaning ostlik bilan birgalikdagi umumiy qalinligini aniqlashtiring va qo'shni xona poliga o'tish qismi qanday ulanishini ko'rib oling.",
      ask: "Kirish qismi uchun nimani tavsiya qilasiz va ostlik bilan polning umumiy qalinligi qancha bo'ladi?"
    },
    ru: {
      place: 'прихожей',
      tip: 'Проверьте зазор под входной дверью. Уточните общую толщину покрытия с подложкой и посмотрите, как будет устроен переход к полу в соседней комнате.',
      ask: 'Что посоветуете для зоны у входа и какой будет толщина пола с подложкой?'
    }
  }
};

const metaDesc = $('meta[name="description"]');
const metaText = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.getAttribute('content') : ''
  },
  ru: {
    title: 'Напольные покрытия в Ташкенте · Home spot',
    desc: 'Сравните рисунки укладки и фактуры пола на объёмном образце. Выберите комнату и подготовьте вопрос для Home spot в Ташкенте.'
  }
};
let currentLang = 'uz';

document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
document.querySelectorAll('[data-ru-placeholder]').forEach(el => { el.dataset.uzPlaceholder = el.getAttribute('placeholder') || ''; });
document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
document.querySelectorAll('[data-ru-title]').forEach(el => { el.dataset.uzTitle = el.getAttribute('title') || ''; });

// Reproducible grain keeps a plank's character when the sample is turned.
function generator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const random = generator(132);
const field = Float32Array.from({ length: 65536 }, () => random() - .5);
function noise(x, y) {
  const u = Math.floor(x);
  const v = Math.floor(y);
  const a = (x - u) ** 2 * (3 - 2 * (x - u));
  const b = (y - v) ** 2 * (3 - 2 * (y - v));
  const i = u + 256 * v;
  return (field[i & 65535] * (1 - a) + field[(i + 1) & 65535] * a) * (1 - b)
    + (field[(i + 256) & 65535] * (1 - a) + field[(i + 257) & 65535] * a) * b;
}

function timber(x, y, seed, walnut) {
  const u = x + seed * 93;
  const v = y + seed * 37;
  const offset = x - (seed * 137 % 620 - 60);
  const radial = y - (seed * 83 % 152 - 20);
  const knot = Math.exp(-offset * offset / 1850 - radial * radial / 310);
  const drift = 10 * noise(u / 170, v / 89) + 2 * noise(u / 55, v / 20);
  const line = v + drift + radial * knot * 1.8;
  const curl = (y - 140 + drift) * .25;
  const arch = Math.sqrt(curl * curl + offset * offset * .012);
  const growth = (seed % 3 ? line * .66 : arch * 2.4) + 2 * noise(u / 90, line / 9);
  const ring = Math.sin(growth);
  const grain = 14 * noise(u / 52, line / 2.4) + 19 * noise(u / 13, line * 1.4);
  const crest = Math.max(0, ring) ** 2;
  const ridge = crest * crest;
  const core = knot * knot;
  const tone = 23 * noise(u / 210, line / 17) + 7 * ring - 25 * ridge * ridge * ring;
  return grain + tone * (walnut ? 1.35 : 1) - 62 * core * core;
}

function mineral(x, y) {
  const t = x * .56 + y + noise(x / 95, y / 71) * 70 + noise(x / 9, y / 8) * 5;
  const vein = Math.abs(noise(x / 170, t / 47) + .12 * noise(x / 15, y / 13));
  return 40 * noise(x / 90, t / 49) + 21 * noise(x / 23, t / 23)
    + 12 * noise(x / 4, t / 6) + 33 * Math.exp(-vein * 46);
}

function granules(x, y) {
  const u = x / 8 + noise(x / 5, y / 6) * .4;
  const v = y / 7 + noise(x / 7, y / 4) * .4;
  let first = Infinity;
  let second = Infinity;
  let tone;
  for (let j = Math.floor(v) - 1; j <= Math.floor(v) + 1; j++) {
    for (let i = Math.floor(u) - 1; i <= Math.floor(u) + 1; i++) {
      const k = (i + 256 * j) & 65535;
      const d = (i + .5 + field[k] - u) ** 2 + (j + .5 + field[k ^ 184] - v) ** 2;
      if (d < first) {
        second = first;
        first = d;
        tone = field[k ^ 701] * 65;
      } else if (d < second) second = d;
    }
  }
  return tone - (second - first < .065 ? 37 : 0) + 44 * noise(x / 3, y / 3);
}

function texture(key, seed, w, h) {
  const tile = document.createElement('canvas');
  tile.width = w;
  tile.height = h;
  const ctx = tile.getContext('2d');
  const pixels = ctx.createImageData(w, h);
  const data = pixels.data;
  const [r, g, b] = samples[key].rgb;
  const rnd = generator(302 + seed);
  const tint = (rnd() + rnd() - 1) * (key === 'stone' ? 15 : 34);
  for (let y = 0, p = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let f;
      if (key === 'stone') f = mineral(x + seed * 119, y + seed * 67);
      else if (key === 'cork') f = granules(x + seed * 91, y + seed * 13);
      else f = timber(x, y, seed, key === 'nut');
      f += tint + (rnd() - .5) * (key === 'cork' ? 41 : 19);
      data[p++] = r + f;
      data[p++] = g + f;
      data[p++] = b + f * .94;
      data[p++] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return tile;
}

// Prepare one extra plank at a time while idle, reusing the textures across layouts.
const library = new Map(Object.keys(samples).map(key => [key, []]));
const tileCount = 10;
function addTile(key) {
  const tiles = library.get(key);
  tiles.push(texture(key, tiles.length + 1, 448, 112));
}
function prepareTextures() {
  const next = Object.keys(samples).find(key => library.get(key).length < tileCount);
  if (!next) return;
  addTile(next);
  window.requestIdleCallback(prepareTextures);
}

function paintFloor(key, layout, turn) {
  const tiles = library.get(key);
  while (tiles.length < tileCount) addTile(key);
  const ctx = surface.getContext('2d');
  const rnd = generator(31);
  ctx.fillStyle = '#422f23';
  ctx.fillRect(0, 0, size, size);
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.rotate(turn * Math.PI / 2);
  const width = size / 12;
  const length = width * 4;

  // Each mitred piece is clipped before aligning the grain with its long edge.
  function plank(x, y, vertical = false, slope = 0) {
    const rise = slope * length;
    ctx.save();
    ctx.translate(x, y);
    if (vertical) ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(length, rise);
    ctx.lineTo(length, rise + width);
    ctx.lineTo(0, width);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    ctx.rotate(Math.atan(slope));
    const extra = slope ? width : 1;
    const w = Math.hypot(length, rise) + 2 * extra;
    if (rnd() > .5) {
      ctx.translate(w - 2 * extra, width);
      ctx.rotate(Math.PI);
    }
    ctx.drawImage(tiles[Math.floor(rnd() * tiles.length)], -extra, -1, w, width + 2);
    ctx.restore();
    ctx.strokeStyle = 'rgba(38,23,13,.74)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, width - 2);
    ctx.lineTo(2, 2 + 2 * slope);
    ctx.lineTo(length - 2, rise + 2 - 2 * slope);
    ctx.strokeStyle = 'rgba(255,248,225,.55)';
    ctx.lineWidth = 1.55;
    ctx.stroke();
    ctx.restore();
  }

  if (layout === 'herringbone') {
    ctx.rotate(Math.PI / 4);
    // A horizontal and vertical pair repeat along two perpendicular vectors.
    for (let i = -12; i <= 12; i++) {
      for (let j = -3; j <= 2; j++) {
        const x = i * width + j * length;
        const y = -i * width + j * length;
        if (x > 1020 || y > 1020 || x < -1620 || y < -1500) continue;
        plank(x, y);
        plank(x + length + width, y, true);
      }
    }
  } else if (layout === 'deck') {
    for (let i = -6; i < 6; i++) {
      for (let j = -3; j <= 2; j++) plank(j * length + (i % 3) * length / 3, i * width);
    }
  } else {
    for (let j = -2; j < 2; j++) {
      for (let i = -9; i < 6; i++) {
        const down = j % 2 === 0;
        plank(j * length, i * width + (down ? 0 : .66 * length), false, down ? .66 : -.66);
      }
    }
  }
  ctx.restore();
}

// Project the same square onto the floating sample and the selected room.
function project(key) {
  const ctx = board.getContext('2d');
  const [r, g, b] = samples[key].rgb;
  const left = [26, 437], back = [664, 47], right = [1174, 374], front = [536, 764];
  const depth = 34;
  function path(points) {
    ctx.beginPath();
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
  }
  ctx.clearRect(0, 0, board.width, board.height);
  ctx.save();
  ctx.shadowColor = '#001817';
  ctx.shadowBlur = 43;
  ctx.shadowOffsetY = 34;
  path([[80, 442], back, [1120, 384], [536, 772]]);
  ctx.fillStyle = '#012624';
  ctx.fill();
  ctx.restore();

  function edge(a, z, light) {
    ctx.save();
    ctx.transform((z[0] - a[0]) / size, (z[1] - a[1]) / size, 0, 1, ...a);
    const rnd = generator(328);
    for (let y = 0; y < depth; y++) {
      const band = y < 8 ? .9 : y < 12 || y > 30 ? .46 : .7;
      const s = (band + (rnd() - .5) * .12) * light;
      ctx.fillStyle = 'rgb(' + [r, g, b].map(c => Math.round(c * s)).join(',') + ')';
      ctx.fillRect(0, y, size, 2);
    }
    for (let n = 0; n < 2700; n++) {
      ctx.fillStyle = rnd() > .5 ? '#ffefcc24' : '#120d0626';
      ctx.fillRect(rnd() * (size - 5), rnd() * (depth - 4), 1 + rnd() * 4, 1 + rnd() * 3);
    }
    ctx.restore();
  }
  edge(left, front, 1);
  edge(front, right, .68);
  ctx.save();
  ctx.transform(638 / size, -390 / size, 510 / size, 327 / size, ...left);
  ctx.drawImage(surface, 0, 0);
  ctx.restore();
  path([left, back, right, front]);
  const light = ctx.createLinearGradient(270, 160, 826, 739);
  light.addColorStop(0, '#fff9da38');
  light.addColorStop(.45, '#ffefcf05');
  light.addColorStop(1, '#290e091e');
  ctx.fillStyle = light;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#fff8dc80';
  ctx.stroke();
}

const selected = group => document.querySelector(group + '[aria-pressed="true"]');
const notice = $('#notice');
let turn = 0;
function update(repaint) {
  const finish = selected('[data-wood]');
  const pattern = selected('[data-pattern]');
  const room = selected('[data-room]');
  const info = rooms[room.dataset.room][currentLang];
  const wood = finish.dataset.wood;
  const label = finish.getAttribute('aria-label');
  const style = pattern.textContent.trim().toLowerCase();
  if (repaint) {
    paintFloor(wood, pattern.dataset.pattern, turn);
    project(wood);
    $('#finish').textContent = label;
    const description = currentLang === 'uz'
      ? label + ', «' + style + '» terish usuli, ' + turn * 90 + '° burilish'
      : label + ', укладка «' + style + '», поворот ' + turn * 90 + '°';
    board.setAttribute('aria-label', description);
    $('#selection').textContent = description;
    board.classList.remove('changed');
    requestAnimationFrame(() => board.classList.add('changed'));
  }
  room.appendChild(surface);
  $('#room-name').textContent = room.querySelector('span').textContent;
  $('#tip').textContent = info.tip;
  $('#question').textContent = currentLang === 'uz'
    ? 'Assalomu alaykum! ' + info.place.charAt(0).toUpperCase() + info.place.slice(1) +
      ' uchun pol tanlayapman. «' + samples[wood].name.uz + '» fakturasi va «' + style +
      "» usulida terilishi yoqdi. Shunga o'xshash variantlar bormi? " + info.ask
    : 'Здравствуйте! Подбираю пол для ' + info.place +
      '. Нравится фактура «' + samples[wood].name.ru + '» и укладка «' + style +
      '». Есть ли похожие варианты? ' + info.ask;
  notice.textContent = '';
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = metaText[currentLang].title;
  if (metaDesc) metaDesc.setAttribute('content', metaText[currentLang].desc);
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
    el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-ru-title]').forEach(el => {
    el.setAttribute('title', currentLang === 'ru' ? el.dataset.ruTitle : el.dataset.uzTitle);
  });
  update(true);
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

document.querySelectorAll('[data-wood]').forEach(button => {
  const ctx = button.querySelector('canvas').getContext('2d');
  ctx.drawImage(texture(button.dataset.wood, 5, 180, 132), 0, 0);
});
document.querySelectorAll('[role="group"]:not(.lang-switch)').forEach(group => {
  group.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    group.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    update(!button.dataset.room);
  });
});
$('.rotate').addEventListener('click', () => {
  turn = (turn + 1) % 4;
  update(true);
});
update(true);
if (window.requestIdleCallback) window.requestIdleCallback(prepareTextures);

function manualCopy() {
  const range = document.createRange();
  range.selectNodeContents($('#question'));
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  try {
    if (document.execCommand('copy')) {
      selection.removeAllRanges();
      return true;
    }
  } catch {
    // Keep the question selected for manual copying.
  }
  return false;
}

async function copyQuestion() {
  const text = $('#question').textContent;
  let copied = false;
  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    copied = manualCopy();
  }
  notice.textContent = currentLang === 'uz'
    ? (copied ? 'Savol nusxalandi' : "Belgilangan matnni qo'lda nusxalang")
    : (copied ? 'Вопрос скопирован' : 'Скопируйте выделенный текст вручную');
}

document.querySelectorAll('.copy, [data-copy]').forEach(link => {
  // Let the native link open in the same user gesture, even if clipboard access fails.
  link.addEventListener('click', copyQuestion);
});
