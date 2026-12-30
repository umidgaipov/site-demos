'use strict';

let currentLang = 'uz';
const find = selector => document.querySelector(selector);
const menu = find('#menu');
const nav = find('#nav');
const mobile = matchMedia('(max-width: 960px)');

const ui = {
  uz: {
    showTranslation: "Tarjimasini ko'rsatish",
    showIpa: 'Transkripsiya',
    empty: 'Xabar kiriting yoki uni qayta tuzib oling.',
    customKept: 'Tahrirlaringiz saqlandi. Yangi javoblar uchun matnni qayta tuzing.',
    manualCopy: "Matn belgilandi. Uni qurilma menyusi yoki Ctrl+C orqali qo'lda nusxalang.",
    copied: 'Matn nusxalandi. Uni markaz bilan yozishmaga joylang.'
  },
  ru: {
    showTranslation: 'Показать перевод',
    showIpa: 'Транскрипция',
    empty: 'Введите сообщение или соберите его заново.',
    customKept: 'Ваши правки сохранены. Для новых ответов соберите текст заново.',
    manualCopy: 'Текст выделен. Скопируйте его вручную через меню устройства или Ctrl+C.',
    copied: 'Текст скопирован. Вставьте его в переписку с центром.'
  }
};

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
  ['Fluency', '/ˈfluːənsi/', { uz: 'Ravon nutq', ru: 'Беглость речи' }],
  ['Focus', '/ˈfəʊkəs/', { uz: 'Diqqatni jamlash', ru: 'Сосредоточенность' }],
  ['Evidence', '/ˈevɪdəns/', { uz: 'Dalil', ru: 'Доказательство' }],
  ['Approach', '/əˈprəʊtʃ/', { uz: 'Yondashuv', ru: 'Подход' }],
  ['Insight', '/ˈɪnsaɪt/', { uz: 'Chuqur tushunish', ru: 'Глубокое понимание' }],
  ['Progress', '/ˈprəʊɡres/', { uz: "O'sish", ru: 'Прогресс' }]
];
let current = 0;
let translated = false;
const entry = find('.entry');
const flip = find('#flip');

function renderWord(animate = true) {
  const [word, sound, translation] = words[current];
  find('#word').textContent = word;
  find('#meaning').textContent = translated ? translation[currentLang] : sound;
  find('#flip span').textContent = translated ? ui[currentLang].showIpa : ui[currentLang].showTranslation;
  if (animate) entry.classList.add('change');
}

