'use strict';

const menu = document.querySelector('.menu');
const header = document.querySelector('.masthead');
const navigation = document.querySelector('#navigation');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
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
const defaultText = message.textContent;
const copyLabel = copy.textContent;

if (typeof booking.showModal === 'function') {
  document.querySelectorAll('[data-book]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      message.textContent = link.dataset.book || defaultText;
      copy.textContent = copyLabel;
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
    copy.textContent = 'Текст выделен. Скопируйте его вручную';
  }

  function copyMessage(onFail) {
    if (!navigator.clipboard) {
      onFail();
      return;
    }
    navigator.clipboard.writeText(message.textContent).then(() => {
      copy.textContent = 'Текст скопирован';
    }, onFail);
  }

  copy.addEventListener('click', () => copyMessage(selectMessage));

  // Instagram has no prefilled messages: copy the draft and let the clean link open.
  document.querySelectorAll('[data-instagram]').forEach(link => {
    link.addEventListener('click', () => {
      if (!booking.open) {
        message.textContent = defaultText;
        copy.textContent = copyLabel;
      }
      copyMessage(() => {
        if (!booking.open) booking.showModal();
        selectMessage();
      });
    });
  });
}
