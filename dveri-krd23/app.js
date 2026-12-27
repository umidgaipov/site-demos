'use strict';

const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));

const menu = one('.menu');
const header = one('.mast');
const menuOpen = () => menu.getAttribute('aria-expanded') === 'true';
const setMenu = open => menu.setAttribute('aria-expanded', String(open));

menu.addEventListener('click', () => setMenu(!menuOpen()));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuOpen()) {
    setMenu(false);
    menu.focus();
  }
});
window.matchMedia('(max-width: 700px)').addEventListener('change', () => setMenu(false));

const hero = one('.hero');
const frames = all('.frame');
const scenes = all('.scene');
const gallery = one('#gallery');
const picture = one('#full');
const serial = index => String(index + 1).padStart(2, '0');
let current = 0;

function showScene(index) {
  current = (index + frames.length) % frames.length;
  hero.dataset.photo = frames[current].dataset.photo;
  scenes.forEach((button, i) => {
    const active = i === current;
    button.setAttribute('aria-pressed', String(active));
    frames[i].classList.toggle('active', active);
    frames[i].setAttribute('aria-hidden', String(!active));
  });

  const { detail, caption } = scenes[current].dataset;
  one('#material').textContent = detail;
  if (gallery.open) {
    picture.src = frames[current].src;
    picture.alt = frames[current].alt;
    one('#counter').textContent = serial(current) + ' / ' + serial(frames.length - 1);
    one('#caption').textContent = caption + ' · ' + detail;
  } else {
    one('#announce').textContent = caption;
  }
}

scenes.forEach((button, i) => button.addEventListener('click', () => showScene(i)));
all('[data-step]').forEach(button => {
  button.addEventListener('click', () => showScene(current + Number(button.dataset.step)));
});

function openGallery() {
  gallery.showModal();
  showScene(current);
}

one('.point').addEventListener('click', openGallery);
one('.view').addEventListener('click', openGallery);
one('.close').addEventListener('click', () => gallery.close());

function arrowKeys(event) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showScene(current + (event.key === 'ArrowLeft' ? -1 : 1));
    if (scenes.includes(event.target)) scenes[current].focus();
  }
}

hero.addEventListener('keydown', arrowKeys);
gallery.addEventListener('keydown', arrowKeys);

function enableSwipe(area) {
  let start;
  area.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  area.addEventListener('touchcancel', () => { start = null; });
  area.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      showScene(current + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });
}

enableSwipe(hero);
enableSwipe(picture);

const form = one('#options');
const extras = all('.extras input');
const note = one('#note');
const message = one('#message');
const feedback = one('#feedback');
const waButton = one('#wa-request');
const products = all('.item').map(row => {
  const [minus, plus] = row.querySelectorAll('button');
  return {
    key: row.dataset.productKey,
    name: row.dataset.product,
    count: 0,
    reference: '',
    output: row.querySelector('output'),
    minus,
    plus,
  };
});

function openingLabel(count) {
  if (count % 100 >= 11 && count % 100 <= 14) return 'проёмов';
  if (count % 10 === 1) return 'проём';
  return [2, 3, 4].includes(count % 10) ? 'проёма' : 'проёмов';
}

function renderRequest() {
  const lines = [];
  products.forEach(({ name, count, reference, output, minus, plus }) => {
    output.value = String(count);
    minus.disabled = count === 0;
    plus.disabled = count === 99;
    if (count) {
      lines.push(name + ' — ' + count + ' ' + openingLabel(count) + '.');
      if (reference) lines.push('Ориентир по отделке — ' + reference + '.');
    }
  });
  const services = extras.filter(input => input.checked).map(input => input.value);
  if (services.length) lines.push(services.join(', '));

  const text = ['Здравствуйте!', lines.length
    ? 'Прошу помочь с подбором и расчётом (Новая Адыгея / Краснодар).\n' + lines.join('\n')
    : 'Нужна консультация по дверям и перегородкам (Новая Адыгея / Краснодар).'];
  if (note.value.trim()) text.push(note.value.trim());
  const request = text.join('\n\n').replace(/[\uD800-\uDFFF]/gu, '\uFFFD');
  message.textContent = request;
  feedback.textContent = '';
}

products.forEach(product => {
  product.minus.addEventListener('click', () => {
    product.count = Math.max(0, product.count - 1);
    if (!product.count) product.reference = '';
    renderRequest();
  });
  product.plus.addEventListener('click', () => {
    product.count = Math.min(99, product.count + 1);
    renderRequest();
  });
});

form.addEventListener('input', renderRequest);
form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('reset', event => {
  event.preventDefault();
  products.forEach(product => {
    product.count = 0;
    product.reference = '';
  });
  extras.forEach(input => { input.checked = false; });
  note.value = '';
  renderRequest();
});

function includeProduct(key, reference) {
  const product = products.find(item => item.key === key);
  if (product) {
    product.count = Math.max(1, product.count);
    if (reference) product.reference = reference;
  } else {
    extras[0].checked = true;
  }
  renderRequest();
}

one('#start').addEventListener('click', () => includeProduct(scenes[current].dataset.productKey));
one('#choose').addEventListener('click', () => {
  gallery.close();
  includeProduct(scenes[current].dataset.productKey, scenes[current].dataset.detail.toLowerCase());
});

const details = all('.guide details');
details.forEach((panel, index) => {
  panel.addEventListener('toggle', () => {
    if (!panel.open) return;
    details.forEach(other => {
      if (other !== panel) other.open = false;
    });
    one('.crop').dataset.crop = panel.dataset.crop;
    one('#detail-image').src = panel.dataset.image;
    one('#detail-name').textContent = serial(index) + '  /  ' + panel.dataset.label;
  });
  panel.querySelector('a').addEventListener('click', () => includeProduct(panel.dataset.productKey));
});

function copyManually(okMessage, fallbackMessage) {
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(message);
  selection.removeAllRanges();
  selection.addRange(range);
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    // Keep the selection available when the clipboard is blocked.
  }
  if (copied) selection.removeAllRanges();
  feedback.textContent = copied ? okMessage : fallbackMessage;
}

function copyRequest(okMessage, fallbackMessage) {
  const request = message.textContent;
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(request).then(
      () => { if (request === message.textContent) feedback.textContent = okMessage; },
      () => { if (request === message.textContent) copyManually(okMessage, fallbackMessage); }
    );
    return;
  }
  copyManually(okMessage, fallbackMessage);
}

one('#copy-request').addEventListener('click', () => {
  copyRequest('Заявка скопирована', 'Текст выделен. Нажмите «Копировать» или Ctrl+C.');
});

waButton.addEventListener('click', () => {
  // Keep the clean WhatsApp Business short-link without query params.
  copyRequest(
    'Заявка скопирована — вставьте её в чат WhatsApp.',
    'Текст выделен — скопируйте (Ctrl+C) и вставьте в чат WhatsApp.'
  );
});

renderRequest();
