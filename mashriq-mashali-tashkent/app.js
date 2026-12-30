'use strict';

let currentLang = 'uz';

const titleEl = document.querySelector('title');
const descEl = document.querySelector('meta[name="description"]');
const langButtons = document.querySelectorAll('[data-set-lang]');
const i18nNodes = document.querySelectorAll('[data-ru], [data-ru-html], [data-ru-placeholder], [data-ru-aria], [data-ru-alt]');

i18nNodes.forEach(el => {
  if (el.hasAttribute('data-ru')) {
    if (el.tagName === 'META') el.dataset.uz = el.getAttribute('content') || '';
    else el.dataset.uz = el.textContent;
  }
  if (el.hasAttribute('data-ru-html')) el.dataset.uzHtml = el.innerHTML;
  if (el.hasAttribute('data-ru-placeholder')) el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
  if (el.hasAttribute('data-ru-aria')) el.dataset.uzAria = el.getAttribute('aria-label') || '';
  if (el.hasAttribute('data-ru-alt')) el.dataset.uzAlt = el.getAttribute('alt') || '';
});

const wordSets = {
  uz: [
    ['Quyoncha', 'Tulkicha'],
    ["ko'k kubikni", 'yashil sharchani', 'oynani', 'kubik uychasini', 'xazinani'],
    ['qidirmoqda.', 'yashirmoqda.', 'chizmoqda.', 'topmoqda.']
  ],
  ru: [
    ['Зайка', 'Лисичка'],
    ['ищет', 'прячет', 'рисует', 'находит'],
    ['синий кубик.', 'зелёный шарик.', 'зеркало.', 'домик из кубиков.', 'сокровище.']
  ]
};

const sentence = document.querySelector('.sentence');
const words = Array.from(sentence.children);
const spoken = document.getElementById('spoken');
const slotIndices = words.map(() => 0);

function renderSentence() {
  const sets = wordSets[currentLang];
  words.forEach((word, index) => {
    const choices = sets[index];
    word.textContent = choices[slotIndices[index] % choices.length];
  });
  spoken.textContent = words.map(part => part.textContent).join(' ');
}

words.forEach((word, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = '<svg aria-hidden="true"><use href="#swap"></use></svg>';
  button.prepend(word);
  sentence.append(button);

  button.addEventListener('click', () => {
    const choices = wordSets[currentLang][index];
    slotIndices[index] = (slotIndices[index] + 1) % choices.length;
    renderSentence();
  });
});
document.getElementById('hint').hidden = false;

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  langButtons.forEach(btn => {
    btn.setAttribute('aria-pressed', btn.dataset.setLang === currentLang ? 'true' : 'false');
  });
  i18nNodes.forEach(el => {
    if (el.hasAttribute('data-ru')) {
      const val = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
      if (el.tagName === 'META') el.setAttribute('content', val);
      else el.textContent = val;
    }
    if (el.hasAttribute('data-ru-html')) {
      el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
    }
    if (el.hasAttribute('data-ru-placeholder')) {
      el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
    }
    if (el.hasAttribute('data-ru-aria')) {
      el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
    }
    if (el.hasAttribute('data-ru-alt')) {
      el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
    }
  });
  if (titleEl && titleEl.dataset.ru) {
    document.title = currentLang === 'ru' ? titleEl.dataset.ru : titleEl.dataset.uz;
  }
  if (descEl && descEl.dataset.ru) {
    descEl.setAttribute('content', currentLang === 'ru' ? descEl.dataset.ru : descEl.dataset.uz);
  }
  renderSentence();
}

langButtons.forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

setLang('uz');
