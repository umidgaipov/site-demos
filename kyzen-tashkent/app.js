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
const instagram = document.getElementById('instagram');
const feedback = document.getElementById('feedback');
const manual = document.getElementById('manual');

// --- UZ / RU i18n ---
let currentLang = 'uz';
const metaDesc = document.querySelector('meta[name="description"]');
const titleUz = document.title;
const titleRu = 'Kyzen — детейлинг-студия в Ташкенте';
const descUz = metaDesc ? metaDesc.content : '';
const descRu = 'Отметьте на фото, какой уход нужен автомобилю, и обсудите стоимость и удобное время с Kyzen в Ташкенте.';

const ruTextEls = [...document.querySelectorAll('[data-ru]')];
const ruHtmlEls = [...document.querySelectorAll('[data-ru-html]')];
const ruPhEls = [...document.querySelectorAll('[data-ru-placeholder]')];
const ruAriaEls = [...document.querySelectorAll('[data-ru-aria]')];
const ruAltEls = [...document.querySelectorAll('[data-ru-alt]')];
const langBtns = [...document.querySelectorAll('[data-set-lang]')];

ruTextEls.forEach(el => { el.dataset.uz = el.textContent; });
ruHtmlEls.forEach(el => { el.dataset.uzHtml = el.innerHTML; });
ruPhEls.forEach(el => { el.dataset.uzPlaceholder = el.placeholder; });
ruAriaEls.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
ruAltEls.forEach(el => { el.dataset.uzAlt = el.alt; });

const advice = {
  uz: {
    body: "Kuzov detalini to'liq suratga oling, so'ng dog' yoki izni yaqindan ko'rsating. Mo'ljal uchun kadrda eshik yoki fara chetini qoldiring.",
    interior: "Salonda iz qayerda qolganini ko'rsating. Material tuzilishi ko'rinishi uchun qoplamani eshik ochiq holda, chiroq chaqnashisiz suratga oling.",
    rims: "G'ildirakni to'g'ridan suratga oling, so'ng spitsalar orasidagi kir qolgan joyni yaqindan oling.",
    polish: "Lakni yorug'likka qiyalab suratga oling. Aksda mayda tirnalishlar ko'ringuncha telefonni sekin yon tomonga suring."
  },
  ru: {
    body: 'Снимите деталь кузова целиком, затем покажите пятно или след вблизи. Оставьте в кадре край двери или фары для ориентира.',
    interior: 'Покажите, где в салоне остался след. Снимите обивку при открытой двери без вспышки, чтобы была видна фактура материала.',
    rims: 'Сфотографируйте колесо прямо, затем крупно снимите участок между спицами, где остался налёт.',
    polish: 'Снимите лак под углом к свету. Медленно сместите телефон в сторону, пока в отражении не станут заметны мелкие царапины.'
  }
};

function names() {
  return [...selected].map(zone => zone.textContent.trim()).join(', ');
}

function message() {
  const isRu = currentLang === 'ru';
  const text = [
    isRu ? 'Здравствуйте, Kyzen!' : 'Assalomu alaykum, Kyzen!',
    vehicle.value && (isRu ? 'Автомобиль: ' : 'Avtomobil: ') + vehicle.value,
    selected.size
      ? (isRu ? 'Интересует уход: ' : 'Qiziqtirayotgan parvarish: ') + names()
      : (isRu ? 'Помогите подобрать уход за автомобилем.' : 'Avtomobilim uchun parvarish tanlashda yordam bering.'),
    question.value.trim(),
    visit.value.trim() && (isRu ? 'Мне удобно: ' : 'Menga qulay vaqt: ') + visit.value.trim(),
    isRu ? 'Подскажите, пожалуйста, стоимость и возможное время записи.' : "Iltimos, narx va yozilish uchun bo'sh vaqtlarni ayta olasizmi?"
  ];
  return text.filter(Boolean).join('\n');
}

let followLink = null;
let revision = 0;

function updateDraft() {
  const isRu = currentLang === 'ru';
  revision++;
  followLink = null;
  manual.hidden = true;
  manual.value = '';
  feedback.textContent = '';
  subject.textContent = names() || (isRu ? 'Нужен совет по выбору ухода' : "Parvarish tanlash bo'yicha maslahat kerak");
}

function syncDynamic() {
  const isRu = currentLang === 'ru';
  selection.textContent = names() || (isRu ? selection.dataset.ru : selection.dataset.uz);
  const latest = [...selected].at(-1);
  tip.textContent = latest ? advice[currentLang][latest.dataset.zone] : (isRu ? tip.dataset.ru : tip.dataset.uz);
  updateDraft();
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  const isRu = currentLang === 'ru';
  document.documentElement.lang = currentLang;
  document.title = isRu ? titleRu : titleUz;
  if (metaDesc) metaDesc.setAttribute('content', isRu ? descRu : descUz);
  langBtns.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang)));
  ruTextEls.forEach(el => { el.textContent = isRu ? el.dataset.ru : el.dataset.uz; });
  ruHtmlEls.forEach(el => { el.innerHTML = isRu ? el.dataset.ruHtml : el.dataset.uzHtml; });
  ruPhEls.forEach(el => { el.placeholder = isRu ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder; });
  ruAriaEls.forEach(el => { el.setAttribute('aria-label', isRu ? el.dataset.ruAria : el.dataset.uzAria); });
  ruAltEls.forEach(el => { el.alt = isRu ? el.dataset.ruAlt : el.dataset.uzAlt; });
  syncDynamic();
}

langBtns.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.setLang)));

for (const zone of zones) {
  zone.addEventListener('click', () => {
    if (selected.has(zone)) selected.delete(zone);
    else selected.add(zone);
    zone.setAttribute('aria-pressed', String(selected.has(zone)));
    syncDynamic();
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

function bindCopyOpen(link, label) {
  link.addEventListener('click', async event => {
    if (followLink === link) {
      followLink = null;
      return;
    }
    event.preventDefault();
    const isRu = currentLang === 'ru';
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
      feedback.textContent = isRu
        ? 'Скопируйте выделенное сообщение и нажмите ' + label + ' ещё раз.'
        : 'Belgilangan xabarni nusxalang va ' + label + ' tugmasini yana bir bor bosing.';
      followLink = link;
      return;
    }
    if (current !== revision || !inquiry.open) return;
    const tab = window.open(link.href, '_blank');
    if (tab) {
      tab.opener = null;
      feedback.textContent = isRu
        ? 'Текст скопирован. Вставьте его в чат с Kyzen в ' + label + '.'
        : 'Matn nusxalandi. Uni ' + label + ' chatida Kyzen bilan bo\'lishing.';
    } else {
      feedback.textContent = isRu
        ? 'Текст скопирован. Нажмите ' + label + ' ещё раз, чтобы открыть профиль.'
        : 'Matn nusxalandi. Profilni ochish uchun ' + label + ' tugmasini yana bir bor bosing.';
      followLink = link;
    }
  });
}

bindCopyOpen(telegram, 'Telegram');
bindCopyOpen(instagram, 'Instagram');

setLang('uz');
