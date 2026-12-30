'use strict';

const options = document.querySelector('#options');
const form = document.querySelector('#custom');
const input = form.querySelector('input');
const hint = document.querySelector('#hint');
const topics = document.querySelector('fieldset');
const message = document.querySelector('#message');
const feedback = document.querySelector('#feedback');
const metaDesc = document.querySelector('meta[name="description"]');
const uzTitle = document.title;
const ruTitle = 'Cell Digital Laboratory — медицинская лаборатория в Ташкенте';
const uzDesc = metaDesc ? metaDesc.content : '';
const ruDesc = 'Составьте список анализов и уточните у Cell Digital Laboratory в Ташкенте их доступность, стоимость и правила подготовки.';
let currentLang = 'uz';

const i18nData = {
  uz: {
    initialHint: "Shaxsiy ma'lumotlarsiz faqat nomini kiriting.",
    enterName: 'Tahlil nomini kiriting.',
    removePrefix: "Ro'yxatdan olib tashlash — ",
    initialFeedback: 'Telegram tugmasini bosganda matn nusxalanadi va yuborishdan oldin chatga joylashtirishingiz mumkin.',
    copied: 'Nusxalandi. Matnni chatga joylashtiring va yuborishdan oldin tekshiring.',
    copiedAgain: 'Matn nusxalandi. Uni ochish uchun Telegram tugmasini yana bir bor bosing.',
    manual: "Ajratilgan matnni qo'lda nusxalang, so'ng Telegram tugmasini bosing.",
    greeting: 'Assalomu alaykum!',
    oneTest: 'Ushbu tahlilni topshirish mumkinmi?',
    manyTests: 'Ushbu tahlillarni topshirish mumkinmi?',
    noTests: "Tahlillar ro'yxatini yuborsam bo'ladimi?",
    detailsPrefix: 'Quyidagilarni aniqlashtirmoqchiman: ',
    addedHint: label => `Savol qo'shildi. Uni olib tashlash uchun «${label}» belgisini oling.`,
    questions: {
      visit: ['Bir tashrif', "Hammasini bir tashrifda topshirsa bo'ladimi va oldindan yozilish kerakmi?"],
      prep: ['Ovqat va vaqt', "Och qoringa kelish kerakmi va qaysi vaqtda kelgan ma'qul?"],
      results: ['Natijalarni olish', 'Natijalarni qachon va qanday olish mumkin?']
    }
  },
  ru: {
    initialHint: 'Укажите только название, без личных данных.',
    enterName: 'Введите название анализа.',
    removePrefix: 'Убрать из списка — ',
    initialFeedback: 'Текст скопируется при нажатии на Telegram, и вы сможете вставить его в чат перед отправкой.',
    copied: 'Скопировано. Вставьте текст в чат и проверьте его перед отправкой.',
    copiedAgain: 'Текст скопирован. Нажмите на Telegram ещё раз, чтобы открыть его.',
    manual: 'Скопируйте выделенный текст вручную, затем нажмите Telegram.',
    greeting: 'Здравствуйте!',
    oneTest: 'Подскажите, пожалуйста, можно ли сдать у вас этот анализ?',
    manyTests: 'Подскажите, пожалуйста, можно ли сдать у вас эти анализы?',
    noTests: 'Подскажите, пожалуйста, можно ли прислать вам список анализов?',
    detailsPrefix: 'Хочу уточнить ',
    addedHint: label => `Вопрос добавлен. Чтобы убрать его, снимите отметку «${label}».`,
    questions: {
      visit: ['Один визит', 'Можно ли сдать всё за один визит и нужна ли запись?'],
      prep: ['Еда и время сдачи', 'Нужно ли приходить натощак и в какое время лучше приехать?'],
      results: ['Получение результатов', 'Когда и как можно получить результаты?']
    }
  }
};

