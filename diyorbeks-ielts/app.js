'use strict';

const find = selector => document.querySelector(selector);
const langButtons = [...document.querySelectorAll('[data-set-lang]')];
const metaDesc = find('meta[name="description"]');
const titleEl = find('title');

const ruTextEls = [...document.querySelectorAll('[data-ru]')];
const ruAriaEls = [...document.querySelectorAll('[data-ru-aria]')];
const ruAltEls = [...document.querySelectorAll('[data-ru-alt]')];

ruTextEls.forEach(el => {
  if (el === metaDesc) el.dataset.uz = el.getAttribute('content') || '';
  else el.dataset.uz = el.textContent;
});
ruAriaEls.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
ruAltEls.forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

let currentLang = 'uz';

const i18n = {
  uz: {
    showTranslation: "Tarjimani ko'rsatish",
    showSound: 'Transkripsiya',
    defaultStatus: 'Instagram uchun matn nusxalab olinadi.',
    emptyStatus: 'Xabar kiriting yoki uni qaytadan tuzing.',
    editedStatus: "Sizning tahrirlaringiz saqlandi. Yangi javoblar uchun matnni qaytadan tuzing.",
    copyManual: "Matn belgilandi. Uni qurilma menyusi yoki Ctrl+C orqali qo'lda nusxalang.",
    copied: 'Matn nusxalandi. Uni maktab bilan yozishmaga joylashtiring.',
    levels: { zero: 'noldan' },
    times: {
      morning: 'ertalab',
      day: 'kunduzi',
      evening: 'kechqurun',
      weekend: 'dam olish kunlari'
    },
    goals: {
      unsure: "Nimadan boshlagan ma'qul — umumiy ingliz tilidanmi yoki IELTSga tayyorgarlikdanmi?",
      exam: 'Maqsad — IELTSga tayyorlanish.',
      english: 'Maqsad — ingliz tilini kuchaytirish.',
      language: "Ingliz tilidan tashqari yana qaysi xorijiy tillarni o'rganish mumkin?"
    },
    composeLines: ({ child, goalText, levelText, timeText }) => [
      'Assalomu alaykum! ' + (child ? 'Farzandim uchun kurs izlayapman.' : "O'zim uchun kurs izlayapman."),
      goalText,
      levelText ? 'Daraja — ' + levelText + '.' : "Darajani qanday aniqlasa bo'ladi?",
      timeText ? 'Qulay vaqt — ' + timeText + '.' : 'Dars jadvalini bilmoqchi edim.',
      "Mos guruh bormi va darslar narxi qancha, aytib bera olasizmi?"
    ].join(' ')
  },
  ru: {
    showTranslation: 'Показать перевод',
    showSound: 'Транскрипция',
    defaultStatus: 'Для Instagram скопируем текст в буфер обмена.',
    emptyStatus: 'Введите сообщение или соберите его заново.',
    editedStatus: 'Ваши правки сохранены. Для новых ответов соберите текст заново.',
    copyManual: 'Текст выделен. Скопируйте его вручную через меню устройства или Ctrl+C.',
    copied: 'Текст скопирован. Вставьте его в переписку со школой.',
    levels: { zero: 'с нуля' },
    times: {
      morning: 'по утрам',
      day: 'днём',
      evening: 'по вечерам',
      weekend: 'по выходным'
    },
    goals: {
      unsure: 'С чего лучше начать — с общего английского или с подготовки к IELTS?',
      exam: 'Цель — подготовиться к IELTS.',
      english: 'Цель — подтянуть английский.',
      language: 'Какие иностранные языки, кроме английского, можно у вас изучать?'
    },
    composeLines: ({ child, goalText, levelText, timeText }) => [
      'Здравствуйте! Ищу курс ' + (child ? 'для ребёнка.' : 'для себя.'),
      goalText,
      levelText ? 'Уровень — ' + levelText + '.' : 'Как определить уровень?',
      timeText ? 'Удобно заниматься ' + timeText + '.' : 'Хотелось бы уточнить расписание.',
      'Подскажите, есть ли подходящая группа и сколько стоят занятия?'
    ].join(' ')
  }
};

const menu = find('#menu');
const nav = find('#nav');
const mobile = matchMedia('(max-width: 960px)');

function showMenu(open) {
  menu.hidden = !mobile.matches;
  menu.setAttribute('aria-expanded', String(open));
  nav.hidden = mobile.matches && !open;
}

showMenu(false);
mobile.addEventListener('change', () => showMenu(false));
menu.addEventListener('click', () => {
  showMenu(nav.hidden);
  if (!nav.hidden) nav.querySelector('a').focus();
});
document.addEventListener('focusin', event => {
  if (!menu.hidden && !nav.contains(event.target) && !menu.contains(event.target)) showMenu(false);
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!menu.hidden && !nav.hidden) {
    showMenu(false);
    menu.focus();
  }
  showHint(null);
});

