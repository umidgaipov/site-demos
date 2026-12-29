'use strict';

const get = selector => document.querySelector(selector);
const display = get('#display');
const lcd = get('.lcd');
const keys = [...document.querySelectorAll('[data-key]')];
const format = value => value.toLocaleString('ru-RU');
const examples = [
  { start: 125000, plus: 80000, minus: 45000 },
  { start: 310000, plus: 95000, minus: 128000 },
  { start: 74000, plus: 156000, minus: 81500 }
];

// Nine positions with separate decimal points on a seven-segment display.
const shapes = [
  'M4 1H24L21 5H7Z', 'M25 2V22L22 25L21 22V7Z',
  'M25 29V49L21 44V31L22 27Z', 'M4 51L7 47H21L24 51Z',
  'M2 49V29L5 27L6 31V44Z', 'M2 22V2L6 7V22L5 25Z',
  'M4 26L7 24H20L23 26L20 28H7Z', 'M28 47H32V51H28Z'
];
const glyphs = {
  0: '012345', 1: '12', 2: '01643', 3: '01236', 4: '5612',
  5: '05623', 6: '056432', 7: '012', 8: '0123456', 9: '012356', '-': '6'
};
const cells = Array.from({ length: 9 }, (_, i) => shapes.map(path => {
  const segment = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  segment.setAttribute('d', path);
  segment.setAttribute('transform', `translate(${5 + i * 35 + Math.floor(i / 3) * 8} 0) skewX(-4)`);
  lcd.append(segment);
  return segment;
}));

let entry, total, operation, replace;
function paint() {
  display.classList.toggle('error', entry === null);
  display.textContent = entry === null ? 'Ошибка' : entry.replace('.', ',');
  const digits = (entry || '').replace('.', '').padStart(cells.length);
  const point = entry && entry.includes('.') ? digits.length - entry.split('.')[1].length - 1 : -1;
  cells.forEach((cell, i) => {
    const lit = (glyphs[digits[i]] || '') + (i === point ? '7' : '');
    cell.forEach((segment, n) => segment.setAttribute('opacity', lit.includes(String(n)) ? '1' : '.055'));
  });
  keys.forEach(key => key.classList.toggle('pending', key.dataset.key === operation));
}
function reset(value = 0) {
  entry = String(value);
  total = null;
  operation = '';
  replace = true;
  paint();
}
function calculate() {
  const right = Number(entry);
  let result;
  switch (operation) {
    case '+': result = total + right; break;
    case '-': result = total - right; break;
    case '*': result = total * right; break;
    case '/': result = total / right; break;
  }
  if (!Number.isFinite(result) || Math.abs(result) >= 1e9) return null;
  const length = String(Math.trunc(Math.abs(result))).length + Number(result < 0);
  const fixed = result.toFixed(Math.max(0, cells.length - length));
  const value = fixed.includes('.') ? fixed.replace(/0+$/, '').replace(/\.$/, '') : fixed;
  if (Number(value) === 0 && result !== 0) return null;
  return value.replace('.', '').length <= cells.length ? value : null;
}
function press(key) {
  if (key === 'AC') return reset();
  if (entry === null) reset();
  if (/^(?:\d|00|\.)$/.test(key)) {
    if (replace) entry = '0';
    replace = false;
    if (key === '.' && entry.includes('.')) return;
    const next = (entry + key).replace(/^0+(?=\d)/, '');
    if (next.replace('.', '').length <= cells.length) entry = next;
  } else if (key === 'Backspace') {
    if (!replace) entry = entry.slice(0, -1) || '0';
  } else {
    if (operation && !replace) entry = calculate();
    operation = key === '=' || entry === null ? '' : key;
    total = operation ? Number(entry) : null;
    replace = true;
  }
  paint();
}

