'use strict';

const get = selector => document.querySelector(selector);
const display = get('#display');
const lcd = get('.lcd');
const keys = [...document.querySelectorAll('[data-key]')];
const format = value => value.toLocaleString('ru-RU');
const metaDesc = get('meta[name="description"]');
const metaText = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.getAttribute('content') : ''
  },
  ru: {
    title: 'Курсы бухгалтерского учёта и 1С 8.3 в Ташкенте — Avtonom learning',
    desc: 'Практические курсы «Бухгалтерский учёт и 1С: Предприятие 8.3 (2 в 1)» в Ташкенте на русском и узбекском языках. Запишитесь на бесплатное пробное занятие в Avtonom learning.'
  }
};
let currentLang = 'uz';

const heroTitle = get('#hero-title');
const heroAccentSvg = heroTitle.querySelector('svg');
function renderHeroTitle() {
  const accent = document.createElement('span');
  accent.append(currentLang === 'uz' ? '1C' : '1С', heroAccentSvg);
  heroTitle.replaceChildren();
  if (currentLang === 'uz') {
    heroTitle.append('Buxgalteriya', document.createElement('br'), 'va ', accent, document.createElement('br'), '8.3 (2\u00a0tasi\u00a01\u00a0da)');
  } else {
    heroTitle.append('Бухучёт', document.createElement('br'), 'и ', accent, document.createElement('br'), '8.3 (2\u00a0в\u00a01)');
  }
}

document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
document.querySelectorAll('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

const i18n = {
  uz: {
    error: 'Xato',
    progress: (i, n) => `O'quv masala: ${i + 1} / ${n}`,
    question: (s, p, m) => `Ertalab kassada ${format(s)} so'm bor edi. ${format(p)} so'm kirim qilindi, ${format(m)} so'm chiqim qilindi. Kalkulyatorda qoldiqni hisoblang.`,
    startFeedback: "Boshlang'ich summa allaqachon ekranda.",
    check: 'Javobni tekshirish',
    next: 'Keyingi masala',
    finish: 'Kurslarga qaytish',
    hint: "Ertalabki summa qaytarildi. Kirimni qo'shing, chiqimni ayiring va «=» tugmasini bosing.",
    wrong: "Hozircha to'g'ri kelmayapti. Belgilarni tekshiring yoki boshidan boshlash uchun «Yordam» tugmasini bosing.",
    correct: (s, p, m, a) => `To'g'ri! ${format(s)} + ${format(p)} − ${format(m)} = ${format(a)} so'm.`,
    copied: "Nusxalandi. Savolni Instagram direktga joylang.",
    manualCopy: "Belgilangan matnni qo'lda nusxalab, Instagram'ga joylang.",
    topics: {
      accounting: get('#draft').textContent,
      program: "Assalomu alaykum! Dastur tarkibi qiziqtirmoqda: soliqlar, hisobotlar, kadrlar hisobi, elektron hujjat aylanishi, balans va provodkalar qanday amaliyot bilan o'rgatiladi?",
      trial: "Assalomu alaykum! Bepul sinov darsiga yozilmoqchiman. Qaysi jadval va tilda (o'zbek yoki rus) yaqin orada guruh boshlanadi?"
    }
  },
  ru: {
    error: 'Ошибка',
    progress: (i, n) => `Учебная задача ${i + 1} из ${n}`,
    question: (s, p, m) => `Утром в кассе было ${format(s)} сум. Получили ${format(p)} сум, выдали ${format(m)} сум. Посчитайте остаток на калькуляторе.`,
    startFeedback: 'Начальная сумма уже на дисплее.',
    check: 'Проверить ответ',
    next: 'Следующая задача',
    finish: 'Вернуться к курсам',
    hint: 'Вернули сумму на утро. Прибавьте приход, вычтите расход и нажмите «=».',
    wrong: 'Пока не сходится. Проверьте знаки или нажмите «Подсказка», чтобы начать заново.',
    correct: (s, p, m, a) => `Верно! ${format(s)} + ${format(p)} − ${format(m)} = ${format(a)} сум.`,
    copied: 'Скопировано. Вставьте вопрос в директ Instagram.',
    manualCopy: 'Скопируйте выделенный текст вручную и вставьте в Instagram.',
    topics: {
      accounting: 'Здравствуйте! Интересует курс «Бухгалтерский учёт и 1С: Предприятие 8.3 (2 в 1)». Подскажите, когда можно записаться в русскую или узбекскую группу?',
      program: 'Здравствуйте! Расскажите, пожалуйста, подробнее о программе: налоги, отчётность, кадровый учёт, ЭДО, баланс и проводки на практике.',
      trial: 'Здравствуйте! Хочу записаться на бесплатное пробное занятие. Подскажите ближайшее расписание и язык обучения.'
    }
  }
};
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
  display.textContent = entry === null ? i18n[currentLang].error : entry.replace('.', ',');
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
let feedbackState = 'start';

function renderExerciseText() {
  const { start, plus, minus } = examples[index];
  const t = i18n[currentLang];
  get('#progress').textContent = t.progress(index, examples.length);
  get('#question').textContent = t.question(start, plus, minus);
  if (feedbackState === 'start') feedback.textContent = t.startFeedback;
  else if (feedbackState === 'hint') feedback.textContent = t.hint;
  else if (feedbackState === 'wrong') feedback.textContent = t.wrong;
  else if (feedbackState === 'correct') feedback.textContent = t.correct(start, plus, minus, start + plus - minus);
  check.textContent = correct ? (index < examples.length - 1 ? t.next : t.finish) : t.check;
}

function showExample(number) {
  index = number;
  correct = false;
  feedbackState = 'start';
  const { start, plus, minus } = examples[index];
  get('#opening').textContent = format(start);
  get('#income').textContent = '+' + format(plus);
  get('#expense').textContent = '−' + format(minus);
  get('#balance').textContent = '?';
  renderExerciseText();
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
  feedbackState = 'hint';
  feedback.textContent = i18n[currentLang].hint;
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
    feedbackState = 'wrong';
    feedback.textContent = i18n[currentLang].wrong;
    return;
  }
  correct = true;
  feedbackState = 'correct';
  get('#balance').textContent = format(answer);
  feedback.textContent = i18n[currentLang].correct(start, plus, minus, answer);
  hint.hidden = true;
  check.textContent = index < examples.length - 1 ? i18n[currentLang].next : i18n[currentLang].finish;
});

const draft = get('#draft');
const statusLine = get('#copy-status');
const copy = get('.copy');
const igCta = get('#ig-cta');
function selectTopic() {
  draft.textContent = i18n[currentLang].topics[get('input[name="topic"]:checked').value];
  statusLine.textContent = '';
}
async function copyQuestion() {
  const message = draft.textContent;
  try {
    await navigator.clipboard.writeText(message);
    if (message === draft.textContent) statusLine.textContent = i18n[currentLang].copied;
  } catch {
    if (message !== draft.textContent) return;
    const range = document.createRange();
    range.selectNodeContents(draft);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    statusLine.textContent = i18n[currentLang].manualCopy;
  }
}
get('fieldset').addEventListener('change', selectTopic);
selectTopic();
copy.hidden = false;
copy.addEventListener('click', copyQuestion);
if (igCta) igCta.addEventListener('click', copyQuestion);

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = metaText[currentLang].title;
  if (metaDesc) metaDesc.setAttribute('content', metaText[currentLang].desc);
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });
  renderHeroTitle();
  paint();
  renderExerciseText();
  selectTopic();
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});
