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
const telegramProfile = telegram.href;
const whatsapp = document.getElementById('whatsapp');
const whatsappProfile = whatsapp.href;
const instagram = document.getElementById('instagram');
const feedback = document.getElementById('feedback');
const manual = document.getElementById('manual');
const metaDesc = document.querySelector('meta[name="description"]');
const langButtons = [...document.querySelectorAll('[data-set-lang]')];

const copy = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.content : '',
    generalTip: tip.textContent,
    selectionEmpty: "Parvarish bo'yicha maslahat so'rashingiz mumkin",
    subjectEmpty: 'Parvarish tanlashda maslahat kerak',
    advice: {
      body: "Kuzov detalini to'liq suratga oling, so'ng ezilishni yorug'likka burchak ostida ko'rsating. Mo'ljal uchun eshik yoki fara cheti kadrda qolsin.",
      interior: "Salonda qayerda iz qolganini ko'rsating. Material tuzilishi ko'rinishi uchun eshikni ochib, tabiiy yorug'likda suratga oling.",
      rims: "G'ildirakni to'g'ridan suratga oling, so'ng spitsa orasidagi qatlam qolgan joyni yaqindan oling.",
      polish: "Lakni yorug'likka burchak ostida suratga oling. Akslanishda mayda tirnalishlar ko'ringuncha telefonni sekin yon tomonga suring."
    },
    msg: {
      hi: 'Assalomu alaykum, Pdr detailing!',
      car: 'Avtomobil: ',
      zones: 'Qiziqtirayotgan xizmatlar: ',
      fallback: 'Avtomobil parvarishini tanlashda yordam bering.',
      when: 'Menga qulay vaqt: ',
      end: "Iltimos, narxi va bo'sh yozilish vaqtini ayting."
    },
    manualTip: 'Belgilangan xabarni nusxalang va Instagram tugmasini yana bosing.',
    copiedOpen: 'Matn nusxalandi. Uni Pdr detailing bilan chatga joylashtiring.',
    copiedBlocked: 'Matn nusxalandi. Profilni ochish uchun Instagram tugmasini yana bosing.'
  },
  ru: {
    title: 'Pdr detailing — детейлинг и удаление вмятин PDR в Ташкенте',
    desc: 'Отметьте на фото, какой уход или удаление вмятин PDR нужны автомобилю, и обсудите стоимость и удобное время с Pdr detailing в Ташкенте.',
    generalTip: tip.dataset.ru || tip.textContent,
    selectionEmpty: 'Можно попросить совет по уходу',
    subjectEmpty: 'Нужен совет по выбору ухода',
    advice: {
      body: 'Снимите деталь кузова целиком, затем покажите вмятину под углом к свету. Оставьте в кадре край двери или фары для ориентира.',
      interior: 'Покажите, где в салоне остался след. Снимите обивку при открытой двери без вспышки, чтобы была видна фактура материала.',
      rims: 'Сфотографируйте колесо прямо, затем крупно снимите участок между спицами, где остался налёт.',
      polish: 'Снимите лак под углом к свету. Медленно сместите телефон в сторону, пока в отражении не станут заметны мелкие царапины.'
    },
    msg: {
      hi: 'Здравствуйте, Pdr detailing!',
      car: 'Автомобиль: ',
      zones: 'Интересует: ',
      fallback: 'Помогите подобрать уход за автомобилем.',
      when: 'Мне удобно: ',
      end: 'Подскажите, пожалуйста, стоимость и возможное время записи.'
    },
    manualTip: 'Скопируйте выделенное сообщение и нажмите Instagram ещё раз.',
    copiedOpen: 'Текст скопирован. Вставьте его в чат с Pdr detailing.',
    copiedBlocked: 'Текст скопирован. Нажмите Instagram ещё раз, чтобы открыть профиль.'
  }
};

document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
document.querySelectorAll('[data-ru-placeholder]').forEach(el => { el.dataset.uzPlaceholder = el.placeholder; });
document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
document.querySelectorAll('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

let currentLang = 'uz';
let followLink = false;
let revision = 0;

function names() {
  return [...selected].map(zone => zone.textContent.trim()).join(', ');
}

function message() {
  const m = copy[currentLang].msg;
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
  const dict = copy[currentLang];
  selection.textContent = names() || dict.selectionEmpty;
  const latest = [...selected].at(-1);
  tip.textContent = latest ? dict.advice[latest.dataset.zone] : dict.generalTip;
}

function updateDraft() {
  revision++;
  followLink = false;
  manual.hidden = true;
  manual.value = '';
  feedback.textContent = '';
  subject.textContent = names() || copy[currentLang].subjectEmpty;
  const draft = message();
  const tgDestination = new URL(telegramProfile);
  tgDestination.searchParams.set('text', draft);
  telegram.href = tgDestination.href;
  const waDestination = new URL(whatsappProfile);
  waDestination.searchParams.set('text', draft);
  whatsapp.href = waDestination.href;
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  const isRu = currentLang === 'ru';
  document.documentElement.lang = currentLang;
  document.title = copy[currentLang].title;
  if (metaDesc) metaDesc.setAttribute('content', copy[currentLang].desc);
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

instagram.addEventListener('click', async event => {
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
    feedback.textContent = copy[currentLang].manualTip;
    followLink = true;
    return;
  }
  if (current !== revision || !inquiry.open) return;
  const tab = window.open(instagram.href, '_blank');
  if (tab) {
    tab.opener = null;
    feedback.textContent = copy[currentLang].copiedOpen;
  } else {
    feedback.textContent = copy[currentLang].copiedBlocked;
    followLink = true;
  }
});

setLang('uz');