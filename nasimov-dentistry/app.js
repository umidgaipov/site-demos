'use strict';

const menu = document.querySelector('.menu');
const header = document.querySelector('.masthead');
const navigation = document.querySelector('#navigation');
const metaDesc = document.querySelector('meta[name="description"]');

const META = {
  uz: {
    title: "Nasimov stomatologiyasi (Bodomzor) — Toshkentdagi stomatologiya",
    desc: "Toshkentdagi Nasimov stomatologiyasi (Bodomzor). Klinika bilan telefon, Telegram, WhatsApp yoki Instagram orqali bog'laning. Manzil va yo'nalish Yandex Xaritalarda."
  },
  ru: {
    title: "Стоматология Насимова Бадамзар — стоматология в Ташкенте",
    desc: "Стоматология Насимова Бадамзар в Ташкенте. Свяжитесь с клиникой по телефону, в Telegram, WhatsApp или Instagram. Адрес и маршрут на Яндекс Картах."
  }
};

const I18N = {
  uz: {
    menuOpen: "Menyuni ochish",
    menuClose: "Menyuni yopish",
    defaultDraft: "Assalomu alaykum! Nasimov stomatologiyasi (Bodomzor) qabuliga yozilmoqchiman. Qaysi vaqt bo'sh?",
    copyLabel: "Matnni nusxalash",
    copied: "Matn nusxalandi",
    selectManual: "Matn belgilandi. Uni qo'lda nusxalang"
  },
  ru: {
    menuOpen: "Открыть меню",
    menuClose: "Закрыть меню",
    defaultDraft: "Здравствуйте! Хочу записаться на приём в клинику «Стоматология Насимова Бадамзар». Подскажите, какое время свободно?",
    copyLabel: "Скопировать текст",
    copied: "Текст скопирован",
    selectManual: "Текст выделен. Скопируйте его вручную"
  }
};

let currentLang = 'uz';
let activeBookLink = null;
let copyState = 'idle';

for (const el of document.querySelectorAll('[data-ru]')) {
  el.dataset.uz = el.textContent;
}
for (const el of document.querySelectorAll('[data-ru-html]')) {
  el.dataset.uzHtml = el.innerHTML;
}
for (const el of document.querySelectorAll('[data-ru-aria]')) {
  el.dataset.uzAria = el.getAttribute('aria-label') || '';
}
for (const el of document.querySelectorAll('[data-ru-alt]')) {
  el.dataset.uzAlt = el.getAttribute('alt') || '';
}

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? I18N[currentLang].menuClose : I18N[currentLang].menuOpen);
}

menu.hidden = false;
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', () => setMenu(false));
document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('.brand, .header-call')) setMenu(false);
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const booking = document.querySelector('#booking');
const message = booking.querySelector('#message');
const copy = booking.querySelector('.copy');

function renderDraft() {
  if (activeBookLink) {
    const text = currentLang === 'ru'
      ? (activeBookLink.dataset.bookRu || I18N.ru.defaultDraft)
      : (activeBookLink.dataset.book || I18N.uz.defaultDraft);
    message.textContent = text;
  } else {
    message.textContent = I18N[currentLang].defaultDraft;
  }
  if (copyState === 'copied') {
    copy.textContent = I18N[currentLang].copied;
  } else if (copyState === 'manual') {
    copy.textContent = I18N[currentLang].selectManual;
  } else {
    copy.textContent = I18N[currentLang].copyLabel;
  }
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = META[currentLang].title;
  if (metaDesc) metaDesc.setAttribute('content', META[currentLang].desc);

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
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });

  setMenu(menu.getAttribute('aria-expanded') === 'true');
  renderDraft();
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

if (typeof booking.showModal === 'function') {
  document.querySelectorAll('[data-book]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      activeBookLink = link;
      copyState = 'idle';
      renderDraft();
      booking.showModal();
    });
  });

  booking.querySelector('.close').addEventListener('click', () => booking.close());
  booking.addEventListener('click', event => {
    if (event.target !== booking) return;
    const box = booking.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) booking.close();
  });

  function selectMessage() {
    const range = document.createRange();
    range.selectNodeContents(message);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyState = 'manual';
    copy.textContent = I18N[currentLang].selectManual;
  }

  copy.addEventListener('click', () => {
    if (!navigator.clipboard) {
      selectMessage();
      return;
    }
    navigator.clipboard.writeText(message.textContent).then(() => {
      copyState = 'copied';
      copy.textContent = I18N[currentLang].copied;
    }, selectMessage);
  });
}

// Instagram не принимает готовый текст в ссылке: копируем заявку и открываем чистый адрес.
document.querySelectorAll('a[href*="instagram.com"]').forEach(link => {
  link.addEventListener('click', () => {
    const inDialog = booking.contains(link);
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(inDialog ? message.textContent : I18N[currentLang].defaultDraft).then(() => {
      if (inDialog) {
        copyState = 'copied';
        copy.textContent = I18N[currentLang].copied;
      }
    }, () => {});
  });
});

setLang('uz');
