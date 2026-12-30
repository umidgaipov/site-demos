'use strict';

const metaDesc = document.querySelector('meta[name="description"]');
const pageMeta = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.getAttribute('content') : ''
  },
  ru: {
    title: 'Olam — медицинский центр в Ташкенте',
    desc: 'Медицинский центр Olam в Ташкенте. Уточните, можно ли пройти у нас нужное обследование, как к нему подготовиться и когда прийти.'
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

const switches = document.querySelectorAll('[data-set-lang]');
const translations = document.getElementById('translations');
const dialog = document.querySelector('dialog');
const statusLine = dialog.querySelector('[role="status"]');
const template = document.getElementById('translation');
const phrases = [];
const greeting = {
  uz: "Assalomu alaykum! Sizlarda kerakli tekshiruvdan o'tish mumkinligini ayting, iltimos.",
  ru: 'Здравствуйте! Подскажите, пожалуйста, можно ли у вас пройти нужное обследование?'
};
let currentLang = 'uz';
let current = null;

function setLang(next) {
  currentLang = next === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = pageMeta[currentLang].title;
  if (metaDesc) metaDesc.setAttribute('content', pageMeta[currentLang].desc);
  switches.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.setLang === currentLang));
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
  phrases.forEach(phrase => {
    phrase.caption.textContent = phrase[currentLang];
  });
}

function selectForCopy(paragraph) {
  const range = document.createRange();
  range.selectNodeContents(paragraph);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  statusLine.textContent = currentLang === 'ru'
    ? 'Текст выделен. Скопируйте его вручную.'
    : "Matn belgilandi. Uni qo'lda nusxalang.";
}

function copyPhrase(paragraph) {
  statusLine.textContent = '';
  if (!navigator.clipboard || !navigator.clipboard.writeText) {
    selectForCopy(paragraph);
    return;
  }
  navigator.clipboard.writeText(paragraph.textContent).then(() => {
    if (!paragraph.isConnected) return;
    statusLine.textContent = currentLang === 'ru' ? 'Фраза скопирована' : 'Ibora nusxalandi';
  }, () => {
    if (paragraph.isConnected) selectForCopy(paragraph);
  });
}

function copyForInstagram(link) {
  const text = link.closest('dialog') && current ? current[currentLang] : greeting[currentLang];
  const inDialog = Boolean(link.closest('dialog'));
  const done = () => {
    if (inDialog) statusLine.textContent = currentLang === 'ru'
      ? 'Текст скопирован. Вставьте его в сообщение в Instagram.'
      : "Matn nusxalandi. Uni Instagramdagi xabarga qo'ying.";
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => {});
}

function showPhrase(phrase) {
  current = phrase;
  const order = currentLang === 'ru' ? ['ru', 'uz'] : ['uz', 'ru'];
  order.forEach(lang => {
    const panel = template.content.firstElementChild.cloneNode(true);
    const paragraph = panel.querySelector('p');
    const button = panel.querySelector('button');
    panel.lang = lang;
    panel.querySelector('strong').textContent = lang === 'ru' ? 'Русский' : "O'zbekcha";
    paragraph.textContent = phrase[lang];
    button.querySelector('span').textContent = lang === 'ru' ? 'Скопировать' : 'Nusxalash';
    button.addEventListener('click', () => copyPhrase(paragraph));
    translations.appendChild(panel);
  });
  dialog.showModal();
  dialog.scrollTop = 0;
}

dialog.addEventListener('close', () => {
  translations.textContent = '';
  statusLine.textContent = '';
});

if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('.phrase').forEach(row => {
    const uzText = row.querySelector('p').textContent;
    const ruText = row.dataset.ruPhrase || uzText;
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.innerHTML = '<span></span><svg class="icon" aria-hidden="true"><use href="#expand"/></svg>';
    const phrase = {
      caption: button.querySelector('span'),
      uz: uzText,
      ru: ruText
    };
    phrases.push(phrase);
    button.addEventListener('click', () => showPhrase(phrase));
    row.textContent = '';
    row.appendChild(button);
  });
  document.getElementById('hint').hidden = false;
}

document.querySelectorAll('a[data-copy]').forEach(link => link.addEventListener('click', () => copyForInstagram(link)));
switches.forEach(button => {
  button.addEventListener('click', () => setLang(button.dataset.setLang));
});
setLang('uz');
