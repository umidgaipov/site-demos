'use strict';

const message = document.querySelector('#message');
const telegram = document.querySelector('#telegram');
const notice = document.querySelector('#notice');
const manual = document.querySelector('#manual');
const titleEl = document.querySelector('title');
const metaDesc = document.querySelector('meta[name="description"]');

const COPY = {
  uz: {
    question: (person, goal) => `Assalomu alaykum! ${person.charAt(0).toUpperCase() + person.slice(1)} uchun tibbiy reabilitatsiya izlayapman. Maqsad — ${goal}. Bu masala bo'yicha sizga murojaat qilsam bo'ladimi va birinchi qabulga qanday yozilish mumkin?`,
    defaultHint: "Telegram tugmasi savolni nusxalaydi va markaz kanalini ochadi. Shu savolni telefon orqali ham berishingiz mumkin.",
    copied: "Savol nusxalandi. Markazning Telegram-kanali ochilmoqda.",
    manual: "Avtomatik nusxalab bo'lmadi. Savolni qo'lda nusxalab, kanalni oching."
  },
  ru: {
    question: (person, goal) => `Здравствуйте! Ищу медицинскую реабилитацию для ${person}. Цель — снова ${goal}. Подскажите, можно ли с этим обратиться к вам и как попасть на первый приём?`,
    defaultHint: "Кнопка Telegram скопирует вопрос и откроет канал центра. Этот же вопрос можно задать по телефону.",
    copied: "Вопрос скопирован. Открываем Telegram-канал центра.",
    manual: "Не удалось скопировать автоматически. Скопируйте вопрос вручную и откройте канал."
  }
};

let currentLang = 'uz';
let noticeState = 'default';

function snapshotUz() {
  if (titleEl) titleEl.dataset.uz = titleEl.textContent;
  if (metaDesc) metaDesc.dataset.uzContent = metaDesc.getAttribute('content') || '';
  document.querySelectorAll('[data-ru]').forEach(el => {
    if (el.tagName !== 'TITLE' && el.dataset.uz === undefined) el.dataset.uz = el.textContent;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    if (el.dataset.uzHtml === undefined) el.dataset.uzHtml = el.innerHTML;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    if (el.dataset.uzAria === undefined) el.dataset.uzAria = el.getAttribute('aria-label') || '';
  });
  document.querySelectorAll('[data-ru-val]').forEach(el => {
    if (el.dataset.uzVal === undefined) el.dataset.uzVal = el.value;
  });
}

function renderNotice() {
  const t = COPY[currentLang];
  if (noticeState === 'copied') {
    notice.textContent = t.copied;
    manual.hidden = true;
  } else if (noticeState === 'manual') {
    notice.textContent = t.manual;
    manual.hidden = false;
  } else {
    notice.textContent = t.defaultHint;
    manual.hidden = true;
  }
}

function prepareQuestion(resetNotice = true) {
  const t = COPY[currentLang];
  const goalInput = document.querySelector('[name="goal"]:checked');
  const personInput = document.querySelector('[name="person"]:checked');
  const goal = currentLang === 'ru' ? (goalInput.dataset.ruVal || goalInput.value) : (goalInput.dataset.uzVal || goalInput.value);
  const person = currentLang === 'ru' ? (personInput.dataset.ruVal || personInput.value) : (personInput.dataset.uzVal || personInput.value);
  message.textContent = t.question(person, goal);
  if (resetNotice) noticeState = 'default';
  renderNotice();
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  if (titleEl && titleEl.dataset.ru) {
    document.title = currentLang === 'ru' ? titleEl.dataset.ru : titleEl.dataset.uz;
  }
  if (metaDesc && metaDesc.dataset.ruContent) {
    metaDesc.setAttribute('content', currentLang === 'ru' ? metaDesc.dataset.ruContent : metaDesc.dataset.uzContent);
  }
  document.querySelectorAll('[data-ru]').forEach(el => {
    if (el.tagName !== 'TITLE') {
      el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    }
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  prepareQuestion(false);
}

function copySelection() {
  const range = document.createRange();
  range.selectNodeContents(message);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  if (document.execCommand && document.execCommand('copy')) {
    selection.removeAllRanges();
    return true;
  }
  return false;
}

async function copyQuestion(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Some browsers allow copying a selection even when clipboard access is denied.
    }
  }
  try {
    return copySelection();
  } catch {
    return false;
  }
}

telegram.addEventListener('click', async event => {
  event.preventDefault();
  const text = message.textContent;
  const copied = await copyQuestion(text);
  if (text !== message.textContent) return;

  if (copied) {
    noticeState = 'copied';
    renderNotice();
    window.location.assign(telegram.href);
  } else {
    noticeState = 'manual';
    renderNotice();
  }
});

snapshotUz();
document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});
document.querySelector('.questions').addEventListener('change', () => prepareQuestion(true));
window.addEventListener('pageshow', () => prepareQuestion(true));
setLang('uz');
