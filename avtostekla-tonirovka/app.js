'use strict';

let currentLang = 'uz';

const i18n = {
  uz: {
    title: 'Avtooyna Tonirovka — Toshkent',
    description: "Toshkentda avtomobil tonirovkasi va avtooynalar. Tonirovkani suratda sinab ko'ring yoki avtomobilingiz uchun mos oynani tanlang.",
    tones: { light: 'Yengil', medium: "O'rtacha", deep: "To'q" },
    compareOff: 'Asl surat bilan solishtirish',
    compareOn: 'Qoraytirishni qaytarish',
    captionOrig: 'Asl surat',
    captionShade: tone => tone + ' qoraytirish',
    greeting: 'Assalomu alaykum!',
    vehicle: v => 'Avtomobilim — ' + v + '.',
    tintIntro: "Tonirovka bo'yicha murojaat qilyapman.",
    tintHelp: 'Qoraytirish darajasini tanlashda yordam bering.',
    tintShade: tone => tone + ' qoraytirish kerak.',
    glassIntro: pane => 'Menga ' + pane.toLowerCase() + ' kerak.',
    ending: 'Qanday variantlar borligini va narxini aytib bera olasizmi?'
  },
  ru: {
    title: 'Автостёкла Тонировка — Ташкент',
    description: 'Тонировка и автостёкла в Ташкенте. Примерьте тонировку на фото или подберите стекло для своей машины.',
    tones: { light: 'Лёгкое', medium: 'Умеренное', deep: 'Глубокое' },
    compareOff: 'Сравнить с исходным фото',
    compareOn: 'Вернуть затемнение',
    captionOrig: 'Исходное фото',
    captionShade: tone => tone + ' затемнение',
    greeting: 'Здравствуйте!',
    vehicle: v => 'Моя машина — ' + v + '.',
    tintIntro: 'Интересует тонировка.',
    tintHelp: 'Помогите выбрать затемнение.',
    tintShade: tone => 'Хочу ' + tone.toLowerCase() + ' затемнение.',
    glassIntro: pane => 'Интересует ' + pane.toLowerCase() + ' стекло.',
    ending: 'Подскажите, пожалуйста, какие есть варианты и сколько это стоит?'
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
const { service, shade, pane, car } = form.elements;
const message = form.querySelector('output');
const chats = ['telegram', 'whatsapp'].map(id => {
  const link = document.getElementById(id);
  return { link, base: link.href };
});

function compose() {
  const t = i18n[currentLang];
  const tint = service.value === 'tint';
  document.getElementById('shade-field').hidden = !tint;
  document.getElementById('pane-field').hidden = tint;
  const vehicle = car.value.trim();
  const parts = [t.greeting];
  if (vehicle) parts.push(t.vehicle(vehicle));
  if (tint) {
    parts.push(t.tintIntro);
    parts.push(shade.value === 'help' ? t.tintHelp : t.tintShade(t.tones[shade.value]));
  } else {
    parts.push(t.glassIntro(pane.selectedOptions[0].textContent));
  }
  parts.push(t.ending);
  message.textContent = parts.join(' ');
  for (const { link, base } of chats) {
    link.href = base + '?text=' + encodeURIComponent(message.textContent);
  }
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
    service.value = trigger.dataset.request;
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
