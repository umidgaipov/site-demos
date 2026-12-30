'use strict';

const find = selector => document.querySelector(selector);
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

const cards = [
  {
    uz: ['Tezis', 'Imtihonga tayyorlov', "Javobda isbotlanishi kerak bo'lgan asosiy fikr"],
    ru: ['Тезис', 'Подготовка к экзамену', 'Главная мысль, которую нужно доказать в ответе']
  },
  {
    uz: ['Funksiya', 'Algebra · atama', 'Argumentning har bir qiymatini bitta natija bilan bog‘lovchi qoida'],
    ru: ['Функция', 'Алгебра · термин', 'Правило, связывающее каждое значение аргумента с одним результатом']
  },
  {
    uz: ['Konspekt', "O'quv ko'nikmasi", "Mavzu mazmunini o'z so'zlaringiz bilan qisqacha yozish"],
    ru: ['Конспект', 'Учебный навык', 'Краткая запись сути темы своими словами']
  },
  {
    uz: ['Aksioma', 'Mantiq va geometriya', 'Isbotsiz qabul qilinadigan tasdiq'],
    ru: ['Аксиома', 'Логика и геометрия', 'Утверждение, которое принимают без доказательства']
  },
  {
    uz: ['Dalil', 'Imtihon · tuzilma', 'Tezisingizni tasdiqlovchi fakt yoki misol'],
    ru: ['Аргумент', 'Экзамен · структура', 'Факт или пример, подтверждающий ваш тезис']
  },
  {
    uz: ['Metodika', 'Repetitor bilan darslar', "Fan bo'yicha bo'shliqlarni yopishning bosqichma-bosqich rejasi"],
    ru: ['Методика', 'Занятия с репетитором', 'Пошаговый план закрытия пробелов по предмету']
  }
];

const UI = {
  uz: {
    showAnswer: "Javobni ko'rsatish",
    showTopic: "Mavzuni ko'rsatish",
    defaultStatus: "Instagram uchun matn nusxalash buferiga ko'chiriladi.",
    emptyStatus: "Xabar yozing yoki uni qayta yig'ing.",
    editedStatus: "O'zgartirishlaringiz saqlandi. Yangi javoblar uchun matnni qayta yig'ing.",
    manualCopy: "Matn belgilandi. Uni qurilma menyusi yoki Ctrl+C orqali qo'lda nusxalang.",
    copied: "Matn nusxalandi. Uni markaz bilan yozishmaga joylashtiring.",
    levels: {
      base: "boshlang'ich mavzulardan",
      gaps: "ayrim mavzularda bo'shliqlar bor",
      mid: "o'rta daraja",
      adv: 'chuqurlashtirilgan tayyorlov'
    },
    times: { morning: 'ertalab', day: 'kunduzi', evening: 'kechqurun', weekend: 'dam olish kunlari' }
  },
  ru: {
    showAnswer: 'Показать ответ',
    showTopic: 'Показать тему',
    defaultStatus: 'Для Instagram скопируем текст в буфер обмена.',
    emptyStatus: 'Введите сообщение или соберите его заново.',
    editedStatus: 'Ваши правки сохранены. Для новых ответов соберите текст заново.',
    manualCopy: 'Текст выделен. Скопируйте его вручную через меню устройства или Ctrl+C.',
    copied: 'Текст скопирован. Вставьте его в переписку с центром.',
    levels: {
      base: 'с базовых тем',
      gaps: 'есть пробелы по темам',
      mid: 'средний',
      adv: 'углублённая подготовка'
    },
    times: { morning: 'по утрам', day: 'днём', evening: 'по вечерам', weekend: 'по выходным' }
  }
};

let currentLang = 'uz';
let current = 0;
let revealed = false;
const entry = find('.entry');
const flip = find('#flip');

function renderCard(animate = true) {
  const [term, topic, answer] = cards[current][currentLang];
  const t = UI[currentLang];
  find('#word').textContent = term;
  find('#meaning').textContent = revealed ? answer : topic;
  find('#flip span').textContent = revealed ? t.showTopic : t.showAnswer;
  if (animate) entry.classList.add('change');
}

