'use strict';

const project = document.querySelector('#project');
const viewer = document.querySelector('#viewer');
const choices = Array.from(document.querySelectorAll('[data-choice]'));
const facadeKeys = new Set(choices.filter(button => button.hasAttribute('data-facade'))
  .map(button => button.dataset.choiceKey));
const selected = new Set();
const selection = document.querySelector('#selection');
const notice = document.querySelector('.notice');
const copyStatus = document.querySelector('#copy-status');
const count = document.querySelector('#count');
const kind = document.querySelector('#kind');
const size = document.querySelector('#size');
const note = document.querySelector('#note');
const message = document.querySelector('#message');
const sendWa = document.querySelector('#send-whatsapp');
const whatsapp = document.querySelector('#whatsapp').href;
const titleEl = document.querySelector('title');
const metaDesc = document.querySelector('meta[name="description"]');
let noticeTimer;
let currentLang = 'uz';
let copyState = 'default';

const CHOICE_LABELS = {
  uz: {
    oak: 'Relyefli eman',
    light: 'Javon yoritilishi',
    enamel: 'Mot emal',
    slat: 'Reykali panel',
    headboard: 'Yumshoq boshliq',
    nightstands: 'Osma tumbalar',
    organizer: 'Tortma organayzeri',
    handles: 'Bronza tutqichlar'
  },
  ru: {
    oak: 'Рифлёный дуб',
    light: 'Подсветка полок',
    enamel: 'Матовая эмаль',
    slat: 'Реечная панель',
    headboard: 'Мягкое изголовье',
    nightstands: 'Подвесные тумбы',
    organizer: 'Органайзер для ящика',
    handles: 'Бронзовые ручки'
  }
};

const KIND_LABELS = {
  uz: {
    '': "buyurtma bo'yicha mebel",
    kitchen: 'oshxona mebeli',
    bedroom: 'yotoqxona mebeli',
    wardrobe: 'shkaf yoki saqlash tizimi',
    interior: 'interyer yechimi',
    other: 'boshqa buyurtma mebel'
  },
  ru: {
    '': 'мебель на заказ',
    kitchen: 'кухню на заказ',
    bedroom: 'мебель для спальни',
    wardrobe: 'шкаф или систему хранения',
    interior: 'интерьерное решение',
    other: 'другую мебель на заказ'
  }
};

const COPY = {
  uz: {
    greeting: f => `Assalomu alaykum! ${f.charAt(0).toUpperCase() + f.slice(1)} bo'yicha muhokama qilmoqchiman.`,
    sizePrefix: "Taxminiy o'lchamlar — ",
    facadePrefix: 'Fasadlar — ',
    detailPrefix: 'Detallar — ',
    closing: "Hisob-kitob uchun yana nimalar kerakligini ayta olasizmi?",
    added: 'Loyihada · ',
    removed: 'Loyihadan olindi · ',
    removeAria: 'Loyihadan olib tashlash — ',
    defaultCopy: "WhatsAppda matn o'zi qo'yiladi, Telegram va Instagram uchun esa buferga nusxalanadi.",
    channelCopied: 'Ariza matni nusxalandi — uni ochilgan sahifaga joylashtiring.'
  },
  ru: {
    greeting: f => `Здравствуйте! Хочу обсудить ${f}.`,
    sizePrefix: 'Примерные размеры — ',
    facadePrefix: 'Фасады — ',
    detailPrefix: 'Детали — ',
    closing: 'Подскажите, что ещё нужно для расчёта?',
    added: 'В проекте · ',
    removed: 'Убрали из проекта · ',
    removeAria: 'Убрать из проекта — ',
    defaultCopy: 'В WhatsApp текст подставится сам, для Telegram и Instagram он скопируется в буфер.',
    channelCopied: 'Текст заявки скопирован — вставьте его на открывшейся странице.'
  }
};

function labelFor(key) {
  return CHOICE_LABELS[currentLang][key] || key;
}

