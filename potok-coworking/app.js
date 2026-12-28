'use strict';

function buildRequest({ format, people, when, comment = '' }) {
  const lines = [
    'Здравствуйте! Хочу уточнить условия в «Потоке».',
    '',
    'Формат: ' + format,
    'Человек: ' + people,
    'Когда: ' + when
  ];
  if (comment.trim()) lines.push('Комментарий: ' + comment.trim());
  lines.push('', 'Подскажите, пожалуйста, есть ли свободные места и сколько это стоит?');

  const text = lines.join('\n');
  return { text, url: 'https://t.me/potokspace?text=' + encodeURIComponent(text) };
}

async function copyRequest(message, clipboard, doc) {
  const text = message.textContent;
  try {
    await clipboard.writeText(text);
    return true;
  } catch {
    // Keep the preview selected for manual copying if both clipboard APIs fail.
    if (message.textContent !== text) return false;
    const selection = doc.getSelection();
    if (!selection) return false;
    selection.removeAllRanges();
    selection.selectAllChildren(message);
    try {
      if (doc.execCommand('copy')) {
        selection.removeAllRanges();
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }
}

function mountRequest() {
  const form = document.querySelector('#choices');
  const message = document.querySelector('#message');
  const send = document.querySelector('#send');
  const status = document.querySelector('#copy-state');
  const copy = document.querySelector('#copy-button');

  function refresh() {
    const request = buildRequest(Object.fromEntries(new FormData(form)));
    message.textContent = request.text;
    send.href = request.url;
    status.textContent = '';
  }

  copy.addEventListener('click', async () => {
    const original = message.textContent;
    const copied = await copyRequest(message, navigator.clipboard, document);
    if (original === message.textContent) {
      status.textContent = copied ? 'Текст скопирован' : 'Скопируйте текст выше вручную.';
    }
  });
  form.addEventListener('input', refresh);
  window.addEventListener('pageshow', refresh);
  refresh();
}

function swipeStep(dx, dy) {
  return Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.4 ? -Math.sign(dx) : 0;
}

function mountGallery() {
  const host = document.querySelector('#space');
  const gallery = host.querySelector('.gallery');
  const scenes = [...gallery.querySelectorAll('.scene')];
  const zones = [...gallery.querySelectorAll('.zones button')];
  const counter = gallery.querySelector('.counter b');
  const note = gallery.querySelector('#note');
  const dialog = document.querySelector('dialog');
  const expand = gallery.querySelector('.expand');
  let current = 0;
  let activeSpot = null;
  let touchStart = null;

  function hideNote(restoreFocus = false) {
    if (!activeSpot) return;
    activeSpot.setAttribute('aria-expanded', 'false');
    note.hidden = true;
    if (restoreFocus) activeSpot.focus({ preventScroll: true });
    activeSpot = null;
  }

  function placeNote() {
    if (!activeSpot) return;
    const area = gallery.getBoundingClientRect();
    const point = activeSpot.getBoundingClientRect();
    const x = point.left + point.width / 2 - area.left;
    const y = point.top - area.top;
    const left = Math.min(area.width - note.offsetWidth - 12, x - note.offsetWidth / 2);
    const above = y - note.offsetHeight - 10;
    const top = above >= 12 ? above : y + point.height + 10;
    note.style.left = Math.max(12, left) + 'px';
    note.style.top = Math.max(12, Math.min(top, area.height - note.offsetHeight - 12)) + 'px';
  }

  function showZone(index) {
    hideNote();
    current = (index + scenes.length) % scenes.length;
    scenes.forEach((scene, i) => {
      scene.inert = i !== current;
      zones[i].setAttribute('aria-pressed', String(i === current));
    });
    counter.textContent = String(current + 1).padStart(2, '0');
  }

  zones.forEach((button, i) => button.addEventListener('click', () => showZone(i)));
  gallery.querySelectorAll('.arrows button').forEach((button, i) => {
    button.addEventListener('click', () => showZone(current + (i ? 1 : -1)));
  });
  gallery.querySelectorAll('.spot').forEach(button => {
    button.addEventListener('click', () => {
      const closed = activeSpot === button;
      hideNote();
      if (closed) return;
      activeSpot = button;
      button.setAttribute('aria-expanded', 'true');
      note.querySelector('strong').textContent = button.getAttribute('aria-label');
      note.querySelector('p').textContent = button.dataset.note;
      note.hidden = false;
      placeNote();
    });
  });
  note.querySelector('button').addEventListener('click', () => hideNote(true));
  document.addEventListener('click', event => {
    if (!event.target.closest('.spot, #note')) hideNote();
  });
  new ResizeObserver(placeNote).observe(gallery);

  gallery.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 && !event.target.closest('#note') ? event.touches[0] : null;
  }, { passive: true });
  gallery.addEventListener('touchcancel', () => { touchStart = null; });
  gallery.addEventListener('touchend', event => {
    if (!touchStart) return;
    const end = event.changedTouches[0];
    const step = swipeStep(end.clientX - touchStart.clientX, end.clientY - touchStart.clientY);
    touchStart = null;
    if (step) showZone(current + step);
  });

  gallery.addEventListener('keydown', event => {
    if (event.key === 'Escape' && activeSpot) {
      event.preventDefault();
      hideNote(true);
    }
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    showZone(current + (event.key === 'ArrowRight' ? 1 : -1));
    zones[current].focus({ preventScroll: true });
  });

  function setExpandButton(open) {
    expand.setAttribute('aria-label', open ? 'Закрыть просмотр' : 'Открыть на весь экран');
    expand.querySelector('use').setAttribute('href', open ? '#plus' : '#expand');
  }

  expand.addEventListener('click', () => {
    hideNote();
    if (dialog.open) {
      dialog.close();
      return;
    }
    host.style.height = gallery.offsetHeight + 'px';
    dialog.append(gallery);
    setExpandButton(true);
    dialog.showModal();
    expand.focus({ preventScroll: true });
  });
  dialog.addEventListener('close', () => {
    hideNote();
    host.append(gallery);
    host.style.height = '';
    setExpandButton(false);
    expand.focus({ preventScroll: true });
  });
}

function mountClock() {
  const time = document.querySelector('#time');
  const dial = document.querySelector('.clock');
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tashkent', hour: '2-digit', minute: '2-digit'
  });
  function tick() {
    const now = new Date();
    const local = format.format(now);
    time.textContent = local;
    time.dateTime = local;
    const hours = Number(local.slice(0, 2));
    const minutes = Number(local.slice(-2));
    dial.style.setProperty('--minutes', minutes * 6 + 'deg');
    dial.style.setProperty('--hours', hours * 30 + minutes / 2 + 'deg');
    setTimeout(tick, 60000 - now.getTime() % 60000);
  }
  tick();
}

if (typeof document !== 'undefined') {
  mountRequest();
  mountGallery();
  mountClock();
}

if (typeof module !== 'undefined') {
  module.exports = { buildRequest, copyRequest, swipeStep };
}
