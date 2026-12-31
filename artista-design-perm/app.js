'use strict';

const montage = document.querySelector('.montage');
const swatches = [...document.querySelectorAll('.samples button')];
const chosen = document.querySelector('#chosen');
const groups = [...document.querySelectorAll('.drawing')];
const summary = document.querySelector('#summary');
const letter = document.querySelector('#letter');
const bodyText = document.querySelector('#body');
const personal = document.querySelector('#personal');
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
  const lines = ['Здравствуйте! Хочу обсудить интерьерный проект со студией Artista.'];
  if (sections.length) lines.push(sections.join('\n'));
  if (palette) lines.push('На сайте понравилась палитра «' + palette + '».');
  if (!sections.length && !palette) lines.push('Подскажите, с чего лучше начать консультацию?');
  bodyText.textContent = lines.join('\n\n');

  const parts = [];
  if (total) parts.push('Выбрано задач: ' + total);
  if (palette) parts.push('Палитра «' + palette + '»');
  summary.textContent = parts.join(' · ') || 'Можно начать со своего вопроса.';
  resetStatus();
}

async function copyMessage(successNote) {
  const text = message();
  try {
    await navigator.clipboard.writeText(text);
    if (text !== message()) return;
    manual.hidden = true;
    statusText.textContent = successNote;
  } catch {
    manual.value = message();
    manual.hidden = false;
    manual.focus();
    manual.select();
    statusText.textContent = 'Скопируйте выделенное сообщение вручную.';
  }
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

document.querySelector('#copy').addEventListener('click', () => {
  copyMessage('Текст скопирован.');
});

document.querySelector('#send-tg').addEventListener('click', () => {
  copyMessage('Текст скопирован. Вставьте его в сообщение в Telegram.');
});

document.querySelector('#send-vk').addEventListener('click', () => {
  copyMessage('Текст скопирован. Вставьте его в сообщение ВКонтакте.');
});

window.addEventListener('pageshow', compose);
compose();
