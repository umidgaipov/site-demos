'use strict';

const designs = [
  {
    title: 'Коттедж для постоянного проживания',
    roof: [56, 30, 'Для дома со вторым светом стоит обсудить утепление скатов и доступ к кровле для обслуживания.'],
    shell: [34, 58, 'Панорамные окна влияют на теплопотери. Для расчёта важно знать размеры проёмов и ориентацию дома на участке.'],
    systems: [75, 54, 'Где будут кухня, санузлы и котельная? От их расположения зависят длина труб и места ввода коммуникаций.'],
    base: [51, 81, 'Для выбора основания нужны данные о грунте и нагрузке от дома. Отметьте на плане перепады высот участка.']
  },
  {
    title: 'Дачный дом для сезонного отдыха',
    roof: [53, 36, 'Если нужна жилая мансарда, заранее обсудите высоту под скатами и место для лестницы.'],
    shell: [37, 61, 'До какого месяца будете приезжать на дачу? От сезона использования зависит выбор утепления стен и пола.'],
    systems: [71, 57, 'Для дачи без зимнего отопления стоит заранее предусмотреть возможность слить воду из системы.'],
    base: [53, 81, 'На участке с уклоном стоит проверить, на какой высоте окажется вход и как устроить ступени к террасе.']
  },
  {
    title: 'Баня с террасой и парной',
    roof: [56, 41, 'Для бани с печью обсудите расположение дымохода и его проход через перекрытие и кровлю.'],
    shell: [30, 63, 'Парная и комната отдыха работают при разной температуре. Для каждой зоны важно продумать утепление и защиту от влаги.'],
    systems: [69, 61, 'Отметьте на плане печь, душ и слив. Так будет проще обсудить подвод воды, вентиляцию и просушку парной.'],
    base: [50, 80, 'При выборе основания под баню учитывают грунт, массу печи и места вывода воды из моечной.']
  }
];

const form = document.querySelector('#brief');
const types = [...document.querySelectorAll('[data-type]')];
const nodes = [...document.querySelectorAll('[data-node]')];
const detail = document.querySelector('#detail');
const figure = document.querySelector('figure');
const area = form.elements.area;
const message = document.querySelector('#message');
const send = document.querySelector('#send');
const telegram = send.href;
const copy = document.querySelector('#copy');
const statusText = document.querySelector('#status');
let current = 0;
let opened = null;

function closeNode(returnFocus = false) {
  if (!opened) return;
  opened.setAttribute('aria-expanded', 'false');
  detail.hidden = true;
  if (returnFocus) opened.focus();
  opened = null;
}

function showDesign(index) {
  closeNode();
  current = index;
  const design = designs[index];
  types.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === index));
    document.querySelector('#building-' + i).style.display = i === index ? '' : 'none';
  });
  for (const button of nodes) {
    const [x, y] = design[button.dataset.node];
    button.style.setProperty('--x', x + '%');
    button.style.setProperty('--y', y + '%');
  }
  const caption = figure.querySelector('figcaption');
  caption.querySelector('span').textContent = 'Рис. 0' + (index + 1);
  caption.lastChild.textContent = ' ' + design.title;
}

types.forEach((button, index) => {
  button.addEventListener('click', () => {
    showDesign(index);
    form.elements.project[index].checked = true;
    updateMessage();
  });
});

for (const node of nodes) {
  node.addEventListener('click', () => {
    const wasOpen = node === opened;
    closeNode();
    if (wasOpen) return;
    opened = node;
    const [ , y, description] = designs[current][node.dataset.node];
    detail.classList.toggle('below', y < 50);
    detail.querySelector('strong').textContent = node.getAttribute('aria-label');
    detail.querySelector('p').textContent = description;
    detail.hidden = false;
    node.setAttribute('aria-expanded', 'true');
    detail.querySelector('button').focus({preventScroll: true});
  });
}
detail.querySelector('button').addEventListener('click', () => closeNode(true));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeNode(true);
});
document.addEventListener('click', event => {
  if (!figure.contains(event.target)) closeNode();
});

function updateMessage() {
  const {project, floors, plot, scope} = form.elements;
  const raw = area.value.trim();
  const valid = !raw || (/^\d+(?:[,.]\d+)?$/.test(raw) && Number(raw.replace(',', '.')) > 0);
  const size = valid && raw ? raw.replace('.', ',') + ' м²' : 'уточню позже';
  area.setAttribute('aria-invalid', String(!valid));
  document.querySelector('#error').hidden = valid;
  statusText.textContent = '';
  message.textContent = [
    'Здравствуйте! Хочу запросить расчёт строительства в Ульяновске.',
    '',
    'Постройка — ' + project.value.toLowerCase(),
    'Этажность — ' + floors.value.toLowerCase(),
    'Примерная площадь — ' + size,
    'Участок — ' + plot.value.toLowerCase(),
    'Что нужно — ' + scope.value.toLowerCase(),
    '',
    'Подскажите, какие ещё данные понадобятся для расчёта?'
  ].join('\n');
  send.href = telegram + '?text=' + encodeURIComponent(message.textContent);
  send.setAttribute('aria-disabled', String(!valid));
  copy.disabled = !valid;
}

form.addEventListener('input', event => {
  if (event.target.name === 'project') {
    const index = [...form.elements.project].indexOf(event.target);
    if (index < designs.length) showDesign(index);
  }
  updateMessage();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (area.getAttribute('aria-invalid') === 'true') {
    area.focus();
    return;
  }
  message.focus();
  message.scrollIntoView({block: 'center'});
});
send.addEventListener('click', event => {
  if (send.getAttribute('aria-disabled') === 'true') {
    event.preventDefault();
    area.focus();
  }
});

copy.addEventListener('click', async () => {
  const draft = message.textContent;
  try {
    await navigator.clipboard.writeText(draft);
    if (message.textContent === draft) statusText.textContent = 'Заявка скопирована.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(message);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    statusText.textContent = 'Текст выделен. Выберите «Копировать» или нажмите Ctrl+C.';
  }
});

updateMessage();
