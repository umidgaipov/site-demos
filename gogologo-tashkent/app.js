'use strict';

let currentLang = 'uz';
const sentence = document.querySelector('.sentence');
const words = Array.from(sentence.children);
const wordSets = {
  uz: [
    ['Quyoncha', 'Tulkicha'],
    ['izlaydi:', 'yashiradi:', 'chizadi:', 'topadi:'],
    ["ko'k kubikni.", 'yashil sharikni.', "ko'zguni.", 'kubiklardan uychani.', 'xazinani.']
  ],
  ru: [
    ['Зайка', 'Лисичка'],
    ['ищет', 'прячет', 'рисует', 'находит'],
    ['синий кубик.', 'зелёный шарик.', 'зеркало.', 'домик из кубиков.', 'сокровище.']
  ]
};
const state = words.map(() => 0);
let hasPlayed = false;
const spoken = document.getElementById('spoken');

words.forEach((word, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = '<svg aria-hidden="true"><use href="#swap"></use></svg>';
  button.prepend(word);
  sentence.append(button);

  button.addEventListener('click', () => {
    const choices = wordSets[currentLang][index];
    state[index] = (state[index] + 1) % choices.length;
    word.textContent = choices[state[index]];
    hasPlayed = true;
    spoken.textContent = words.map(part => part.textContent).join(' ');
  });
});
document.getElementById('hint').hidden = false;

const exampleEl = document.getElementById('example-message');
const igStatus = document.getElementById('ig-status');
const toastCopy = {
  uz: {
    ok: 'Xabar nusxalandi. Uni Instagramga joylang.',
    fail: 'Instagram ochiladi. Xabar namunasini pastdan nusxalab olishingiz mumkin.',
    fallbackDraft: "Assalomu alaykum! Gogologo markazidagi mashg'ulotlar haqida bilmoqchi edim."
  },
  ru: {
    ok: 'Сообщение скопировано. Вставьте его в Instagram.',
    fail: 'Откроется Instagram. Пример сообщения можно скопировать внизу.',
    fallbackDraft: 'Здравствуйте! Хочу узнать о занятиях в Gogologo.'
  }
};
let toastTimer = 0;
let lastToastOk = null;

function getDraftMessage() {
  return exampleEl
    ? exampleEl.textContent.trim().replace(/^[«"]|[»"]$/g, '')
    : toastCopy[currentLang].fallbackDraft;
}

function fallbackCopy(text) {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.append(field);
  field.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  field.remove();
  return copied;
}

function showCopiedNote(copied) {
  if (!igStatus) return;
  lastToastOk = copied;
  igStatus.textContent = copied ? toastCopy[currentLang].ok : toastCopy[currentLang].fail;
  igStatus.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    igStatus.hidden = true;
    lastToastOk = null;
  }, 4500);
}

function copyDraft() {
  const text = getDraftMessage();
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(
      () => showCopiedNote(true),
      () => showCopiedNote(fallbackCopy(text))
    );
    return;
  }
  showCopiedNote(fallbackCopy(text));
}

document.querySelectorAll('[data-ig-copy]').forEach(link => {
  link.addEventListener('click', () => {
    copyDraft();
  });
});

const titleEl = document.querySelector('title');
const descEl = document.querySelector('meta[name="description"]');
if (titleEl && !titleEl.dataset.uz) titleEl.dataset.uz = titleEl.textContent;
if (descEl && !descEl.dataset.uz) descEl.dataset.uz = descEl.getAttribute('content') || '';

document.querySelectorAll('[data-ru]').forEach(el => {
  if (el === titleEl || el === descEl) return;
  if (!el.dataset.uz) el.dataset.uz = el.textContent;
});
const ruHtmlMap = {
  location: '<svg aria-hidden="true"><use href="#pin"/></svg>Ташкент<span></span>Центр развития ребёнка',
  headline: 'Логопедия<br> и развитие<br> <span>ребёнка<svg viewBox="0 0 435 30" aria-hidden="true" preserveAspectRatio="none"><path d="M7 23Q183 -4 426 17" fill="none" stroke="#ff996d" stroke-linecap="round" stroke-width="11"/></svg></span>'
};
document.querySelectorAll('[data-ru-key]').forEach(el => {
  if (!el.dataset.uzHtml) el.dataset.uzHtml = el.innerHTML;
});
document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
  if (!el.dataset.uzPlaceholder) el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
});
document.querySelectorAll('[data-ru-aria]').forEach(el => {
  if (!el.dataset.uzAria) el.dataset.uzAria = el.getAttribute('aria-label') || '';
});
document.querySelectorAll('[data-ru-alt]').forEach(el => {
  if (!el.dataset.uzAlt) el.dataset.uzAlt = el.getAttribute('alt') || '';
});

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;

  if (titleEl) {
    document.title = currentLang === 'ru' ? (titleEl.dataset.ru || titleEl.dataset.uz) : titleEl.dataset.uz;
  }
  if (descEl) {
    descEl.setAttribute('content', currentLang === 'ru' ? (descEl.dataset.ru || descEl.dataset.uz) : descEl.dataset.uz);
  }

  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });

  document.querySelectorAll('[data-ru]').forEach(el => {
    if (el === titleEl || el === descEl) return;
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-key]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? (ruHtmlMap[el.dataset.ruKey] || el.dataset.uzHtml) : el.dataset.uzHtml;
  });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
    el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });

  document.querySelectorAll('.hello-uz').forEach(el => {
    el.style.display = currentLang === 'uz' ? '' : 'none';
    el.setAttribute('display', currentLang === 'uz' ? 'inline' : 'none');
  });
  document.querySelectorAll('.hello-ru').forEach(el => {
    el.style.display = currentLang === 'ru' ? '' : 'none';
    el.setAttribute('display', currentLang === 'ru' ? 'inline' : 'none');
  });

  words.forEach((word, index) => {
    word.textContent = wordSets[currentLang][index][state[index]];
  });
  if (hasPlayed) {
    spoken.textContent = words.map(part => part.textContent).join(' ');
  }
  if (lastToastOk !== null && igStatus && !igStatus.hidden) {
    igStatus.textContent = lastToastOk ? toastCopy[currentLang].ok : toastCopy[currentLang].fail;
  }
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

setLang('uz');
