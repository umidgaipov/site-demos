'use strict';

const model = document.querySelector('.model');
const assemble = document.querySelector('.assemble');
const draft = document.querySelector('#draft');
const hint = document.querySelector('#hint');
const metaDesc = document.querySelector('meta[name="description"]');

const metaText = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.getAttribute('content') : ''
  },
  ru: {
    title: 'Ortodontiya — ортодонтия в Ташкенте',
    desc: 'Стоматологическая клиника Ortodontiya в Ташкенте. Рассмотрите устройство брекетов и свяжитесь с клиникой по поводу консультации.'
  }
};

const i18n = {
  uz: {
    separatedLabel: model.getAttribute('aria-label'),
    assembledLabel: "Yig'ilgan breket. Yoy olcha rangli halqa ostidagi qulf ariqchasidan o'tadi.",
    assembleText: "Breketni yig'ish",
    disassembleText: 'Breketni ajratish',
    defaultDraft: draft.value,
    instruction: "O'tish paytida matn nusxalanadi. Uni chatga joylang va yuboring.",
    emptyHint: "Chatni ochib, o'sha yerda yozishingiz mumkin.",
    copied: 'Matn nusxalandi. Uni chatga joylang va yuboring.',
    copyFail: "Avtomatik nusxalab bo'lmadi. Xabarni belgilab, qo'lda nusxalang."
  },
  ru: {
    separatedLabel: 'Схема из трёх деталей. Слева замок брекета, посередине дуга, справа эластичное кольцо.',
    assembledLabel: 'Собранный брекет. Дуга проходит через паз замка под вишнёвым кольцом.',
    assembleText: 'Собрать брекет',
    disassembleText: 'Разобрать брекет',
    defaultDraft: 'Здравствуйте! Хочу записаться на консультацию к ортодонту. Когда можно прийти?',
    instruction: 'При переходе текст скопируется. Вставьте его в чат и отправьте.',
    emptyHint: 'Можно открыть чат и написать там.',
    copied: 'Текст скопирован. Вставьте его в чат и отправьте.',
    copyFail: 'Не удалось скопировать автоматически. Выделите сообщение и скопируйте его вручную.'
  }
};

let currentLang = 'uz';

document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });

function syncModelState() {
  const joined = model.classList.contains('assembled');
  const t = i18n[currentLang];
  assemble.querySelector('span').textContent = joined ? t.disassembleText : t.assembleText;
  model.setAttribute('aria-label', joined ? t.assembledLabel : t.separatedLabel);
}

function setLang(lang) {
  const prevLang = currentLang;
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = metaText[currentLang].title;
  if (metaDesc) metaDesc.setAttribute('content', metaText[currentLang].desc);
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  if (!draft.value.trim() || draft.value.trim() === i18n[prevLang].defaultDraft) {
    draft.value = i18n[currentLang].defaultDraft;
  }
  syncModelState();
  hint.textContent = draft.value.trim() ? i18n[currentLang].instruction : i18n[currentLang].emptyHint;
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

assemble.hidden = false;
assemble.addEventListener('click', () => {
  model.classList.toggle('assembled');
  syncModelState();
});

hint.textContent = i18n[currentLang].instruction;

draft.addEventListener('input', () => {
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
  hint.textContent = copied ? i18n[currentLang].copied : i18n[currentLang].copyFail;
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
