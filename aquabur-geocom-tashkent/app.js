'use strict';

const find = selector => document.querySelector(selector);
const depth = find('.depth');
const layers = Array.from(document.querySelectorAll('.layers button'));
const material = find('#material');
const description = find('#description');
const metaDesc = find('meta[name="description"]');

const TITLE_UZ = document.title;
const TITLE_RU = 'Бурение скважин в Ташкенте · Aquabur Geocom';
const DESC_UZ = metaDesc ? metaDesc.content : '';
const DESC_RU = 'Буровые работы и скважины в Ташкенте. Посмотрите условный разрез скважины и задайте вопрос по своему участку в Aquabur Geocom.';

let currentLang = 'uz';

const notesByLang = {
  uz: [
    "Qum donachalari orasida g'ovaklar qoladi. Ular orqali suv o'tishi mumkin, biroq qum chiqqani hali suvga yetilganini bildirmaydi.",
    "Zich loy suvni yomon o'tkazadi. Bunday qatlam bir suvli qatlamni boshqasidan ajratib turishi mumkin.",
    "Qattiq ohaktoshda suv yoriqlar bo'ylab harakatlanishi mumkin. Ularning joylashuvi hatto qo'shni uchastkalarda ham farq qiladi.",
    description.textContent
  ],
  ru: [
    'Между песчинками остаются поры. По ним может проходить вода, но сам по себе песок ещё не означает, что до воды добрались.',
    'Плотная глина плохо пропускает воду. Такой пласт может отделять один водоносный слой от другого.',
    'В твёрдом известняке вода может двигаться по трещинам. Их расположение меняется даже на соседних участках.',
    'Вода заполняет поры или трещины в породе. Заранее назвать глубину этого слоя по одному адресу нельзя.'
  ]
};

const purposeByLang = {
  uz: { home: 'uy uchun', garden: "sug'orish uchun", build: 'qurilish uchun', '': '' },
  ru: { home: 'для дома', garden: 'для полива', build: 'для стройки', '': '' }
};

document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
document.querySelectorAll('[data-ru-placeholder]').forEach(el => { el.dataset.uzPlaceholder = el.getAttribute('placeholder') || ''; });
document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });

function moveBit(index) {
  const level = Math.max(0, Math.min(index, layers.length - 1));
  depth.value = level;
  const title = layers[level].textContent;
  depth.setAttribute('aria-valuetext', title);
  find('.strata').style.setProperty('--level', (16 + 22 * level) + '%');
  layers.forEach((button, i) => button.setAttribute('aria-pressed', String(i === level)));
  material.textContent = title;
  description.textContent = notesByLang[currentLang][level];
  find('#up').disabled = level === 0;
  find('#down').disabled = level === layers.length - 1;
}

depth.addEventListener('input', () => moveBit(Number(depth.value)));
layers.forEach((button, i) => button.addEventListener('click', () => moveBit(i)));
find('#up').addEventListener('click', () => moveBit(Number(depth.value) - 1));
find('#down').addEventListener('click', () => moveBit(Number(depth.value) + 1));

const send = find('#send');
const whatsapp = send.href;

function prepareQuestion() {
  const purposeKey = find('input[name="use"]:checked').value;
  const purpose = purposeByLang[currentLang][purposeKey] || '';
  const district = find('#district').value.trim();
  const lines = currentLang === 'ru'
    ? ['Здравствуйте! Хочу обсудить бурение скважины на воду в Ташкенте.']
    : ["Assalomu alaykum! Toshkentda suv qudug'i burg'ulash masalasini muhokama qilmoqchiman."];
  if (purpose) {
    lines.push(currentLang === 'ru'
      ? 'Вода нужна ' + purpose + '.'
      : 'Suv ' + purpose + ' kerak.');
  }
  if (district) {
    lines.push(currentLang === 'ru'
      ? 'Место: ' + district + '.'
      : 'Manzil: ' + district + '.');
  }
  if (find('#tight').checked) {
    lines.push(currentLang === 'ru'
      ? 'Подъезд узкий. Как проверить, сможет ли проехать техника?'
      : "Kirish yo'li tor. Texnika kira olishini qanday tekshirish mumkin?");
  }
  lines.push(currentLang === 'ru'
    ? 'Какие данные об участке нужны для оценки работ?'
    : "Ishlarni baholash uchun uchastka haqida qanday ma'lumotlar kerak?");
  const message = lines.join(' ');
  find('#message').textContent = message;
  send.href = whatsapp + '?text=' + encodeURIComponent(message);
}

find('.choices').addEventListener('input', prepareQuestion);

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = currentLang === 'ru' ? TITLE_RU : TITLE_UZ;
  if (metaDesc) metaDesc.content = currentLang === 'ru' ? DESC_RU : DESC_UZ;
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
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  moveBit(Number(depth.value));
  prepareQuestion();
  if (typeof fitHeadings === 'function') fitHeadings();
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

moveBit(Number(depth.value));
prepareQuestion();

