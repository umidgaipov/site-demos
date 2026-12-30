'use strict';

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
const metaDesc = document.querySelector('meta[name="description"]');

const I18N = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.content : '',
    who: { child: 'bola uchun', adult: 'kattalar uchun' },
    sides: ['chap', "o'ng"],
    unit: 'sm',
    error: list => "O'lchamlarni tekshiring (" + list + "). Uzunlikni santimetrda kiriting yoki katakni bo'sh qoldiring.",
    details: list => ' Oyoq panjasi uzunligi: ' + list + '.',
    question: (person, details) => 'Assalomu alaykum! ' + person.charAt(0).toUpperCase() + person.slice(1) + ' ortopedik poyabzal qidiryapman.' + details +
      " Qaysi modellar mavjud va Toshkentda qayerda kiyib ko'rish mumkin?",
    copied: 'Savol nusxalandi. Uni xabarga joylashtiring.',
    manual: "Savol matnini qo'lda nusxalang."
  },
  ru: {
    title: 'Orto Moda — ортопедическая обувь для детей и взрослых в Ташкенте',
    desc: 'Ортопедический салон Orto Moda в Ташкенте. Как измерить стопу и уточнить наличие детской или взрослой обуви перед визитом.',
    who: { child: 'для ребёнка', adult: 'для взрослого' },
    sides: ['левая', 'правая'],
    unit: 'см',
    error: list => 'Проверьте замеры (' + list + '). Введите длину в сантиметрах или оставьте поле пустым.',
    details: list => ' Длина стопы: ' + list + '.',
    question: (person, details) => 'Здравствуйте! Ищу ортопедическую обувь ' + person + '.' + details +
      ' Какие пары есть в наличии и где их можно примерить в Ташкенте?',
    copied: 'Вопрос скопирован. Вставьте его в сообщение.',
    manual: 'Скопируйте текст вопроса вручную.'
  }
};

document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
document.querySelectorAll('[data-ru-title]').forEach(el => { el.dataset.uzTitle = el.getAttribute('title') || ''; });

let currentLang = 'uz';

function compose() {
  const pack = I18N[currentLang];
  const checked = document.querySelector('input[name="who"]:checked').value;
  const person = pack.who[checked] || pack.who.child;
  const measurements = [];
  const invalid = [];
  feet.forEach((field, index) => {
    const raw = field.value.trim().replace(',', '.');
    const valid = !raw || (/^\d{1,2}(?:\.\d{1,2})?$/.test(raw) && Number(raw) > 0);
    field.setAttribute('aria-invalid', String(!valid));
    if (!valid) {
      invalid.push(pack.sides[index]);
    } else if (raw) {
      const cm = String(Number(raw)).replace('.', ',');
      measurements.push(pack.sides[index] + ' ' + cm + ' ' + pack.unit);
    }
  });
  error.textContent = invalid.length ? pack.error(invalid.join(', ')) : '';
  const details = measurements.length ? pack.details(measurements.join(', ')) : '';
  question.textContent = pack.question(person, details);
  statusLine.textContent = '';
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  const pack = I18N[currentLang];
  document.title = pack.title;
  if (metaDesc) metaDesc.content = pack.desc;
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.textContent = currentLang === 'ru' ? el.getAttribute('data-ru') : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.getAttribute('data-ru-aria') : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-ru-title]').forEach(el => {
    el.setAttribute('title', currentLang === 'ru' ? el.getAttribute('data-ru-title') : el.dataset.uzTitle);
  });
  compose();
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});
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
  const pack = I18N[currentLang];
  const text = question.textContent;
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
    statusLine.textContent = copied ? pack.copied : pack.manual;
  }
}

// Открытие ссылки остаётся штатным действием клика, без ожидания буфера.
document.querySelectorAll('.copy, .socials a').forEach(control => {
  control.addEventListener('click', copyQuestion);
});
