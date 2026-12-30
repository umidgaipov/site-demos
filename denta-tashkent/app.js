'use strict';

let currentLang = 'uz';

const i18n = {
  uz: {
    menuOpen: 'Menyuni ochish',
    menuClose: 'Menyuni yopish',
    copyIdle: 'Matnni nusxalash',
    copyDone: 'Matn nusxalandi',
    copySelected: "Matn belgilandi. Uni qo'lda nusxalang",
  },
  ru: {
    menuOpen: 'Открыть меню',
    menuClose: 'Закрыть меню',
    copyIdle: 'Скопировать текст',
    copyDone: 'Текст скопирован',
    copySelected: 'Текст выделен. Скопируйте его вручную',
  },
};

const titleEl = document.querySelector('title');
const metaDesc = document.querySelector('meta[name="description"]');
const uzTitle = document.title;
const ruTitle = titleEl ? titleEl.dataset.ru || uzTitle : uzTitle;
const uzDesc = metaDesc ? metaDesc.content : '';
const ruDesc = metaDesc ? metaDesc.dataset.ru || uzDesc : uzDesc;

document.querySelectorAll('body [data-ru]').forEach(el => {
  el.dataset.uz = el.textContent;
});
document.querySelectorAll('body [data-ru-html]').forEach(el => {
  el.dataset.uzHtml = el.innerHTML;
});
document.querySelectorAll('body [data-ru-placeholder]').forEach(el => {
  el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
});
document.querySelectorAll('body [data-ru-aria]').forEach(el => {
  el.dataset.uzAria = el.getAttribute('aria-label') || '';
});
document.querySelectorAll('body [data-ru-title]').forEach(el => {
  el.dataset.uzTitle = el.getAttribute('title') || '';
});
document.querySelectorAll('body [data-ru-alt]').forEach(el => {
  el.dataset.uzAlt = el.getAttribute('alt') || '';
});
document.querySelectorAll('body [data-ru-book]').forEach(el => {
  el.dataset.uzBook = el.dataset.book || '';
});

const menu = document.querySelector('.menu');
const header = document.querySelector('.masthead');
const navigation = document.querySelector('#navigation');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  const labels = i18n[currentLang];
  menu.setAttribute('aria-label', open ? labels.menuClose : labels.menuOpen);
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
const waLinks = booking.querySelectorAll('a[data-wa]');
waLinks.forEach(link => {
  link.dataset.waBase = link.getAttribute('href').split('?')[0];
});
let activeBookLink = null;
let copyState = 'idle';

function getDefaultText() {
  return currentLang === 'ru' ? (message.dataset.ru || '') : (message.dataset.uz || '');
}

function getDraftText(link) {
  if (!link) return getDefaultText();
  const key = currentLang === 'ru' ? 'ruBook' : 'uzBook';
  return link.dataset[key] || getDefaultText();
}

function syncWhatsappLinks(text) {
  waLinks.forEach(link => {
    const base = link.dataset.waBase;
    if (base && !base.includes('/message/')) {
      link.setAttribute('href', `${base}?text=${encodeURIComponent(text)}`);
    }
  });
}

function renderCopyButton() {
  const labels = i18n[currentLang];
  copy.textContent = copyState === 'copied' ? labels.copyDone
    : copyState === 'selected' ? labels.copySelected
    : labels.copyIdle;
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = currentLang === 'ru' ? ruTitle : uzTitle;
  if (metaDesc) metaDesc.content = currentLang === 'ru' ? ruDesc : uzDesc;

  document.querySelectorAll('.lang-btn[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });

  document.querySelectorAll('body [data-ru]').forEach(el => {
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('body [data-ru-html]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll('body [data-ru-placeholder]').forEach(el => {
    el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  document.querySelectorAll('body [data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('body [data-ru-title]').forEach(el => {
    el.setAttribute('title', currentLang === 'ru' ? el.dataset.ruTitle : el.dataset.uzTitle);
  });
  document.querySelectorAll('body [data-ru-alt]').forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });

  setMenu(menu.getAttribute('aria-expanded') === 'true');
  message.textContent = getDraftText(activeBookLink);
  syncWhatsappLinks(message.textContent);
  renderCopyButton();
}

document.querySelectorAll('.lang-btn[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

// Instagram не принимает черновик в ссылке: копируем текст и открываем чистый профиль.
document.querySelectorAll('[data-instagram]').forEach(link => {
  link.addEventListener('click', () => {
    if (!navigator.clipboard) return;
    const inDialog = booking.contains(link);
    navigator.clipboard.writeText(inDialog ? message.textContent : getDefaultText()).then(() => {
      if (inDialog) {
        copyState = 'copied';
        renderCopyButton();
      }
    }, () => {});
  });
});

if (typeof booking.showModal === 'function') {
  document.querySelectorAll('[data-book]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      activeBookLink = link;
      message.textContent = getDraftText(link);
      syncWhatsappLinks(message.textContent);
      copyState = 'idle';
      renderCopyButton();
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
    copyState = 'selected';
    renderCopyButton();
  }

  copy.addEventListener('click', () => {
    if (!navigator.clipboard) {
      selectMessage();
      return;
    }
    navigator.clipboard.writeText(message.textContent).then(() => {
      copyState = 'copied';
      renderCopyButton();
    }, selectMessage);
  });
}

setLang('uz');
