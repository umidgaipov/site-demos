'use strict';

const find = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));

let currentLang = 'uz';
let copyState = 'idle'; // 'idle' | 'copied' | 'failed'

const PAGE_META = {
  uz: {
    title: 'Toshkentda avtoelektrika va razval-sxojdeniye — AvtoPitStop',
    description: "Toshkentda avtomobil elektr jihozlari diagnostikasi va ta'miri, razval-sxojdeniye. AvtoPitStop ustasi bilan bog'laning yoki Yandex Xaritalarda marshrutni oching."
  },
  ru: {
    title: 'Автоэлектрика и развал-схождение в Ташкенте — AvtoPitStop',
    description: 'Диагностика и ремонт электрооборудования автомобиля, развал-схождение в Ташкенте. Свяжитесь с мастером AvtoPitStop или откройте маршрут на Яндекс Картах.'
  }
};

const HINTS = {
  uz: {
    idle: 'WhatsAppda matn darhol ochiladi. Telegram va Instagram uchun nusxalanadi — uni chatga joylashingiz kifoya.',
    copied: 'Matn nusxalandi. Uni usta bilan chatga joylang.',
    failed: "Avtomatik nusxalab bo'lmadi. Yuqoridagi matnni belgilab, qo'lda nusxalang."
  },
  ru: {
    idle: 'В WhatsApp текст откроется сразу. Для Telegram и Instagram он скопируется, останется вставить его в чат.',
    copied: 'Текст скопирован. Вставьте его в чат с мастером.',
    failed: 'Скопировать автоматически не удалось. Выделите текст выше и скопируйте его вручную.'
  }
};

const REQUESTS = {
  uz: {
    greet: 'Assalomu alaykum! ',
    any: 'Usta bilan maslahatlashmoqchi edim.',
    electric: 'Avtomobil elektrikasini tekshirtirmoqchiman.',
    wheels: 'Razval-sxojdeniye qiziqtiryapti.',
    both: 'Elektrikani tekshirtirish va razval-sxojdeniye qildirish kerak.',
    car: 'Avtomobil: ',
    end: "Qachon olib kelsam bo'ladi?"
  },
  ru: {
    greet: 'Здравствуйте! ',
    any: 'Хочу посоветоваться с мастером.',
    electric: 'Хочу проверить электрику автомобиля.',
    wheels: 'Интересует развал-схождение.',
    both: 'Хочу проверить электрику и сделать развал-схождение.',
    car: 'Автомобиль: ',
    end: 'Подскажите, когда можно приехать?'
  }
};

function cacheUzTexts() {
  all('[data-ru]').forEach(el => {
    el.dataset.uz = el.textContent;
  });
  all('[data-ru-html]').forEach(el => {
    el.dataset.uzHtml = el.innerHTML;
  });
  all('[data-ru-placeholder]').forEach(el => {
    el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
  });
  all('[data-ru-aria]').forEach(el => {
    el.dataset.uzAria = el.getAttribute('aria-label') || '';
  });
}

function drawWheel() {
  // Unroll each tread block, then project its edges onto the visible half-cylinder.
  const p = (x, angle) => {
    const t = angle * Math.PI / 180;
    return (x + 193 * Math.cos(t)).toFixed(2) + ' ' + (247 * Math.sin(t)).toFixed(2);
  };
  const blocks = [];
  for (let row = 0; row < 36; row++) {
    const start = row * 5 - 90;
    const light = (1 - Math.sin(start * Math.PI / 180)) / 2;
    for (let band = 0; band < 5; band++) {
      const left = [0, 30, 57, 82, 110][band];
      const right = [26, 53, 78, 106, 134][band];
      const skew = [1.2, 1, 0, -1, -1.2][band];
      const a = start + Math.max(0, -skew);
      const b = start + Math.max(0, skew);
      const h = 4.56 - Math.abs(skew);
      const top = 'M' + p(left, a) + 'L' + p(left + 5, a) + 'L' + p(right, b);
      const face = top + 'L' + p(right, b + h) + 'L' + p(left + 5, a + h) + 'L' + p(left, a + h) + 'Z';
      const slit = 'M' + p(left, a + h * .5) + 'L' + p(left + 7, a + h * .5) + 'L' + p(right - 5, b + h * .54);
      const grey = Math.round(12 + light * light * 55 + (band === 0 ? 9 : 0));
      blocks.push('<path d="' + face + '" fill="rgb(' + grey + ',' + grey + ',' + (grey + 7) + ')" stroke="#07070e" stroke-width="1.4"/>',
        '<path d="' + top + '" fill="none" stroke="#cdc9ed" stroke-opacity="' + (.09 + light * .28) + '"/>',
        '<path d="' + slit + '" fill="none" stroke="#09090f" stroke-width="1.3"/>');
    }
  }
  find('#tread').innerHTML = blocks.join('');
  const ticks = [];
  for (let i = 0; i < 180; i++) {
    const length = i % 15 === 0 ? 21 : i % 5 === 0 ? 13 : 6;
    ticks.push('<path transform="rotate(' + (2 * i) + ' 352 326)" d="M352 30v' + length + '"/>');
  }
  find('#scale').innerHTML = ticks.join('');
}

