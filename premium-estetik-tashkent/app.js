'use strict';

const menu = document.querySelector('.menu');
const header = document.querySelector('.masthead');
const navigation = document.querySelector('#navigation');

const UI_TEXT = {
  uz: {
    menuOpen: 'Menyuni ochish',
    menuClose: 'Menyuni yopish',
    copied: 'Matn nusxalandi',
    selected: "Matn belgilandi. Uni qo'lda nusxalang",
  },
  ru: {
    menuOpen: 'Открыть меню',
    menuClose: 'Закрыть меню',
    copied: 'Текст скопирован',
    selected: 'Текст выделен. Скопируйте его вручную',
  },
};

let currentLang = 'uz';
let activeBookLink = null;
let copyState = 'default';

const booking = document.querySelector('#booking');
const message = booking.querySelector('#message');
const copy = booking.querySelector('.copy');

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
document.querySelectorAll('[data-ru-content]').forEach(el => {
  el.dataset.uzContent = el.getAttribute('content') || '';
});
document.querySelectorAll('[data-ru-book]').forEach(el => {
  el.dataset.uzBook = el.dataset.book || '';
});

const defaultMsg = {
  uz: message.dataset.uz || message.textContent,
  ru: message.dataset.ru || message.textContent,
};
const copyLabel = {
  uz: copy.dataset.uz || copy.textContent,
  ru: copy.dataset.ru || copy.textContent,
};

function getBookingText(link) {
  if (link) {
    const val = currentLang === 'ru' ? link.dataset.ruBook : link.dataset.uzBook;
    if (val) return val;
  }
  return defaultMsg[currentLang];
}

function renderCopyLabel() {
  copy.textContent = copyState === 'default' ? copyLabel[currentLang] : UI_TEXT[currentLang][copyState];
}

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? UI_TEXT[currentLang].menuClose : UI_TEXT[currentLang].menuOpen);
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;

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
  document.querySelectorAll('[data-ru-content]').forEach(el => {
    el.setAttribute('content', currentLang === 'ru' ? el.dataset.ruContent : el.dataset.uzContent);
  });

  const titleEl = document.querySelector('title');
  if (titleEl && titleEl.dataset.ru) {
    document.title = currentLang === 'ru' ? titleEl.dataset.ru : titleEl.dataset.uz;
  }

  message.textContent = getBookingText(activeBookLink);
  renderCopyLabel();
  setMenu(menu.getAttribute('aria-expanded') === 'true');
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

menu.hidden = false;
setLang('uz');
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

function selectMessage() {
  const range = document.createRange();
  range.selectNodeContents(message);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  copyState = 'selected';
  renderCopyLabel();
}

function copyDraftText(showFeedback) {
  const text = message.textContent;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(text).then(() => {
      if (showFeedback) {
        copyState = 'copied';
        renderCopyLabel();
      }
    }, () => {
      if (showFeedback) selectMessage();
    });
    return;
  }
  if (showFeedback) {
    selectMessage();
    return;
  }
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  try { document.execCommand('copy'); } catch {}
  field.remove();
}

document.querySelectorAll('[data-copy-draft]').forEach(link => {
  link.addEventListener('click', () => {
    copyDraftText(booking.contains(link));
  });
});

if (typeof booking.showModal === 'function') {
  document.querySelectorAll('[data-book]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      activeBookLink = link;
      message.textContent = getBookingText(link);
      copyState = 'default';
      renderCopyLabel();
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

  copy.addEventListener('click', () => copyDraftText(true));
}
