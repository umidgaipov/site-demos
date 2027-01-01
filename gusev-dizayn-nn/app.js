'use strict';

const montage = document.querySelector('.montage');
const swatches = [...document.querySelectorAll('.samples button')];
const chosen = document.querySelector('#chosen');
const groups = [...document.querySelectorAll('.drawing')];
const summary = document.querySelector('#summary');
const letter = document.querySelector('#letter');
const bodyText = document.querySelector('#body');
const personal = document.querySelector('#personal');
const send = document.querySelector('#send');
const statusText = document.querySelector('#status');
const manual = document.querySelector('#manual');

function message() {
  return [bodyText.textContent, personal.value.trim()].filter(Boolean).join('\n\n');
}

function resetStatus() {
  manual.hidden = true;
  manual.value = '';
  statusText.textContent = '';
}

async function copyText(successMsg) {
  const text = message();
  try {
    await navigator.clipboard.writeText(text);
    if (text !== message()) return;
    manual.hidden = true;
    statusText.textContent = successMsg;
  } catch {
    manual.value = message();
    manual.hidden = false;
    manual.focus();
    manual.select();
    statusText.textContent = 'Скопируйте выделенное сообщение вручную.';
  }
}

function compose() {
  const sections = [];
  let total = 0;
  for (const group of groups) {
    const selected = [...group.querySelectorAll('input:checked')];
    if (!selected.length) continue;
    const title = group.querySelector('h3').textContent;
    const goals = selected.map(input => input.value).join(', ');
    sections.push(title + ' — ' + goals + '.');
    total += selected.length;
  }

  const palette = montage.dataset.tone === 'original' ? '' : chosen.textContent;
  const lines = ['Здравствуйте! Хочу обсудить проект с «Гусев Дизайн» (Нижний Новгород).'];
  if (sections.length) lines.push(sections.join('\n'));
  if (palette) lines.push('На сайте мне понравилась палитра «' + palette + '».');
  if (!sections.length && !palette) lines.push('Подскажите, с чего лучше начать?');
  bodyText.textContent = lines.join('\n\n');

  const parts = [];
  if (total) parts.push('Выбрано задач: ' + total);
  if (palette) parts.push('Палитра «' + palette + '»');
  summary.textContent = parts.join(' · ') || 'Можно начать со своего вопроса.';
  resetStatus();
}

for (const swatch of swatches) {
  swatch.addEventListener('click', () => {
    for (const item of swatches) item.setAttribute('aria-pressed', String(item === swatch));
    montage.dataset.tone = swatch.dataset.key;
    chosen.textContent = swatch.getAttribute('aria-label');
    compose();
  });
}

document.querySelector('.blueprints').addEventListener('change', compose);
document.querySelector('#open').addEventListener('click', () => {
  compose();
  letter.showModal();
});
document.querySelector('#close').addEventListener('click', () => letter.close());
letter.addEventListener('click', event => {
  if (event.target === letter && event.clientX < letter.getBoundingClientRect().left) letter.close();
});
personal.addEventListener('input', resetStatus);

function copyFooterText() {
  const text = message();
  const fallback = () => {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); } catch (_) {}
    area.remove();
  };
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(fallback);
  } else {
    fallback();
  }
}

document.querySelectorAll('[data-copy-channel]').forEach(link => {
  link.addEventListener('click', copyFooterText);
});

send.addEventListener('click', () => {
  copyText('Текст скопирован. Вставьте его в Telegram-канале.');
});

document.querySelector('#copy').addEventListener('click', () => {
  copyText('Текст скопирован.');
});

window.addEventListener('pageshow', compose);
compose();
