'use strict';

const metaDesc = document.querySelector('meta[name="description"]');
const pageMeta = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.getAttribute('content') : ''
  },
  ru: {
    title: 'MedLine — диагностический центр в Ташкенте',
    desc: 'Уточните, можно ли пройти в MedLine нужное исследование, как к нему подготовиться и когда прийти.'
  }
};

document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
document.querySelectorAll('[data-ru-placeholder]').forEach(el => { el.dataset.uzPlaceholder = el.placeholder; });
document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
document.querySelectorAll('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

const langButtons = document.querySelectorAll('[data-set-lang]');
const translations = document.getElementById('translations');
const dialog = document.querySelector('dialog');
const statusLine = dialog.querySelector('[role="status"]');
const template = document.getElementById('translation');
const toast = document.querySelector('.toast');
const questions = {
  ru: 'Здравствуйте! Хочу уточнить, можно ли пройти в MedLine нужное исследование и как к нему подготовиться.',
  uz: "Assalomu alaykum! MedLine markazida kerakli tekshiruvdan o'tsam bo'ladimi va unga qanday tayyorlanishim kerak?"
};
const phrases = [];
let dialogParagraph = null;
let toastTimer;
let currentLang = 'uz';

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = pageMeta[currentLang].title;
  if (metaDesc) metaDesc.content = pageMeta[currentLang].desc;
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
    el.placeholder = currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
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
  dialogParagraph = paragraph;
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

function showToast(text) {
  clearTimeout(toastTimer);
  toast.textContent = text;
  toastTimer = setTimeout(() => { toast.textContent = ''; }, 4000);
}

function copyQuestion() {
  const done = currentLang === 'ru' ? 'Вопрос скопирован' : 'Savol nusxalandi';
  const failed = currentLang === 'ru' ? 'Не удалось скопировать вопрос' : "Savolni nusxalab bo'lmadi";
  if (!navigator.clipboard || !navigator.clipboard.writeText) {
    showToast(failed);
    return;
  }
  navigator.clipboard.writeText(questions[currentLang]).then(() => showToast(done), () => showToast(failed));
}

function showPhrase(phrase) {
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
    if (lang === currentLang) dialogParagraph = paragraph;
  });
  dialog.showModal();
  dialog.scrollTop = 0;
}

dialog.addEventListener('close', () => {
  translations.textContent = '';
  statusLine.textContent = '';
  dialogParagraph = null;
});

document.querySelectorAll('a[data-copy]').forEach(link => link.addEventListener('click', () => {
  if (dialog.contains(link) && dialogParagraph) copyPhrase(dialogParagraph);
  else copyQuestion();
}));

if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('.phrase').forEach(row => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.innerHTML = '<span></span><svg class="icon" aria-hidden="true"><use href="#expand"/></svg>';
    const phrase = {
      caption: button.querySelector('span'),
      ru: row.dataset.phraseRu,
      uz: row.dataset.phraseUz
    };
    phrases.push(phrase);
    button.addEventListener('click', () => showPhrase(phrase));
    row.textContent = '';
    row.appendChild(button);
  });
  document.getElementById('hint').hidden = false;
}

langButtons.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.setLang)));
setLang('uz');
