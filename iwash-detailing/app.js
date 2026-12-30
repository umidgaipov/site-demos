'use strict';

const zones = [...document.querySelectorAll('[data-zone]')];
const selected = new Set();
const selection = document.getElementById('selection');
const tip = document.getElementById('tip');
const inquiry = document.getElementById('inquiry');
const subject = document.getElementById('subject');
const vehicle = document.getElementById('vehicle');
const question = document.getElementById('question');
const visit = document.getElementById('visit');
const telegram = document.getElementById('telegram');
const profile = telegram.href;
const instagram = document.getElementById('instagram');
const feedback = document.getElementById('feedback');
const manual = document.getElementById('manual');
const langButtons = [...document.querySelectorAll('[data-set-lang]')];
const metaDesc = document.querySelector('meta[name="description"]');
const titleEl = document.querySelector('title');

const ruTextEls = [...document.querySelectorAll('[data-ru]')];
const ruPlaceholderEls = [...document.querySelectorAll('[data-ru-placeholder]')];
const ruAriaEls = [...document.querySelectorAll('[data-ru-aria]')];
const ruAltEls = [...document.querySelectorAll('[data-ru-alt]')];

ruTextEls.forEach(el => {
  if (el === metaDesc) el.dataset.uz = el.getAttribute('content') || '';
  else el.dataset.uz = el.textContent;
});
ruPlaceholderEls.forEach(el => { el.dataset.uzPlaceholder = el.getAttribute('placeholder') || ''; });
ruAriaEls.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
ruAltEls.forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

let currentLang = 'uz';

const i18n = {
  uz: {
    selectionEmpty: "Parvarish bo'yicha maslahat so'rashingiz mumkin",
    subjectEmpty: 'Parvarish tanlashda maslahat kerak',
    generalTip: "Avval umumiy kadr oling, keyin yaqinroqdan suratga tushiring. Parvarish aynan qayerda kerakligini ko'rsatish uchun ikkala suratni chatga biriktiring.",
    advice: {
      body: "Kuzov detalini to'liq suratga oling, keyin dog' yoki izni yaqindan ko'rsating. Mo'ljal uchun kadrda eshik yoki fara cheti qolsin.",
      interior: "Salonda iz qayerda qolganini ko'rsating. Mato tuzilishi ko'rinishi uchun eshikni ochib, chaqnoqsiz suratga oling.",
      rims: "G'ildirakni to'g'ridan suratga oling, keyin spitsalar orasidagi kirlangan joyni yirik planda ko'rsating.",
      polish: "Lakni yorug'likka qiyalatib suratga oling. Aksda mayda tirnalishlar ko'ringuncha telefonni sekin surib boring."
    },
    greeting: 'Assalomu alaykum, Iwash!',
    vehicleLabel: 'Avtomobil: ',
    zonesLabel: 'Qiziqtirgan parvarish: ',
    noZones: 'Avtomobilim uchun mos parvarishni tanlashda yordam bering.',
    visitLabel: 'Menga qulay vaqt: ',
    closing: 'Narxi va qabul uchun qulay vaqtni aytsangiz.',
    copyManual: 'Belgilangan xabarni nusxalang va Instagram tugmasini yana bir bor bosing.',
    copiedOpen: 'Matn nusxalandi. Uni Iwash bilan chatga joylashtiring.',
    copiedRetry: "Matn nusxalandi. Profilni ochish uchun Instagram tugmasini yana bir bor bosing."
  },
  ru: {
    selectionEmpty: 'Можно попросить совет по уходу',
    subjectEmpty: 'Нужен совет по выбору ухода',
    generalTip: 'Сделайте общий кадр, затем подойдите ближе. Прикрепите оба снимка в чате, чтобы показать, где именно нужен уход.',
    advice: {
      body: 'Снимите деталь кузова целиком, затем покажите пятно или след вблизи. Оставьте в кадре край двери или фары для ориентира.',
      interior: 'Покажите, где в салоне остался след. Снимите обивку при открытой двери без вспышки, чтобы была видна фактура материала.',
      rims: 'Сфотографируйте колесо прямо, затем крупно снимите участок между спицами, где остался налёт.',
      polish: 'Снимите лак под углом к свету. Медленно сместите телефон в сторону, пока в отражении не станут заметны мелкие царапины.'
    },
    greeting: 'Здравствуйте, Iwash!',
    vehicleLabel: 'Автомобиль: ',
    zonesLabel: 'Интересует уход: ',
    noZones: 'Помогите подобрать уход за автомобилем.',
    visitLabel: 'Мне удобно: ',
    closing: 'Подскажите, пожалуйста, стоимость и возможное время записи.',
    copyManual: 'Скопируйте выделенное сообщение и нажмите Instagram ещё раз.',
    copiedOpen: 'Текст скопирован. Вставьте его в чат с Iwash.',
    copiedRetry: 'Текст скопирован. Нажмите Instagram ещё раз, чтобы открыть профиль.'
  }
};

