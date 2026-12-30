'use strict';

const META = {
  uz: {
    title: 'Orthosys — Toshkentda bolalar va kattalar uchun ortopedik poyabzal',
    desc: "Toshkentdagi Orthosys ortopedik saloni. Tashrifdan oldin oyoq kaftini o'lchash va bolalar yoki kattalar poyabzali borligini aniqlash."
  },
  ru: {
    title: 'Orthosys — ортопедическая обувь для детей и взрослых в Ташкенте',
    desc: 'Ортопедический салон Orthosys в Ташкенте. Как измерить стопу и уточнить наличие детской или взрослой обуви перед визитом.'
  }
};

const COPY = {
  uz: {
    side: ['chap', "o'ng"],
    unit: 'sm',
    person: { child: 'bola uchun', adult: 'kattalar uchun' },
    err: list => "O'lchamlarni tekshiring (" + list + "). Uzunlikni santimetrda kiriting yoki maydonni bo'sh qoldiring.",
    details: list => ' Oyoq kafti uzunligi: ' + list + '.',
    question: (person, details) =>
      'Assalomu alaykum! ' + person.charAt(0).toUpperCase() + person.slice(1) + ' ortopedik poyabzal qidiryapman.' + details +
      " Qaysi modellar mavjud va Toshkentda ularni qayerda kiyib ko'rish mumkin?",
    copied: "Savol nusxalandi. Xabar maydoni bo'sh bo'lsa, uni joylang.",
    manual: "Savol matnidan qo'lda nusxa oling."
  },
  ru: {
    side: ['левая', 'правая'],
    unit: 'см',
    person: { child: 'для ребёнка', adult: 'для взрослого' },
    err: list => 'Проверьте замеры (' + list + '). Введите длину в сантиметрах или оставьте поле пустым.',
    details: list => ' Длина стопы: ' + list + '.',
    question: (person, details) =>
      'Здравствуйте! Ищу ортопедическую обувь ' + person + '.' + details +
      ' Какие пары есть в наличии и где их можно примерить в Ташкенте?',
    copied: 'Вопрос скопирован. Если поле сообщения пустое, вставьте его.',
    manual: 'Скопируйте текст вопроса вручную.'
  }
};

const I18N_ATTRS = [
  ['ru', 'uz', (el, v) => { el.textContent = v; }, el => el.textContent],
  ['ruHtml', 'uzHtml', (el, v) => { el.innerHTML = v; }, el => el.innerHTML],
  ['ruPlaceholder', 'uzPlaceholder', (el, v) => { el.setAttribute('placeholder', v); }, el => el.getAttribute('placeholder') || ''],
  ['ruAria', 'uzAria', (el, v) => { el.setAttribute('aria-label', v); }, el => el.getAttribute('aria-label') || ''],
  ['ruTitle', 'uzTitle', (el, v) => { el.setAttribute('title', v); }, el => el.getAttribute('title') || '']
];

const studio = document.querySelector('.studio');
const colors = studio.querySelectorAll('[data-color]');
colors.forEach(button => {
  button.addEventListener('click', () => {
    studio.dataset.laces = button.dataset.color;
    colors.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  });
});

const feet = [document.getElementById('left'), document.getElementById('right')];
const question = document.getElementById('question');
const error = document.getElementById('error');
const statusLine = document.getElementById('status');
const descMeta = document.querySelector('meta[name="description"]');
const langButtons = document.querySelectorAll('[data-set-lang]');
const whatsappLink = document.querySelector('.socials a[href^="https://wa.me/"]');
let currentLang = 'uz';

function snapshotUz() {
  I18N_ATTRS.forEach(([ruKey, uzKey, , getter]) => {
    const attr = 'data-' + ruKey.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
    document.querySelectorAll('[' + attr + ']').forEach(el => {
      if (!(uzKey in el.dataset)) el.dataset[uzKey] = getter(el);
    });
  });
}

function compose() {
  const t = COPY[currentLang];
  const checked = document.querySelector('input[name="who"]:checked');
  const whoKey = checked && checked.dataset.person === 'adult' ? 'adult' : 'child';
  const person = t.person[whoKey];
  const measurements = [];
  const invalid = [];
  feet.forEach((field, index) => {
    const raw = field.value.trim().replace(',', '.');
    const valid = !raw || (/^\d{1,2}(?:\.\d{1,2})?$/.test(raw) && Number(raw) > 0);
    field.setAttribute('aria-invalid', String(!valid));
    if (!valid) {
      invalid.push(t.side[index]);
    } else if (raw) {
      const cm = String(Number(raw)).replace('.', ',');
      measurements.push(t.side[index] + ' ' + cm + ' ' + t.unit);
    }
  });
  error.textContent = invalid.length ? t.err(invalid.join(', ')) : '';
  const details = measurements.length ? t.details(measurements.join(', ')) : '';
  const text = t.question(person, details);
  question.textContent = text;
  if (whatsappLink) whatsappLink.href = 'https://wa.me/998503025050?text=' + encodeURIComponent(text);
  statusLine.textContent = '';
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = META[currentLang].title;
  if (descMeta) descMeta.setAttribute('content', META[currentLang].desc);
  langButtons.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  I18N_ATTRS.forEach(([ruKey, uzKey, setter]) => {
    const attr = 'data-' + ruKey.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
    document.querySelectorAll('[' + attr + ']').forEach(el => {
      const value = currentLang === 'ru' ? el.dataset[ruKey] : el.dataset[uzKey];
      if (value !== undefined) setter(el, value);
    });
  });
  compose();
}

snapshotUz();
langButtons.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.setLang)));
document.querySelectorAll('input[name="who"]').forEach(field => field.addEventListener('change', compose));
feet.forEach(field => field.addEventListener('input', compose));
window.addEventListener('pageshow', compose);
setLang('uz');

function copySelection() {
  const range = document.createRange();
  range.selectNodeContents(question);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  const copied = document.execCommand && document.execCommand('copy');
  if (copied) selection.removeAllRanges();
  return copied;
}

async function copyQuestion() {
  compose();
  const text = question.textContent;
  const langAtClick = currentLang;
  let copied = false;
  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    if (question.textContent !== text) return;
    try {
      copied = copySelection();
    } catch {
      copied = false;
    }
  }
  if (question.textContent === text) {
    statusLine.textContent = copied ? COPY[langAtClick].copied : COPY[langAtClick].manual;
  }
}

document.querySelectorAll('.copy, .socials a').forEach(control => {
  control.addEventListener('click', copyQuestion);
});
