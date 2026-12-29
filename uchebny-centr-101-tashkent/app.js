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
  ['Тезис', 'Подготовка к экзамену', 'Главная мысль, которую нужно доказать в ответе'],
  ['Функция', 'Алгебра · термин', 'Правило, связывающее каждое значение аргумента с одним результатом'],
  ['Конспект', 'Учебный навык', 'Краткая запись сути темы своими словами'],
  ['Аксиома', 'Логика и геометрия', 'Утверждение, которое принимают без доказательства'],
  ['Аргумент', 'Экзамен · структура', 'Факт или пример, подтверждающий ваш тезис'],
  ['Методика', 'Занятия с репетитором', 'Пошаговый план закрытия пробелов по предмету']
];
let current = 0;
let revealed = false;
const entry = find('.entry');
const flip = find('#flip');

function renderCard() {
  const [term, topic, answer] = cards[current];
  find('#word').textContent = term;
  find('#meaning').textContent = revealed ? answer : topic;
  find('#flip span').textContent = revealed ? 'Показать тему' : 'Показать ответ';
  entry.classList.add('change');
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
const defaultStatus = statusLine.textContent;
let generated = '';

function compose({ who, goal, level, time }) {
  const child = who === 'child';
  const goals = {
    unsure: 'Помогите, пожалуйста, подобрать подходящий формат занятий.',
    tutor: 'Нужны занятия с репетитором.',
    exam: 'Цель — подготовиться к экзаменам.',
    subjects: 'Цель — подтянуть учебные предметы.'
  };
  const lines = [
    'Здравствуйте! Ищу занятия ' + (child ? 'для ребёнка.' : 'для себя.'),
    goals[goal],
    level ? 'Текущий уровень — ' + level + '.' : 'Хотелось бы уточнить, как определить стартовый уровень.',
    time ? 'Удобно заниматься ' + time + '.' : 'Хотелось бы уточнить расписание.',
    'Подскажите, по каким предметам сейчас идёт набор и какие есть варианты обучения?'
  ];
  return lines.join(' ');
}

function syncLinks() {
  const message = draft.value.trim();
  const encoded = encodeURIComponent(message);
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
    statusLine.textContent = 'Текст выделен. Скопируйте его вручную через меню устройства или Ctrl+C.';
    manual.hidden = !openProfile;
    return;
  }
  statusLine.textContent = 'Текст скопирован. Вставьте его в переписку с центром.';
  if (openProfile) window.location.assign(igAddress);
}

copy.addEventListener('click', () => copyDraft(false));
instagram.addEventListener('click', event => {
  event.preventDefault();
  copyDraft(true);
});
buildDraft();
preferences.hidden = false;
find('.note').hidden = false;
