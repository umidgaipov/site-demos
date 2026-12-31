'use strict';

const find = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));

let currentLang = 'uz';
let copyState = 'idle'; // 'idle' | 'copied' | 'failed'

const PAGE_META = {
  uz: {
    title: 'Toshkentda avtoelektrika va diagnostika — Profi Auto Electric',
    description: 'Toshkent, Yunusobod tumanida kompyuter diagnostikasi, avtoelektrika, starter va generator ta’miri, yo‘lda yordam. Profi Auto Electric ustasi bilan bog‘laning.'
  },
  ru: {
    title: 'Автоэлектрика и диагностика в Ташкенте — Profi Auto Electric',
    description: 'Компьютерная диагностика, ремонт автоэлектрики, топливной системы, стартеров и генераторов, выездная помощь в Ташкенте (Юнусабад). Profi Auto Electric.'
  }
};

const HINTS = {
  uz: {
    idle: 'Telegram tugmasini bossangiz, matn nusxalanadi — uni chatga joylashingiz kifoya.',
    copied: 'Matn nusxalandi. Uni usta bilan Telegram chatga joylang.',
    failed: 'Avtomatik nusxalab bo‘lmadi. Yuqoridagi matnni belgilab, qo‘lda nusxalang.'
  },
  ru: {
    idle: 'При нажатии на Telegram текст скопируется — останется вставить его в чат с мастером.',
    copied: 'Текст скопирован. Вставьте его в чат с мастером в Telegram.',
    failed: 'Скопировать автоматически не удалось. Выделите текст выше и скопируйте его вручную.'
  }
};

const REQUESTS = {
  uz: {
    greet: 'Assalomu alaykum! ',
    any: 'Usta bilan maslahatlashmoqchi edim.',
    diagnostics: 'Kompyuter diagnostikasi kerak.',
    electrics: 'Avtoelektrika va yonilg‘i tizimini tekshirtirmoqchiman.',
    starter: 'Starter yoki generator ta’miri bo‘yicha murojaat qilyapman.',
    equipment: 'Qo‘shimcha jihoz o‘rnatish qiziqtiryapti.',
    roadside: 'Chiqish xizmati va yo‘lda yordam kerak.',
    ac: 'Avtokonditsioner to‘ldirish yoki injektor tozalash kerak.',
    car: 'Avtomobil: ',
    end: 'Qachon bog‘lansak bo‘ladi?'
  },
  ru: {
    greet: 'Здравствуйте! ',
    any: 'Хочу посоветоваться с мастером.',
    diagnostics: 'Нужна компьютерная диагностика автомобиля.',
    electrics: 'Хочу проверить автоэлектрику и топливную систему.',
    starter: 'Нужен ремонт стартера или генератора.',
    equipment: 'Интересует установка дополнительного оборудования.',
    roadside: 'Нужен выездной автоэлектрик и помощь на дороге.',
    ac: 'Интересует заправка автокондиционера или чистка инжектора.',
    car: 'Автомобиль: ',
    end: 'Подскажите, когда удобно созвониться или приехать?'
  }
};

const MODES = [
  {
    code: 'AKB',
    label: { uz: 'AKB · START', ru: 'АКБ · ЗАПУСК' },
    caption: { uz: 'Misol · ishga tushirish', ru: 'Пример · запуск' },
    wave: 'M-114 9 L-74 9 L-54 -24 L-32 40 L-10 -28 L12 36 L34 -12 L52 9 L114 9',
    dotA: [-74, 9],
    dotB: [52, 9],
    led: '#led-akb'
  },
  {
    code: 'GEN',
    label: { uz: 'GENERATOR · ZARYAD', ru: 'ГЕНЕРАТОР · ЗАРЯД' },
    caption: { uz: 'Misol · zaryad zanjiri', ru: 'Пример · цепь заряда' },
    wave: 'M-114 9 C-92 -28 -68 -28 -46 9 C-24 44 0 44 22 9 C44 -28 68 -28 90 9 L114 9',
    dotA: [-46, 9],
    dotB: [90, 9],
    led: '#led-gen'
  },
  {
    code: 'OBD',
    label: { uz: 'EBB · DIAGNOSTIKA', ru: 'ЭБУ · ДИАГНОСТИКА' },
    caption: { uz: 'Misol · skaner', ru: 'Пример · сканер' },
    wave: 'M-114 26 H-78 V-16 H-48 V26 H-18 V-16 H12 V26 H42 V-16 H72 V26 H114',
    dotA: [-48, -16],
    dotB: [42, -16],
    led: '#led-obd'
  }
];

function cacheUzTexts() {
  all('[data-ru]').forEach(el => {
    el.dataset.uz = el.textContent;
  });
  all('[data-ru-placeholder]').forEach(el => {
    el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
  });
  all('[data-ru-aria]').forEach(el => {
    el.dataset.uzAria = el.getAttribute('aria-label') || '';
  });
}

