'use strict';

function buildMessage({ car, services, when, note }) {
  return [
    'Здравствуйте, Iwash! Хочу записаться на детейлинг.',
    'Автомобиль: ' + car,
    'Услуги: ' + (services.join(', ') || 'нужна консультация по выбору'),
    'Удобное время: ' + (when.trim() || 'по согласованию'),
    note.trim() && 'Комментарий: ' + note.trim(),
    'Подскажите, пожалуйста, стоимость и свободное время.'
  ].filter(Boolean).join('\n');
}

function telegramLink(message) {
  return 'https://t.me/iwash?text=' + encodeURIComponent(message);
}

function copySelection(text) {
  const field = document.createElement('textarea');
  const previous = document.activeElement;
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;inset:0 auto auto 0;opacity:0;pointer-events:none';
  document.body.append(field);
  try {
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, text.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    previous?.focus({ preventScroll: true });
  }
}

async function copyMessage(text, leavingPage = false) {
  // Copy during the click, before focus moves to the Instagram tab.
  if (leavingPage && copySelection(text)) return true;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return !leavingPage && copySelection(text);
  }
}

function initBooking() {
  const form = document.querySelector('#builder');
  const preview = document.querySelector('#message');
  const telegram = document.querySelector('#telegram');
  const toast = document.querySelector('#toast');
  let timer;
  let customized = false;

  function render() {
    const data = new FormData(form);
    preview.textContent = buildMessage({
      car: data.get('car'),
      services: data.getAll('service'),
      when: data.get('when'),
      note: data.get('note')
    });
    telegram.href = telegramLink(preview.textContent);
  }

  function notify(message) {
    clearTimeout(timer);
    toast.textContent = message;
    toast.classList.add('visible');
    timer = setTimeout(() => toast.classList.remove('visible'), 5200);
  }

  async function copy(forDirect) {
    const success = await copyMessage(preview.textContent, forDirect);
    if (success) {
      notify(forDirect ? 'Заявка скопирована. Вставьте её в директ @iwash_tashkent.' : 'Заявка скопирована');
    } else {
      preview.focus();
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      notify('Автокопирование недоступно. Скопируйте выделенный текст заявки вручную.');
    }
  }

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', event => {
    if (event.target.name === 'service') customized = true;
    render();
  });
  document.querySelectorAll('[data-service]').forEach(link => {
    link.addEventListener('click', () => {
      if (!customized) form.querySelector('#wash').checked = false;
      document.getElementById(link.dataset.service).checked = true;
      customized = true;
      render();
    });
  });
  document.querySelector('#copy-message').addEventListener('click', () => copy(false));
  document.querySelectorAll('[data-instagram]').forEach(link => {
    link.addEventListener('click', () => copy(true));
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearTimeout(timer);
    else if (toast.classList.contains('visible')) notify(toast.textContent);
  });
  window.addEventListener('pageshow', render);
  render();
}

function initGallery() {
  const stage = document.querySelector('#stage');
  const hero = document.querySelector('#gallery');
  const viewer = document.querySelector('#viewer');
  const photo = stage.querySelector('.photo');
  const images = [...photo.querySelectorAll('img')];
  const lens = photo.querySelector('.lens');
  const magnify = stage.querySelector('#magnify');
  const shots = [
    { caption: 'Общий план', x: .585, y: .515 },
    { caption: 'Капли на капоте', x: .555, y: .61 }
  ];
  let index = 0;
  let point = shots[index];
  let gesture = null;
  let frame = 0;

  function drawLens() {
    frame = 0;
    if (stage.classList.contains('no-lens')) return;
    const box = photo.getBoundingClientRect();
    const bounds = stage.getBoundingClientRect();
    const radius = lens.offsetWidth / 2;
    const margin = radius * 1.12;
    const left = !viewer.open && box.left > 0 ? bounds.width * .41 - box.left : bounds.left - box.left;
    const x = Math.max(left + margin, Math.min(box.width * point.x, box.width - margin, bounds.right - box.left - margin));
    const y = Math.max(margin, Math.min(box.height * point.y, box.height - margin));
    lens.style.left = x + 'px';
    lens.style.top = y + 'px';
    lens.style.backgroundImage = 'url("' + images[index].src + '")';
    lens.style.backgroundSize = (box.width * 2) + 'px ' + (box.height * 2) + 'px';
    lens.style.backgroundPosition = (radius - x * 2) + 'px ' + (radius - y * 2) + 'px';
  }

  function inspect(x, y) {
    const box = photo.getBoundingClientRect();
    point = { x: (x - box.left) / box.width, y: (y - box.top) / box.height };
    if (!frame) frame = requestAnimationFrame(drawLens);
  }

  function show(next) {
    index = (next + images.length) % images.length;
    point = shots[index];
    images.forEach((image, i) => image.setAttribute('aria-hidden', String(i !== index)));
    stage.classList.toggle('is-macro', index === 1);
    stage.querySelector('#number').textContent = String(index + 1).padStart(2, '0');
    stage.querySelector('.caption').textContent = point.caption;
    drawLens();
  }

  stage.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => show(index + Number(button.dataset.step)));
  });
  magnify.addEventListener('click', () => {
    const disabled = stage.classList.toggle('no-lens');
    magnify.setAttribute('aria-pressed', String(!disabled));
    point = shots[index];
    drawLens();
  });

  photo.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    photo.setPointerCapture(event.pointerId);
    const rect = lens.getBoundingClientRect();
    gesture = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      drag: event.pointerType !== 'mouse' && event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom && !stage.classList.contains('no-lens')
    };
  });
  photo.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' || gesture?.drag) inspect(event.clientX, event.clientY);
  });
  photo.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.drag && Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      show(index + (dx < 0 ? 1 : -1));
    } else {
      inspect(event.clientX, event.clientY);
    }
    gesture = null;
  });
  photo.addEventListener('pointercancel', () => { gesture = null; });
  photo.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !gesture) {
      point = shots[index];
      drawLens();
    }
  });

  document.querySelectorAll('[data-open]').forEach(trigger => {
    trigger.addEventListener('click', event => {
      event.preventDefault();
      hero.style.minHeight = hero.offsetHeight + 'px';
      viewer.showModal();
      viewer.append(stage);
      show(trigger.dataset.open ? Number(trigger.dataset.open) : index);
    });
  });
  document.querySelector('#close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    hero.prepend(stage);
    hero.style.removeProperty('min-height');
    show(index);
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
  window.addEventListener('resize', drawLens);
  show(0);
}

initBooking();
initGallery();
