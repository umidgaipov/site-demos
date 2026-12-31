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
const copyBtn = document.querySelector('#copy-msg');
const sendTg = document.querySelector('#send-tg');
const sendVk = document.querySelector('#send-vk');
const msgDetails = project.querySelector('details');
let noticeTimer;

function showNotice(text, duration = 2600) {
  clearTimeout(noticeTimer);
  notice.textContent = text;
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, duration);
}

function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  area.style.left = '-9999px';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function updateMessage() {
  const furniture = kind.value ? kind.value.toLowerCase() : 'корпусную мебель на заказ';
  const materials = Array.from(selected).filter(item => facades.has(item));
  const details = Array.from(selected).filter(item => !facades.has(item));
  const lines = [`Здравствуйте! Хочу обсудить ${furniture}.`];
  if (size.value.trim()) lines.push(`Примерные размеры: ${size.value.trim()}`);
  if (materials.length) lines.push(`Фасады: ${materials.join(', ')}`);
  if (details.length) lines.push(`Детали: ${details.join(', ')}`);
  if (note.value.trim()) lines.push(note.value.trim());
  lines.push('Подскажите, что ещё нужно для расчёта?');
  message.textContent = lines.join('\n');
}

function openProject() {
  notice.textContent = '';
  updateMessage();
  project.showModal();
  project.scrollTop = 0;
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
    remove.setAttribute('aria-label', 'Убрать из заявки: ' + item);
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
    showNotice((adding ? 'В заявке · ' : 'Убрали из заявки · ') + item, 2200);
  });
});

[kind, size, note].forEach(field => field.addEventListener('input', updateMessage));

document.querySelectorAll('[data-project]').forEach(button => {
  button.addEventListener('click', openProject);
});

document.querySelectorAll('[data-kind-preset]').forEach(button => {
  button.addEventListener('click', () => {
    kind.value = button.dataset.kindPreset;
    openProject();
  });
});

copyBtn.addEventListener('click', () => {
  updateMessage();
  copyText(message.textContent).then(ok => {
    if (ok) {
      showNotice('Текст заявки скопирован');
    } else {
      msgDetails.open = true;
      showNotice('Выделите и скопируйте текст заявки вручную', 3200);
    }
  });
});

[[sendTg, 'Telegram'], [sendVk, 'ВКонтакте']].forEach(([link, label]) => {
  link.addEventListener('click', () => {
    updateMessage();
    copyText(message.textContent).then(ok => {
      showNotice(
        ok
          ? `Текст заявки скопирован — вставьте его в ${label}`
          : `Откройте ${label} и скопируйте текст заявки из окна`,
        3200
      );
    });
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
