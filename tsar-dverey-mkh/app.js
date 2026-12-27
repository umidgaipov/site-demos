'use strict';

const find = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const menu = find('#menu');
const toggle = find('.menu-button');

function showMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
}

toggle.addEventListener('click', () => showMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    showMenu(false);
    toggle.focus();
  }
});
window.matchMedia('(max-width: 930px)').addEventListener('change', () => showMenu(false));

const catalog = [
  {
    text: 'Для спальни, гостиной или кабинета. При подборе обсудим отделку полотна, направление открывания и то, как дверь будет сочетаться с полом и стенами.',
    label: 'Пожелания к отделке',
    choices: ['Шпон', 'Эмаль']
  },
  {
    text: 'Для квартиры, дома или офиса. При подборе обсудим тип покрытия, оттенок под интерьер и то, как оно стыкуется с дверями и плинтусом.',
    label: 'Пожелания к покрытию',
    choices: ['Ламинат', 'Кварцвинил', 'Инженерная доска']
  },
  {
    text: 'Уточните, куда выходит дверь — в подъезд или на улицу. Это поможет обсудить требования к конструкции, внутренней отделке и монтажу.',
    label: 'Куда выходит дверь',
    choices: ['В подъезд', 'На улицу']
  },
  {
    text: 'Для подбора ручек, петель или замка важно знать тип двери. Если меняете фурнитуру, приложите в чате фотографию полотна и старой детали.',
    label: 'Какая фурнитура нужна',
    choices: ['Ручки', 'Петли', 'Замок']
  }
];

const categories = all('.category');
categories.forEach((button, index) => {
  catalog[index].title = button.querySelector('span').textContent;
  button.addEventListener('click', () => openCategory(index));
});

const scenes = all('.scene');
let slide = 0;
const wrap = (n, length) => (n + length) % length;
all('.hero [data-move]').forEach(button => {
  button.addEventListener('click', () => {
    slide = wrap(slide + Number(button.dataset.move), scenes.length);
    scenes.forEach((scene, i) => scene.classList.toggle('active', i === slide));
    find('#number').textContent = String(slide + 1).padStart(2, '0');
    find('.track').style.setProperty('--position', slide * 100 + '%');
    find('.caption span').textContent = catalog[slide].title;
  });
});
find('.caption').addEventListener('click', () => openCategory(slide));

const dialog = find('dialog');
let current = 0;
function openCategory(index) {
  current = index;
  find('.picture').replaceChildren(categories[index].querySelector('.detail').cloneNode(true));
  find('#dialog-title').textContent = catalog[index].title;
  find('#dialog-text').textContent = catalog[index].text;
  if (!dialog.open) dialog.showModal();
}

all('dialog [data-move]').forEach(button => {
  button.addEventListener('click', () => openCategory(wrap(current + Number(button.dataset.move), catalog.length)));
});
find('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

const form = find('#options');
const count = find('#count');
const message = find('#message');
const feedback = find('.feedback');
const whatsapp = find('#wa');
const waLink = whatsapp.href;
const advice = 'Нужен совет';
let selected = 0;

function choices(container, name, items) {
  container.replaceChildren(...items.map((text, i) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = name;
    input.value = text;
    input.checked = i === 0;
    label.append(input, text);
    return label;
  }));
}

function selectCategory(index) {
  selected = index;
  const item = catalog[index];
  form.elements.direction[index].checked = true;
  find('#finish-label').textContent = item.label;
  choices(find('#finishes'), 'finish', [advice, ...item.choices]);
  update();
}

function validCount() {
  return Number.isSafeInteger(count.valueAsNumber) && count.valueAsNumber > 0;
}

function update() {
  const item = catalog[selected];
  const finish = form.elements.finish.value;
  const amount = validCount() ? count.valueAsNumber : 1;
  const measure = find('#measure').checked;
  find('#less').disabled = amount <= 1;
  find('#more').disabled = amount === Number.MAX_SAFE_INTEGER;
  feedback.textContent = '';
  const isFlooring = item.title === 'Напольные покрытия';
  const isHardware = item.title === 'Фурнитура';
  find('label[for="count"]').textContent = isFlooring
    ? 'Площадь пола, м²'
    : (isHardware ? 'Количество комплектов' : 'Количество проёмов');
  const amountLine = isFlooring
    ? 'Площадь пола — ' + amount + ' м².'
    : (isHardware ? 'Количество комплектов — ' + amount + '.' : 'Количество проёмов — ' + amount + '.');
  message.textContent = [
    'Здравствуйте! Помогите с подбором.',
    '',
    'Направление — ' + item.title.toLowerCase() + '.',
    finish === advice ? 'Нужна консультация по вариантам.' : item.label + ' — ' + finish.toLowerCase() + '.',
    amountLine,
    measure ? 'Нужен замер.' : 'Пока без замера.',
    '',
    measure ? 'Подскажите, когда можно согласовать замер в Махачкале?' : 'Подскажите, какие варианты можно рассмотреть?'
  ].join('\n');
  const text = encodeURIComponent(message.textContent);
  whatsapp.href = waLink + '?text=' + text;
}

find('#choose').addEventListener('click', () => {
  selectCategory(current);
  dialog.close();
});
form.addEventListener('change', event => {
  if (event.target.name === 'direction') {
    selectCategory(catalog.findIndex(item => item.title === event.target.value));
  } else {
    update();
  }
});
form.addEventListener('submit', event => event.preventDefault());
count.addEventListener('input', update);
count.addEventListener('blur', () => {
  if (!validCount()) count.value = '1';
  update();
});
function changeQuantity(step) {
  count.value = String(Math.max(1, (validCount() ? count.valueAsNumber : 1) + step));
  update();
}
find('#less').addEventListener('click', () => changeQuantity(-1));
find('#more').addEventListener('click', () => changeQuantity(1));
find('.copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(message.textContent);
    feedback.textContent = 'Текст скопирован';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(message);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = 'Текст выделен. Выберите «Копировать» или нажмите Ctrl+C.';
  }
});

choices(find('#types'), 'direction', catalog.map(item => item.title));
selectCategory(0);
