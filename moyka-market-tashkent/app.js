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
const feedback = document.getElementById('feedback');
const manual = document.getElementById('manual');

const i18n = {
  uz: {
    generalTip: "Umumiy kadr oling, so'ng yaqinroq boring. Qayerga parvarish kerakligini ko'rsatish uchun ikkala suratni chatga biriktiring.",
    emptySelection: "Parvarish bo'yicha maslahat so'rashingiz mumkin",
    emptySubject: "Parvarish tanlashda maslahat kerak",
    greeting: 'Assalomu alaykum, Moyka Market!',
    carLabel: 'Avtomobil: ',
    careLabel: 'Qiziqtirgan parvarish: ',
    careEmpty: "Avtomobil uchun parvarish tanlashda yordam bering.",
    visitLabel: 'Menga qulay vaqt: ',
    closing: "Iltimos, narx va yozilish uchun bo'sh vaqtlarni ayta olasizmi?",
    manualHint: "Belgilangan xabarni nusxalang va Telegram kanal tugmasini yana bir marta bosing.",
    copiedOpened: "Matn nusxalandi. Uni Moyka Market Telegram kanaliga joylashtiring.",
    copiedRetry: "Matn nusxalandi. Havolani ochish uchun Telegram kanal tugmasini yana bir marta bosing.",
    advice: {
      body: "Kuzov qismini to'liq suratga oling, so'ng dog' yoki izni yaqindan ko'rsating. Mo'ljal uchun kadrda eshik yoki fara cheti ham ko'rinsin.",
      interior: "Salonda iz qolgan joyni ko'rsating. Material fakturasi ko'rinishi uchun eshik ochiq holda chiroqsiz (vspishkasiz) suratga oling.",
      rims: "G'ildirakni to'g'ridan-to'g'ri suratga oling, so'ng kir to'plangan spetslar orasini yirik planda ko'rsating.",
      polish: "Lakni yorug'likka burchak ostida suratga oling. Aksda mayda tirnalishlar ko'ringuncha telefonni sekin yon tomonga siljiting."
    }
  },
  ru: {
    generalTip: 'Сделайте общий кадр, затем подойдите ближе. Прикрепите оба снимка в чате, чтобы показать, где именно нужен уход.',
    emptySelection: 'Можно попросить совет по уходу',
    emptySubject: 'Нужен совет по выбору ухода',
    greeting: 'Здравствуйте, Moyka Market!',
    carLabel: 'Автомобиль: ',
    careLabel: 'Интересует уход: ',
    careEmpty: 'Помогите подобрать уход за автомобилем.',
    visitLabel: 'Мне удобно: ',
    closing: 'Подскажите, пожалуйста, стоимость и возможное время записи.',
    manualHint: 'Скопируйте выделенное сообщение и нажмите Telegram-канал ещё раз.',
    copiedOpened: 'Текст скопирован. Вставьте его в Telegram-канале Moyka Market.',
    copiedRetry: 'Текст скопирован. Нажмите Telegram-канал ещё раз, чтобы открыть ссылку.',
    advice: {
      body: 'Снимите деталь кузова целиком, затем покажите пятно или след вблизи. Оставьте в кадре край двери или фары для ориентира.',
      interior: 'Покажите, где в салоне остался след. Снимите обивку при открытой двери без вспышки, чтобы была видна фактура материала.',
      rims: 'Сфотографируйте колесо прямо, затем крупно снимите участок между спицами, где остался налёт.',
      polish: 'Снимите лак под углом к свету. Медленно сместите телефон в сторону, пока в отражении не станут заметны мелкие царапины.'
    }
  }
};

const titleEl = document.querySelector('title');
const metaDesc = document.querySelector('meta[name="description"]');
const langBtns = document.querySelectorAll('[data-set-lang]');
const textNodes = document.querySelectorAll('[data-ru]');
const htmlNodes = document.querySelectorAll('[data-ru-html]');
const phNodes = document.querySelectorAll('[data-ru-placeholder]');
const ariaNodes = document.querySelectorAll('[data-ru-aria]');
const altNodes = document.querySelectorAll('[data-ru-alt]');

