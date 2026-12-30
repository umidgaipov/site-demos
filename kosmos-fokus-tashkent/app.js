'use strict';

let currentLang = 'uz';

const i18n = {
  uz: {
    title: 'Kosmos Fokus — Toshkent',
    description: "Kosmos Fokus — Toshkentda avtooyna tonirovkasi. Qoraytirishni suratda sinab ko'ring va avtomobilingiz oynasini tanlang.",
    tones: { light: 'Yengil', medium: "O'rtacha", deep: "To'q" },
    compareOff: 'Asl surat bilan solishtirish',
    compareOn: 'Qoraytirishni qaytarish',
    captionOrig: 'Asl surat',
    captionShade: tone => tone + ' qoraytirish',
    greeting: 'Assalomu alaykum!',
    vehicle: v => 'Avtomobilim: ' + v + '.',
    intro: "Tonirovka qiziqtiryapti.",
    helpShade: 'Qoraytirish darajasini tanlashda yordam bering.',
    shade: tone => tone + ' qoraytirish kerak.',
    helpPane: 'Qaysi oynalarni qoraytirish yaxshiroq ekanini ayting.',
    pane: name => 'Oyna: ' + name.toLowerCase() + '.',
    ending: "Qanday variantlar borligini va narxini aytib bera olasizmi?",
    fallback: "Assalomu alaykum! Tonirovka narxini bilmoqchiman."
  },
  ru: {
    title: 'Космос Фокус — Ташкент',
    description: 'Космос Фокус — тонировка автостёкол в Ташкенте. Примерьте затемнение на фото и выберите стекло своей машины.',
    tones: { light: 'Лёгкое', medium: 'Умеренное', deep: 'Глубокое' },
    compareOff: 'Сравнить с исходным фото',
    compareOn: 'Вернуть затемнение',
    captionOrig: 'Исходное фото',
    captionShade: tone => tone + ' затемнение',
    greeting: 'Здравствуйте!',
    vehicle: v => 'Моя машина: ' + v + '.',
    intro: 'Интересует тонировка.',
    helpShade: 'Помогите выбрать затемнение.',
    shade: tone => 'Хочу ' + tone.toLowerCase() + ' затемнение.',
    helpPane: 'Подскажите, какие стёкла лучше затемнить.',
    pane: name => 'Стекло: ' + name.toLowerCase() + '.',
    ending: 'Подскажите, пожалуйста, какие есть варианты и сколько это стоит?',
    fallback: 'Здравствуйте! Хочу узнать стоимость тонировки.'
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

const metaDesc = document.querySelector('meta[name="description"]');
const nav = document.querySelector('#nav');
const menu = document.querySelector('.menu');

function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  showMenu(open);
  if (open) nav.querySelector('a').focus();
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) showMenu(false);
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});

const cabin = document.querySelector('.cabin');
const caption = cabin.querySelector('figcaption');
const compare = document.querySelector('.compare');
const tones = document.querySelectorAll('[data-tone]');

function showOriginal(original) {
  const t = i18n[currentLang];
  cabin.classList.toggle('original', original);
  compare.setAttribute('aria-pressed', String(original));
  compare.querySelector('span').textContent = original ? t.compareOn : t.compareOff;
  caption.textContent = original
    ? t.captionOrig
    : t.captionShade(t.tones[document.body.dataset.shade]);
}

function setShade(shade) {
  document.body.dataset.shade = shade;
  document.querySelector('[data-shade-label]').textContent = i18n[currentLang].tones[shade];
  for (const button of tones) {
    button.setAttribute('aria-pressed', String(button.dataset.tone === shade));
  }
  showOriginal(false);
}

for (const button of tones) {
  button.addEventListener('click', () => setShade(button.dataset.tone));
}
compare.addEventListener('click', () => showOriginal(!cabin.classList.contains('original')));

const dialog = document.querySelector('dialog');
const form = dialog.querySelector('form');
const { shade, pane, car } = form.elements;
const message = form.querySelector('output');

function draftText() {
  return message.textContent.trim() || i18n[currentLang].fallback;
}

function copyDraft() {
  navigator.clipboard?.writeText(draftText()).catch(() => {});
}

for (const link of document.querySelectorAll('a[href^="https://t.me/"], a[href^="https://www.instagram.com/"]')) {
  link.addEventListener('click', copyDraft);
}

function compose() {
  const t = i18n[currentLang];
  const vehicle = car.value.trim();
  const parts = [t.greeting];
  if (vehicle) parts.push(t.vehicle(vehicle));
  parts.push(t.intro);
  parts.push(shade.value === 'help' ? t.helpShade : t.shade(t.tones[shade.value]));
  parts.push(pane.value === 'help' ? t.helpPane : t.pane(pane.selectedOptions[0].textContent));
  parts.push(t.ending);
  message.textContent = parts.join(' ');
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = i18n[currentLang].title;
  if (metaDesc) metaDesc.setAttribute('content', i18n[currentLang].description);

  document.querySelectorAll('[data-set-lang]').forEach(btn => {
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

  document.querySelector('[data-shade-label]').textContent = i18n[currentLang].tones[document.body.dataset.shade];
  showOriginal(cabin.classList.contains('original'));
  compose();
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

for (const trigger of document.querySelectorAll('[data-request]')) {
  trigger.addEventListener('click', event => {
    if (typeof dialog.showModal !== 'function') return;
    event.preventDefault();
    if (trigger.dataset.pane) pane.value = trigger.dataset.pane;
    shade.value = document.body.dataset.shade;
    compose();
    dialog.showModal();
  });
}

form.addEventListener('input', event => {
  if (event.target === shade && shade.value !== 'help') setShade(shade.value);
  compose();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (event.submitter?.classList.contains('close')) dialog.close();
});
car.addEventListener('keydown', event => {
  if (event.key === 'Enter') event.preventDefault();
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

setLang('uz');