// Fixed seeds keep the outcrops in place when the window is resized.
function generator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function paint(canvas, draw) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const scale = Math.min(2, window.devicePixelRatio || 1, 3200 / w);
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  draw(ctx, w, h);
}

function polygon(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fill();
}

function terrain(ctx, w, h) {
  const rand = generator(215);
  const narrow = w <= 720;
  const unit = Math.min(w / 1200, 1.6);
  const height = narrow ? w * .61 : h;
  const back = [
    [0, .066], [.09, .037], [.23, .028], [.38, .049], [.47, .112],
    [.54, .235], [.56, .217], [.62, .293], [.72, .16], [.79, .19],
    [.86, .324], [.882, .304], [.9, .356], [.98, .25], [1, .282]
  ];
  const middle = [
    [0, .042], [.17, .012], [.32, .038], [.411, .04], [.52, .156],
    [.57, .12], [.615, .185], [.72, .085], [.83, .141], [.95, .23], [1, .18]
  ];
  const near = [
    [0, .034], [.25, .01], [.41, .023], [.485, .068], [.52, .059],
    [.596, .113], [.73, .04], [.86, .056], [.93, .1], [1, .145]
  ];

  function ridge(anchors, light, shade, facet) {
    const points = [];
    // Subdivide the skyline into irregular slopes and smaller windward faces.
    function segment(x, y, end, bottom) {
      if (end - x < 3.5) {
        points.push([x, y]);
        return;
      }
      const span = end - x;
      const roughness = !narrow && x < w * .4 ? .057 : .21;
      const mid = (end + x) / 2;
      const z = (y + bottom) / 2 + (rand() - .5) * span * roughness;
      segment(x, y, mid, z);
      segment(mid, z, end, bottom);
    }
    const peaks = anchors.map(([x, y]) => [x * w, h - (narrow ? .12 + y * .85 : y) * height]);
    peaks.slice(1).forEach(([x, y], i) => segment(...peaks[i], x, y));
    points.push(peaks[peaks.length - 1]);
    polygon(ctx, light, [...points, [w, h], [0, h]]);
    ctx.save();
    ctx.clip();
    for (let i = 1; i < points.length; i += 2) {
      const [x, y] = points[i];
      const len = (h - y) * (.2 + .96 * rand());
      const s = points[i - 1][1] < y ? -1 : 1;
      const spread = (rand() * .65 + .1) * len * s;
      polygon(ctx, s > 0 ? shade : facet, [
        [x - 4, y], [x + spread * .39, y + len * .22],
        [x + spread * .32, y + len * .26], [x + spread, y + len],
        [x + spread * .17, y + len * .48], [x + 3, y + 3]
      ]);
    }
    ctx.restore();
  }

  // Thin bands of high cloud cross the sun.
  for (let i = 0; i < 23; i++) {
    const x = w * (.46 + rand() * .6);
    const y = h - height * (.33 + rand() * .42);
    const length = w * (.03 + rand() * .14);
    const band = 1 + rand() * 4 * unit;
    polygon(ctx, '#fff0dd58', [[x, y], [x + length * .62, y - band], [x + length, y], [x + length * .35, y + band / 3]]);
  }
  ridge(back, '#b484ad', '#724b9133', '#ffdfc626');
  ridge(middle, '#775585', '#51376142', '#df9da236');
  ridge(near, '#453053', '#2e1b3e75', '#a46a7a2b');

  // Scrub, stones and a broken edge to the soil.
  for (let i = 0; i < w * 1.15; i++) {
    const x = rand() * w;
    const y = h - rand() * 5;
    const size = (2 + rand() * 12) * Math.max(.65, unit);
    if (rand() < .09) {
      polygon(ctx, '#2b203b', [[x - size, h], [x - size * .5, y - size * .4], [x, y - size * .7], [x + size, h]]);
    } else {
      polygon(ctx, '#24192f', [[x, h], [x + (rand() - .5) * size, y - size * rand()], [x + 1.3, h]]);
    }
  }
  ctx.fillStyle = '#24192f';
  ctx.fillRect(0, h - 3, w, 3);

  // Fine two-tone lithographic grain, including the sky.
  for (let i = 0; i < w * h * .13; i++) {
    ctx.fillStyle = rand() > .5 ? '#22163616' : '#fff8f02b';
    ctx.fillRect(rand() * w, rand() * h, 1, 1);
  }
}