const i18nNodes = Array.from(document.querySelectorAll('[data-ru], [data-ru-html], [data-ru-placeholder], [data-ru-aria], [data-ru-alt]'));
i18nNodes.forEach(el => {
  if (el.hasAttribute('data-ru')) el.dataset.uz = el.textContent;
  if (el.hasAttribute('data-ru-html')) el.dataset.uzHtml = el.innerHTML;
  if (el.hasAttribute('data-ru-placeholder')) el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
  if (el.hasAttribute('data-ru-aria')) el.dataset.uzAria = el.getAttribute('aria-label') || '';
  if (el.hasAttribute('data-ru-alt')) el.dataset.uzAlt = el.getAttribute('alt') || '';
});

const ruList = new Intl.ListFormat('ru', { type: 'conjunction' });
function formatList(items) {
  if (currentLang === 'ru') return ruList.format(items);
  if (items.length <= 1) return items.join('');
  return items.slice(0, -1).join(', ') + ' va ' + items[items.length - 1];
}

let manual = false;
let copying = false;
let revision = 0;

function render() {
  const dict = i18nData[currentLang];
  const isRu = currentLang === 'ru';
  const names = Array.from(options.querySelectorAll('[aria-pressed="true"]'), item => item.textContent);
  const interests = Array.from(topics.querySelectorAll('input:checked:not([data-extra])'), item => (isRu && item.dataset.ruValue ? item.dataset.ruValue : item.value));
  const extra = Array.from(topics.querySelectorAll('[data-extra]:checked'), item => dict.questions[item.value][1]);
  const request = names.length
    ? (names.length === 1 ? dict.oneTest : dict.manyTests) + '\n' + names.map(name => '• ' + name).join('\n')
    : dict.noTests;
  const details = interests.length ? dict.detailsPrefix + formatList(interests) + '.' : '';
  message.textContent = [dict.greeting, request, [details, ...extra].filter(Boolean).join(' ')].filter(Boolean).join('\n\n');
  message.scrollTop = 0;
  feedback.textContent = dict.initialFeedback;
  hint.textContent = dict.initialHint;
  manual = false;
  revision++;
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  const dict = i18nData[currentLang];
  document.documentElement.lang = currentLang;
  document.title = currentLang === 'ru' ? ruTitle : uzTitle;
  if (metaDesc) metaDesc.setAttribute('content', currentLang === 'ru' ? ruDesc : uzDesc);
  i18nNodes.forEach(el => {
    if (el.hasAttribute('data-ru')) el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    if (el.hasAttribute('data-ru-html')) el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
    if (el.hasAttribute('data-ru-placeholder')) el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
    if (el.hasAttribute('data-ru-aria')) el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
    if (el.hasAttribute('data-ru-alt')) el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });
  options.querySelectorAll('[data-custom]').forEach(btn => {
    btn.setAttribute('aria-label', dict.removePrefix + btn.textContent);
  });
  topics.querySelectorAll('[data-extra]').forEach(cb => {
    const lblSpan = cb.nextElementSibling;
    if (lblSpan) lblSpan.textContent = dict.questions[cb.value][0];
  });
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  render();
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

options.addEventListener('click', event => {
  const item = event.target.closest('button');
  if (!item) return;
  if (item.hasAttribute('data-custom')) {
    item.remove();
    input.focus({ preventScroll: true });
  } else {
    item.setAttribute('aria-pressed', String(item.getAttribute('aria-pressed') !== 'true'));
  }
  render();
});

function addName() {
  const dict = i18nData[currentLang];
  const name = input.value.trim().replace(/\s+/g, ' ');
  if (!name) {
    input.value = '';
    hint.textContent = dict.enterName;
    input.focus();
    return false;
  }
  let item = Array.from(options.children).find(button =>
    button.textContent.localeCompare(name, currentLang === 'ru' ? 'ru' : 'en', { sensitivity: 'accent' }) === 0
  );
  if (!item) {
    item = document.createElement('button');
    item.type = 'button';
    item.dataset.custom = '';
    item.textContent = name;
    item.setAttribute('aria-label', dict.removePrefix + name);
    options.append(item);
  }
  item.setAttribute('aria-pressed', 'true');
  input.value = '';
  render();
  return true;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (addName()) input.focus({ preventScroll: true });
});
topics.addEventListener('change', render);

