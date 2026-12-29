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

const words = [
  ['Friend', '/frend/', 'Друг'],
  ['Listen', '/ˈlɪsn/', 'Слушать'],
  ['Travel', '/ˈtrævl/', 'Путешествовать'],
  ['Family', '/ˈfæməli/', 'Семья'],
  ['Morning', '/ˈmɔːnɪŋ/', 'Утро'],
  ['Progress', '/ˈprəʊɡres/', 'Прогресс']
];
let current = 0;
let translated = false;
const entry = find('.entry');
const flip = find('#flip');

function renderWord() {
  const [word, sound, translation] = words[current];
  find('#word').textContent = word;
  find('#meaning').textContent = translated ? translation : sound;
  find('#flip span').textContent = translated ? 'Транскрипция' : 'Показать перевод';
  entry.classList.add('change');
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

function compose({ who, goal, level, time }) {
  const child = who === 'child' || goal === 'develop';
  const goals = {
    unsure: 'Подскажите, с чего лучше начать?',
    language: 'Цель — изучать иностранный язык. Какие языки у вас можно учить?',
    develop: 'Интересуют занятия для развития ребёнка.',
    programs: 'Какие направления есть в вашем учебном центре?'
  };
  const lines = [
    'Здравствуйте! Ищу занятия ' + (child ? 'для ребёнка.' : 'для себя.'),
    goals[goal],
    goal === 'develop' ? '' : level ? 'Уровень — ' + level + '.' : 'Как определить уровень?',
    time ? 'Удобно заниматься ' + time + '.' : 'Хотелось бы уточнить расписание.',
    'Есть ли подходящая группа и сколько стоят занятия?'
  ];
  return lines.filter(Boolean).join(' ');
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
  statusLine.textContent = message ? defaultStatus : 'Введите сообщение или соберите его заново.';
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
    statusLine.textContent = 'Ваши правки сохранены. Для новых ответов соберите текст заново.';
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
  if (!copied) {
    statusLine.textContent = 'Текст выделен. Скопируйте его вручную через меню устройства или Ctrl+C.';
    return;
  }
  statusLine.textContent = 'Текст скопирован. Вставьте его в переписку с центром.';
}

copy.addEventListener('click', copyDraft);
buildDraft();
preferences.hidden = false;
find('.note').hidden = false;
