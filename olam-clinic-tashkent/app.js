'use strict';

const languages = document.querySelector('.languages');
const switches = languages.querySelectorAll('button');
const translations = document.getElementById('translations');
const dialog = document.querySelector('dialog');
const statusLine = dialog.querySelector('[role="status"]');
const template = document.getElementById('translation');
const titles = { ru: document.title, uz: 'Olam — Toshkentdagi tibbiyot markazi' };
const labels = Array.from(document.querySelectorAll('[data-uz]'), element => ({
  element, ru: element.textContent, uz: element.dataset.uz
}));
const phrases = [];
const greeting = 'Здравствуйте! Подскажите, пожалуйста, можно ли у вас пройти нужное обследование?';
let language = 'ru';
let current = null;

function changeLanguage(next) {
  language = next;
  document.documentElement.lang = next;
  document.title = titles[next];
  switches.forEach(button => button.setAttribute('aria-pressed', String(button.lang === next)));
  labels.forEach(label => { label.element.textContent = label[next]; });
  phrases.forEach(phrase => { phrase.caption.textContent = phrase[next]; });
}

function selectForCopy(paragraph) {
  const range = document.createRange();
  range.selectNodeContents(paragraph);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  statusLine.textContent = language === 'ru'
    ? 'Текст выделен. Скопируйте его вручную.'
    : 'Matn belgilandi. Uni qo‘lda nusxalang.';
}

function copyPhrase(paragraph) {
  statusLine.textContent = '';
  if (!navigator.clipboard || !navigator.clipboard.writeText) {
    selectForCopy(paragraph);
    return;
  }
  navigator.clipboard.writeText(paragraph.textContent).then(() => {
    if (!paragraph.isConnected) return;
    statusLine.textContent = language === 'ru' ? 'Фраза скопирована' : 'Ibora nusxalandi';
  }, () => {
    if (paragraph.isConnected) selectForCopy(paragraph);
  });
}

function copyForInstagram(link) {
  const text = link.closest('dialog') && current ? current.ru : greeting;
  const inDialog = Boolean(link.closest('dialog'));
  const done = () => {
    if (inDialog) statusLine.textContent = language === 'ru'
      ? 'Текст скопирован. Вставьте его в сообщение в Instagram.'
      : 'Matn nusxalandi. Uni Instagramdagi xabarga qo‘ying.';
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => {});
}

function showPhrase(phrase) {
  current = phrase;
  const order = language === 'ru' ? ['ru', 'uz'] : ['uz', 'ru'];
  order.forEach(lang => {
    const panel = template.content.firstElementChild.cloneNode(true);
    const paragraph = panel.querySelector('p');
    const button = panel.querySelector('button');
    panel.lang = lang;
    panel.querySelector('strong').textContent = lang === 'ru' ? 'Русский' : 'O‘zbekcha';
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
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.innerHTML = '<span></span><svg class="icon" aria-hidden="true"><use href="#expand"/></svg>';
    const phrase = {
      caption: button.querySelector('span'),
      ru: row.querySelector('[lang="ru"]').textContent,
      uz: row.querySelector('[lang="uz"]').textContent
    };
    phrases.push(phrase);
    button.addEventListener('click', () => showPhrase(phrase));
    row.textContent = '';
    row.appendChild(button);
  });
  document.getElementById('hint').hidden = false;
}

document.querySelectorAll('a[data-copy]').forEach(link => link.addEventListener('click', () => copyForInstagram(link)));
switches.forEach(button => button.addEventListener('click', () => changeLanguage(button.lang)));
changeLanguage(language);
languages.hidden = false;
