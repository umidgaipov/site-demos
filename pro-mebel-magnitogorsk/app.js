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
const send = document.querySelector('#send');
const copyButton = document.querySelector('#copy-message');
const whatsapp = document.querySelector('#whatsapp').href.split('?')[0];
let noticeTimer;

function showNotice(text) {
  clearTimeout(noticeTimer);
  notice.textContent = text;
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, 3200);
}

function updateMessage() {
  const furniture = kind.value ? kind.value.toLowerCase() : 'мебель на заказ';
  const materials = Array.from(selected).filter(item => facades.has(item));
  const details = Array.from(selected).filter(item => !facades.has(item));
  const lines = [`Здравствуйте! Хочу обсудить ${furniture} в салоне Pro Mebel (Магнитогорск).`];
  if (size.value.trim()) lines.push(`Примерные размеры — ${size.value.trim()}`);
  if (materials.length) lines.push(`Фасады — ${materials.join(', ')}`);
  if (details.length) lines.push(`Детали — ${details.join(', ')}`);
  if (note.value.trim()) lines.push(note.value.trim());
  lines.push('Подскажите, что ещё нужно для дизайн-проекта и расчёта?');
  message.textContent = lines.join('\n');
  send.href = whatsapp + '?text=' + encodeURIComponent(message.textContent);
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  return fallbackCopy(text);
}

function fallbackCopy(text) {
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok ? Promise.resolve() : Promise.reject(new Error('copy failed'));
  } catch (err) {
    return Promise.reject(err);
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

if (copyButton) {
  copyButton.addEventListener('click', () => {
    updateMessage();
    copyText(message.textContent)
      .then(() => showNotice('Текст заявки скопирован.'))
      .catch(() => showNotice('Не удалось скопировать текст — выделите его вручную.'));
  });
}

document.querySelectorAll('[data-copy-link]').forEach(link => {
  link.addEventListener('click', () => {
    updateMessage();
    const target = link.dataset.copyLink;
    const okMsg = target === 'telegram'
      ? 'Текст заявки скопирован. В Telegram канал — отправьте заявку через WhatsApp, ВКонтакте или по телефону.'
      : 'Текст заявки скопирован — вставьте его в сообщение ВКонтакте.';
    copyText(message.textContent)
      .then(() => showNotice(okMsg))
      .catch(() => {});
  });
});

document.querySelectorAll('[data-project]').forEach(button => {
  button.addEventListener('click', () => {
    notice.textContent = '';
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
viewer.addEventListener('close', () => {
  const img = viewer.querySelector('img');
  if (img) img.remove();
});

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