keys.forEach(button => button.addEventListener('click', () => press(button.dataset.key)));
document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.altKey || event.metaKey || event.target.closest('input, textarea, [contenteditable]')) return;
  if (get('.scene').getBoundingClientRect().bottom <= 0) return;
  if (event.key === 'Enter' && event.target.closest('button, a')) return;
  const aliases = { Enter: '=', Escape: 'AC', ',': '.' };
  const button = keys.find(item => item.dataset.key === (aliases[event.key] || event.key));
  if (!button) return;
  event.preventDefault();
  button.click();
  button.classList.add('pressed');
  setTimeout(() => button.classList.remove('pressed'), 110);
});
reset(examples[0].start);
get('.machine').classList.add('ready');

const exercise = get('.exercise');
const intro = get('.intro');
const check = get('#check');
const feedback = get('#feedback');
const hint = get('#hint');
const launch = get('.try');
let index = 0;
let correct = false;

function showExample(number) {
  index = number;
  correct = false;
  const { start, plus, minus } = examples[index];
  get('#opening').textContent = format(start);
  get('#income').textContent = '+' + format(plus);
  get('#expense').textContent = '−' + format(minus);
  get('#balance').textContent = '?';
  get('#progress').textContent = `Учебная задача ${index + 1} из ${examples.length}`;
  get('#question').textContent = `Утром в кассе было ${format(start)} сум. Получили ${format(plus)} сум, выдали ${format(minus)} сум. Посчитайте остаток на калькуляторе.`;
  feedback.textContent = 'Начальная сумма уже на дисплее.';
  check.textContent = 'Проверить ответ';
  hint.hidden = false;
  reset(start);
}
launch.hidden = false;
launch.addEventListener('click', () => {
  intro.hidden = true;
  exercise.hidden = false;
  showExample(0);
  get('.exercise h2').focus({ preventScroll: true });
  get('.workspace').scrollIntoView({ block: 'start' });
});
function closeExample() {
  showExample(0);
  intro.hidden = false;
  exercise.hidden = true;
  launch.focus({ preventScroll: true });
  get('#top').scrollIntoView();
}
get('.back').addEventListener('click', closeExample);
hint.addEventListener('click', () => {
  const { start } = examples[index];
  reset(start);
  feedback.textContent = 'Вернули сумму на утро. Прибавьте приход, вычтите расход и нажмите «=».';
});
check.addEventListener('click', () => {
  if (correct) {
    if (index === examples.length - 1) return closeExample();
    showExample(index + 1);
    get('.exercise h2').focus();
    return;
  }
  if (operation && !replace) press('=');
  const { start, plus, minus } = examples[index];
  const answer = start + plus - minus;
  if (entry === null || Number(entry) !== answer) {
    feedback.textContent = 'Пока не сходится. Проверьте знаки или нажмите «Подсказка», чтобы начать заново.';
    return;
  }
  correct = true;
  get('#balance').textContent = format(answer);
  feedback.textContent = `Верно! ${format(start)} + ${format(plus)} − ${format(minus)} = ${format(answer)} сум.`;
  hint.hidden = true;
  check.textContent = index < examples.length - 1 ? 'Следующая задача' : 'Вернуться к курсам';
});

const draft = get('#draft');
const statusLine = get('#copy-status');
const copy = get('.copy');
const topics = {
  accounting: draft.textContent,
  software: 'Здравствуйте! Интересует обучение работе в 1С. Какие операции вы разбираете и нужны ли знания бухучёта до начала занятий?',
  terms: 'Здравствуйте! Подскажите, пожалуйста, сколько стоит обучение бухгалтерии и 1С, где проходят занятия и какое расписание?'
};
function selectTopic() {
  draft.textContent = topics[get('input[name="topic"]:checked').value];
  statusLine.textContent = '';
}
get('fieldset').addEventListener('change', selectTopic);
selectTopic();
copy.hidden = false;
copy.addEventListener('click', async () => {
  const message = draft.textContent;
  try {
    await navigator.clipboard.writeText(message);
    if (message === draft.textContent) statusLine.textContent = 'Скопировано. Вставьте вопрос в чат Telegram.';
  } catch {
    if (message !== draft.textContent) return;
    const range = document.createRange();
    range.selectNodeContents(draft);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    statusLine.textContent = 'Скопируйте выделенный текст вручную и вставьте в Telegram.';
  }
});
