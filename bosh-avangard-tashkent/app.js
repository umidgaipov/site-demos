'use strict';

const loadPanel = document.querySelector('.load');
const choices = [...loadPanel.querySelectorAll('button')];
const vehicle = document.querySelector('#vehicle');
const issue = document.querySelector('#issue');
const preview = document.querySelector('#message');
const whatsapp = document.querySelector('#wa');
const whatsappBase = whatsapp.href;
const hint = document.querySelector('.hint');
const manual = document.querySelector('#manual');

let currentLang = 'uz';
let copyState = 'idle'; // 'idle' | 'copied' | 'failed'

const PAGE_META = {
  uz: {
    title: "Toshkentda yuk mashinalari ta'miri — Bosh avangard",
    description: "Toshkentda yuk mashinalarini ta'mirlash. Bosh avangardga qo'ng'iroq qiling yoki nosozlikni yozib, qulay messenjerga yuboring."
  },
  ru: {
    title: 'Ремонт грузовиков в Ташкенте — Bosh avangard',
    description: 'Ремонт грузовых автомобилей в Ташкенте. Позвоните в Bosh avangard или опишите поломку и передайте заявку в удобный мессенджер.'
  }
};

const HINTS = {
  uz: {
    idle: "WhatsAppda matn chatda paydo bo'ladi. Telegram va Instagram uchun nusxalanadi — uni xabarga joylang.",
    copied: 'Ariza nusxalandi. Uni chatga joylab, «Yuborish» tugmasini bosing.',
    failed: "Avtomatik nusxalab bo'lmadi. Quyidagi matnni nusxalab, chatga joylang."
  },
  ru: {
    idle: 'В WhatsApp текст появится в чате. Для Telegram и Instagram он скопируется — вставьте его в сообщение.',
    copied: 'Заявка скопирована. Вставьте её в чат и нажмите «Отправить».',
    failed: 'Автоматическое копирование недоступно. Скопируйте текст ниже и вставьте его в чат.'
  }
};

const CONDITIONS = {
  uz: {
    empty: 'Muammo yuksiz holatda seziladi.',
    full: 'Muammo yuk bilan seziladi.',
    both: 'Muammo yuk bilan ham, yuksiz ham seziladi.'
  },
  ru: {
    empty: 'Проблема заметна без груза.',
    full: 'Проблема заметна с грузом.',
    both: 'Проблема заметна и с грузом, и без него.'
  }
};

function cacheUzTexts() {
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.dataset.uz = el.textContent;
  });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
    el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.dataset.uzAria = el.getAttribute('aria-label') || '';
  });
}

function updateHint() {
  hint.textContent = HINTS[currentLang][copyState];
}

function updateRequest(keepCopyState) {
  const selected = choices.find(button => button.getAttribute('aria-pressed') === 'true');
  const mode = selected ? selected.dataset.mode : '';
  loadPanel.dataset.load = mode;

  let lines;
  if (currentLang === 'ru') {
    lines = [
      'Здравствуйте! Хочу уточнить насчёт ремонта грузовика.',
      vehicle.value.trim() && 'Машина: ' + vehicle.value.trim(),
      issue.value.trim() && 'Что случилось: ' + issue.value.trim(),
      CONDITIONS.ru[mode],
      'Подскажите, когда можно показать вам машину?'
    ];
  } else {
    lines = [
      "Assalomu alaykum! Yuk mashinasi ta'miri bo'yicha aniqlashtirmoqchi edim.",
      vehicle.value.trim() && 'Mashina: ' + vehicle.value.trim(),
      issue.value.trim() && "Nima bo'ldi: " + issue.value.trim(),
      CONDITIONS.uz[mode],
      "Mashinani qachon ko'rsatsam bo'ladi?"
    ];
  }

  const text = lines.filter(Boolean).join('\n');
  preview.textContent = text;
  whatsapp.href = whatsappBase + '?text=' + encodeURIComponent(text);
  if (!keepCopyState) {
    copyState = 'idle';
    manual.hidden = true;
  }
  updateHint();
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  const meta = PAGE_META[currentLang];
  document.title = meta.title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', meta.description);

  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
    el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });

  if (!manual.hidden) manual.value = preview.textContent;
  updateRequest(true);
  if (!manual.hidden) manual.value = preview.textContent;
}

choices.forEach(button => {
  button.addEventListener('click', () => {
    const active = button.getAttribute('aria-pressed') === 'true';
    choices.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button && !active)));
    updateRequest(false);
  });
});

[vehicle, issue].forEach(field => field.addEventListener('input', () => updateRequest(false)));

function manualCopy(text) {
  manual.value = text;
  manual.hidden = false;
  manual.select();
  try {
    if (document.execCommand('copy')) {
      manual.hidden = true;
      return true;
    }
  } catch {
    // The selected text stays available when the browser blocks copying.
  }
  return false;
}

function copyRequest() {
  const text = preview.textContent;
  const done = () => {
    copyState = 'copied';
    updateHint();
  };
  const fallback = () => {
    if (manualCopy(text)) {
      done();
    } else {
      copyState = 'failed';
      updateHint();
    }
  };

  // Start copying in the click handler and let the original link open normally.
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, fallback);
  } else {
    fallback();
  }
}

document.querySelector('#tg').addEventListener('click', copyRequest);
document.querySelector('#ig').addEventListener('click', copyRequest);
window.addEventListener('pageshow', () => updateRequest(false));

cacheUzTexts();
document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});
updateRequest(false);