entry.addEventListener('animationend', () => entry.classList.remove('change'));
flip.addEventListener('click', () => {
  revealed = !revealed;
  renderCard();
});
find('#next').addEventListener('click', () => {
  current = (current + 1) % cards.length;
  revealed = false;
  renderCard();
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
const instagram = find('#ig');
const tgAddress = telegram.href;
const igAddress = instagram.href;
let generated = '';

function compose({ who, goal, level, time }) {
  const child = who === 'child';
  const t = UI[currentLang];
  const levelText = t.levels[level] || level;
  const timeText = t.times[time] || time;
  if (currentLang === 'ru') {
    const goals = {
      unsure: 'Помогите, пожалуйста, подобрать подходящий формат занятий.',
      tutor: 'Нужны занятия с репетитором.',
      exam: 'Цель — подготовиться к экзаменам.',
      subjects: 'Цель — подтянуть учебные предметы.'
    };
    return [
      'Здравствуйте! Ищу занятия ' + (child ? 'для ребёнка.' : 'для себя.'),
      goals[goal],
      level ? 'Текущий уровень — ' + levelText + '.' : 'Хотелось бы уточнить, как определить стартовый уровень.',
      time ? 'Удобно заниматься ' + timeText + '.' : 'Хотелось бы уточнить расписание.',
      'Подскажите, по каким предметам сейчас идёт набор и какие есть варианты обучения?'
    ].join(' ');
  }
  const goals = {
    unsure: "Iltimos, mos dars formatini tanlashda yordam bering.",
    tutor: 'Repetitor bilan darslar kerak.',
    exam: 'Maqsadim — imtihonlarga tayyorlanish.',
    subjects: "Maqsadim — o'quv fanlarini kuchaytirish."
  };
  return [
    'Assalomu alaykum! ' + (child ? 'Farzandim uchun darslar qidiryapman.' : "O'zim uchun darslar qidiryapman."),
    goals[goal],
    level ? 'Hozirgi darajam — ' + levelText + '.' : "Boshlang'ich darajani qanday aniqlash mumkin?",
    time ? timeText.charAt(0).toUpperCase() + timeText.slice(1) + ' qatnashish qulay.' : 'Dars jadvalini bilmoqchi edim.',
    "Hozir qaysi fanlarga qabul ketmoqda va o'qish variantlari qanday?"
  ].join(' ');
}

function syncLinks() {
  const message = draft.value.trim();
  const encoded = encodeURIComponent(message);
  const t = UI[currentLang];
  for (const [link, url] of [[telegram, tgAddress], [instagram, igAddress]]) {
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
  statusLine.textContent = message ? t.defaultStatus : t.emptyStatus;
}

function buildDraft() {
  generated = compose(Object.fromEntries(new FormData(preferences)));
  draft.value = generated;
  syncLinks();
}

preferences.addEventListener('change', () => {
  if (draft.value === generated) {
    buildDraft();
  } else {
    refresh.hidden = false;
    statusLine.textContent = UI[currentLang].editedStatus;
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
  const t = UI[currentLang];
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
    statusLine.textContent = t.manualCopy;
    manual.hidden = !openProfile;
    return;
  }
  statusLine.textContent = t.copied;
  if (openProfile) window.location.assign(igAddress);
}

copy.addEventListener('click', () => copyDraft(false));
instagram.addEventListener('click', event => {
  event.preventDefault();
  copyDraft(true);
});

const titleEl = document.querySelector('title');
const metaDesc = document.querySelector('meta[name="description"]');
const i18n = {
  text: [...document.querySelectorAll('[data-ru]')],
  html: [...document.querySelectorAll('[data-ru-html]')],
  aria: [...document.querySelectorAll('[data-ru-aria]')],
  alt: [...document.querySelectorAll('[data-ru-alt]')],
  content: [...document.querySelectorAll('[data-ru-content]')]
};
i18n.text.forEach(el => { el.dataset.uz = el.textContent; });
i18n.html.forEach(el => { el.dataset.uzHtml = el.innerHTML; });
i18n.aria.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
i18n.alt.forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });
i18n.content.forEach(el => { el.dataset.uzContent = el.getAttribute('content') || ''; });

function setLang(lang) {
  const next = lang === 'ru' ? 'ru' : 'uz';
  const wasGenerated = draft.value === generated;
  currentLang = next;
  document.documentElement.lang = next;
  if (titleEl && titleEl.dataset[next] !== undefined) document.title = titleEl.dataset[next];
  i18n.text.forEach(el => {
    if (el === titleEl) return;
    el.textContent = next === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  i18n.html.forEach(el => { el.innerHTML = next === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml; });
  i18n.aria.forEach(el => { el.setAttribute('aria-label', next === 'ru' ? el.dataset.ruAria : el.dataset.uzAria); });
  i18n.alt.forEach(el => { el.setAttribute('alt', next === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt); });
  i18n.content.forEach(el => { el.setAttribute('content', next === 'ru' ? el.dataset.ruContent : el.dataset.uzContent); });
  if (metaDesc && metaDesc.dataset.ruContent) {
    metaDesc.setAttribute('content', next === 'ru' ? metaDesc.dataset.ruContent : metaDesc.dataset.uzContent);
  }
  document.querySelectorAll('.lang-btn[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === next));
  });
  renderCard(false);
  const activeHint = document.querySelector('.points button[aria-expanded="true"]');
  if (activeHint) activeHint.setAttribute('aria-description', activeHint.querySelector('span').innerText);
  if (wasGenerated) {
    buildDraft();
  } else {
    statusLine.textContent = UI[next].editedStatus;
  }
}

document.querySelectorAll('.lang-btn[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

buildDraft();
preferences.hidden = false;
find('.note').hidden = false;
