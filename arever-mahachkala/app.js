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
const recipient = send.href;
const statusText = document.querySelector('#status');
const noteText = document.querySelector('#note');
const manual = document.querySelector('#manual');

function message() {
  return [bodyText.textContent, personal.value.trim()].filter(Boolean).join('\n\n');
}

function updateLink() {
  const link = new URL(recipient);
  link.searchParams.set('text', message());
  send.href = link.href;
  manual.hidden = true;
  manual.value = '';
  statusText.textContent = '';
  noteText.textContent = '';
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
  const lines = ['Здравствуйте! Пишу с сайта «Аревер».'];
  if (sections.length) lines.push(sections.join('\n'));
  if (palette) lines.push('На сайте мне понравилась палитра «' + palette + '».');
  if (!sections.length && !palette) lines.push('Подскажите, с чего лучше начать?');
  bodyText.textContent = lines.join('\n\n');

  const parts = [];
  if (total) parts.push('Выбрано задач: ' + total);
  if (palette) parts.push('Палитра «' + palette + '»');
  summary.textContent = parts.join(' · ') || 'Можно начать со своего вопроса.';
  updateLink();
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
personal.addEventListener('input', updateLink);

async function copyMessage() {
  const text = message();
  try {
    await navigator.clipboard.writeText(text);
    if (text !== message()) return;
    manual.hidden = true;
    statusText.textContent = 'Текст скопирован.';
  } catch {
    manual.value = message();
    manual.hidden = false;
    manual.focus();
    manual.select();
    statusText.textContent = 'Скопируйте выделенное сообщение вручную.';
  }
}

document.querySelector('#copy').addEventListener('click', copyMessage);
// Ссылки на группу открываются как обычно, текст параллельно уходит в буфер.
document.querySelector('#channel').addEventListener('click', copyMessage);
document.querySelector('#club').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(message());
    noteText.textContent = 'Текст запроса скопирован.';
  } catch {
    noteText.textContent = 'Текст не скопировался. Нажмите «Собрать сообщение».';
  }
});

window.addEventListener('pageshow', compose);
compose();