function geology(ctx, w, h) {
  const rand = generator(41215);
  const sand = ['#683245', '#ad5447', '#d6824c', '#f7af66', '#ffce81'];
  const clay = ['#502438', '#863744', '#b55249', '#e77454', '#f99466'];
  const lime = ['#30233e', '#51405c', '#82667e', '#ae8793', '#d6b0a4'];
  const aqua = ['#133447', '#096675', '#07949c', '#60ecd6', '#b9ffee'];
  const base = ['#19162b', '#2d223c', '#46304a', '#764555', '#935b66'];
  const bands = [
    [0, .073, base], [.073, .27, sand], [.27, .49, clay],
    [.49, .716, lime], [.716, .91, aqua], [.91, 1.1, base]
  ];
  function fold(x, edge) {
    if (!edge) return 0;
    const t = x / w;
    return h * (edge + .022 * Math.sin(t * 11 + edge * 7)
      + .009 * Math.sin(t * 22 + edge * 16) + .004 * Math.sin(t * 52 + edge));
  }

  // Draw strata from bottom to top. Each has its own bedding and inclusions.
  bands.reverse().forEach(([top, bottom, colors]) => {
    const path = [];
    for (let x = 0; x <= w + 3; x += 3) {
      path.push([x, fold(x, top) + (top ? (rand() - .5) * 4 : 0)]);
    }
    ctx.save();
    const gradient = ctx.createLinearGradient(0, h * top, 0, h * bottom);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(.26, colors[1]);
    gradient.addColorStop(.64, colors[2]);
    gradient.addColorStop(1, colors[1]);
    polygon(ctx, gradient, [...path, [w, h], [0, h]]);
    ctx.clip();

    const lines = colors === clay ? 46 : 18;
    for (let j = 0; j < lines; j++) {
      const fraction = rand();
      const start = rand() * w - .2 * w;
      const length = w * (.07 + rand() * .52);
      const thickness = 1 + rand() * (colors === lime ? 10 : 4);
      const stroke = [];
      for (let x = start; x < start + length; x += 4) {
        const y = fold(x, top) * (1 - fraction) + fold(x, bottom) * fraction;
        stroke.push([x, y + Math.sin(x * .03 + j) * 2 + rand() * 1.6]);
      }
      const under = stroke.map(([x, y], i) => [x, y + thickness * Math.sin(Math.PI * i / stroke.length)]).reverse();
      polygon(ctx, colors[j % 4] + '62', [...stroke, ...under]);
    }

    if (colors === lime) {
      for (let i = 0; i < w / 18; i++) {
        const x = w * rand();
        const y = fold(x, top) + rand() * h * .17;
        const size = 14 + rand() * 38;
        polygon(ctx, '#2e2440a1', [[x, y], [x + size * .3, y + size * .4], [x + 3, y + size * .8],
          [x + size * .42, y + size * 1.45], [x, y + size * .85], [x + size * .19, y + size * .42]]);
      }
    }
    if (colors === aqua) {
      const axis = parseFloat(getComputedStyle(canvasRoot).getPropertyValue('--axis')) / 100;
      const center = axis * w;
      const glow = ctx.createRadialGradient(center, h * .82, 0, center, h * .82, h * .22);
      glow.addColorStop(0, '#85ffea');
      glow.addColorStop(.46, '#09cec6a1');
      glow.addColorStop(1, '#09cec600');
      ctx.fillStyle = glow;
      ctx.fillRect(0, h * .65, w, h * .35);
    }

    const density = colors === sand ? .064 : .017;
    for (let i = 0; i < w * h * (bottom - top) * density; i++) {
      const x = rand() * w;
      const y = fold(x, top) + rand() * h * (bottom - top + .06);
      const size = rand();
      const color = colors[Math.floor(rand() * 5)];
      if (size < .92 || colors === sand) {
        ctx.fillStyle = color + 'ab';
        ctx.fillRect(x, y, 1 + size * 1.6, 1 + size * .6);
      } else {
        const r = 1 + rand() * (colors === aqua ? 1.6 : 5);
        ctx.fillStyle = color + '82';
        ctx.beginPath();
        ctx.ellipse(x, y, r * (colors === aqua ? 1 : 2.2), r, rand() * .55 - .25, 0, 2 * Math.PI);
        ctx.fill();
      }
    }

    ctx.strokeStyle = colors[3] + 'c4';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    path.forEach(([x, y]) => ctx.lineTo(x, y + 1.4));
    ctx.stroke();
    ctx.restore();
  });
}

const canvasRoot = document.documentElement;
const hills = find('#hills');
const rock = find('#rock');

// Keep the display face's condensed proportions with wider system fallbacks.
function fitHeadings() {
  const width = canvasRoot.clientWidth;
  const compact = width <= 720;
  const lines = Array.from(document.querySelectorAll('h1 span'));
  const widest = Math.max(...lines.map(line => line.offsetWidth));
  const scale = Math.min(1, width * (compact ? .86 : .49) / widest);
  lines.forEach(line => { line.style.transform = 'scaleX(' + scale + ')'; });
  document.querySelectorAll('h2').forEach(heading => {
    const room = Math.min(heading.parentElement.clientWidth, width * (compact ? .87 : .49));
    heading.style.transform = 'scaleX(' + Math.min(1, room / heading.offsetWidth) + ')';
  });
}

function render() {
  fitHeadings();
  paint(hills, terrain);
  paint(rock, geology);
}

render();
if (document.fonts) document.fonts.ready.then(fitHeadings);
let resize;
let lastWidth = canvasRoot.clientWidth;
window.addEventListener('resize', () => {
  if (lastWidth === canvasRoot.clientWidth) return;
  lastWidth = canvasRoot.clientWidth;
  clearTimeout(resize);
  resize = setTimeout(render, 100);
});
