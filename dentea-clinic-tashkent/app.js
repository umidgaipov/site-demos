'use strict';

const i18n = {
  uz: {
    assemble: "Breketni yig'ish",
    disassemble: 'Breketni qismlarga ajratish',
    modelSeparated: "Uch qismdan iborat sxema. Chapda breket qulfi, o'rtada yoy, o'ngda elastik halqa.",
    modelAssembled: "Yig'ilgan breket. Yoy olcha rangli halqa ostidagi qulf tirqishidan o'tadi.",
    defaultDraft: "Assalomu alaykum! Ortodont konsultatsiyasiga yozilmoqchiman. Qachon kelish mumkin?",
    instruction: "O'tishda matn nusxalanadi. Uni chatga joylashtiring va yuboring.",
    emptyHint: "Chatni ochib, o'sha yerda yozishingiz mumkin.",
    copied: 'Matn nusxalandi. Uni chatga joylashtiring va yuboring.',
    copyFailed: "Avtomatik nusxalab bo'lmadi. Xabarni belgilab, qo'lda nusxalang."
  },
  ru: {
    assemble: 'Собрать брекет',
    disassemble: 'Разобрать брекет',
    modelSeparated: 'Схема из трёх деталей. Слева замок брекета, посередине дуга, справа эластичное кольцо.',
    modelAssembled: 'Собранный брекет. Дуга проходит через паз замка под вишнёвым кольцом.',
    defaultDraft: 'Здравствуйте! Хочу записаться на консультацию к ортодонту. Когда можно прийти?',
    instruction: 'При переходе текст скопируется. Вставьте его в чат и отправьте.',
    emptyHint: 'Можно открыть чат и написать там.',
    copied: 'Текст скопирован. Вставьте его в чат и отправьте.',
    copyFailed: 'Не удалось скопировать автоматически. Выделите сообщение и скопируйте его вручную.'
  }
};

const model = document.querySelector('.model');
const assemble = document.querySelector('.assemble');
const draft = document.querySelector('#draft');
const hint = document.querySelector('#hint');
const titleEl = document.querySelector('title');
const metaDesc = document.querySelector('meta[name="description"]');
const langBtns = document.querySelectorAll('[data-set-lang]');
const textNodes = document.querySelectorAll('[data-ru]');
const htmlNodes = document.querySelectorAll('[data-ru-html]');
const ariaNodes = document.querySelectorAll('[data-ru-aria]');

textNodes.forEach(el => { if (el.tagName !== 'TITLE') el.dataset.uz = el.textContent; });
htmlNodes.forEach(el => { el.dataset.uzHtml = el.innerHTML; });
ariaNodes.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
if (titleEl) titleEl.dataset.uz = titleEl.textContent;
if (metaDesc) metaDesc.dataset.uzContent = metaDesc.getAttribute('content') || '';

let currentLang = 'uz';
let draftEdited = false;

function updateModelState() {
  const joined = model.classList.contains('assembled');
  const t = i18n[currentLang];
  assemble.querySelector('span').textContent = joined ? t.disassemble : t.assemble;
  model.setAttribute('aria-label', joined ? t.modelAssembled : t.modelSeparated);
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  const t = i18n[currentLang];
  document.documentElement.lang = currentLang;
  if (titleEl) {
    document.title = currentLang === 'ru' ? (titleEl.dataset.ru || titleEl.dataset.uz) : titleEl.dataset.uz;
  }
  if (metaDesc) {
    metaDesc.setAttribute('content', currentLang === 'ru'
      ? (metaDesc.dataset.ruContent || metaDesc.dataset.uzContent)
      : metaDesc.dataset.uzContent);
  }
  textNodes.forEach(el => {
    if (el.tagName === 'TITLE') return;
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  htmlNodes.forEach(el => {
    el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  ariaNodes.forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  langBtns.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  updateModelState();
  if (!draftEdited) draft.value = t.defaultDraft;
  hint.textContent = draft.value.trim() ? t.instruction : t.emptyHint;
}

langBtns.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.setLang)));

assemble.hidden = false;
assemble.addEventListener('click', () => {
  model.classList.toggle('assembled');
  updateModelState();
});

draft.addEventListener('input', () => {
  draftEdited = true;
  hint.textContent = draft.value.trim() ? i18n[currentLang].instruction : i18n[currentLang].emptyHint;
});

function copySelection() {
  draft.focus({ preventScroll: true });
  draft.select();
  try {
    return document.execCommand('copy');
  } catch (error) {
    return false;
  }
}

function showResult(copied) {
  hint.textContent = copied ? i18n[currentLang].copied : i18n[currentLang].copyFailed;
}

document.querySelectorAll('.channels a').forEach(link => {
  link.addEventListener('click', () => {
    const message = draft.value.trim();
    if (!message) return;

    // Keep the original link activation so the browser can open the chat immediately.
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(message).then(
        () => showResult(true),
        () => showResult(copySelection())
      );
    } else {
      showResult(copySelection());
    }
  });
});

setLang('uz');