function drawScale() {
  const ticks = [];
  for (let i = 0; i < 120; i++) {
    const length = i % 10 === 0 ? 18 : i % 5 === 0 ? 11 : 5;
    ticks.push('<path transform="rotate(' + (3 * i) + ' 340 300)" d="M340 24v' + length + '"/>');
  }
  const scaleEl = find('#diag-scale');
  if (scaleEl) scaleEl.innerHTML = ticks.join('');
}

drawScale();

let modeIndex = 0;
function renderMode() {
  const mode = MODES[modeIndex];
  const readout = find('#mode-readout');
  const statusLabel = find('#diag-status-label');
  const caption = find('#mode-caption');
  const wave = find('#diag-wave');
  const dotA = find('#diag-dot-a');
  const dotB = find('#diag-dot-b');

  if (readout) readout.textContent = mode.code;
  if (statusLabel) statusLabel.textContent = mode.label[currentLang];
  if (caption) caption.textContent = mode.caption[currentLang];
  if (wave) wave.setAttribute('d', mode.wave);
  if (dotA) {
    dotA.setAttribute('cx', String(mode.dotA[0]));
    dotA.setAttribute('cy', String(mode.dotA[1]));
  }
  if (dotB) {
    dotB.setAttribute('cx', String(mode.dotB[0]));
    dotB.setAttribute('cy', String(mode.dotB[1]));
  }
  ['#led-akb', '#led-gen', '#led-obd'].forEach(sel => {
    const led = find(sel);
    if (led) led.setAttribute('fill', sel === mode.led ? '#ffd23f' : '#2d3b52');
  });
}

all('[data-mode-step]').forEach(btn => {
  btn.addEventListener('click', () => {
    const delta = Number(btn.dataset.modeStep);
    modeIndex = (modeIndex + delta + MODES.length) % MODES.length;
    renderMode();
  });
});

const services = all('[data-service]');
const topic = find('#topic');
services.forEach(button => button.addEventListener('click', () => {
  services.forEach(item => {
    item.setAttribute('aria-pressed', String(item === button));
    find('#' + item.dataset.service).hidden = item !== button;
  });
  topic.value = button.dataset.service;
}));

const circuitToggle = find('.toggle');
function updateCircuitLabel() {
  const labelSpan = find('.toggle span');
  if (!labelSpan) return;
  const on = find('#electrics').classList.contains('on');
  if (currentLang === 'ru') {
    labelSpan.textContent = on ? 'Выключить цепь' : 'Включить цепь';
  } else {
    labelSpan.textContent = on ? 'Zanjirni o‘chirish' : 'Zanjirni yoqish';
  }
}

if (circuitToggle) {
  circuitToggle.addEventListener('click', () => {
    const on = find('#electrics').classList.toggle('on');
    circuitToggle.setAttribute('aria-pressed', String(on));
    updateCircuitLabel();
  });
}

const dialog = find('dialog');
const car = find('#car');
const issue = find('#issue');
const message = find('#message');
const hint = find('.hint');

function updateHint() {
  if (hint) hint.textContent = HINTS[currentLang][copyState];
}

function compose(keepCopyState) {
  const r = REQUESTS[currentLang];
  const lines = [r.greet + r[topic.value]];
  if (car.value.trim()) lines.push(r.car + car.value.trim());
  if (issue.value.trim()) lines.push(issue.value.trim());
  lines.push(r.end);
  message.textContent = lines.join('\n');
  if (!keepCopyState) copyState = 'idle';
  updateHint();
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  const meta = PAGE_META[currentLang];
  document.title = meta.title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', meta.description);

  all('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  all('[data-ru]').forEach(el => {
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  all('[data-ru-placeholder]').forEach(el => {
    el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  all('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });

  renderMode();
  updateCircuitLabel();
  compose(true);
}

cacheUzTexts();
all('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});
renderMode();
updateCircuitLabel();
compose();

all('[data-contact]').forEach(button => button.addEventListener('click', () => {
  if (button.classList.contains('discuss')) {
    const active = services.find(item => item.getAttribute('aria-pressed') === 'true');
    if (active) topic.value = active.dataset.service;
  }
  compose();
  dialog.showModal();
  dialog.scrollTop = 0;
}));

find('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
dialog.addEventListener('input', () => compose());
topic.addEventListener('change', () => compose());

function copySelected() {
  const selection = window.getSelection();
  selection.selectAllChildren(message);
  try {
    if (document.execCommand('copy')) {
      selection.removeAllRanges();
      return true;
    }
  } catch (error) {
    // Leave the draft selected for manual copying.
  }
  return false;
}

function copyDraft() {
  const report = copied => {
    copyState = copied ? 'copied' : 'failed';
    updateHint();
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(message.textContent).then(() => report(true), () => report(copySelected()));
  } else {
    report(copySelected());
  }
}

// Native link navigation preserves the original phone and Telegram profile URLs without ?text=.
all('[data-copy], #copy').forEach(item => item.addEventListener('click', copyDraft));