document.querySelectorAll('[data-question]').forEach(link => {
  link.addEventListener('click', () => {
    const dict = i18nData[currentLang];
    const key = link.dataset.question;
    let checkbox = topics.querySelector('[value="' + key + '"]');
    if (!checkbox) {
      const label = document.createElement('label');
      checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.value = key;
      checkbox.dataset.extra = '';
      const span = document.createElement('span');
      span.textContent = dict.questions[key][0];
      label.append(checkbox, span);
      topics.append(label);
    }
    checkbox.checked = true;
    render();
    hint.textContent = dict.addedHint(dict.questions[key][0]);
  });
});

document.querySelector('#clear').addEventListener('click', () => {
  options.querySelectorAll('[data-custom]').forEach(item => item.remove());
  options.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', 'false'));
  topics.querySelectorAll('[data-extra]').forEach(item => item.parentElement.remove());
  topics.querySelectorAll('input').forEach(item => { item.checked = item.defaultChecked; });
  input.value = '';
  render();
});
setLang('uz');

function selectMessage() {
  message.focus({ preventScroll: true });
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(message);
  selection.removeAllRanges();
  selection.addRange(range);
}

// Never include the analysis list in a URL. Only leave the page after copying.
async function copyDraft(event) {
  const link = event.currentTarget.closest('a');
  if (link && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
  if (manual && link && !input.value.trim()) return;
  event.preventDefault();
  if (copying) return;
  if (input.value.trim()) addName();
  const version = revision;
  copying = true;
  try {
    try {
      await navigator.clipboard.writeText(message.textContent);
    } catch {
      if (version !== revision) return;
      selectMessage();
      if (!document.execCommand?.('copy')) throw new Error('Clipboard unavailable');
      window.getSelection().removeAllRanges();
    }
    if (version !== revision) return;
    manual = false;
    feedback.textContent = i18nData[currentLang].copied;
    if (link) {
      const tab = window.open('about:blank', '_blank');
      if (tab) {
        tab.opener = null;
        tab.location.replace(link.href);
      } else {
        manual = true;
        feedback.textContent = i18nData[currentLang].copiedAgain;
      }
    }
  } catch {
    if (version !== revision) return;
    manual = true;
    selectMessage();
    feedback.textContent = i18nData[currentLang].manual;
  } finally {
    copying = false;
  }
}
document.querySelector('#copy-text').addEventListener('click', copyDraft);
document.querySelectorAll('.send a').forEach(link => link.addEventListener('click', copyDraft));

// Draw once per size, with tighter rows towards the crest of the wave.
const wave = document.querySelector('#wave');
const pen = wave.getContext('2d');
function drawWave() {
  const { width, height } = wave.getBoundingClientRect();
  if (!width || !height) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  wave.width = Math.round(width * scale);
  wave.height = Math.round(height * scale);
  pen.scale(scale, scale);
  const step = width < 560 ? 5 : 7;
  const rows = Math.floor(height / 8);
  const gradient = pen.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, 'rgba(93, 66, 217, 0)');
  gradient.addColorStop(.4, 'rgba(95, 73, 220, .65)');
  gradient.addColorStop(.72, 'rgba(73, 53, 190, .87)');
  gradient.addColorStop(1, 'rgba(111, 76, 228, .65)');
  pen.fillStyle = gradient;
  for (let row = 0; row < rows; row++) {
    const t = row / rows;
    pen.globalAlpha = .95 - .55 * t;
    pen.beginPath();
    for (let x = 0; x <= width; x += step) {
      const u = x / width;
      const y = height * (.83 + .42 * t - .48 * u + .23 * Math.sin(8.3 * u - 2.9 * t - .55));
      const radius = (1.5 - .67 * t) * step / 7;
      pen.moveTo(x + radius, y);
      pen.arc(x, y, radius, 0, 2 * Math.PI);
    }
    pen.fill();
  }
}
if (pen) {
  drawWave();
  if ('ResizeObserver' in window) new ResizeObserver(drawWave).observe(wave);
  else window.addEventListener('resize', drawWave);
}