drawWheel();

const steps = all('[data-step]');
let minutes = 90;
function showCamber() {
  const magnitude = Math.abs(minutes);
  const sign = minutes < 0 ? '−' : minutes > 0 ? '+' : '';
  find('#angle').textContent = sign + Math.floor(magnitude / 60) + '°' + (magnitude % 60 ? '30' : '00') + '′';
  // Magnify the example sixfold, keeping the hub on the vertical datum.
  find('#tilt').setAttribute('transform', 'rotate(' + (-minutes / 10) + ' 285 326)');
  find('#left-wheel').setAttribute('transform', 'rotate(' + (-minutes / 10) + ' 43 70)');
  find('#right-wheel').setAttribute('transform', 'rotate(' + (minutes / 10) + ' 169 70)');
  const radians = minutes * Math.PI / 1800;
  const x = 285 - 205 * Math.sin(radians);
  const y = 326 - 205 * Math.cos(radians);
  const sweep = minutes < 0 ? 1 : 0;
  find('#sector').setAttribute('d', minutes ? 'M285 121A205 205 0 0 ' + sweep + ' ' + x + ' ' + y + 'L285 326Z' : '');
  steps.forEach(button => {
    button.disabled = Math.abs(minutes + Number(button.dataset.step) * 30) > 180;
  });
}
steps.forEach(button => button.addEventListener('click', () => {
  minutes += Number(button.dataset.step) * 30;
  showCamber();
}));
showCamber();

const services = all('[data-service]');
const topic = find('#topic');
services.forEach(button => button.addEventListener('click', () => {
  services.forEach(item => {
    item.setAttribute('aria-pressed', String(item === button));
    find('#' + item.dataset.service).hidden = item !== button;
  });
  topic.value = button.dataset.service;
}));

const lamp = find('.toggle');
function updateLampLabel() {
  const on = find('#electric').classList.contains('on');
  if (currentLang === 'ru') {
    find('.toggle span').textContent = on ? 'Выключить фару' : 'Включить фару';
  } else {
    find('.toggle span').textContent = on ? "Farani o'chirish" : 'Farani yoqish';
  }
}

lamp.addEventListener('click', () => {
  const on = find('#electric').classList.toggle('on');
  lamp.setAttribute('aria-pressed', String(on));
  updateLampLabel();
});

const dialog = find('dialog');
const car = find('#car');
const issue = find('#issue');
const message = find('#message');
const whatsapp = find('#wa');
const base = whatsapp.href;
const hint = find('.hint');

function updateHint() {
  hint.textContent = HINTS[currentLang][copyState];
}

function compose(keepCopyState) {
  const r = REQUESTS[currentLang];
  const lines = [r.greet + r[topic.value]];
  if (car.value.trim()) lines.push(r.car + car.value.trim());
  if (issue.value.trim()) lines.push(issue.value.trim());
  lines.push(r.end);
  message.textContent = lines.join('\n');
  whatsapp.href = base + '?text=' + encodeURIComponent(message.textContent);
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
  all('[data-ru-html]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  all('[data-ru-placeholder]').forEach(el => {
    el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  all('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });

  updateLampLabel();
  compose(true);
}

cacheUzTexts();
all('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});
updateLampLabel();
compose();

all('[data-contact]').forEach(button => button.addEventListener('click', () => {
  if (button.classList.contains('discuss')) {
    topic.value = services.find(item => item.getAttribute('aria-pressed') === 'true').dataset.service;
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

// Native link navigation preserves the original phone and profile URLs.
all('[data-copy], #copy').forEach(item => item.addEventListener('click', copyDraft));
