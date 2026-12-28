'use strict';

const requests = {
  frames: 'Хочу подобрать оправу и очки.',
  contacts: 'Хочу подобрать контактные линзы.',
  sun: 'Хочу подобрать солнцезащитные очки.',
  vision: 'Хочу проверить зрение и подобрать линзы по рецепту.',
};

function buildRequest({ service, prescription, wish, time }) {
  const lines = ['Здравствуйте! ' + requests[service]];
  if (prescription === 'ready') lines.push('У меня есть рецепт.');
  if (prescription === 'help') lines.push('Мне нужна помощь с подбором.');
  if (wish.trim()) lines.push('Пожелания: ' + wish.trim());
  if (time.trim()) lines.push('Мне удобно прийти: ' + time.trim());
  lines.push('Подскажите, пожалуйста, когда можно записаться?');
  const text = lines.join('\n');
  return { text, telegram: 'https://t.me/Optika_kamila?text=' + encodeURIComponent(text) };
}

async function copyText(text, clipboard, doc) {
  try {
    if (clipboard && clipboard.writeText) {
      await clipboard.writeText(text);
      return true;
    }
  } catch {
    // A browser can deny clipboard permission but still allow copying a selection.
  }
  const previous = doc.activeElement;
  const field = doc.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  doc.body.append(field);
  try {
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, text.length);
    return doc.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    if (previous) previous.focus({ preventScroll: true });
  }
}

function setupRequest() {
  const form = document.querySelector('#selection');
  const preview = document.querySelector('#message');
  const telegram = document.querySelector('#telegram');
  const notice = document.querySelector('#notice');
  const wish = form.elements.wish;
  const prompts = {
    frames: 'Например, ищу лёгкую оправу с тонкими дужками',
    contacts: 'Например, хочу попробовать однодневные линзы',
    sun: 'Например, ищу очки для вождения',
    vision: 'Например, нужны очки для чтения',
  };
  let clearNotice;
  let redirect;

  function update() {
    const data = Object.fromEntries(new FormData(form));
    const result = buildRequest(data);
    preview.textContent = result.text;
    telegram.href = result.telegram;
    wish.placeholder = prompts[data.service];
  }

  function inform(text, duration = 3600) {
    clearTimeout(clearNotice);
    notice.textContent = text;
    clearNotice = setTimeout(() => { notice.textContent = ''; }, duration);
  }

  async function copy(instagram) {
    const ok = await copyText(preview.textContent, navigator.clipboard, document);
    if (ok) {
      inform(instagram ? 'Текст скопирован. Вставьте его в Директ Instagram.' : 'Сообщение скопировано');
      if (instagram) {
        clearTimeout(redirect);
        redirect = setTimeout(() => window.location.assign(instagram), 1550);
      }
      return;
    }
    preview.focus({ preventScroll: true });
    preview.scrollIntoView({ block: 'center' });
    const range = document.createRange();
    range.selectNodeContents(preview);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    inform('Текст выделен. Скопируйте его вручную.' + (instagram ? ' Затем вставьте в Директ.' : ''), 12000);
    if (instagram) {
      const link = document.createElement('a');
      link.href = instagram;
      link.textContent = 'Открыть Instagram ↗';
      notice.append(link);
    }
  }

  form.addEventListener('input', update);
  form.addEventListener('submit', event => event.preventDefault());
  document.querySelector('#copy-message').addEventListener('click', () => copy());
  document.querySelectorAll('[data-instagram]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      copy(link.href);
    });
  });
  window.addEventListener('pageshow', update);
  update();
}

// Project the source point into the visible image for both cover and contain.
function imageBox(width, height, sourceWidth, sourceHeight, contain, position) {
  const scale = (contain ? Math.min : Math.max)(width / sourceWidth, height / sourceHeight);
  const w = sourceWidth * scale;
  const h = sourceHeight * scale;
  return { w, h, x: (width - w) * position, y: (height - h) / 2 };
}

