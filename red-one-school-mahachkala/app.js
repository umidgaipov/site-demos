'use strict';

const menu = document.querySelector('.menu');
const nav = document.querySelector('#navigation');

function setMenu(open) {
  nav.classList.toggle('visible', open);
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', event => {
  const open = !nav.classList.contains('visible');
  setMenu(open);
  if (open && event.detail === 0) nav.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('visible')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (event.target !== menu && !nav.contains(event.target)) setMenu(false);
});

const board = document.querySelector('.board');
const markers = Array.from(board.querySelectorAll('[data-material]'));
const sample = document.querySelector('#sample');
const tip = document.querySelector('#tip');

// Области на исходной фотографии в пикселях. Верхние образцы перекрывают нижние.
const materials = {
  wood: {
    areas: [[394, 183, 570, 399], [749, 465, 924, 682]],
    tip: 'Попробуйте поставить тёмную тумбу на фоне светлого камня. Если контраст слишком резкий, добавьте рядом льняную корзину промежуточного тона.'
  },
  wool: {
    areas: [[717, 139, 920, 419]],
    tip: 'У букле рельефная поверхность. Поставьте кресло с такой обивкой рядом с гладким каменным столиком. При боковом свете разница фактур станет заметнее.'
  },
  linen: {
    areas: [[436, 497, 694, 687]],
    tip: 'Сравните лён с гладкой латунью. На матовой ткани блик металла особенно заметен. Попробуйте эту пару в абажуре и основании настольной лампы.'
  },
  brass: {
    areas: [[326, 501, 405, 624], [966, 112, 1010, 678]],
    tip: 'Оставьте латунь для небольшой детали. Представьте тонкую ручку на фасаде из тёмного дерева. Повторите её тёплый оттенок в светильнике над столом.'
  },
  stone: {
    areas: [[251, 108, 477, 456], [530, 73, 853, 288], [530, 342, 853, 611], [1048, 296, 1191, 456]],
    tip: tip.textContent
  }
};

let current = 0;
function selectSample(index) {
  current = (index + markers.length) % markers.length;
  markers.forEach((marker, i) => marker.setAttribute('aria-pressed', String(i === current)));
  const active = markers[current];
  sample.textContent = active.getAttribute('aria-label');
  tip.textContent = materials[active.dataset.material].tip;
}

markers.forEach((marker, index) => {
  marker.addEventListener('click', () => selectSample(index));
});
document.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => selectSample(current + Number(button.dataset.step)));
});

function matchSample(event) {
  const image = event.target;
  const rect = image.getBoundingClientRect();
  const x = (event.clientX - rect.left) * image.naturalWidth / rect.width;
  const y = (event.clientY - rect.top) * image.naturalHeight / rect.height;
  return Object.keys(materials).find(name =>
    materials[name].areas.some(([l, t, r, b]) => x >= l && x <= r && y >= t && y <= b)
  );
}

const photo = board.querySelector('img');
photo.addEventListener('pointermove', event => {
  photo.style.cursor = matchSample(event) ? 'pointer' : '';
});
photo.addEventListener('click', event => {
  const name = matchSample(event);
  if (name) selectSample(markers.findIndex(marker => marker.dataset.material === name));
});

const dialog = document.querySelector('dialog');
const question = document.querySelector('#question');
const feedback = document.querySelector('#status');
const links = Array.from(dialog.querySelectorAll('.send a:not([data-telegram-channel])'), link => ({ link, url: link.href }));
const drafts = new Map();
let draftKey;
const prompts = {
  general: 'Интересует обучение дизайну интерьера в Red one School. Какие курсы и мастер-классы сейчас можно выбрать?',
  profession: 'Хочу освоить профессию дизайнера интерьера. Какой курс подойдёт для старта? Можно узнать программу и какие практические задания в неё входят?',
  home: 'Хочу самостоятельно оформить свой дом. Есть ли обучение, где можно разобрать свою планировку и подобрать материалы?',
  workshop: 'Хочу попробовать себя в дизайне интерьера. Какие мастер-классы планируются и что нужно подготовить для участия?'
};

function refreshLinks() {
  const text = question.value.trim();
  feedback.textContent = '';
  for (const { link, url } of links) {
    link.href = text ? url + '?text=' + encodeURIComponent(text) : url;
  }
}

document.querySelectorAll('[data-ask]').forEach(trigger => {
  trigger.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const goal = trigger.dataset.ask;
    const practice = goal === 'practice';
    draftKey = practice ? goal + current : goal;
    const prompt = practice
      ? 'В практикуме мне понравился образец «' + sample.textContent + '». Есть ли у вас мастер-класс по сочетанию материалов в интерьере?'
      : prompts[goal];
    question.value = drafts.get(draftKey) ?? 'Здравствуйте! ' + prompt;
    refreshLinks();
    dialog.showModal();
  });
});

question.addEventListener('input', () => {
  drafts.set(draftKey, question.value);
  refreshLinks();
});
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
document.querySelectorAll('[data-telegram-channel]').forEach(link => {
  link.addEventListener('click', async () => {
    const inDialog = dialog.contains(link);
    const text = inDialog
      ? question.value.trim()
      : question.value.trim() || 'Здравствуйте! ' + prompts.general;
    if (!text) {
      feedback.textContent = 'Введите вопрос';
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      feedback.textContent = 'Скопировано';
    } catch {
      if (!inDialog) return;
      question.focus();
      question.select();
      feedback.textContent = 'Выделено. Выберите «Копировать»';
    }
  });
});
document.querySelector('#copy').addEventListener('click', async () => {
  const text = question.value.trim();
  if (!text) {
    feedback.textContent = 'Введите вопрос';
    question.focus();
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    feedback.textContent = 'Скопировано';
  } catch {
    question.focus();
    question.select();
    feedback.textContent = 'Выделено. Выберите «Копировать»';
  }
});
