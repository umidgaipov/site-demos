'use strict';

const project = document.querySelector('#project');
const viewer = document.querySelector('#viewer');
const choices = Array.from(document.querySelectorAll('[data-choice]'));
const materialsSet = new Set(choices.filter(button => button.hasAttribute('data-material'))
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
const sendVk = document.querySelector('#send-vk');
const whatsapp = document.querySelector('#whatsapp').href;
let noticeTimer;

function showNotice(text) {
  clearTimeout(noticeTimer);
  notice.textContent = text;
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, 2400);
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  try {
    document.execCommand('copy');
  } finally {
    area.remove();
  }
}

function updateMessage() {
  const item = kind.value ? kind.value.toLowerCase() : 'мебель на заказ';
  const chosenMaterials = Array.from(selected).filter(entry => materialsSet.has(entry));
  const chosenDetails = Array.from(selected).filter(entry => !materialsSet.has(entry));
  const lines = [`Здравствуйте! Хочу обсудить ${item} в Фабрике мебели Жар.`];
  if (size.value.trim()) lines.push(`Примерные размеры: ${size.value.trim()}`);
  if (chosenMaterials.length) lines.push(`Материалы: ${chosenMaterials.join(', ')}`);
  if (chosenDetails.length) lines.push(`Позиции и детали: ${chosenDetails.join(', ')}`);
  if (note.value.trim()) lines.push(note.value.trim());
  lines.push('Подскажите, когда удобно обсудить бесплатный замер и расчёт?');
  message.textContent = lines.join('\n');
  send.href = whatsapp + '?text=' + encodeURIComponent(message.textContent);
}

function renderProject() {
  count.textContent = selected.size;
  choices.forEach(button => {
    button.setAttribute('aria-pressed', String(selected.has(button.dataset.choice)));
  });

  selection.textContent = '';
  selected.forEach(entry => {
    if (materialsSet.has(entry)) return;
    const remove = document.createElement('button');
    remove.className = 'selected-item';
    remove.textContent = entry;
    remove.setAttribute('aria-label', 'Убрать из проекта: ' + entry);
    remove.addEventListener('click', () => {
      const index = Array.from(selection.children).indexOf(remove);
      selected.delete(entry);
      renderProject();
      const next = selection.children[index] || selection.lastElementChild || project.querySelector('.back');
      next.focus();
    });
    selection.appendChild(remove);
  });
  updateMessage();
}

choices.forEach(button => {
  const entry = button.dataset.choice;
  button.setAttribute('aria-label', entry);
  button.addEventListener('click', () => {
    const adding = !selected.has(entry);
    if (adding) selected.add(entry);
    else selected.delete(entry);
    renderProject();
    if (project.open) return;
    showNotice((adding ? 'В проекте · ' : 'Убрали из проекта · ') + entry);
  });
});

[kind, size, note].forEach(field => field.addEventListener('input', updateMessage));

sendVk.addEventListener('click', () => {
  copyText(message.textContent);
  showNotice('Текст заявки скопирован — вставьте его во ВКонтакте');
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
  document.querySelector('#showcase').scrollIntoView({ block: 'center' });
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