entry.addEventListener('animationend', () => entry.classList.remove('change'));
flip.addEventListener('click', () => {
  translated = !translated;
  renderWord();
});
find('#next').addEventListener('click', () => {
  current = (current + 1) % words.length;
  translated = false;
  renderWord();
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
const copy = find('#copy');
const telegram = find('#tg');
const tgAddress = telegram.href;
const defaultStatus = statusLine.textContent;
let generated = '';
let statusMode = 'default';

const levelLabels = {
  zero: { uz: 'noldan', ru: 'с нуля' }
};
const timeLabels = {
  morning: { uz: 'ertalab', ru: 'по утрам' },
  day: { uz: 'kunduzi', ru: 'днём' },
  evening: { uz: 'kechqurun', ru: 'по вечерам' },
  weekend: { uz: 'dam olish kunlari', ru: 'по выходным' }
};

function compose({ who, goal, level, time }, lang = currentLang) {
  const child = who === 'child';
  const levelText = level ? (levelLabels[level]?.[lang] || level) : '';
  const timeText = time ? (timeLabels[time]?.[lang] || time) : '';

  if (lang === 'uz') {
    const goals = {
      unsure: "Nimadan boshlagan ma'qul — umumiy ingliz tilidanmi yoki IELTSga tayyorgarlikdanmi?",
      exam: 'Maqsad — IELTSga tayyorlanish.',
      english: 'Maqsad — ingliz tilini kuchaytirish.',
      language: "Ingliz tilidan tashqari yana qaysi xorijiy tillarni o'rganish mumkin?"
    };
    const lines = [
      'Assalomu alaykum! ' + (child ? 'Farzandim uchun' : "O'zim uchun") + ' kurs izlayapman.',
      goals[goal],
      levelText ? 'Daraja — ' + levelText + '.' : "Darajani qanday aniqlasa bo'ladi?",
      timeText ? 'Qulay vaqt — ' + timeText + '.' : 'Dars jadvalini aniqlashtirmoqchi edim.',
      "Mos guruh bormi va mashg'ulotlar narxi qancha, aytib bera olasizmi?"
    ];
    return lines.join(' ');
  }

  const goals = {
    unsure: 'С чего лучше начать — с общего английского или с подготовки к IELTS?',
    exam: 'Цель — подготовиться к IELTS.',
    english: 'Цель — подтянуть английский.',
    language: 'Какие иностранные языки, кроме английского, можно у вас изучать?'
  };
  const lines = [
    'Здравствуйте! Ищу курс ' + (child ? 'для ребёнка.' : 'для себя.'),
    goals[goal],
    levelText ? 'Уровень — ' + levelText + '.' : 'Как определить уровень?',
    timeText ? 'Удобно заниматься ' + timeText + '.' : 'Хотелось бы уточнить расписание.',
    'Подскажите, есть ли подходящая группа и сколько стоят занятия?'
  ];
  return lines.join(' ');
}

function applyStatus() {
  if (statusMode === 'default') statusLine.textContent = defaultStatus;
  else statusLine.textContent = ui[currentLang][statusMode] || defaultStatus;
}

function syncLinks() {
  const message = draft.value.trim();
  const encoded = encodeURIComponent(message);
  if (message) {
    telegram.href = tgAddress + '?text=' + encoded;
    telegram.removeAttribute('aria-disabled');
  } else {
    telegram.removeAttribute('href');
    telegram.setAttribute('aria-disabled', 'true');
  }
  copy.disabled = !message;
  refresh.hidden = draft.value === generated;
  statusMode = message ? 'default' : 'empty';
  applyStatus();
}

function buildDraft() {
  generated = compose(Object.fromEntries(new FormData(preferences)), currentLang);
  draft.value = generated;
  syncLinks();
}

preferences.addEventListener('change', () => {
  if (draft.value === generated) {
    buildDraft();
  } else {
    refresh.hidden = false;
    statusMode = 'customKept';
    applyStatus();
  }
});
draft.addEventListener('input', syncLinks);
refresh.addEventListener('click', () => {
  buildDraft();
  draft.focus();
});

async function copyDraft() {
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
  statusMode = copied ? 'copied' : 'manualCopy';
  applyStatus();
}

copy.addEventListener('click', copyDraft);
buildDraft();
preferences.hidden = false;
find('.note').hidden = false;

const titleEl = document.querySelector('title');
const descEl = document.querySelector('meta[name="description"]');
if (titleEl && !titleEl.dataset.uz) titleEl.dataset.uz = titleEl.textContent;
if (descEl && !descEl.dataset.uz) descEl.dataset.uz = descEl.getAttribute('content') || '';

document.querySelectorAll('[data-ru]').forEach(el => {
  if (el === titleEl || el === descEl) return;
  if (!el.dataset.uz) el.dataset.uz = el.textContent;
});
const ruHtmlMap = {
  eyebrow: 'Курсы иностранных языков <span>·</span> Ташкент',
  headline: 'Английский язык<br>и подготовка к <em lang="en">IELTS<svg viewBox="0 0 244 24" preserveAspectRatio="none" aria-hidden="true"><path d="M2 20Q78 -1 239 5Q248 6 238 8Q126 6 5 23Z"/><path d="M22 23Q118 5 215 10Q127 10 22 23Z"/></svg></em>',
  summary: 'Пример ответа<span aria-hidden="true"></span>',
  hint1: '<b lang="en">Natural light</b>естественный свет',
  hint2: '<b lang="en">Bookshelf</b>книжная полка',
  hint3: '<b lang="en">Armchair</b>кресло'
};
document.querySelectorAll('[data-ru-key]').forEach(el => {
  if (!el.dataset.uzHtml) el.dataset.uzHtml = el.innerHTML;
});
document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
  if (!el.dataset.uzPlaceholder) el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
});
document.querySelectorAll('[data-ru-aria]').forEach(el => {
  if (!el.dataset.uzAria) el.dataset.uzAria = el.getAttribute('aria-label') || '';
});
document.querySelectorAll('[data-ru-alt]').forEach(el => {
  if (!el.dataset.uzAlt) el.dataset.uzAlt = el.getAttribute('alt') || '';
});

function setLang(lang) {
  const prevWasGenerated = draft.value === generated;
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;

  if (titleEl) {
    document.title = currentLang === 'ru' ? (titleEl.dataset.ru || titleEl.dataset.uz) : titleEl.dataset.uz;
  }
  if (descEl) {
    descEl.setAttribute('content', currentLang === 'ru' ? (descEl.dataset.ru || descEl.dataset.uz) : descEl.dataset.uz);
  }

  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });

  document.querySelectorAll('[data-ru]').forEach(el => {
    if (el === titleEl || el === descEl) return;
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-key]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? (ruHtmlMap[el.dataset.ruKey] || el.dataset.uzHtml) : el.dataset.uzHtml;
  });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
    el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });

  renderWord(false);

  const openHint = document.querySelector('.points button[aria-expanded="true"]');
  if (openHint) {
    openHint.setAttribute('aria-description', openHint.querySelector('span').innerText);
  }

  if (prevWasGenerated) {
    buildDraft();
  } else {
    applyStatus();
  }
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

setLang('uz');
