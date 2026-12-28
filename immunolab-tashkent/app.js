'use strict';

const TG_BASE = 'https://t.me/immunolabuzbekistan';
const IG_HANDLE = '@immunolab.uz';

const questions = {
  basic: 'Можно ли сдать у вас базовые анализы?',
  hormones: 'Можно ли сдать у вас анализы на иммунитет и гормоны?',
  profile: 'Какие комплексные профили у вас есть и что в них входит?',
  doctor: 'Хочу уточнить, какие анализы из направления врача можно сдать у вас. Как прислать список?'
};

function buildMessage({ direction, patient, time, comment, extra }) {
  return [
    'Здравствуйте! ' + questions[direction],
    'Интересует вариант ' + patient + '.',
    time.trim() && 'Удобное время визита: ' + time.trim(),
    comment.trim(),
    ...extra,
    extra.length ? 'Подскажите, пожалуйста, стоимость.' : 'Подскажите, пожалуйста, стоимость и как подготовиться.'
  ].filter(Boolean).join('\n');
}

function telegramLink(text) {
  return TG_BASE + '?text=' + encodeURIComponent(text);
}

async function copyMessage(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    const previous = document.activeElement;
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
}

const find = selector => document.querySelector(selector);

function initRequest() {
  const form = find('#request');
  const preview = find('#preview');
  const status = find('#status');
  const hint = status.textContent;
  const telegram = document.querySelectorAll('a[data-messenger="telegram"]');
  const extras = new Set();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.hidden = true;
  toast.setAttribute('role', 'status');
  document.body.append(toast);
  let timer;

  function refresh() {
    const message = buildMessage({
      direction: form.elements.direction.value,
      patient: form.elements.patient.value,
      time: find('#time').value,
      comment: find('#comment').value,
      extra: [...extras]
    });
    preview.textContent = message;
    telegram.forEach(link => { link.href = telegramLink(message); });
    status.textContent = hint;
    status.classList.remove('active');
    toast.hidden = true;
  }

  function showTip(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { toast.hidden = true; }, 6000);
  }

  async function copy(instagram) {
    const message = preview.textContent;
    const copied = await copyMessage(message);
    if (message !== preview.textContent) return;
    if (!copied) {
      preview.focus();
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
    const tip = copied
      ? (instagram ? `Текст скопирован. Вставьте его в директ ${IG_HANDLE}.` : 'Сообщение скопировано.')
      : 'Не удалось скопировать автоматически. Скопируйте выделенный текст вручную.'
        + (instagram ? ` Вставьте его в директ ${IG_HANDLE}.` : '');
    status.textContent = tip;
    status.classList.add('active');
    if (instagram) showTip(tip);
  }

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', refresh);
  find('#copy-btn').addEventListener('click', () => copy(false));
  document.querySelectorAll('a[data-messenger="instagram"]').forEach(link => {
    link.addEventListener('click', () => copy(true));
  });
  document.querySelectorAll('details button').forEach(button => {
    const question = button.parentElement.querySelector('p').textContent;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      if (extras.has(question)) extras.delete(question);
      else extras.add(question);
      const added = extras.has(question);
      button.setAttribute('aria-pressed', String(added));
      button.textContent = added ? '✓ В сообщении · Убрать' : 'Добавить вопрос';
      refresh();
    });
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) refresh();
  });
  refresh();
}

function initGallery() {
  const gallery = find('.gallery');
  const shots = gallery.querySelectorAll('.shot');
  const lens = find('.lens');
  let current = 0;
  let start;

  function move(step) {
    current = (current + step + shots.length) % shots.length;
    shots.forEach((shot, i) => shot.setAttribute('aria-hidden', String(i !== current)));
    gallery.classList.toggle('macro', current === 1);
    find('#count').textContent = String(current + 1).padStart(2, '0');
    find('#caption').textContent = current ? 'Крупный план' : 'Лаборатория';
  }

  find('.next').addEventListener('click', () => move(1));
  find('.previous').addEventListener('click', () => move(-1));
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  gallery.addEventListener('pointerdown', event => {
    if (event.isPrimary && !event.target.closest('button')) start = event.clientX;
  });
  gallery.addEventListener('pointerup', event => {
    if (start !== undefined && Math.abs(start - event.clientX) > 45) {
      move(start > event.clientX ? 1 : -1);
    }
    start = undefined;
  });
  gallery.addEventListener('pointercancel', () => { start = undefined; });

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  gallery.addEventListener('pointermove', event => {
    if (current || event.pointerType !== 'mouse' || reduced.matches) return;
    const box = gallery.getBoundingClientRect();
    lens.style.setProperty('--x', (event.clientX - box.left - box.width / 2) * .24 + 'px');
    lens.style.setProperty('--y', (event.clientY - box.top - box.height / 2) * .17 + 'px');
  });
  gallery.addEventListener('pointerleave', () => {
    start = undefined;
    lens.style.removeProperty('--x');
    lens.style.removeProperty('--y');
  });
}

function initMenu() {
  const menu = find('#menu');
  const close = () => menu.setAttribute('aria-expanded', 'false');
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      close();
      menu.focus();
    }
  });
}

// Линейные рисунки направлений в общей системе координат.
function drawSymbols() {
  function line(id, path, transform) {
    const element = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    element.setAttribute('d', path);
    element.setAttribute('transform', transform);
    find(id).append(element);
  }
  for (let i = 0; i < 11; i++) {
    const scale = 1 - i * .075;
    line('#drop', 'M0 -45C-10 -27 -34 -6 -34 10a34 34 0 0 0 68 0C34 -6 10 -27 0 -45Z',
      `translate(${50 + i * 1.25} ${50 + i * 1.7}) scale(${scale})`);
    line('#profile', 'M-40 0a40 14 0 1 0 80 0a40 14 0 1 0 -80 0',
      `translate(50 ${20 + i * 6}) rotate(-16)`);
    line('#medical', 'M-14 -42H14V-14H42V14H14V42H-14V14H-42V-14H-14Z',
      `translate(50 50) rotate(${i * 4}) scale(${scale})`);
  }
  for (let i = 0; i <= 28; i++) {
    const y = i * 3 - 42;
    const x = 27 * Math.cos(i * Math.PI / 14);
    line('#helix', `M${-x} ${y}Q0 ${y + 10} ${x} ${y}`, 'translate(50 47) rotate(32)');
  }
}

initMenu();
initGallery();
initRequest();
drawSymbols();
