'use strict';

const metaDesc = document.querySelector('meta[name="description"]');
const pageMeta = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.getAttribute('content') : ''
  },
  ru: {
    title: 'Корпусная мебель и спальни на заказ в Ташкенте — Design49',
    desc: 'Выберите детали шкафа или спальни на фото, добавьте размеры и обсудите проект с Design49 в WhatsApp, Telegram или Instagram.'
  }
};

document.querySelectorAll('[data-ru]').forEach(el => {
  el.dataset.uz = el.textContent;
});
document.querySelectorAll('[data-ru-html]').forEach(el => {
  el.dataset.uzHtml = el.innerHTML;
});
document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
  el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
});
document.querySelectorAll('[data-ru-aria]').forEach(el => {
  el.dataset.uzAria = el.getAttribute('aria-label') || '';
});
document.querySelectorAll('[data-ru-alt]').forEach(el => {
  el.dataset.uzAlt = el.getAttribute('alt') || '';
});
document.querySelectorAll('[data-ru-choice]').forEach(el => {
  el.dataset.uzChoice = el.getAttribute('data-choice') || '';
});
document.querySelectorAll('#kind option').forEach(el => {
  el.dataset.uz = el.textContent;
  el.dataset.uzValue = el.value;
  el.dataset.ruValue = el.value ? (el.dataset.ru || '') : '';
});

const langButtons = document.querySelectorAll('[data-set-lang]');
const project = document.querySelector('#project');
const viewer = document.querySelector('#viewer');
const choices = Array.from(document.querySelectorAll('[data-choice]'));
const facades = new Set(choices.filter(button => button.hasAttribute('data-facade'))
  .map(button => button.dataset.key));
const selected = new Set();
const selection = document.querySelector('#selection');
const notice = document.querySelector('.notice');
const count = document.querySelector('#count');
const kind = document.querySelector('#kind');
const size = document.querySelector('#size');
const note = document.querySelector('#note');
const message = document.querySelector('#message');
const send = document.querySelector('#send');
const sendTelegram = document.querySelector('#send-telegram');
const sendInstagram = document.querySelector('#send-instagram');
const footerInstagram = document.querySelector('#instagram');
const sendHint = document.querySelector('#send-hint');
const whatsapp = document.querySelector('#whatsapp').href;
const telegram = document.querySelector('#telegram').href;
let defaultSendHint = sendHint.textContent;
let noticeTimer;
let hintTimer;
let currentLang = 'uz';

function choiceLabel(key) {
  const button = choices.find(item => item.dataset.key === key);
  return button ? button.dataset.choice : key;
}

function showNotice(text, duration = 2200) {
  clearTimeout(noticeTimer);
  notice.textContent = text;
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, duration);
}

function showSendHint(text) {
  clearTimeout(hintTimer);
  sendHint.textContent = text;
  hintTimer = setTimeout(() => { sendHint.textContent = defaultSendHint; }, 4500);
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    return;
  }
  fallbackCopy(text);
}

function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  try { document.execCommand('copy'); } catch (_) {}
  area.remove();
}

function updateMessage() {
  const furniture = kind.value ? kind.value.toLowerCase() : (currentLang === 'ru' ? 'мебель на заказ' : 'buyurtma mebel');
  const materials = Array.from(selected).filter(item => facades.has(item)).map(choiceLabel);
  const details = Array.from(selected).filter(item => !facades.has(item)).map(choiceLabel);
  const lines = [currentLang === 'ru'
    ? `Здравствуйте! Хочу обсудить ${furniture}.`
    : `Assalomu alaykum! ${furniture} muhokama qilmoqchiman.`];
  if (size.value.trim()) {
    lines.push((currentLang === 'ru' ? 'Примерные размеры — ' : "Taxminiy o'lchamlar — ") + size.value.trim());
  }
  if (materials.length) lines.push((currentLang === 'ru' ? 'Фасады — ' : 'Fasadlar — ') + materials.join(', '));
  if (details.length) lines.push((currentLang === 'ru' ? 'Детали — ' : 'Tafsilotlar — ') + details.join(', '));
  if (note.value.trim()) lines.push(note.value.trim());
  lines.push(currentLang === 'ru' ? 'Подскажите, что ещё нужно для расчёта?' : "Hisob uchun yana nima kerakligini ayting?");
  message.textContent = lines.join('\n');
  const encoded = encodeURIComponent(message.textContent);
  send.href = whatsapp + '?text=' + encoded;
  sendTelegram.href = telegram + '?text=' + encoded;
}

function renderProject() {
  count.textContent = selected.size;
  choices.forEach(button => {
    button.setAttribute('aria-pressed', String(selected.has(button.dataset.key)));
    button.setAttribute('aria-label', button.dataset.choice);
  });

  selection.textContent = '';
  selected.forEach(item => {
    if (facades.has(item)) return;
    const remove = document.createElement('button');
    remove.className = 'selected-item';
    remove.textContent = choiceLabel(item);
    remove.setAttribute('aria-label', (currentLang === 'ru' ? 'Убрать из проекта — ' : 'Loyihadan olib tashlash — ') + choiceLabel(item));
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

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = pageMeta[currentLang].title;
  if (metaDesc) metaDesc.setAttribute('content', pageMeta[currentLang].desc);
  langButtons.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
    el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });
  document.querySelectorAll('[data-ru-choice]').forEach(el => {
    el.setAttribute('data-choice', currentLang === 'ru' ? el.dataset.ruChoice : el.dataset.uzChoice);
  });
  document.querySelectorAll('#kind option').forEach(el => {
    el.value = currentLang === 'ru' ? (el.dataset.ruValue || '') : (el.dataset.uzValue || '');
  });
  defaultSendHint = currentLang === 'ru' ? sendHint.dataset.ru : sendHint.dataset.uz;
  sendHint.textContent = defaultSendHint;
  renderProject();
}

langButtons.forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

choices.forEach(button => {
  button.setAttribute('aria-label', button.dataset.choice);
  button.addEventListener('click', () => {
    const item = button.dataset.key;
    const adding = !selected.has(item);
    if (adding) selected.add(item);
    else selected.delete(item);
    renderProject();
    if (project.open) return;
    showNotice((adding
      ? (currentLang === 'ru' ? 'В проекте · ' : 'Loyihada · ')
      : (currentLang === 'ru' ? 'Убрали из проекта · ' : 'Loyihadan olindi · ')) + button.dataset.choice);
  });
});

[kind, size, note].forEach(field => field.addEventListener('input', updateMessage));

sendInstagram.addEventListener('click', () => {
  updateMessage();
  copyText(message.textContent);
  showSendHint(currentLang === 'ru'
    ? 'Текст скопирован — вставьте его в сообщение в Instagram.'
    : "Matn nusxalandi — uni Instagram xabariga joylang.");
});

footerInstagram.addEventListener('click', () => {
  updateMessage();
  copyText(message.textContent);
  showNotice(currentLang === 'ru'
    ? 'Текст скопирован — вставьте его в сообщение в Instagram.'
    : "Matn nusxalandi — uni Instagram xabariga joylang.", 3200);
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

setLang('uz');
document.documentElement.classList.add('ready');