textNodes.forEach(el => { if (el.tagName !== 'TITLE') el.dataset.uz = el.textContent; });
htmlNodes.forEach(el => { el.dataset.uzHtml = el.innerHTML; });
phNodes.forEach(el => { el.dataset.uzPlaceholder = el.getAttribute('placeholder') || ''; });
ariaNodes.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
altNodes.forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });
if (titleEl) titleEl.dataset.uz = titleEl.textContent;
if (metaDesc) metaDesc.dataset.uzContent = metaDesc.getAttribute('content') || '';

let currentLang = 'uz';
let followLink = false;
let revision = 0;

function names() {
  return [...selected].map(zone => zone.textContent.trim()).join(', ');
}

function vehicleLabel() {
  if (!vehicle.value) return '';
  return vehicle.options[vehicle.selectedIndex]?.textContent.trim() || '';
}

function message() {
  const t = i18n[currentLang];
  const v = vehicleLabel();
  const text = [
    t.greeting,
    v && t.carLabel + v,
    selected.size ? t.careLabel + names() : t.careEmpty,
    question.value.trim(),
    visit.value.trim() && t.visitLabel + visit.value.trim(),
    t.closing
  ];
  return text.filter(Boolean).join('\n');
}

function updateTipAndSelection() {
  const t = i18n[currentLang];
  selection.textContent = names() || t.emptySelection;
  const latest = [...selected].at(-1);
  tip.textContent = latest ? t.advice[latest.dataset.zone] : t.generalTip;
}

function updateDraft() {
  revision++;
  followLink = false;
  manual.hidden = true;
  manual.value = '';
  feedback.textContent = '';
  subject.textContent = names() || i18n[currentLang].emptySubject;
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  if (titleEl) document.title = currentLang === 'ru' ? (titleEl.dataset.ru || titleEl.dataset.uz) : titleEl.dataset.uz;
  if (metaDesc) metaDesc.setAttribute('content', currentLang === 'ru' ? (metaDesc.dataset.ruContent || metaDesc.dataset.uzContent) : metaDesc.dataset.uzContent);
  textNodes.forEach(el => { if (el.tagName !== 'TITLE') el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz; });
  htmlNodes.forEach(el => { el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml; });
  phNodes.forEach(el => { el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder); });
  ariaNodes.forEach(el => { el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria); });
  altNodes.forEach(el => { el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt); });
  langBtns.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang)));
  updateTipAndSelection();
  updateDraft();
}

langBtns.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.setLang)));

for (const zone of zones) {
  zone.addEventListener('click', () => {
    if (selected.has(zone)) selected.delete(zone);
    else selected.add(zone);
    zone.setAttribute('aria-pressed', String(selected.has(zone)));
    updateTipAndSelection();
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

telegram.addEventListener('click', async event => {
  if (followLink) {
    followLink = false;
    return;
  }
  event.preventDefault();
  const current = ++revision;
  const draft = message();
  try {
    await navigator.clipboard.writeText(draft);
  } catch {
    if (current !== revision || !inquiry.open) return;
    manual.value = draft;
    manual.hidden = false;
    manual.focus();
    manual.select();
    feedback.textContent = i18n[currentLang].manualHint;
    followLink = true;
    return;
  }
  if (current !== revision || !inquiry.open) return;
  const tab = window.open(telegram.href, '_blank');
  if (tab) {
    tab.opener = null;
    feedback.textContent = i18n[currentLang].copiedOpened;
  } else {
    feedback.textContent = i18n[currentLang].copiedRetry;
    followLink = true;
  }
});

document.querySelectorAll('[data-copy-contact]').forEach(link => {
  link.addEventListener('click', () => {
    const text = message();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  });
});

setLang('uz');
