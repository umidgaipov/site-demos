'use strict';

// A repeatable two-colour cut for each material, from the distant ridges to the timber texture.
const ink = '#211715';
const light = '#ffe2a3';
const gold = '#e89a52';
const rust = '#a04b28';
let seed = 6206;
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
    path('M-76,6L-66,-21 -48,-40 -11,-51 19,-48 58,-25 74,3 68,29 48,44 1,50 -44,43 -67,27Z','#392e29',ink,5) +
    path('M-74,8L-43,-26 -15,-39 35,-35 55,-24 22,-48 -8,-53 -48,-42 -65,-25Z','#c58f63') +
    path('M-74,9L-51,28 -10,35 34,22 59,-16 74,5 65,32 39,45 -13,49 -58,34Z','#120e0e') +
    path(cuts,'#85634d') + line('M-64-14L-46-34 -10-46 14-45', light, 2));
}

function leaf(x, y, rotation, size, color) {
  let veins = '';
  for (let j = 0; j < 6; j++) {
    const p = 8 + j * 9;
    const d = 16 - Math.abs(j - 1.8) * 3;
    veins += `M${p} 0q7 -1 15 ${-d}M${p} 0q8 0 14 ${d}`;
  }
  return group(`translate(${x} ${y}) rotate(${rotation}) scale(${size})`,
    path('M0,0Q1,-12 14,-18L15,-16 23,-22 24,-20 35,-22 35,-20 44,-20 43,-18 54,-16 52,-15 61,-12 60,-11 73,-5 72,-4 84,0 69,4 69,6 57,10 58,12 48,14 48,16 38,17 38,20 27,19 25,21 16,17 14,19Q3,14 0,0Z',color,ink,2.8) +
    path('M3 0Q12-29 74-2L41-13 24-14Z','#e1b667') +
    line(veins,ink,1.6) + path('M-6 1L73 0 0-2Z'));
}

function timberHouse() {
  let logs = '';
  for (let i = 0; i < 9; i++) {
    const y = 398 + i * 26;
    const fill = i % 2 === 0 ? '#aa5026' : '#8c3f20';
    logs += path(`M196 ${y}H604V${y + 24}H196Z`, fill, ink, 4);
    logs += line(`M204 ${y + 6}H596`, i < 4 ? light : gold, 2);
    logs += path(`M176 ${y + 4}h24v16h-24zM600 ${y + 4}h24v16h-24z`, '#55281b', ink, 3);
  }
  const roof =
    path('M130 404L400 185L670 404L632 420L400 232L168 420Z', '#392e29', ink, 7) +
    path('M152 400L400 202L648 400L620 410L400 235L180 410Z', '#713521', ink, 4) +
    line('M162 396L400 208L638 396', light, 3.5);
  const gable = path('M216 398L400 248L584 398Z', '#d77a36', ink, 5) +
    line('M250 388L550 388M285 362L515 362M320 336L480 336M355 310L445 310', ink, 3);
  const win = (x, y, w, h) =>
    path(`M${x} ${y}h${w}v${h}h-${w}z`, light, ink, 5) +
    path(`M${x + 8} ${y + 8}h${w - 16}v${h - 16}h-${w - 16}z`, '#ff9950', ink, 3) +
    line(`M${x + w / 2} ${y + 8}v${h - 16}M${x + 8} ${y + h / 2}h${w - 16}`, ink, 3.5);
  const door = path('M362 500h76v132h-76z', '#55281b', ink, 5) +
    oval(422, 566, 5, 5, light, ink, 2);
  const foundation = path('M178 632h444v26H178z', '#392e29', ink, 5);
  const chimney = path('M498 205h48v96h-48z', '#55281b', ink, 5) +
    path('M488 192h68v18h-68z', '#392e29', ink, 4);
  return chimney + gable + logs + foundation + door + win(244, 466, 82, 82) + win(474, 466, 82, 82) + win(368, 304, 64, 58) + roof;
}

const art = document.querySelector('#woodcut');
art.insertAdjacentHTML('beforeend', sunset() + ground() +
  stone(142, 628, 0.85, -10) + stone(656, 636, 0.9, 10) + timberHouse());

document.querySelector('.twig').innerHTML =
  line('M10 137Q117 94 237 36',ink,3) +
  [leaf(67,113,-69,1.05,gold),leaf(80,108,12,1.25,gold),leaf(124,89,-65,1,gold),
    leaf(149,76,11,1.25,gold),leaf(183,62,-52,.88,gold),leaf(213,46,-16,1,gold)].join('');

// Interaction
const kind = document.querySelector('#kind');
const floors = document.querySelector('#floors');
const usage = document.querySelector('#usage');
const telegram = document.querySelector('#telegram');
const vk = document.querySelector('#vk');
const statusText = document.querySelector('#status');
const defaultStatus = statusText.textContent;
const manual = document.querySelector('#manual');
const floorNotes = [
  'Прикиньте примерную площадь участка под застройку.',
  'Уточните желаемую площадь первого и второго этажей.',
  'Подумайте, какие помещения удобно вынести на мансардный этаж.'
];
const usageNotes = [
  'Обычно для сезонного дома важны планировка кухни-гостиной и террасы.',
  'Для постоянного проживания важно заранее продумать число комнат и хранение.',
  'Можно начать с базовой идеи и обсудить варианты в переписке.'
];
function buildRequest() {
  return `Здравствуйте! Хочу обсудить ${kind.value} ${floors.value} в Ульяновске. Планируем использование: ${usage.value}. Подскажите, с чего лучше начать?`;
}
function refresh() {
  for (const choice of [kind, floors, usage]) {
    choice.previousElementSibling.textContent = choice.value;
  }
  document.querySelector('.hint').textContent = floorNotes[floors.selectedIndex] + ' ' + usageNotes[usage.selectedIndex];
  const encoded = encodeURIComponent(buildRequest());
  telegram.href = `https://t.me/EcoBrus73?text=${encoded}`;
  vk.href = 'https://vk.com/ekobrus';
  manual.hidden = true;
  statusText.textContent = defaultStatus;
}
for (const choice of [kind, floors, usage]) choice.addEventListener('change', refresh);
refresh();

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

for (const link of [telegram, vk]) {
  link.addEventListener('click', async () => {
    const request = buildRequest();
    let copied;
    try {
      await navigator.clipboard.writeText(request);
      copied = true;
    } catch {
      copied = copyManually(request);
    }
    manual.hidden = copied;
    statusText.textContent = copied
      ? 'Запрос скопирован. Вставьте его в чат, если поле окажется пустым.'
      : 'Не удалось скопировать автоматически. Скопируйте текст ниже вручную.';
  });
}
