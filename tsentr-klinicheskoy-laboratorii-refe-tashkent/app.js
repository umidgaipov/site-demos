'use strict';

const channels = document.querySelector('.channels');
document.addEventListener('click', event => {
  if (!channels.contains(event.target) || event.target.closest('a')) channels.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && channels.open) {
    channels.open = false;
    channels.querySelector('summary').focus();
  }
});
channels.addEventListener('focusout', event => {
  if (event.relatedTarget && !channels.contains(event.relatedTarget)) channels.open = false;
});

const options = document.querySelector('#options');
const form = document.querySelector('#custom');
const input = form.querySelector('input');
const hint = document.querySelector('#hint');
const topics = document.querySelector('fieldset');
const message = document.querySelector('#message');
const feedback = document.querySelector('#feedback');

const i18n = {
  uz: {
    greeting: 'Assalomu alaykum!',
    oneTest: "Iltimos, sizda ushbu tahlilni topshirish mumkinligini ayta olasizmi?",
    manyTests: "Iltimos, sizda ushbu tahlillarni topshirish mumkinligini ayta olasizmi?",
    noTests: "Iltimos, sizga tahlillar ro'yxatini yuborishim mumkinmi?",
    conj: ' va ',
    details: str => 'Quyidagilarni aniqlashtirmoqchiman: ' + str + '.',
    enterName: 'Tahlil nomini kiriting.',
    removePrefix: "Ro'yxatdan olib tashlash — ",
    qAdded: label => "Savol qo'shildi. Uni olib tashlash uchun «" + label + "» belgisini olib tashlang.",
    initialHint: "Shaxsiy ma'lumotlarsiz, faqat tahlil nomini kiriting.",
    initialFeedback: "Aloqa kanalini tanlang. Matn nusxalanadi va uni xabar yoki izohga joylashtirishingiz mumkin.",
    copied: "Nusxalandi. Matnni xabar yoki izohga joylashtiring va yuborishdan oldin tekshiring.",
    copiedOpenAgain: "Matn nusxalandi. Kanalni ochish uchun unga yana bir marta bosing.",
    manualCopy: "Belgilangan matnni qo'lda nusxalang, so'ng Telegram kanal yoki Instagram tugmasini bosing.",
    interests: {
      price: 'narxi',
      prep_info: 'tayyorgarlik qoidalari',
      ready_time: "tayyor bo'lish muddati",
      hours: 'qabul vaqti'
    },
    questions: {
      visit: ['Bir tashrifda', "Barchasini bir tashrifda topshirish mumkinmi va oldindan yozilish kerakmi?"],
      prep: ['Ovqat va vaqt', "Och qoringa kelish kerakmi va qaysi vaqtda kelish yaxshiroq?"],
      results: ['Natijalar', "Natijalarni qachon va qanday olish mumkin?"]
    }
  },
  ru: {
    greeting: 'Здравствуйте!',
    oneTest: 'Подскажите, пожалуйста, можно ли сдать у вас этот анализ?',
    manyTests: 'Подскажите, пожалуйста, можно ли сдать у вас эти анализы?',
    noTests: 'Подскажите, пожалуйста, можно ли прислать вам список анализов?',
    conj: ' и ',
    details: str => 'Хочу уточнить ' + str + '.',
    enterName: 'Введите название анализа.',
    removePrefix: 'Убрать из списка — ',
    qAdded: label => 'Вопрос добавлен. Чтобы убрать его, снимите отметку «' + label + '».',
    initialHint: 'Укажите только название, без личных данных.',
    initialFeedback: 'Выберите канал связи. Текст скопируется, и вы сможете вставить его в сообщение или комментарий.',
    copied: 'Скопировано. Вставьте текст в сообщение или комментарий и проверьте его перед отправкой.',
    copiedOpenAgain: 'Текст скопирован. Нажмите на нужный канал ещё раз, чтобы открыть его.',
    manualCopy: 'Скопируйте выделенный текст вручную, затем нажмите Telegram-канал или Instagram.',
    interests: {
      price: 'стоимость',
      prep_info: 'правила подготовки',
      ready_time: 'сроки готовности',
      hours: 'время приёма'
    },
    questions: {
      visit: ['Один визит', 'Можно ли сдать всё за один визит и нужна ли запись?'],
      prep: ['Еда и время сдачи', 'Нужно ли приходить натощак и в какое время лучше приехать?'],
      results: ['Получение результатов', 'Когда и как можно получить результаты?']
    }
  }
};

function formatList(items, conj) {
  if (items.length <= 1) return items[0] || '';
  if (items.length === 2) return items[0] + conj + items[1];
  return items.slice(0, -1).join(', ') + conj + items[items.length - 1];
}

