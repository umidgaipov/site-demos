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
const telegram = document.getElementById('telegram');
const chat = telegram.href;

const UI = {
  uz: {
    who: { child: 'bolalar uchun', adult: 'kattalar uchun' },
    foot: ['chap', "o'ng"],
    unit: 'sm',
    err: list => "O'lchamlarni tekshiring (" + list.join(', ') + "). Uzunlikni santimetrda kiriting yoki katakni bo'sh qoldiring.",
    details: list => ' Oyoq uzunligi: ' + list.join(', ') + '.',
    msg: (who, details) => 'Assalomu alaykum! Sizda ' + who + ' ortopedik poyabzal bormi?' + details +
      " Toshkentda mos juftlikni kiyib ko'rish mumkinmi?",
    copied: 'Savol nusxalandi. Uni xabarga joylashtiring.',
    manualCopy: "Savol matnini qo'lda nusxalang."
  },
  ru: {
    who: { child: 'для ребёнка', adult: 'для взрослого' },
    foot: ['левая', 'правая'],
    unit: 'см',
    err: list => 'Проверьте замеры (' + list.join(', ') + '). Введите длину в сантиметрах или оставьте поле пустым.',
    details: list => ' Длина стопы: ' + list.join(', ') + '.',
    msg: (who, details) => 'Здравствуйте! Подскажите, есть ли у вас ортопедическая обувь ' + who + '?' + details +
      ' Можно ли примерить подходящую пару в Ташкенте?',
    copied: 'Вопрос скопирован. Вставьте его в сообщение.',
    manualCopy: 'Скопируйте текст вопроса вручную.'
  }
};

let currentLang = 'uz';

function compose() {
  const t = UI[currentLang];
  const person = t.who[document.querySelector('input[name="who"]:checked').value] || t.who.child;
  const measurements = [];
  const invalid = [];
  feet.forEach((field, index) => {
    const raw = field.value.trim().replace(',', '.');
    const valid = !raw || (/^\d{1,2}(?:\.\d{1,2})?$/.test(raw) && Number(raw) > 0);
    field.setAttribute('aria-invalid', String(!valid));
    if (!valid) {
      invalid.push(t.foot[index]);
    } else if (raw) {
      const cm = String(Number(raw)).replace('.', ',');
      measurements.push(t.foot[index] + ' ' + cm + ' ' + t.unit);
    }
  });
  error.textContent = invalid.length ? t.err(invalid) : '';
  const details = measurements.length ? t.details(measurements) : '';
  question.textContent = t.msg(person, details);
  telegram.href = chat + '?text=' + encodeURIComponent(question.textContent);
  statusLine.textContent = '';
}

document.querySelectorAll('input[name="who"]').forEach(field => field.addEventListener('change', compose));
feet.forEach(field => field.addEventListener('input', compose));
window.addEventListener('pageshow', compose);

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
  const t = UI[currentLang];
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
    statusLine.textContent = copied ? t.copied : t.manualCopy;
  }
}

// Открытие ссылки остаётся штатным действием клика, без ожидания буфера.
document.querySelectorAll('.copy, .socials a').forEach(control => {
  control.addEventListener('click', copyQuestion);
});

const titleEl = document.querySelector('title');
const metaDesc = document.querySelector('meta[name="description"]');
const i18n = {
  text: [...document.querySelectorAll('[data-ru]')],
  html: [...document.querySelectorAll('[data-ru-html]')],
  aria: [...document.querySelectorAll('[data-ru-aria]')],
  title: [...document.querySelectorAll('[data-ru-title]')],
  content: [...document.querySelectorAll('[data-ru-content]')]
};
i18n.text.forEach(el => { el.dataset.uz = el.textContent; });
i18n.html.forEach(el => { el.dataset.uzHtml = el.innerHTML; });
i18n.aria.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
i18n.title.forEach(el => { el.dataset.uzTitle = el.getAttribute('title') || ''; });
i18n.content.forEach(el => { el.dataset.uzContent = el.getAttribute('content') || ''; });

function setLang(lang) {
  const next = lang === 'ru' ? 'ru' : 'uz';
  currentLang = next;
  document.documentElement.lang = next;
  if (titleEl && titleEl.dataset[next] !== undefined) document.title = titleEl.dataset[next];
  i18n.text.forEach(el => {
    if (el === titleEl) return;
    el.textContent = next === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  i18n.html.forEach(el => { el.innerHTML = next === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml; });
  i18n.aria.forEach(el => { el.setAttribute('aria-label', next === 'ru' ? el.dataset.ruAria : el.dataset.uzAria); });
  i18n.title.forEach(el => { el.setAttribute('title', next === 'ru' ? el.dataset.ruTitle : el.dataset.uzTitle); });
  i18n.content.forEach(el => { el.setAttribute('content', next === 'ru' ? el.dataset.ruContent : el.dataset.uzContent); });
  if (metaDesc && metaDesc.dataset.ruContent) {
    metaDesc.setAttribute('content', next === 'ru' ? metaDesc.dataset.ruContent : metaDesc.dataset.uzContent);
  }
  document.querySelectorAll('.lang-btn[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === next));
  });
  compose();
}

document.querySelectorAll('.lang-btn[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

compose();