function names() {
  return [...selected].map(zone => zone.querySelector('span').textContent.trim()).join(', ');
}

function vehicleText() {
  if (!vehicle.value) return '';
  const opt = vehicle.selectedOptions[0];
  return opt ? opt.textContent.trim() : '';
}

function message() {
  const t = i18n[currentLang];
  const car = vehicleText();
  const text = [
    t.greeting,
    car && t.vehicleLabel + car,
    selected.size ? t.zonesLabel + names() : t.noZones,
    question.value.trim(),
    visit.value.trim() && t.visitLabel + visit.value.trim(),
    t.closing
  ];
  return text.filter(Boolean).join('\n');
}

function syncZoneStatus() {
  const t = i18n[currentLang];
  selection.textContent = names() || t.selectionEmpty;
  const latest = [...selected].at(-1);
  tip.textContent = latest ? t.advice[latest.dataset.zone] : t.generalTip;
}

let followLink = false;
let revision = 0;

function updateDraft() {
  revision++;
  followLink = false;
  manual.hidden = true;
  manual.value = '';
  feedback.textContent = '';
  subject.textContent = names() || i18n[currentLang].subjectEmpty;
  const destination = new URL(profile);
  destination.searchParams.set('text', message());
  telegram.href = destination.href;
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;

  langButtons.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });

  ruTextEls.forEach(el => {
    const val = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    if (el === metaDesc) el.setAttribute('content', val);
    else el.textContent = val;
  });
  if (titleEl) {
    document.title = currentLang === 'ru' ? titleEl.dataset.ru : titleEl.dataset.uz;
  }
  ruPlaceholderEls.forEach(el => {
    el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  ruAriaEls.forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  ruAltEls.forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });

  syncZoneStatus();
  updateDraft();
}

langButtons.forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

for (const zone of zones) {
  zone.addEventListener('click', () => {
    if (selected.has(zone)) selected.delete(zone);
    else selected.add(zone);
    zone.setAttribute('aria-pressed', String(selected.has(zone)));
    syncZoneStatus();
    updateDraft();
  });
}

document.getElementById('discuss').addEventListener('click', () => {
  updateDraft();
  inquiry.showModal();
});

inquiry.querySelector('.close').addEventListener('click', () => inquiry.close());
document.getElementById('edit').addEventListener('click', () => {
  inquiry.close();
  ([...selected].at(-1) || zones[0]).focus();
});
inquiry.addEventListener('click', event => {
  if (event.target !== inquiry) return;
  const box = inquiry.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) inquiry.close();
});
inquiry.addEventListener('close', () => { revision++; });
inquiry.addEventListener('input', updateDraft);
vehicle.addEventListener('change', updateDraft);

instagram.addEventListener('click', async event => {
  if (followLink) {
    followLink = false;
    return;
  }
  event.preventDefault();
  const current = ++revision;
  const draft = message();
  const t = i18n[currentLang];
  try {
    await navigator.clipboard.writeText(draft);
  } catch {
    if (current !== revision || !inquiry.open) return;
    manual.value = draft;
    manual.hidden = false;
    manual.focus();
    manual.select();
    feedback.textContent = t.copyManual;
    followLink = true;
    return;
  }
  if (current !== revision || !inquiry.open) return;
  const tab = window.open(instagram.href, '_blank');
  if (tab) {
    tab.opener = null;
    feedback.textContent = t.copiedOpen;
  } else {
    feedback.textContent = t.copiedRetry;
    followLink = true;
  }
});

setLang('uz');
