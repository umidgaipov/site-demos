'use strict';

const metaDesc = document.querySelector('meta[name="description"]');
const pageMeta = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.getAttribute('content') : ''
  },
  ru: {
    title: 'Neuroland — детский логопед и психолог в Ташкенте',
    desc: 'Центр развития ребёнка Neuroland в Ташкенте. С какими вопросами обратиться к логопеду и психологу, как связаться с центром и где найти его на карте.'
  }
};

document.querySelectorAll('[data-ru]').forEach(el => {
  el.dataset.uz = el.textContent;
});
document.querySelectorAll('[data-ru-html]').forEach(el => {
  el.dataset.uzHtml = el.innerHTML;
});
document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
  el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
});
document.querySelectorAll('[data-ru-aria]').forEach(el => {
  el.dataset.uzAria = el.getAttribute('aria-label') || '';
});
document.querySelectorAll('[data-ru-alt]').forEach(el => {
  el.dataset.uzAlt = el.getAttribute('alt') || '';
});

const sentenceSets = {
  uz: [
    ['Quyoncha', 'Tulkicha'],
    ['izlayapti:', 'yashiryapti:', 'chizyapti:', 'topdi:'],
    ["ko'k kubikni.", 'yashil sharchani.', 'oynani.', 'kubiklardan uycha.', 'xazinani.']
  ],
  ru: [
    ['Зайка', 'Лисичка'],
    ['ищет', 'прячет', 'рисует', 'находит'],
    ['синий кубик.', 'зелёный шарик.', 'зеркало.', 'домик из кубиков.', 'сокровище.']
  ]
};

const langButtons = document.querySelectorAll('[data-set-lang]');
const sentence = document.querySelector('.sentence');
const words = Array.from(sentence.children);
const spoken = document.getElementById('spoken');
const indices = words.map(() => 0);
let currentLang = 'uz';

function renderSentence(announce) {
  const choicesBySlot = sentenceSets[currentLang];
  words.forEach((word, index) => {
    const choices = choicesBySlot[index];
    word.textContent = choices[indices[index] % choices.length];
  });
  if (announce) {
    spoken.textContent = words.map(part => part.textContent).join(' ');
  }
}

words.forEach((word, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = '<svg aria-hidden="true"><use href="#swap"></use></svg>';
  button.prepend(word);
  sentence.append(button);

  button.addEventListener('click', () => {
    const choices = sentenceSets[currentLang][index];
    indices[index] = (indices[index] + 1) % choices.length;
    renderSentence(true);
  });
});

document.getElementById('hint').hidden = false;

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = pageMeta[currentLang].title;
  if (metaDesc) metaDesc.setAttribute('content', pageMeta[currentLang].desc);
  langButtons.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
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
  renderSentence(false);
}

langButtons.forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

setLang('uz');
