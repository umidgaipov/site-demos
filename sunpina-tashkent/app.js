'use strict';

const project = document.querySelector('#project');
const viewer = document.querySelector('#viewer');
const choices = Array.from(document.querySelectorAll('[data-choice]'));
const facades = new Set(choices.filter(button => button.hasAttribute('data-facade'))
  .map(button => button.dataset.choice));
const selected = new Set();
const selection = document.querySelector('#selection');
const notice = document.querySelector('.notice');
const count = document.querySelector('#count');
const kind = document.querySelector('#kind');
const size = document.querySelector('#size');
const note = document.querySelector('#note');
const message = document.querySelector('#message');
const sendHint = document.querySelector('#send-hint');
const defaultSendHint = sendHint.textContent;
let noticeTimer;

function showNotice(text, duration = 2200) {
  clearTimeout(noticeTimer);
  notice.textContent = text;
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, duration);
}

function updateMessage() {
  const furniture = kind.value ? kind.value.toLowerCase() : 'мебель на заказ';
  const materials = Array.from(selected).filter(item => facades.has(item));
  const details = Array.from(selected).filter(item => !facades.has(item));
  const lines = [`Здравствуйте! Хочу обсудить ${furniture}.`];
  if (size.value.trim()) lines.push(`Примерные размеры — ${size.value.trim()}`);
  if (materials.length) lines.push(`Фасады — ${materials.join(', ')}`);
  if (details.length) lines.push(`Детали — ${details.join(', ')}`);
  if (note.value.trim()) lines.push(note.value.trim());
  lines.push('Подскажите, что ещё нужно для расчёта?');
  message.textContent = lines.join('\n');
}

function copyMessage(channelLabel, inDrawer) {
  updateMessage();
  const text = message.textContent;
  const report = (ok) => {
    const feedback = ok
      ? `Текст скопирован — вставьте его в ${channelLabel}.`
      : `Скопируйте текст вручную и вставьте в ${channelLabel}.`;
    if (inDrawer) sendHint.textContent = feedback;
    else showNotice(feedback, 3200);
  };
  const runFallback = () => {
    let ok = false;
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      (inDrawer ? project : document.body).appendChild(area);
      area.select();
      ok = document.execCommand('copy');
      area.remove();
    } catch {
      ok = false;
    }
    report(ok);
  };
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => report(true), runFallback);
  } else {
    runFallback();
  }
}

function renderProject() {
  count.textContent = selected.size;
  choices.forEach(button => {
    button.setAttribute('aria-pressed', String(selected.has(button.dataset.choice)));
  });

  selection.textContent = '';
  selected.forEach(item => {
    if (facades.has(item)) return;
    const remove = document.createElement('button');
    remove.className = 'selected-item';
    remove.textContent = item;
    remove.setAttribute('aria-label', 'Убрать из проекта — ' + item);
    remove.addEventListener('click', () => {
      const index = Array.from(selection.children).indexOf(remove);
      selected.delete(item);
      renderProject();
      const next = selection.children[index] || selection.lastElementChild || project.querySelector('.back');
      next.focus();
    });
    selection.appendChild(remove);
  });
  updateMessage();
}

choices.forEach(button => {
  const item = button.dataset.choice;
  button.setAttribute('aria-label', item);
  button.addEventListener('click', () => {
    const adding = !selected.has(item);
    if (adding) selected.add(item);
    else selected.delete(item);
    renderProject();
    if (project.open) return;
    showNotice((adding ? 'В проекте · ' : 'Убрали из проекта · ') + item);
  });
});

[kind, size, note].forEach(field => field.addEventListener('input', updateMessage));

document.querySelectorAll('[data-copy-channel]').forEach(link => {
  link.addEventListener('click', () => {
    copyMessage(link.dataset.copyChannel, project.open);
  });
});

document.querySelectorAll('[data-project]').forEach(button => {
  button.addEventListener('click', () => {
    notice.textContent = '';
    sendHint.textContent = defaultSendHint;
    updateMessage();
    project.showModal();
    project.scrollTop = 0;
  });
});

project.querySelector('.back').addEventListener('click', () => {
  project.close();
  document.querySelector('#wardrobe').scrollIntoView({ block: 'center' });
  document.querySelector('.featured').focus({ preventScroll: true });
});

document.querySelectorAll('.expand').forEach(button => {
  button.addEventListener('click', () => {
    const photo = button.closest('figure').querySelector('img').cloneNode();
    photo.loading = 'eager';
    viewer.appendChild(photo);
    viewer.showModal();
  });
});
viewer.addEventListener('close', () => viewer.querySelector('img').remove());

[project, viewer].forEach(dialog => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
});

renderProject();
document.documentElement.classList.add('ready');
