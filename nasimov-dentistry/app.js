'use strict';

const menu = document.querySelector('.menu');
const drawer = document.querySelector('#drawer');
const booking = document.querySelector('#booking');
const direction = document.querySelector('#direction');
const preview = document.querySelector('#preview');
const action = document.querySelector('#continue');
const phone = document.querySelector('header .phone');
const channels = {
  tg: document.querySelector('.intro [href^="https://t.me/"]'),
  wa: document.querySelector('.intro [href^="https://wa.me/"]'),
  ig: document.querySelector('.intro [href^="https://www.instagram.com/"]'),
};

menu.addEventListener('click', () => {
  drawer.showModal();
  menu.setAttribute('aria-expanded', 'true');
});
drawer.addEventListener('close', () => menu.setAttribute('aria-expanded', 'false'));
drawer.querySelector('nav').addEventListener('click', event => {
  if (event.target.closest('a')) drawer.close();
});

// Native modal dialogs handle Escape and return focus to the opener.
for (const dialog of [drawer, booking]) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}

function updateBooking() {
  const channel = booking.querySelector('input:checked').value;
  const label = action.querySelector('span');
  if (channel === 'phone') {
    preview.textContent = 'Обсудите удобное время приёма по телефону ' + phone.textContent + '.';
    action.href = phone.href;
    action.removeAttribute('target');
    action.removeAttribute('rel');
    label.textContent = 'Позвонить в клинику';
    return;
  }

  const subject = direction.value
    ? 'Меня интересует направление «' + direction.selectedOptions[0].textContent + '».'
    : 'Помогите, пожалуйста, выбрать специалиста.';
  const message = 'Здравствуйте! Хочу записаться на приём в «Стоматологию Насимова». ' + subject + ' Когда можно прийти?';
  action.target = '_blank';
  action.rel = 'noopener noreferrer';

  if (channel === 'ig') {
    preview.textContent = 'Напишите в директ Instagram @nasimov.dentistry: «' + message + '»';
    action.href = channels.ig.href;
    label.textContent = 'Открыть Instagram';
    return;
  }

  preview.textContent = message;
  action.href = channels[channel].href + '?text=' + encodeURIComponent(message);
  label.textContent = channel === 'tg' ? 'Открыть Telegram' : 'Открыть WhatsApp';
}

booking.addEventListener('change', updateBooking);
for (const button of document.querySelectorAll('[data-book]')) {
  button.addEventListener('click', () => {
    if (drawer.open) drawer.close();
    direction.value = button.dataset.book;
    updateBooking();
    booking.showModal();
  });
}

const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
function selectTab(current) {
  for (const tab of tabs) {
    const selected = tab === current;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => {
    selectTab(tab);
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    if (panel.getBoundingClientRect().bottom > window.innerHeight) {
      panel.scrollIntoView({ block: 'nearest' });
    }
  });
  tab.addEventListener('keydown', event => {
    const keys = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: tabs.length - 1 };
    if (!Object.prototype.hasOwnProperty.call(keys, event.key)) return;
    event.preventDefault();
    const next = tabs[(keys[event.key] + tabs.length) % tabs.length];
    selectTab(next);
    next.focus();
  });
});

const gallery = document.querySelector('.gallery');
const slides = Array.from(gallery.querySelectorAll('.slide'));
const counter = gallery.querySelector('.counter');
const description = gallery.querySelector('[role="status"]');
let slideIndex = 0;

function moveSlide(step) {
  slideIndex = (slideIndex + step + slides.length) % slides.length;
  slides.forEach((slide, index) => {
    slide.classList.toggle('active', index === slideIndex);
    slide.setAttribute('aria-hidden', String(index !== slideIndex));
  });
  const number = slideIndex + 1;
  counter.firstChild.nodeValue = String(number).padStart(2, '0') + ' ';
  counter.style.setProperty('--progress', (number * 100 / slides.length) + '%');
  description.textContent = number + ' из ' + slides.length + '. ' + slides[slideIndex].getAttribute('aria-label');
}

gallery.querySelector('.prev').addEventListener('click', () => moveSlide(-1));
gallery.querySelector('.next').addEventListener('click', () => moveSlide(1));
let touchStart = null;
gallery.addEventListener('touchstart', event => {
  touchStart = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
gallery.addEventListener('touchend', event => {
  if (!touchStart) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - touchStart.clientX;
  const dy = end.clientY - touchStart.clientY;
  touchStart = null;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) moveSlide(dx < 0 ? 1 : -1);
});

// Content stays visible even if the observer never fires.
if ('IntersectionObserver' in window && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('[data-reveal]').forEach(section => observer.observe(section));
}