const words = [
  ['Fluency', '/ˈfluːənsi/', 'Ravon nutq', 'Беглость речи'],
  ['Focus', '/ˈfəʊkəs/', 'Diqqatni jamlash', 'Сосредоточенность'],
  ['Evidence', '/ˈevɪdəns/', 'Dalil', 'Доказательство'],
  ['Approach', '/əˈprəʊtʃ/', 'Yondashuv', 'Подход'],
  ['Insight', '/ˈɪnsaɪt/', 'Chuqur tushuncha', 'Глубокое понимание'],
  ['Progress', '/ˈprəʊɡres/', 'Rivojlanish', 'Прогресс']
];
let current = 0;
let translated = false;
const entry = find('.entry');
const flip = find('#flip');

function renderWord(animate = true) {
  const [word, sound, uzTr, ruTr] = words[current];
  const t = i18n[currentLang];
  find('#word').textContent = word;
  find('#meaning').textContent = translated ? (currentLang === 'ru' ? ruTr : uzTr) : sound;
  find('#flip span').textContent = translated ? t.showSound : t.showTranslation;
  if (animate) entry.classList.add('change');
}

entry.addEventListener('animationend', () => entry.classList.remove('change'));
flip.addEventListener('click', () => {
  translated = !translated;
  renderWord(true);
});
find('#next').addEventListener('click', () => {
  current = (current + 1) % words.length;
  translated = false;
  renderWord(true);
});
find('.deck-actions').hidden = false;

const hints = document.querySelectorAll('.points button');
function showHint(active) {
  for (const hint of hints) {
    hint.setAttribute('aria-expanded', String(hint === active));
    if (hint === active) {
      hint.setAttribute('aria-description', hint.querySelector('span').innerText);
    } else {
      hint.removeAttribute('aria-description');
    }
  }
}
for (const hint of hints) {
  hint.addEventListener('click', () => {
    const open = hint.getAttribute('aria-expanded') === 'false';
    showHint(open ? hint : null);
  });
}
document.addEventListener('click', event => {
  if (!find('.points').contains(event.target)) showHint(null);
});
find('.points').hidden = false;
find('.hint').hidden = false;

const preferences = find('#preferences');
const draft = find('#draft');
const refresh = find('#refresh');
const statusLine = find('#status');
const manual = find('#manual');
const copy = find('#copy');
const telegram = find('#tg');
const whatsapp = find('#wa');
const instagram = find('#ig');
const tgAddress = telegram.href;
const waAddress = whatsapp.href;
const igAddress = instagram.href;
let generated = '';

function compose({ who, goal, level, time }) {
  const t = i18n[currentLang];
  const levelText = level ? (t.levels[level] || level) : '';
  const timeText = time ? (t.times[time] || time) : '';
  return t.composeLines({
    child: who === 'child',
    goalText: t.goals[goal] || t.goals.unsure,
    levelText,
    timeText
  });
}

function syncLinks() {
  const message = draft.value.trim();
  const encoded = encodeURIComponent(message);
  for (const [link, url] of [[telegram, tgAddress], [whatsapp, waAddress], [instagram, igAddress]]) {
    if (message) {
      link.href = link === instagram ? url : url + '?text=' + encoded;
      link.removeAttribute('aria-disabled');
    } else {
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
    }
  }
  copy.disabled = !message;
  manual.hidden = true;
  refresh.hidden = draft.value === generated;
  statusLine.textContent = message ? i18n[currentLang].defaultStatus : i18n[currentLang].emptyStatus;
}

function buildDraft() {
  generated = compose(Object.fromEntries(new FormData(preferences)));
  draft.value = generated;
  syncLinks();
}

function setLang(lang) {
  const wasAuto = !generated || draft.value === generated;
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
  ruAriaEls.forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  ruAltEls.forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });

  renderWord(false);
  if (wasAuto) {
    buildDraft();
  } else {
    refresh.hidden = false;
    statusLine.textContent = i18n[currentLang].editedStatus;
  }
  const activeHint = document.querySelector('.points button[aria-expanded="true"]');
  if (activeHint) activeHint.setAttribute('aria-description', activeHint.querySelector('span').innerText);
}

langButtons.forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

preferences.addEventListener('change', () => {
  if (draft.value === generated) {
    buildDraft();
  } else {
    refresh.hidden = false;
    statusLine.textContent = i18n[currentLang].editedStatus;
  }
});
draft.addEventListener('input', syncLinks);
refresh.addEventListener('click', () => {
  buildDraft();
  draft.focus();
});

async function copyDraft(openProfile) {
  const message = draft.value.trim();
  if (!message) return;
  let copied = false;
  try {
    await navigator.clipboard.writeText(message);
    copied = true;
  } catch {
    draft.focus();
    draft.select();
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
  }
  if (!copied) {
    statusLine.textContent = i18n[currentLang].copyManual;
    manual.hidden = !openProfile;
    return;
  }
  statusLine.textContent = i18n[currentLang].copied;
  if (openProfile) window.location.assign(igAddress);
}

copy.addEventListener('click', () => copyDraft(false));
instagram.addEventListener('click', event => {
  event.preventDefault();
  copyDraft(true);
});

setLang('uz');
preferences.hidden = false;
find('.note').hidden = false;
