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
const titleEl = document.querySelector('title');
const metaDesc = document.querySelector('meta[name="description"]');
let noticeTimer;
let currentLang = 'uz';
let copyState = 'default';

const CHOICE_LABELS = {
  uz: {
    kastamonu: 'Kastamonu fasadlari',
    light: 'Javon yoritilishi',
    softtouch: 'Soft Touch fasadlari',
    slat: 'Reykali panel',
    headboard: 'Yumshoq boshliq',
    nightstands: 'Osma tumbalar',
    evrozapil: 'Yevrozapil',
    organizer: 'Tortma organayzeri'
  },
  ru: {
    kastamonu: 'Фасады Kastamonu',
    light: 'Подсветка полок',
    softtouch: 'Фасады Soft Touch',
    slat: 'Реечная панель',
    headboard: 'Мягкое изголовье',
    nightstands: 'Подвесные тумбы',
    evrozapil: 'Еврозапил',
    organizer: 'Органайзер для ящика'
  }
};

const KIND_LABELS = {
  uz: {
    '': "buyurtma bo'yicha korpusli mebel",
    kitchen: 'oshxona',
    wardrobe: 'shkaf-kupe yoki garderob',
    tv: 'TV-zona',
    bedroom: 'yotoqxona',
    other: 'boshqa korpusli mebel'
  },
  ru: {
    '': 'корпусную мебель на заказ',
    kitchen: 'кухню',
    wardrobe: 'шкаф-купе или гардеробную',
    tv: 'ТВ-зону',
    bedroom: 'спальню',
    other: 'другую корпусную мебель'
  }
};

const COPY = {
  uz: {
    greeting: f => `Assalomu alaykum! Novella'dan ${f} buyurtma qilishni muhokama qilmoqchiman.`,
    sizePrefix: "Taxminiy o'lchamlar — ",
    facadePrefix: 'Fasadlar — ',
    detailPrefix: 'Detallar — ',
    closing: "Bepul o'lchov va 3D-loyiha haqida ma'lumot bera olasizmi?",
    added: 'Loyihada · ',
    removed: 'Loyihadan olindi · ',
    removeAria: 'Loyihadan olib tashlash — ',
    defaultCopy: "Bosilganda ariza matni buferga nusxalanadi va Telegram yoki Instagram ochiladi.",
    tgCopied: 'Ariza matni nusxalandi — uni Telegramga joylashtiring.',
    igCopied: 'Ariza matni nusxalandi — uni Instagramga joylashtiring.'
  },
  ru: {
    greeting: f => `Здравствуйте! Хочу обсудить ${f} в Novella.`,
    sizePrefix: 'Примерные размеры — ',
    facadePrefix: 'Фасады — ',
    detailPrefix: 'Детали — ',
    closing: 'Подскажите, как записаться на бесплатный замер и 3D-проект?',
    added: 'В проекте · ',
    removed: 'Убрали из проекта · ',
    removeAria: 'Убрать из проекта — ',
    defaultCopy: 'По нажатию текст заявки скопируется в буфер для вставки в Telegram или Instagram.',
    tgCopied: 'Текст заявки скопирован — вставьте его в Telegram.',
    igCopied: 'Текст заявки скопирован — вставьте его в Instagram.'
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
  const cap = document.querySelector('#wardrobe figcaption');
  if (cap) cap.setAttribute('data-ru', 'Шкафы-купе и гардеробные');
}

function renderCopyStatus() {
  const t = COPY[currentLang];
  copyStatus.textContent = copyState === 'ig' ? t.igCopied : copyState === 'tg' ? t.tgCopied : t.defaultCopy;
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

document.querySelectorAll('[data-telegram]').forEach(link => {
  link.addEventListener('click', () => {
    copyText(message.textContent);
    if (project.open) {
      copyState = 'tg';
      renderCopyStatus();
    } else {
      showNotice(COPY[currentLang].tgCopied);
    }
  });
});

document.querySelectorAll('[data-instagram]').forEach(link => {
  link.addEventListener('click', () => {
    copyText(message.textContent);
    if (project.open) {
      copyState = 'ig';
      renderCopyStatus();
    } else {
      showNotice(COPY[currentLang].igCopied);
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
