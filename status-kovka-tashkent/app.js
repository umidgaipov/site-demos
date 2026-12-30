'use strict';

// Draw in CSS pixels. The foreground and horizon have separate mobile framing.
function landscape(canvas) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2, 3400 / w);
  const c = canvas.getContext('2d');
  if (!c) return;
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  c.scale(canvas.width / w, canvas.height / h);

  const portrait = w <= 700;
  const u = portrait ? Math.min(h * .49, w * .88) : h;
  const horizon = portrait ? .936 * h : .926 * h;
  const ground = (x) => horizon - u * (.068 * x + .008 * Math.sin(x * 24));
  let seed = 189;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  function gradient(x, y, endX, endY, colors) {
    const g = c.createLinearGradient(x, y, endX, endY);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function path(points) {
    c.beginPath();
    points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  }
  function shape(points, color) {
    path(points);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  function line(points, color, width) {
    path(points);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function oval(x, y, rx, ry, color, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }

  c.fillStyle = gradient(0, 0, 0, horizon, ['#91c9e3', '#d1ecf4', '#f5f8e9', '#fff4c6']);
  c.fillRect(0, 0, w, h);
  const daylight = c.createRadialGradient(.19*w, .48*h, 0, .19*w, .48*h, .63*w);
  daylight.addColorStop(0, '#f0faf6df');
  daylight.addColorStop(1, '#f0faf600');
  c.fillStyle = daylight;
  c.fillRect(0, 0, w, h);

  const high = portrait ? Math.max(h * .62, h - 248) : h * .19;
  const sx = w * (portrait ? .59 : .708);
  const sy = portrait ? high + u * .109 : .318*h;
  const radius = u * (portrait ? .105 : .094);
  const glow = c.createRadialGradient(sx, sy, radius, sx, sy, radius * 3);
  glow.addColorStop(0, '#fff8c790');
  glow.addColorStop(1, '#fff6b500');
  oval(sx, sy, radius*3, radius*3, glow);
  oval(sx, sy, radius, radius, gradient(0, sy-radius, 0, sy+radius, ['#ffbf28', '#ffe391']));

  // Long, wind-stretched banks of cloud.
  for (let i = 0; i < 17; i++) {
    const cx = (random() * .65 + .44) * w;
    const cy = horizon - (.24 + random() * .53) * u;
    const length = (.074 + random() * .22) * u;
    const crest = [];
    for (let j = 0; j <= 52; j++) {
      const f = j / 52;
      crest.push([cx + length*f, cy - length * Math.sin(f*Math.PI) *
        (.025 + .023*Math.sin(f*12 + i) + .016*Math.cos(f*19) + random()*.008)]);
    }
    shape(crest, '#ffffff60');
  }

  // Broken mountain ridges, with lit rock faces on the high peaks.
  function ridge(profile, colors, noise, snow) {
    const points = [];
    for (let i = 1; i < profile.length; i++) {
      const [a, ya] = profile[i-1];
      const [b, yb] = profile[i];
      const steps = Math.ceil((b-a) * w / 2);
      for (let j = 0; j < steps; j++) {
        const v = j / steps;
        const detail = (Math.sin(j*.36) + Math.sin(j*.85)*.5 + random() - .5) * noise;
        points.push([(a + v * (b-a))*w, horizon - (ya + v * (yb-ya) + detail) * u]);
      }
    }
    shape([[0,h], ...points, [w,h]], gradient(0,horizon-.41*u,0,horizon,colors));
    if (snow) {
      points.forEach(([x,y],i) => {
        if (i < 2 || y > horizon - u * (.29 + random()*.08)) return;
        const d = (horizon-y-.26*u) * random();
        shape([points[i-2],[x,y],[x-d*.52,y+d],[x-d*.19-3,y+d*.25]], '#fffef2a6');
      });
    }
  }
  ridge([[0,.153],[.09,.099],[.22,.086],[.36,.105],[.48,.18],[.55,.26],[.59,.244],
    [.647,.358],[.68,.315],[.74,.4],[.79,.325],[.83,.36],[.88,.305],[.97,.43],[1,.41]],
    ['#78a4b5','#ceded7','#fcf5cf'], .006, true);
  ridge([[0,.11],[.16,.063],[.3,.085],[.405,.066],[.51,.165],[.54,.14],[.62,.215],[.675,.188],
    [.77,.26],[.85,.205],[.92,.26],[1,.275]], ['#477f88','#81aba2','#dae3b1'], .003);
  ridge([[0,.068],[.19,.032],[.34,.056],[.48,.06],[.57,.107],[.62,.094],[.79,.164],[.9,.125],[1,.18]],
    ['#2b6464','#54826d','#9fb46c'], .002);

  function poplar(x, y, size) {
    const lean = (random() - .5) * size * .12;
    line([[x,y],[x+lean,y-size*.87]], '#354932', size*.031);
    for (let i = 0; i < 50; i++) {
      const f = .085 + random()*.9;
      const span = .074 * size * Math.pow(Math.sin(f*Math.PI), .73);
      const dx = (random() - .5) * 1.45 * span;
      oval(x + lean*f + dx, y-size*f, span*.56, size*.08,
        dx < -span*.24 ? '#527747' : (i%2 ? '#254f3b' : '#31593b'));
    }
  }
  for (let i = 0; i < 560; i++) {
    const x = random();
    const y = ground(x);
    const size = (.003 + random()*.011)*u;
    oval(w*x, y - random()*.013*u, size*1.55, size, i%2 ? '#69854d' : '#749456');
  }
  for (const [x, size] of [[.01,.065],[.033,.048],[.057,.069],[.265,.033],[.28,.046],
    [.467,.075],[.48,.052],[.537,.137],[.56,.103],[.58,.151],[.782,.197],[.81,.24],[.966,.243],[.99,.187]]) {
    poplar(x*w, ground(x), size*u);
  }
  const field = [[0,h]];
  for (let i = 0; i <= 200; i++) field.push([i*w/200,ground(i/200)]);
  shape([...field, [w,h]], gradient(0,horizon-.05*u,0,h,['#c2c75d','#e3cb61','#82933e','#3d663b']));
  for (let i = 0; i < 2700; i++) {
    const x = random()*w;
    const y = ground(x/w) + random()*.165*u;
    const s = (y-ground(x/w))*.075;
    line([[x,y],[x+s*1.9,y-s]], i%3 ? '#fff69e85' : '#35562d85', .4+random());
  }

  // Perspective projection of one continuous run of welded mesh.
  const vx = w * (portrait ? -.21 : .36);
  const px = w * (portrait ? .783 : .862);
  const low = h + u * .164;
  const postWidth = u * (portrait ? .105 : .077);
  const depth = portrait ? 1.02 : .688;
  const distance = section => 1 + depth * Math.abs(section);
  const project = (section, height) => {
    const k = 1 / distance(section);
    const x = px - Math.sign(section) * (px-vx) * (1-k);
    return [x, horizon + (high + (low-high)*height - horizon)*k];
  };

  function post(n) {
    const [x, y] = project(n, 0);
    const bottom = project(n, 1)[1];
    const p = postWidth / (1 + n * depth);
    c.save();
    c.translate(x, y);
    c.scale(p, p);
    const end = (bottom-y)/p;
    const face = gradient(-.51,0,.29,0,['#123d31','#36634b','#356048','#2e5944','#153f32']);
    const side = gradient(.29,0,.54,0,['#091f1b','#103029','#153e32']);
    shape([[-.51,0],[.29,.13],[.29,end],[-.51,end]],face);
    shape([[.29,.13],[.54,-.04],[.54,end],[.29,end]],side);
    line([[-.47,.1],[-.47,end]],'#9dbb83',.02);
    line([[.27,.14],[.27,end]],'#588364',.018);
    shape([[-.51,.1],[.54,.08],[.54,.23],[.29,.36],[-.51,.25]],'#071e19a6');
    shape([[-.58,-.025],[.29,.104],[.6,-.08],[.6,.07],[.29,.237],[-.58,.11]],'#0a211f');
    shape([[-.58,-.025],[-.32,-.16],[.6,-.08],[.29,.104]],'#38564e');
    line([[-.57,-.023],[.29,.104],[.59,-.075]],'#91ad95',.026);
    line([[-.55,.063],[.29,.19]],'#1e3930',.033);
    for (const fraction of [.123,.484,.87]) {
      const mid = fraction * end;
      c.save();
      c.translate(0,mid);
      const tilt = (.5-fraction)*.37;
      c.transform(1,tilt,0,1,0,0);
      c.fillStyle = '#071f1ba6';
      c.fillRect(-.6,-.1,1.1,.41);
      c.fillStyle = gradient(0,-.19,0,.2,['#93ae88','#315b46','#214534','#113125','#09241d']);
      c.fillRect(-.63,-.19,1.18,.38);
      c.fillStyle = '#0b251fcf';
      c.fillRect(.31,-.19,.24,.38);
      oval(-.12,.016,.142,.133,'#0a241e');
      oval(-.13,0,.118,.118,gradient(0,-.12,0,.12,['#fff8ce','#b6c7b8','#455951']));
      shape([[-.21,0],[-.17,-.07],[-.09,-.07],[-.05,0],[-.09,.07],[-.17,.07]],'#34473e');
      line([[-.195,-.005],[-.16,-.059],[-.1,-.059]],'#edf6d7',.015);
      c.restore();
    }
    c.restore();
  }

  const folds = [.077, .43, .808];
  const grid = [.036,.067,.089,.123,.207,.291,.375,.42,.442,.484,.566,.648,.73,.798,.82,.87,.954,.99];
  function panel(n) {
    const start = n;
    const finish = n+1;
    const count = portrait ? 15 : 18;
    const scale = u / distance(start);
    const wire = Math.max(.55, scale * .0057);
    const point = (s, t) => {
      const pos = project(s,t);
      if (folds.some(f => Math.abs(t-f) < .016)) pos[0] -= Math.sign(n+.5)*.024*u/distance(s);
      return pos;
    };
    const rods = [];
    for (let j=0; j<count; j++) {
      const s = n+(j+.5)/count;
      const points = [.024,...grid,1].map(t => point(s,t));
      const thickness = Math.max(.52, .006*u/distance(s));
      line(points,'#102e23',thickness);
      rods.push([points,thickness]);
    }
    for (const t of grid) {
      const a = point(start,t);
      const b = point(finish,t);
      const thin = wire * distance(start)/distance(finish);
      shape([[a[0],a[1]-wire*.5],[b[0],b[1]-thin*.5],[b[0],b[1]+thin*.5],[a[0],a[1]+wire*.5]],'#0b3027');
      if (wire > 1.3) line([[a[0],a[1]-wire*.27],[b[0],b[1]-thin*.27]],'#578461',wire*.23);
    }
    for (const [points, thickness] of rods) {
      if (thickness < 1) continue;
      line(points,'#214c35',thickness*.66);
      line(points.map(([x,y]) => [x-thickness*.29,y]),'#8ba575',thickness*.17);
      for (const [x,y] of points.slice(1,-1)) {
        oval(x,y,thickness*.66,thickness*.6,'#153a2bd4');
        oval(x-thickness*.23,y-thickness*.24,thickness*.22,thickness*.14,'#b7c693ab');
      }
    }
  }
  const last = portrait ? 5 : 17;
  for (let n=last; n>=-1; n--) panel(n);
  for (let n=last; n>=0; n--) post(n);

  // Seed heads and blades cut across the lower edge of the drawing.
  for (let i=0; i<1650; i++) {
    const x = random()*w;
    const height = (portrait ? .14 : .089) * u * (.36 + .64*Math.cos(x/w*3.8)**2) * random();
    const lean = (.55-random()*.75)*height;
    const tip = [x+lean,h-height];
    shape([[x,h],[x+height*.04,h-height*.44],tip,[x+height*.094,h]],['#2e5835','#8c993e','#3e6833','#d6bf51'][i%4]);
    if (i%14 === 0) oval(...tip,height*.023,height*.088,'#f2d573',.52);
  }
  const pixels = c.getImageData(0,0,canvas.width,canvas.height);
  for (let i=0; i<pixels.data.length; i+=4) {
    const grain = (random()-.5)*10;
    for (let j=0; j<3; j++) pixels.data[i+j] += grain;
  }
  c.putImageData(pixels,0,0);
}


const i18n = {
  uz: {
    unit: 'm',
    errPos: "Noldan katta uzunlikni kiriting (verguldan keyin ikkita raqamgacha).",
    errEmpty: "Tomon uzunligini kiriting yoki bo'sh qatorni o'chiring.",
    errGap: "Oraliqlar kengligini metrda kiriting (verguldan keyin ikkita raqamgacha).",
    errGapTooBig: "Oraliqlar kengligi tomonlarning umumiy uzunligidan kichik bo'lishi kerak.",
    greeting: "Assalomu alaykum! Toshkentda to'siq (zabor) kerak.",
    sideOne: "Tomon uzunligi — ",
    sidesMany: "Tomonlar uzunligi — ",
    gapTotal: "Oraliqlarning umumiy kengligi — ",
    gapNone: "Oraliqlarsiz hisob.",
    fenceLen: "To'siq uzunligi — ",
    closing: "Qaysi variantlar mos keladi va qancha turadi?",
    prepareOpen: "So'rov tuzish",
    prepareClose: "So'rovni yashirish",
    formulaEmpty: "Bu yerda oraliqlar ayirilgan holdagi umumiy uzunlik chiqadi.",
    formula: (tot, g) => "Tomonlar " + tot + "  −  oraliqlar " + g,
    sideLabel: n => n + "-tomon",
    removeLabel: n => n + "-tomonni o'chirish",
    statusDefault: "Matnni chatga joylashtiring va o'zingiz yuboring.",
    statusCopied: "Matn nusxalandi. Uni chatga joylashtiring va yuboring.",
    statusManual: "Avtomatik nusxalab bo'lmadi. Belgilangan matnni qo'lda nusxalang va chatga joylashtiring.",
    fallback: "Assalomu alaykum! Toshkentda to'siq (zabor) kerak. Qaysi variantlar mos keladi va qancha turadi?"
  },
  ru: {
    unit: 'м',
    errPos: 'Укажите длину больше нуля, до двух знаков после запятой.',
    errEmpty: 'Введите длину стороны или удалите пустую строку.',
    errGap: 'Укажите ширину проёмов в метрах, до двух знаков после запятой.',
    errGapTooBig: 'Ширина проёмов должна быть меньше общей длины сторон.',
    greeting: 'Здравствуйте! Нужен забор в Ташкенте.',
    sideOne: 'Длина стороны — ',
    sidesMany: 'Длины сторон — ',
    gapTotal: 'Общая ширина проёмов — ',
    gapNone: 'Расчёт без вычета проёмов.',
    fenceLen: 'Длина ограждения — ',
    closing: 'Какие варианты подойдут и сколько это будет стоить?',
    prepareOpen: 'Составить запрос',
    prepareClose: 'Скрыть запрос',
    formulaEmpty: 'Здесь появится сумма длин за вычетом проёмов.',
    formula: (tot, g) => 'Стороны ' + tot + '  −  проёмы ' + g,
    sideLabel: n => 'Сторона ' + n,
    removeLabel: n => 'Удалить сторону ' + n,
    statusDefault: 'Вставьте текст в чат и отправьте его сами.',
    statusCopied: 'Текст скопирован. Вставьте его в чат и отправьте.',
    statusManual: 'Не удалось скопировать автоматически. Скопируйте выделенный текст вручную и вставьте в чат.',
    fallback: 'Здравствуйте! Нужен забор в Ташкенте. Какие варианты подойдут и сколько это будет стоить?'
  }
};
let currentLang = 'uz';

// Store measurements in centimetres to avoid fractional rounding in sums.
function calculate(values, opening) {
  const t = i18n[currentLang];
  const parse = raw => {
    const clean = raw.trim().replace(',', '.');
    return /^\d{1,10}(?:\.\d{1,2})?$/.test(clean) ? Math.round(Number(clean)*100) : NaN;
  };
  const sides = values.map(parse);
  const gap = opening.trim() ? parse(opening) : 0;
  const bad = sides.findIndex(side => !(side > 0));
  if (bad >= 0) {
    return {field: bad, error: values[bad].trim() ? t.errPos : t.errEmpty};
  }
  if (!Number.isFinite(gap)) {
    return {field: sides.length, error: t.errGap};
  }
  const total = sides.reduce((sum, side) => sum + side, 0);
  if (gap >= total) {
    return {field: sides.length, error: t.errGapTooBig};
  }
  return {sides, gap, total, net: total-gap};
}

function metres(cm) {
  return (cm/100).toFixed(2).replace(/\.?0+$/, '').replace('.', ',') + ' ' + i18n[currentLang].unit;
}

function requestText({sides, gap, net}) {
  const t = i18n[currentLang];
  const lengths = sides.map(metres).join(' + ');
  return [t.greeting,
    (sides.length === 1 ? t.sideOne : t.sidesMany) + lengths + '.',
    gap ? t.gapTotal + metres(gap) + '.' : t.gapNone,
    t.fenceLen + metres(net) + '.',
    t.closing].join('\n');
}

function setupMeasure() {
  const byId = id => document.getElementById(id);
  const sides = byId('sides');
  const gap = byId('gap');
  const draft = byId('draft');
  const prepare = byId('prepare');
  const message = byId('message');
  const net = byId('net');
  const status = byId('status');
  const fields = () => Array.from(sides.querySelectorAll('input'));
  let current;

  function update(validate = false) {
    const t = i18n[currentLang];
    const inputs = fields();
    const values = inputs.map(input => input.value);
    const result = calculate(values, gap.value);
    const all = [...inputs,gap];
    all.forEach(input => input.removeAttribute('aria-invalid'));
    byId('error').textContent = '';
    byId('strips').textContent = '';
    message.hidden = true;
    prepare.querySelector('span').textContent = t.prepareOpen;
    prepare.setAttribute('aria-expanded', 'false');
    draft.value = '';
    current = result;
    if (result.error) {
      net.textContent = '— ' + t.unit;
      byId('formula').textContent = t.formulaEmpty;
      if (validate || all[result.field].value.trim()) {
        byId('error').textContent = result.error;
        all[result.field].setAttribute('aria-invalid', 'true');
      }
      if (validate) all[result.field].focus();
      return;
    }

    net.textContent = metres(result.net);
    net.classList.toggle('long', net.textContent.length > 7);
    byId('formula').textContent = t.formula(metres(result.total), metres(result.gap));
    result.sides.forEach(side => {
      const strip = document.createElement('span');
      strip.style.width = (side/result.total * result.net/result.total * 100) + '%';
      byId('strips').appendChild(strip);
    });
  }

  function numberSides() {
    const t = i18n[currentLang];
    Array.from(sides.children).forEach((row, i) => {
      const id = 'side-' + (i+1);
      row.querySelector('label').htmlFor = id;
      row.querySelector('label').textContent = t.sideLabel(i+1);
      row.querySelector('input').id = id;
      row.querySelector('.u-txt').textContent = t.unit;
      row.querySelector('button').setAttribute('aria-label', t.removeLabel(i+1));
    });
  }
  function addSide(focus) {
    const row = byId('side').content.firstElementChild.cloneNode(true);
    sides.appendChild(row);
    row.querySelector('button').addEventListener('click', () => {
      const next = row.nextElementSibling || row.previousElementSibling;
      if (!next) return;
      row.remove();
      numberSides();
      next.querySelector('input').focus();
      update();
    });
    numberSides();
    update();
    if (focus) row.querySelector('input').focus();
  }
  sides.addEventListener('input', () => update());
  gap.addEventListener('input', () => update());
  byId('add').addEventListener('click', () => addSide(true));
  byId('reset').addEventListener('click', () => {
    sides.textContent = '';
    gap.value = '';
    addSide(true);
  });
  prepare.addEventListener('click', () => {
    const t = i18n[currentLang];
    const opening = message.hidden;
    update(true);
    if (!opening || current.error) return;
    draft.value = requestText(current);
    status.textContent = t.statusDefault;
    message.hidden = false;
    prepare.querySelector('span').textContent = t.prepareClose;
    prepare.setAttribute('aria-expanded', 'true');
    draft.focus();
  });

  // Leave the anchor's navigation synchronous so opening the chat stays a user action.
  document.querySelectorAll('.send').forEach(link => link.addEventListener('click', async () => {
    const t = i18n[currentLang];
    const text = draft.value;
    try {
      await navigator.clipboard.writeText(text);
      if (text === draft.value) status.textContent = t.statusCopied;
    } catch {
      if (text !== draft.value) return;
      draft.focus();
      draft.select();
      status.textContent = t.statusManual;
    }
  }));

  const titleEl = document.querySelector('title');
  const metaDesc = document.querySelector('meta[name="description"]');
  const langBtns = document.querySelectorAll('[data-set-lang]');
  const textNodes = document.querySelectorAll('[data-ru]');
  const htmlNodes = document.querySelectorAll('[data-ru-html]');
  const ariaNodes = document.querySelectorAll('[data-ru-aria]');

  textNodes.forEach(el => { if (el.tagName !== 'TITLE') el.dataset.uz = el.textContent; });
  htmlNodes.forEach(el => { el.dataset.uzHtml = el.innerHTML; });
  ariaNodes.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
  if (titleEl) titleEl.dataset.uz = titleEl.textContent;
  if (metaDesc) metaDesc.dataset.uzContent = metaDesc.getAttribute('content') || '';

  function setLang(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'uz';
    const t = i18n[currentLang];
    document.documentElement.lang = currentLang;
    if (titleEl) document.title = currentLang === 'ru' ? (titleEl.dataset.ru || titleEl.dataset.uz) : titleEl.dataset.uz;
    if (metaDesc) metaDesc.setAttribute('content', currentLang === 'ru' ? (metaDesc.dataset.ruContent || metaDesc.dataset.uzContent) : metaDesc.dataset.uzContent);
    textNodes.forEach(el => { if (el.tagName !== 'TITLE') el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz; });
    htmlNodes.forEach(el => { el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml; });
    ariaNodes.forEach(el => { el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria); });
    document.querySelectorAll('.u-txt').forEach(el => { el.textContent = t.unit; });
    langBtns.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang)));
    numberSides();
    update();
  }

  langBtns.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.setLang)));

  addSide(false);
  setLang('uz');
  document.querySelector('.workbench').hidden = false;
}

setupMeasure();
// Instagram links outside the calculator have no prefill, so the request goes to the clipboard.
document.querySelectorAll('a[href*="instagram.com"]:not(.send)').forEach(link => link.addEventListener('click', () => {
  const draft = document.getElementById('draft');
  const text = (draft && draft.value) || i18n[currentLang].fallback;
  if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
}));
const scene = document.getElementById('land');
let repaint;
let lastSize;
function redraw() {
  const size = [scene.clientWidth, scene.clientHeight, window.devicePixelRatio].join('/');
  if (size === lastSize) return;
  lastSize = size;
  cancelAnimationFrame(repaint);
  repaint = requestAnimationFrame(() => landscape(scene));
}
redraw();
if ('ResizeObserver' in window) new ResizeObserver(redraw).observe(scene);
else window.addEventListener('resize', redraw);
