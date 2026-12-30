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

const exampleEl = document.querySelector('.example');
const copied = document.getElementById('copied');
const copiedText = {
  uz: ' nusxalandi, uni Instagramga joylang',
  ru: ' скопирован, вставьте его в Instagram'
};
let didCopy = false;

document.querySelectorAll('a[href^="https://instagram.com/"]').forEach(link => {
  link.addEventListener('click', () => {
    const text = (exampleEl?.textContent || '').replace(/[«»]/g, '');
    navigator.clipboard?.writeText(text).then(() => {
      didCopy = true;
      if (copied) copied.textContent = copiedText[currentLang];
    }, () => {});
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
  headline: 'Центр<br> развития<br> <span>ребёнка<svg viewBox="0 0 435 30" aria-hidden="true" preserveAspectRatio="none"><path d="M7 23Q183 -4 426 17" fill="none" stroke="#ff996d" stroke-linecap="round" stroke-width="11"/></svg></span>'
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
  if (didCopy && copied) {
    copied.textContent = copiedText[currentLang];
  }
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

setLang('uz');