function snapshotUz() {
  if (titleEl) titleEl.dataset.uz = titleEl.textContent;
  if (metaDesc) metaDesc.dataset.uzContent = metaDesc.getAttribute('content') || '';
  document.querySelectorAll('[data-ru]').forEach(el => {
    if (el.tagName !== 'TITLE' && el.dataset.uz === undefined) el.dataset.uz = el.textContent;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    if (el.dataset.uzHtml === undefined) el.dataset.uzHtml = el.innerHTML;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    if (el.dataset.uzAria === undefined) el.dataset.uzAria = el.getAttribute('aria-label') || '';
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    if (el.dataset.uzAlt === undefined) el.dataset.uzAlt = el.getAttribute('alt') || '';
  });
}

function renderCopyStatus() {
  const t = COPY[currentLang];
  copyStatus.textContent = copyState === 'copied' ? t.channelCopied : t.defaultCopy;
}

function showNotice(text) {
  clearTimeout(noticeTimer);
  notice.textContent = text;
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, 2400);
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
  try {
    document.execCommand('copy');
  } catch (err) {
    // Ignore clipboard restrictions
  }
  area.remove();
}

function updateMessage() {
  const t = COPY[currentLang];
  const furniture = KIND_LABELS[currentLang][kind.value] || KIND_LABELS[currentLang][''];
  const materials = Array.from(selected).filter(k => facadeKeys.has(k)).map(labelFor);
  const details = Array.from(selected).filter(k => !facadeKeys.has(k)).map(labelFor);
  const lines = [t.greeting(furniture)];
  if (size.value.trim()) lines.push(t.sizePrefix + size.value.trim());
  if (materials.length) lines.push(t.facadePrefix + materials.join(', '));
  if (details.length) lines.push(t.detailPrefix + details.join(', '));
  if (note.value.trim()) lines.push(note.value.trim());
  lines.push(t.closing);
  message.textContent = lines.join('\n');
  sendWa.href = whatsapp + '?text=' + encodeURIComponent(message.textContent);
}

function renderProject() {
  const t = COPY[currentLang];
  count.textContent = selected.size;
  choices.forEach(button => {
    const key = button.dataset.choiceKey;
    const lbl = labelFor(key);
    button.dataset.choice = lbl;
    button.setAttribute('aria-label', lbl);
    button.setAttribute('aria-pressed', String(selected.has(key)));
    if (!button.classList.contains('pin')) {
      button.textContent = lbl;
    }
  });

  selection.textContent = '';
  selected.forEach(key => {
    if (facadeKeys.has(key)) return;
    const lbl = labelFor(key);
    const remove = document.createElement('button');
    remove.className = 'selected-item';
    remove.textContent = lbl;
    remove.setAttribute('aria-label', t.removeAria + lbl);
    remove.addEventListener('click', () => {
      const index = Array.from(selection.children).indexOf(remove);
      selected.delete(key);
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
  if (titleEl && titleEl.dataset.ru) {
    document.title = currentLang === 'ru' ? titleEl.dataset.ru : titleEl.dataset.uz;
  }
  if (metaDesc && metaDesc.dataset.ruContent) {
    metaDesc.setAttribute('content', currentLang === 'ru' ? metaDesc.dataset.ruContent : metaDesc.dataset.uzContent);
  }
  document.querySelectorAll('[data-ru]').forEach(el => {
    if (el.tagName !== 'TITLE' && !el.hasAttribute('data-choice')) {
      if (el.dataset.uz === undefined) el.dataset.uz = el.textContent;
      el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    }
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  renderProject();
  renderCopyStatus();
}

choices.forEach(button => {
  const key = button.dataset.choiceKey;
  button.addEventListener('click', () => {
    const adding = !selected.has(key);
    if (adding) selected.add(key);
    else selected.delete(key);
    renderProject();
    if (project.open) return;
    const t = COPY[currentLang];
    showNotice((adding ? t.added : t.removed) + labelFor(key));
  });
});

[kind, size, note].forEach(field => field.addEventListener('input', updateMessage));

document.querySelectorAll('[data-copy-channel]').forEach(link => {
  link.addEventListener('click', () => {
    copyText(message.textContent);
    if (project.open) {
      copyState = 'copied';
      renderCopyStatus();
    } else {
      showNotice(COPY[currentLang].channelCopied);
    }
  });
});

document.querySelectorAll('[data-project]').forEach(button => {
  button.addEventListener('click', () => {
    notice.textContent = '';
    copyState = 'default';
    renderCopyStatus();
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

snapshotUz();
document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});
setLang('uz');
document.documentElement.classList.add('ready');