const titleEl = document.querySelector('title');
const metaDesc = document.querySelector('meta[name="description"]');
const langBtns = document.querySelectorAll('[data-set-lang]');
const textNodes = document.querySelectorAll('[data-ru]');
const htmlNodes = document.querySelectorAll('[data-ru-html]');
const phNodes = document.querySelectorAll('[data-ru-placeholder]');
const ariaNodes = document.querySelectorAll('[data-ru-aria]');
const altNodes = document.querySelectorAll('[data-ru-alt]');

textNodes.forEach(el => { if (el.tagName !== 'TITLE') el.dataset.uz = el.textContent; });
htmlNodes.forEach(el => { el.dataset.uzHtml = el.innerHTML; });
phNodes.forEach(el => { el.dataset.uzPlaceholder = el.getAttribute('placeholder') || ''; });
ariaNodes.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
altNodes.forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });
if (titleEl) titleEl.dataset.uz = titleEl.textContent;
if (metaDesc) metaDesc.dataset.uzContent = metaDesc.getAttribute('content') || '';

let currentLang = 'uz';
let manual = false;
let copying = false;
let revision = 0;

function render() {
  const t = i18n[currentLang];
  const names = Array.from(options.querySelectorAll('[aria-pressed="true"]'), item => item.textContent);
  const interests = Array.from(topics.querySelectorAll('input:checked:not([data-extra])'), item => t.interests[item.value]).filter(Boolean);
  const extra = Array.from(topics.querySelectorAll('[data-extra]:checked'), item => t.questions[item.value][1]);
  const request = names.length
    ? (names.length === 1 ? t.oneTest : t.manyTests) + '\n' + names.map(name => '• ' + name).join('\n')
    : t.noTests;
  const details = interests.length ? t.details(formatList(interests, t.conj)) : '';
  message.textContent = [t.greeting, request, [details, ...extra].filter(Boolean).join(' ')].filter(Boolean).join('\n\n');
  message.scrollTop = 0;
  feedback.textContent = t.initialFeedback;
  hint.textContent = t.initialHint;
  manual = false;
  revision++;
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  const t = i18n[currentLang];
  document.documentElement.lang = currentLang;
  if (titleEl) document.title = currentLang === 'ru' ? (titleEl.dataset.ru || titleEl.dataset.uz) : titleEl.dataset.uz;
  if (metaDesc) metaDesc.setAttribute('content', currentLang === 'ru' ? (metaDesc.dataset.ruContent || metaDesc.dataset.uzContent) : metaDesc.dataset.uzContent);
  textNodes.forEach(el => { if (el.tagName !== 'TITLE') el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz; });
  htmlNodes.forEach(el => { el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml; });
  phNodes.forEach(el => { el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder); });
  ariaNodes.forEach(el => { el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria); });
  altNodes.forEach(el => { el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt); });
  options.querySelectorAll('[data-custom]').forEach(btn => {
    btn.setAttribute('aria-label', t.removePrefix + btn.textContent);
  });
  topics.querySelectorAll('[data-extra]').forEach(cb => {
    const lbl = cb.parentElement;
    if (lbl && t.questions[cb.value]) {
      lbl.childNodes.forEach(node => { if (node.nodeType === 3) node.remove(); });
      lbl.append(t.questions[cb.value][0]);
    }
  });
  langBtns.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang)));
  render();
}

langBtns.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.setLang)));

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
  const name = input.value.trim().replace(/\s+/g, ' ');
  if (!name) {
    input.value = '';
    hint.textContent = i18n[currentLang].enterName;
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
    item.setAttribute('aria-label', i18n[currentLang].removePrefix + name);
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
    const key = link.dataset.question;
    const t = i18n[currentLang];
    let checkbox = topics.querySelector('[value="' + key + '"]');
    if (!checkbox) {
      const label = document.createElement('label');
      checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.value = key;
      checkbox.dataset.extra = '';
      label.append(checkbox, t.questions[key][0]);
      topics.append(label);
    }
    checkbox.checked = true;
    render();
    hint.textContent = t.qAdded(t.questions[key][0]);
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
    feedback.textContent = i18n[currentLang].copied;
    if (link) {
      const tab = window.open('about:blank', '_blank');
      if (tab) {
        tab.opener = null;
        tab.location.replace(link.href);
      } else {
        manual = true;
        feedback.textContent = i18n[currentLang].copiedOpenAgain;
      }
    }
  } catch {
    if (version !== revision) return;
    manual = true;
    selectMessage();
    feedback.textContent = i18n[currentLang].manualCopy;
  } finally {
    copying = false;
  }
}
document.querySelector('#copy-text').addEventListener('click', copyDraft);
document.querySelectorAll('a[href*="t.me/"], a[href*="instagram.com"]').forEach(link => link.addEventListener('click', copyDraft));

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

setLang('uz');
