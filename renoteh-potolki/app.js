'use strict';

const hero = document.querySelector('.hero');
const modes = document.querySelectorAll('[data-mode]');
const times = document.querySelectorAll('.times button');
const form = document.querySelector('#brief');
const fields = form.elements;
const message = document.querySelector('#message');
const copyButton = document.querySelector('#copy-message');
const feedback = document.querySelector('#feedback');
const contacts = [...document.querySelectorAll('.send a[data-messenger]')].map(link => ({
  link,
  url: link.href
}));
const botLinks = [...document.querySelectorAll('.send a[data-copy-open]')].map(link => ({
  link,
  url: link.href
}));
const subtitle = document.querySelector('.subtitle');
const scenarios = {
  lines: {
    edge: 'Нужен совет',
    lighting: 'Световые линии',
    description: subtitle.textContent
  },
  tracks: {
    edge: 'Теневой профиль',
    lighting: 'Трековые светильники',
    description: 'Теневой профиль очерчивает потолок, а треки направляют свет на детали интерьера.'
  },
  float: {
    edge: 'Парящий контур',
    lighting: 'Подсветка по контуру',
    description: 'Мягкий свет по периметру отделяет потолок от стен и выделяет шторы под скрытым карнизом.'
  }
};
const timeLabels = { evening: 'Тёплый вечерний свет', day: 'Дневной свет' };

function updateRequest() {
  const area = fields.area.value.trim().replace('.', ',');
  const invalid = area !== '' && (!/^\d+(,\d{1,2})?$/.test(area) || Number(area.replace(',', '.')) <= 0);
  const error = invalid ? 'Укажите площадь больше нуля, например 18,5, или оставьте поле пустым.' : '';
  document.querySelector('#area-note').textContent = error;
  fields.area.setCustomValidity(error);
  fields.area.setAttribute('aria-invalid', String(invalid));
  copyButton.disabled = invalid;
  feedback.textContent = '';

  const text = [
    'Здравствуйте! Хочу рассчитать натяжной потолок и договориться о замере.',
    '',
    'Помещение — ' + fields.room.value.toLowerCase(),
    'Площадь — ' + (area && !invalid ? area + ' м²' : 'уточню на замере'),
    'Примыкание — ' + fields.edge.value.toLowerCase(),
    'Освещение — ' + fields.lighting.value.toLowerCase(),
    'Нравится ' + timeLabels[hero.dataset.time].toLowerCase(),
    'Скрытый карниз — ' + fields.cornice.value.toLowerCase()
  ].join('\n');
  message.textContent = text;
  for (const { link, url } of contacts) {
    if (invalid) {
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
    } else {
      link.href = url + '?text=' + encodeURIComponent(text);
      link.removeAttribute('aria-disabled');
    }
  }
  for (const { link, url } of botLinks) {
    if (invalid) {
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
    } else {
      link.href = url;
      link.removeAttribute('aria-disabled');
    }
  }
}

function showScene() {
  const { scene, time } = hero.dataset;
  const selected = scenarios[scene];
  subtitle.textContent = selected.description;
  for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.mode === scene));
  for (const button of times) button.setAttribute('aria-pressed', String(button.dataset.time === time));
  document.querySelector('#scene-description').textContent =
    (scene === 'float' ? 'Парящий контур и скрытый карниз' :
      scene === 'tracks' ? 'Теневой профиль и треки' : selected.lighting) + '. ' + timeLabels[time] + '.';
  updateRequest();
}

for (const button of modes) {
  button.addEventListener('click', () => {
    const scene = button.dataset.mode;
    hero.dataset.scene = scene;
    fields.edge.value = scenarios[scene].edge;
    fields.lighting.value = scenarios[scene].lighting;
    fields.cornice.value = scene === 'float' ? 'Да' : 'Пока не знаю';
    showScene();
  });
}
for (const button of times) {
  button.addEventListener('click', () => {
    hero.dataset.time = button.dataset.time;
    showScene();
  });
}
for (const { link } of botLinks) {
  link.addEventListener('click', event => {
    if (link.getAttribute('aria-disabled') === 'true') {
      event.preventDefault();
      return;
    }
    const text = message.textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        if (message.textContent === text) feedback.textContent = 'Заявка скопирована. Вставьте её в @renoteh_bot.';
      }).catch(() => {
        feedback.textContent = 'Откроется @renoteh_bot. Нажмите «Скопировать текст» выше и вставьте заявку.';
      });
    } else {
      feedback.textContent = 'Откроется @renoteh_bot. Нажмите «Скопировать текст» выше и вставьте заявку.';
    }
  });
}

form.addEventListener('input', updateRequest);
window.addEventListener('pageshow', updateRequest);

form.addEventListener('submit', async event => {
  event.preventDefault();
  const text = message.textContent;
  try {
    await navigator.clipboard.writeText(text);
    if (message.textContent === text) feedback.textContent = 'Заявка скопирована';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(message);
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = 'Текст выделен. Выберите «Копировать» или нажмите Ctrl+C.';
  }
});

const menu = document.querySelector('.menu');
const nav = document.querySelector('#navigation');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
showScene();
