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
const copyBtn = document.getElementById('copy');
const feedback = document.getElementById('feedback');
const manual = document.getElementById('manual');
const metaDesc = document.querySelector('meta[name="description"]');
const langButtons = [...document.querySelectorAll('[data-set-lang]')];

const i18n = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.content : '',
    generalTip: tip.textContent,
    selectionEmpty: "Hududlarni tanlash bo'yicha maslahat so'rashingiz mumkin",
    subjectEmpty: 'Hududlarni tanlash bo\'yicha maslahat kerak',
    advice: {
      body: "Kapot yoki kuzov detalini to'liq suratga oling, so'ng tosh izi yoki element chetini yaqindan ko'rsating. Mo'ljal uchun eshik yoki fara cheti kadrda qolsin.",
      roof: "Qirralar va ehtimoliy izlar ko'rinishi uchun tom va yuqori ustunlarni tik quyosh tushmagan holatda, biroz burchak ostida suratga oling.",
      sills: "Ostonalarni yon tomondan to'liq suratga oling, so'ng tosh izlari ko'p uchraydigan arka yaqinidagi qismni yaqindan oling.",
      film: "Yuzani yorug'likka burchak ostida suratga oling. Lak holati va yaltirash tekisligini ko'rsatish uchun telefonni sekin yon tomonga suring."
    },
    msg: {
      hi: 'Assalomu alaykum, Ppf!',
      car: 'Avtomobil: ',
      zones: 'Qiziqtirayotgan hududlar: ',
      fallback: "Avtomobilga plyonka tortish bo'yicha maslahat kerak.",
      when: 'Menga qulay vaqt: ',
      end: "Iltimos, narxi va bo'sh yozilish vaqtini ayting."
    },
    manualTip: 'Belgilangan xabarni nusxalang va Ppf bilan chatga joylashtiring.',
    copiedTip: 'Matn nusxalandi. Uni Ppf bilan chatga joylashtiring.'
  },
  ru: {
    title: 'Ppf — оклейка машин и автосервис в Ташкенте',
    desc: 'Отметьте на фото, какие зоны автомобиля нужно защитить плёнкой, и обсудите стоимость и удобное время с Ppf в Ташкенте.',
    generalTip: tip.dataset.ru || tip.textContent,
    selectionEmpty: 'Можно попросить совет по выбору зон',
    subjectEmpty: 'Нужен совет по выбору зон',
    advice: {
      body: 'Снимите капот или деталь кузова целиком, затем покажите скол или край элемента вблизи. Оставьте в кадре край двери или фары для ориентира.',
      roof: 'Снимите крышу и верхние стойки под небольшим углом без яркого встречного солнца, чтобы были видны кромки и возможные следы.',
      sills: 'Сфотографируйте порог сбоку целиком, затем крупно снимите участок возле арки, где чаще появляются сколы.',
      film: 'Снимите поверхность под углом к свету. Медленно сместите телефон в сторону, чтобы показать состояние лака и ровность блика.'
    },
    msg: {
      hi: 'Здравствуйте, Ppf!',
      car: 'Автомобиль: ',
      zones: 'Интересуют зоны: ',
      fallback: 'Нужна консультация по оклейке автомобиля.',
      when: 'Мне удобно: ',
      end: 'Подскажите, пожалуйста, стоимость и возможное время записи.'
    },
    manualTip: 'Скопируйте выделенное сообщение и вставьте его в чат с Ppf.',
    copiedTip: 'Текст скопирован. Вставьте его в чат с Ppf.'
  }
};

document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
document.querySelectorAll('[data-ru-placeholder]').forEach(el => { el.dataset.uzPlaceholder = el.placeholder; });
document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
document.querySelectorAll('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

let currentLang = 'uz';
let revision = 0;

function names() {
  return [...selected].map(zone => zone.textContent.trim()).join(', ');
}

function message() {
  const m = i18n[currentLang].msg;
  const text = [
    m.hi,
    vehicle.value && m.car + vehicle.value,
    selected.size ? m.zones + names() : m.fallback,
    question.value.trim(),
    visit.value.trim() && m.when + visit.value.trim(),
    m.end
  ];
  return text.filter(Boolean).join('\n');
}

function syncZoneText() {
  const dict = i18n[currentLang];
  selection.textContent = names() || dict.selectionEmpty;
  const latest = [...selected].at(-1);
  tip.textContent = latest ? dict.advice[latest.dataset.zone] : dict.generalTip;
}

function updateDraft() {
  revision++;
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
  const isRu = currentLang === 'ru';
  document.documentElement.lang = currentLang;
  document.title = i18n[currentLang].title;
  if (metaDesc) metaDesc.setAttribute('content', i18n[currentLang].desc);
  for (const btn of langButtons) {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  }
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.textContent = isRu ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.innerHTML = isRu ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
    el.placeholder = isRu ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', isRu ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    el.setAttribute('alt', isRu ? el.dataset.ruAlt : el.dataset.uzAlt);
  });
  syncZoneText();
  updateDraft();
}

for (const btn of langButtons) {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
}

for (const zone of zones) {
  zone.addEventListener('click', () => {
    if (selected.has(zone)) selected.delete(zone);
    else selected.add(zone);
    zone.setAttribute('aria-pressed', String(selected.has(zone)));
    syncZoneText();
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

copyBtn.addEventListener('click', async () => {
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
    feedback.textContent = i18n[currentLang].manualTip;
    return;
  }
  if (current !== revision || !inquiry.open) return;
  feedback.textContent = i18n[currentLang].copiedTip;
});

setLang('uz');