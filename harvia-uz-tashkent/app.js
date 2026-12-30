'use strict';

// A repeatable two-colour cut for each material, from the distant ridges to the staves.
const ink = '#211715';
const light = '#ffe2a3';
const gold = '#e89a52';
const rust = '#a04b28';
let seed = 81;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const n = v => Math.round(v * 10) / 10;
const path = (d, fill = ink, stroke = 'none', width = 1) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const line = (d, color = ink, width = 1) => path(d, 'none', color, width);
const oval = (x, y, rx, ry, fill, stroke = 'none', width = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const group = (transform, body) => `<g transform="${transform}">${body}</g>`;

function sunset() {
  let sky = '';
  for (let i = 0; i < 320; i++) {
    const x = n(100 + random() * 590);
    const y = n(58 + random() * 405);
    sky += `M${x} ${y}l${n(random() * 50)} -.6 -9 1Z`;
  }
  let result = `<defs><clipPath id="sun"><circle cx="405" cy="350" r="297"/></clipPath></defs>
    <g clip-path="url(#sun)">` + path(sky, '#ff9950');
  const ridges = [
    [382,324,338,298,310,258,277,228,277,262,315,301,334,309,247,269,235,285,309,322,375],
    [335,365,390,344,355,337,379,355,327,360,404,379,355,340,375,337,318,342,325,354,392],
    [400,428,441,389,425,420,434,468,427,417,404,428,400,387,415,391,412,382,358,392,408]
  ];
  ridges.forEach((heights, j) => {
    let ridge = 'M100 659';
    let marks = '';
    for (let i = 0; i < 300; i++) {
      const k = Math.floor(i / 15);
      const delta = heights[k + 1] - heights[k];
      const x = 100 + i * 2;
      const y = n(heights[k] + i % 15 / 15 * delta + random() * 8 + Math.sin(i) * 2);
      ridge += `L${x} ${y}`;
      const len = n((delta > 0 ? 12 : 35) * random());
      marks += `M${x} ${y + 1}l${-len} ${n(len * 1.55)} 5 -4Z`;
    }
    result += path(ridge + 'V659Z', ['#d5431c','#923422','#50221a'][j]);
    result += path(marks, ['#ff7530','#e94e23','#b8381c'][j]);
  });
  return result + '</g>';
}

function ground() {
  let marks = '';
  for (let i = 0; i < 210; i++) {
    const y = n(620 + random() * 105);
    const x = n(400 + (random() - .5) * (700 - Math.abs(y - 660) * 3));
    marks += `M${x} ${y}l${n(random() * 110)} -2 -28 ${n(random() * 3)}Z`;
  }
  return path(marks, '#996342') + oval(411,655,322,37,'#100d0c');
}

function stone(x, y, scale, angle) {
  let cuts = '';
  for (let i = 0; i < 54; i++) {
    const a = Math.floor(random() * 100) - 50;
    const b = Math.floor(random() * 36) - 31;
    cuts += `M${a} ${b}l${n(random() * 22)} -6 -3 3Z`;
  }
  return group(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`,
    path('M-76 6L-66-21 -48-40 -11-51 19-48 58-25 74 3 68 29 48 44 1 50 -44 43 -67 27Z','#392e29',ink,5) +
    path('M-74 8L-43-26 -15-39 35-35 55-24 22-48 -8-53 -48-42 -65-25Z','#c58f63') +
    path('M-74 9L-51 28 -10 35 34 22 59-16 74 5 65 32 39 45 -13 49 -58 34Z','#120e0e') +
    path(cuts,'#85634d') + line('M-64-14L-46-34 -10-46 14-45', light, 2));
}

function ladle() {
  // Local x-axis follows the handle from the bowl to the pierced end.
  let grain = '';
  for (let i = 0; i < 15; i++) {
    const y = i * 1.6 - 11;
    grain += `M${n(random() * 125)} ${n(y)}q120 ${n(random() * 10 - 5)} ${n(160 + random() * 110)} 0l-62 1Z`;
  }
  const stem = group('translate(435 383) rotate(-49)',
    path('M-14-24Q50-15 168-18L360-27C409-29 410 30 361 28L167 19Q45 15-14 26Z',gold,ink,7) +
    path('M4 6Q245 5 358 16Q388 18 393-5Q395 28 362 25L166 16Q57 12 0 23Z',rust) +
    line('M2-20Q65-13 186-16L360-24Q376-25 384-14',light,6) +
    path(grain) +
    line('M62 11L308 17Q340 18 353 23M205-10Q309-11 343-17Q388-22 384 4',ink,2) +
    oval(363,0,14,13,light,ink,2) + oval(364,-2,11,10,ink) +
    line('M342-5C346-22 389-30 388-2M375 12Q369 20 350 13L318 8',rust,2));
  return stem + group('translate(377 384) rotate(-13)',
    path('M-84-11Q-76 60-10 61Q74 61 86-11Z',gold,ink,6) +
    oval(1,-12,85,33,light,ink,6) + oval(1,-12,73,24,rust,ink,3) +
    path('M-70-8Q0-39 72-8C65-46-64-46-70-8Z') +
    line('M-78 5Q-39 44 78 7M-61 22Q-25 49 59 25',ink,2));
}

function bucket() {
  // Each stave projects onto two elliptical rims. Grain and hoops follow the same curvature.
  const at = (t, v) => [
    n(395 + (207 - 33 * v) * Math.sin(t)),
    n(387 + 238 * v + (65 - 10 * v) * Math.cos(t))
  ];
  const band = (a,b) => {
    const [x,y] = at(-Math.PI/2,a);
    const [u,z] = at(-Math.PI/2,b);
    return `M${x} ${y}a${207-33*a} ${65-10*a} 0 0 0 ${790-2*x} 0L${790-u} ${z}a${207-33*b} ${65-10*b} 0 0 1 ${2*u-790} 0Z`;
  };
  let wood = path(band(0,1),ink,ink,9);
  const colors = ['#713521','#aa5026','#d77a36','#f2a957','#fbc679','#e59845','#d57231','#ab4d27','#793820','#55281b'];
  colors.forEach((color,i) => {
    const t = s => (i + s - 5) * Math.PI / 10;
    const pt = (s,v) => at(t(s),v).join(' ');
    wood += path(`M${pt(0,0)}Q${pt(.5,-.012)} ${pt(1,0)}L${pt(1,1)}Q${pt(.5,1.013)} ${pt(0,1)}Z`,color,ink,4);
    wood += line(`M${pt(.08,.01)}L${pt(.08,.98)}`, i < 6 ? light : gold, 2.4);
    let grain = '';
    for(let k = 0; k < 26; k++) {
      const s = .1 + random() * .8;
      const a = random() * .86;
      const b = a + random() * (.99 - a);
      grain += `M${pt(s,a)}Q${pt(s + random() * .2 - .1,(a+b)/2)} ${pt(s,b)}L${pt(s+.03,(a+b)/2)}Z`;
    }
    wood += path(grain,i === 4 ? '#b76a31' : '#602a1b');
    if ([2,4,7].includes(i)) {
      wood += group(`translate(${pt(.5,i===4 ? .58 : .46)}) rotate(${(i-5)*-2})`,
        path('M-3-47Q-2-28-9-12C-18 18 2 20-2 48C7 25 18 16 10-8Q4-15-3-47Z',rust) +
        oval(0,1,5,15,ink) + line('M-6-38C-6-22-19-16-13 7S-4 26-6 42M5-26C11-6 24 6 8 29',ink,1.7));
    }
  });
  for (const v of [.145,.726]) {
    wood += path(band(v,v+.163),ink,ink,4) + path(band(v,v+.116),'#584035',ink,4) +
      path(band(v+.002,v+.023),light) + path(band(v+.065,v+.1),'#2c201e');
    for(let i = -4; i < 5; i++) {
      const [x,y] = at(i*Math.PI/10,v+.068);
      wood += oval(x,y, n(6*Math.cos(i*Math.PI/10)),6,'#bc8a56',ink,2) + oval(x-1,y-2,1.7,1.7,light);
    }
  }
  let rim = oval(395,387,207,65,light,ink,6) + oval(395,387,191,53,rust,ink,3);
  for(let i=0;i<20;i++) {
    const t = i*Math.PI/10;
    rim += line(`M${at(t,0).join(' ')}L${n(395+191*Math.sin(t))} ${n(387+53*Math.cos(t))}`,ink,2);
  }
  rim += oval(395,396,181,44,'#32211b',ink,3) +
    line('M238 392Q262 370 328 365M266 383L305 378M506 370Q594 388 541 410M499 414Q531 414 544 401',gold,3);
  return wood + rim +
    '<defs><clipPath id="bowl"><path d="M0 0H800V391H576A181 34 0 0 1 214 391H0Z"/></clipPath></defs>' +
    '<g clip-path="url(#bowl)">' + ladle() + '</g>' +
    line('M294 419Q354 430 408 424M246 399Q277 408 297 407M456 402Q479 404 503 399M361 432Q483 429 522 413',light,2.4);
}

function leaf(x, y, rotation, size, color) {
  let veins = '';
  for (let j = 0; j < 6; j++) {
    const p = 8 + j * 9;
    const d = 16 - Math.abs(j - 1.8) * 3;
    veins += `M${p} 0q7 -1 15 ${-d}M${p} 0q8 0 14 ${d}`;
  }
  return group(`translate(${x} ${y}) rotate(${rotation}) scale(${size})`,
    path('M0 0Q1-12 14-18L15-16 23-22 24-20 35-22 35-20 44-20 43-18 54-16 52-15 61-12 60-11 73-5 72-4 84 0 69 4 69 6 57 10 58 12 48 14 48 16 38 17 38 20 27 19 25 21 16 17 14 19Q3 14 0 0Z',color,ink,2.8) +
    path('M3 0Q12-29 74-2L41-13 24-14Z','#e1b667') +
    line(veins,ink,1.6) + path('M-6 1L73 0 0-2Z'));
}

function whisk() {
  let stems = '';
  let leaves = '';
  const greens = ['#928746','#b3a256','#787539','#d8b361','#837d3d'];
  for (let j = 0; j < 12; j++) {
    const x = 92 + j * 17;
    const y = 617 - Math.sin(j * .28) * 106 - j * 3;
    const a = 175 + j * 7;
    stems += line(`M${409+j*3} ${722-j*2}Q282 ${n(662-j*3)} ${x} ${n(y)}`,ink,7) +
      line(`M${409+j*3} ${722-j*2}Q282 ${n(662-j*3)} ${x} ${n(y)}`,gold,3);
    const cluster = leaf(0,0,-12,.97,greens[j%5]) + leaf(-23,0,34,1,greens[(j+2)%5]) +
      leaf(-55,0,-45,1.06,greens[(j+3)%5]) + leaf(-76,0,12,.97,greens[(j+1)%5]);
    leaves += group(`translate(${x} ${n(y)}) rotate(${a})`, cluster);
  }
  leaves += leaf(188,608,169,1.14,greens[1]) + leaf(227,593,194,1.1,greens[3]);
  for (let j=0; j<7; j++) {
    leaves += leaf(180+j*21,666-j*5,156+j*14,1.2,greens[(j+1)%5]);
  }
  let cord = '';
  for(let i=0;i<6;i++) {
    cord += path(`M${5*i} 0q-4 21 -15 37l6 2q10-15 15-39Z`,light,ink,1.6);
  }
  return stems + leaves + group('translate(363 659) rotate(9)',cord);
}

function vapour() {
  return `<g class="steam">` +
    path('M316 377C189 307 392 252 263 171C174 115 215 55 280 19C242 58 225 100 298 145C453 243 226 300 316 377Z', '#ffebc4') +
    path('M279 361C178 287 338 262 252 205C120 118 178 79 195 67C165 127 234 149 277 188C367 268 208 284 279 361Z','#f5b870') +
    path('M343 349C307 278 475 247 357 148C304 104 303 72 346 42C321 92 372 114 399 144C496 252 340 282 343 349Z','#ffda93') +
    path('M381 318C429 269 498 232 446 170C526 233 418 294 381 318Z','#f9ad60') +
    line('M300 363C219 299 405 246 271 161C197 114 227 71 245 53M355 305C388 273 470 217 387 147', '#b46034',2) +
    '</g>';
}

const art = document.querySelector('#woodcut');
art.insertAdjacentHTML('beforeend', sunset() + ground() +
  stone(603,530,1.04,-13) + stone(686,575,1.16,12) + bucket() +
  stone(563,621,1.02,9) + stone(661,643,.83,-14) + stone(735,664,.48,8) +
  whisk() + vapour());

document.querySelector('.twig').innerHTML =
  line('M10 137Q117 94 237 36',ink,3) +
  [leaf(67,113,-69,1.05,gold),leaf(80,108,12,1.25,gold),leaf(124,89,-65,1,gold),
    leaf(149,76,11,1.25,gold),leaf(183,62,-52,.88,gold),leaf(213,46,-16,1,gold)].join('');


// Interaction
const pour = document.querySelector('.pour');
const cloud = art.querySelector('.steam').cloneNode(true);
cloud.setAttribute('class','cloud');
art.appendChild(cloud);
pour.hidden = false;
let cooling;
pour.addEventListener('click', () => {
  clearTimeout(cooling);
  art.classList.remove('hot');
  // Restart the puff even when the visitor pours again before it dissipates.
  art.getBoundingClientRect();
  art.classList.add('hot');
  cooling = setTimeout(() => art.classList.remove('hot'), 2600);
});

const kind = document.querySelector('#kind');
const site = document.querySelector('#site');
const company = document.querySelector('#company');
const sentence = document.querySelector('.sentence');
const kindLabel = kind.parentElement;
const siteLabel = site.parentElement;
const companyLabel = company.parentElement;
const statusText = document.querySelector('#status');
const manual = document.querySelector('#manual');
const metaDesc = document.querySelector('meta[name="description"]');
const uzTitle = document.title;
const ruTitle = 'Строительство бань и саун в Ташкенте | Harvia. uz';
const uzDesc = metaDesc ? metaDesc.content : '';
const ruDesc = 'Harvia. uz, Ташкент. Обсудите строительство бани или сауны, место для парной и расположение полков.';

const i18nData = {
  uz: {
    kinds: ['hammom', 'sauna'],
    sites: ['hovlida', 'uyda', "qo'shimcha binoda"],
    companies: ['ikki kishi', 'uch kishi', "to'rt kishi", "ko'pchilik bo'lib"],
    siteNotes: [
      "Hovlida {kind} uchun qancha joy ajratish mumkinligini chamalab ko'ring.",
      "Xonaning uzunligi, eni va balandligini yozib oling, eshik o'rnini belgilang.",
      "Qo'shimcha binoning o'lchamlarini tayyorlang va bug'xonaga kirish qayerdan bo'lishini ko'rsating."
    ],
    benchNotes: [
      "Yotish uchun ikkita joy kerakmi yoki yonma-yon o'tirish yetarlimi?",
      "Ikki kishi o'tirganda bir kishi yota olishi kerakmi — o'ylab ko'ring.",
      "To'rt kishi bir qatorda o'tirishi qulay bo'lishini tekshiring.",
      "Bug'xonaga bir vaqtning o'zida nechta odam kirishini chamalab ko'ring."
    ],
    defaultStatus: "O'tish paytida so'rovingiz nusxalanadi. Xabar yuborilmaydi.",
    copied: "So'rov nusxalandi. Uni Instagram xabariga joylashtiring.",
    manualCopy: "Avtomatik nusxalab bo'lmadi. Quyidagi matnni qo'lda nusxalang.",
    request: (k, s, c) => `Assalomu alaykum! Toshkentda ${s} ${k} qurmoqchiman. ${c} bug'lanamiz. Bug'xona uchun qanday reja tavsiya qilasiz va sizga qanday o'lchamlar kerak?`
  },
  ru: {
    kinds: ['баню', 'сауну'],
    sites: ['на участке', 'в доме', 'в пристройке'],
    companies: ['вдвоём', 'втроём', 'вчетвером', 'компанией'],
    siteNotes: [
      'Прикиньте, сколько места во дворе можно отвести под {kind}.',
      'Запишите длину, ширину и высоту комнаты, отметьте положение двери.',
      'Подготовьте размеры пристройки и укажите, откуда будет вход в парную.'
    ],
    benchNotes: [
      'Хотите два места лёжа или достаточно сидеть рядом?',
      'Обсудите, нужно ли место, чтобы один человек мог лечь, пока двое сидят.',
      'Подумайте, удобно ли будет всем четверым сидеть на одном уровне.',
      'Прикиньте, сколько человек будут заходить в парную одновременно.'
    ],
    defaultStatus: 'При переходе скопируем ваш запрос. Сообщение не отправляется.',
    copied: 'Запрос скопирован. Вставьте его в сообщение в Instagram.',
    manualCopy: 'Не удалось скопировать автоматически. Скопируйте текст ниже вручную.',
    request: (k, s, c) => `Здравствуйте! Хочу построить ${k} ${s} в Ташкенте. Будем париться ${c}. Какую планировку парной вы посоветуете и какие размеры вам нужны?`
  }
};

const i18nNodes = Array.from(document.querySelectorAll('[data-ru], [data-ru-html], [data-ru-aria]'));
i18nNodes.forEach(el => {
  if (el.hasAttribute('data-ru')) el.dataset.uz = el.textContent;
  if (el.hasAttribute('data-ru-html')) el.dataset.uzHtml = el.innerHTML;
  if (el.hasAttribute('data-ru-aria')) el.dataset.uzAria = el.getAttribute('aria-label') || '';
});

let currentLang = 'uz';

function applySelectLabels() {
  const dict = i18nData[currentLang];
  Array.from(kind.options).forEach((opt, i) => { opt.textContent = dict.kinds[i]; opt.value = dict.kinds[i]; });
  Array.from(site.options).forEach((opt, i) => { opt.textContent = dict.sites[i]; opt.value = dict.sites[i]; });
  Array.from(company.options).forEach((opt, i) => { opt.textContent = dict.companies[i]; opt.value = dict.companies[i]; });
}

function buildSentence() {
  sentence.innerHTML = '';
  if (currentLang === 'uz') {
    sentence.append(
      'Men ', siteLabel, ' ', kindLabel, ' qurmoqchiman.',
      document.createElement('br'),
      'Birga ', companyLabel, " bug'lanamiz."
    );
  } else {
    sentence.append(
      'Хочу построить ', kindLabel, ' ', siteLabel, '.',
      document.createElement('br'),
      'Будем париться ', companyLabel, '.'
    );
  }
}

function refresh() {
  const dict = i18nData[currentLang];
  for (const choice of [kind, site, company]) {
    choice.previousElementSibling.textContent = choice.options[choice.selectedIndex].textContent;
  }
  const placeNote = dict.siteNotes[site.selectedIndex].replace('{kind}', kind.value);
  document.querySelector('.hint').textContent = placeNote + ' ' + dict.benchNotes[company.selectedIndex];
  manual.hidden = true;
  statusText.textContent = dict.defaultStatus;
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = currentLang === 'ru' ? ruTitle : uzTitle;
  if (metaDesc) metaDesc.setAttribute('content', currentLang === 'ru' ? ruDesc : uzDesc);
  i18nNodes.forEach(el => {
    if (el.hasAttribute('data-ru')) el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    if (el.hasAttribute('data-ru-html')) el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
    if (el.hasAttribute('data-ru-aria')) el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  applySelectLabels();
  buildSentence();
  refresh();
}

for (const choice of [kind, site, company]) choice.addEventListener('change', refresh);
document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});
setLang('uz');

function copyManually(text) {
  manual.value = text;
  manual.hidden = false;
  manual.select();
  try {
    if (document.execCommand('copy')) {
      manual.hidden = true;
      return true;
    }
  } catch {
    // Keep the text selected for manual copying when the browser denies access.
  }
  return false;
}

// Let the link open the channel normally, without delaying navigation on a permission prompt.
document.querySelector('#channel').addEventListener('click', async () => {
  const dict = i18nData[currentLang];
  const request = dict.request(kind.value, site.value, company.value);
  let copied;
  try {
    await navigator.clipboard.writeText(request);
    copied = true;
  } catch {
    copied = copyManually(request);
  }
  manual.hidden = copied;
  statusText.textContent = copied ? dict.copied : dict.manualCopy;
});