function setupGallery() {
  const gallery = document.querySelector('.gallery');
  const home = gallery.parentElement;
  const photos = gallery.querySelector('.photos');
  const images = Array.from(photos.querySelectorAll('img'));
  const zoom = photos.querySelector('.zoom');
  const lens = photos.querySelector('.lens');
  const viewer = document.querySelector('#viewer');
  const caption = document.querySelector('#caption');
  const targets = [[.49, .565], [.66, .54]];
  let index = 0;
  let box;
  let start;
  let zoomed = false;
  let opener;

  function placeLens(x, y) {
    const factor = 2.25;
    const radius = lens.clientWidth / 2;
    const px = Math.min(box.x + box.w, Math.max(box.x, x));
    const py = Math.min(box.y + box.h, Math.max(box.y, y));
    lens.style.left = px + 'px';
    lens.style.top = py + 'px';
    lens.style.backgroundPosition = (radius - (px - box.x) * factor) + 'px ' +
      (radius - (py - box.y) * factor) + 'px';
    lens.style.backgroundSize = (box.w * factor) + 'px ' + (box.h * factor) + 'px';
  }

  function layout() {
    const img = images[index];
    const style = getComputedStyle(img);
    const position = parseFloat(style.objectPosition) / 100;
    box = imageBox(photos.clientWidth, photos.clientHeight, Number(img.getAttribute('width')), Number(img.getAttribute('height')),
      style.objectFit === 'contain', position);
    const x = box.x + targets[index][0] * box.w;
    const y = box.y + targets[index][1] * box.h;
    zoom.style.setProperty('--x', x + 'px');
    zoom.style.setProperty('--y', y + 'px');
    if (zoomed) {
      lens.style.backgroundImage = 'url("' + img.src + '")';
      placeLens(x, y);
    }
  }

  function setZoom(enabled) {
    zoomed = enabled;
    photos.classList.toggle('zooming', enabled);
    zoom.setAttribute('aria-pressed', String(enabled));
    zoom.title = enabled ? 'Убрать лупу' : 'Увеличить детали';
    zoom.setAttribute('aria-label', zoom.title);
    layout();
  }

  function show(number) {
    index = (number + images.length) % images.length;
    images.forEach((img, i) => {
      img.classList.toggle('active', i === index);
      img.setAttribute('aria-hidden', String(i !== index));
    });
    gallery.classList.toggle('second', index === 1);
    gallery.querySelector('.counter b').textContent = String(index + 1).padStart(2, '0');
    caption.textContent = (index + 1) + ' из ' + images.length + '. ' + images[index].alt;
    setZoom(false);
  }

  zoom.addEventListener('click', () => setZoom(!zoomed));
  gallery.querySelector('.next').addEventListener('click', () => show(index + 1));
  gallery.querySelector('.prev').addEventListener('click', () => show(index - 1));
  photos.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
    photos.setPointerCapture(event.pointerId);
  });
  photos.addEventListener('pointermove', event => {
    if (!zoomed || !event.isPrimary || event.target.closest('button')) return;
    const rect = photos.getBoundingClientRect();
    placeLens(event.clientX - rect.left, event.clientY - rect.top);
  });
  photos.addEventListener('pointercancel', () => { start = null; });
  photos.addEventListener('pointerup', event => {
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (zoomed) {
      if (Math.hypot(dx, dy) < 8) setZoom(false);
    } else if (Math.abs(dx) > 42 && Math.abs(dx) > 1.4 * Math.abs(dy)) {
      show(index + (dx < 0 ? 1 : -1));
    }
  });

  document.querySelectorAll('[data-open]').forEach(button => {
    button.addEventListener('click', () => {
      opener = button;
      viewer.append(gallery);
      viewer.showModal();
      show(button.dataset.open ? Number(button.dataset.open) : index);
    });
  });
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    home.append(gallery);
    setZoom(false);
    const trigger = opener.getClientRects().length ? opener : document.querySelector('.menu');
    trigger.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', event => {
    if (!viewer.open && !gallery.contains(document.activeElement)) return;
    if (event.key === 'ArrowRight') show(index + 1);
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'Escape' && zoomed) {
      event.preventDefault();
      setZoom(false);
    }
  });
  new ResizeObserver(layout).observe(photos);
  show(0);
}

function setupMenu() {
  const menu = document.querySelector('.menu');
  const navigation = document.querySelector('nav');
  function toggle(open) {
    navigation.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => toggle(!navigation.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggle(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) {
      toggle(false);
      menu.focus();
    }
  });
}

if (typeof document !== 'undefined') {
  setupMenu();
  setupRequest();
  setupGallery();
}
if (typeof module !== 'undefined') {
  module.exports = { buildRequest, copyText, imageBox };
}
