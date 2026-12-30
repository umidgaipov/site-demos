'use strict';

const metaDesc = document.querySelector('meta[name="description"]');
const pageMeta = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.getAttribute('content') : ''
  },
  ru: {
    title: 'Underground Carwash — автомойка в Ташкенте',
    desc: 'Мойка кузова, дисков и арок, уборка салона в Ташкенте, Мирабадский район, улица Шахрисабзская, 3/1. Выберите зоны, уточните очередь по телефону и откройте маршрут до Underground Carwash в Яндекс Картах.'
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
document.querySelectorAll('[data-ru-title]').forEach(el => {
  el.dataset.uzTitle = el.getAttribute('title') || '';
});

const langButtons = document.querySelectorAll('[data-set-lang]');
const zones = document.querySelector('fieldset');
const show = document.querySelector('.show');
const count = show.querySelector('.count');
const board = document.querySelector('dialog');
const boardTitle = document.getElementById('board-title');
const list = board.querySelector('ul');
const toast = document.getElementById('copy-toast');
let toastTimer = null;
let currentLang = 'uz';

function updateSelection() {
  const total = zones.querySelectorAll('input:checked').length;
  count.textContent = String(total);
  show.disabled = total === 0;
}

function buildChannelMessage() {
  const picked = Array.from(zones.querySelectorAll('input:checked'))
    .map((input) => currentLang === 'ru' ? input.value : input.dataset.uzVal);
  if (currentLang === 'ru') {
    if (picked.length > 0) {
      return `Здравствуйте! Хочу заехать на мойку в Underground Carwash (${picked.join(', ')}). Подскажите, есть ли очередь?`;
    }
    return 'Здравствуйте! Хочу заехать на мойку в Underground Carwash. Подскажите, есть ли очередь?';
  }
  if (picked.length > 0) {
    return `Assalomu alaykum! Underground Carwash avtoyuvish shoxobchasiga kelmoqchiman (${picked.join(', ')}). Navbat bormi?`;
  }
  return 'Assalomu alaykum! Underground Carwash avtoyuvish shoxobchasiga kelmoqchiman. Navbat bormi?';
}

function showToast(text) {
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => {});
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  try {
    document.execCommand('copy');
  } catch {
    // Ignore clipboard fallback errors.
  }
  area.remove();
  return Promise.resolve();
}

function buildBoardList() {
  const primaryTitle = currentLang === 'ru' ? 'Мойка' : 'Avtoyuvish';
  const secondaryTitle = currentLang === 'ru' ? 'Avtoyuvish' : 'Мойка';
  const secondaryLang = currentLang === 'ru' ? 'uz' : 'ru';
  boardTitle.textContent = primaryTitle + ' ';
  const sub = document.createElement('span');
  sub.lang = secondaryLang;
  sub.textContent = secondaryTitle;
  boardTitle.appendChild(sub);

  list.textContent = '';
  for (const zone of zones.querySelectorAll('input:checked')) {
    const item = document.createElement('li');
    const primary = currentLang === 'ru' ? zone.value : zone.dataset.uzVal;
    const secondary = currentLang === 'ru' ? zone.dataset.uzVal : zone.value;
    item.textContent = primary;
    const translation = document.createElement('span');
    translation.lang = secondaryLang;
    translation.textContent = secondary;
    item.appendChild(translation);
    list.appendChild(item);
  }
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
  document.querySelectorAll('[data-ru-title]').forEach(el => {
    el.setAttribute('title', currentLang === 'ru' ? el.dataset.ruTitle : el.dataset.uzTitle);
  });
  if (board.open) buildBoardList();
}

langButtons.forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

for (const link of document.querySelectorAll('a[data-copy-channel]')) {
  link.addEventListener('click', () => {
    copyText(buildChannelMessage());
    showToast(currentLang === 'ru'
      ? 'Текст обращения скопирован — можно вставить в чате'
      : 'Murojaat matni nusxalandi — uni chatga joylashtirish mumkin');
  });
}

zones.addEventListener('change', updateSelection);
window.addEventListener('pageshow', updateSelection);
updateSelection();

show.addEventListener('click', () => {
  buildBoardList();
  board.showModal();
});

board.querySelector('.save').addEventListener('click', () => {
  const card = document.createElement('canvas');
  card.width = 1080;
  card.height = 440 + list.children.length * 260;
  const ctx = card.getContext('2d');
  const style = getComputedStyle(document.documentElement);
  const ink = style.getPropertyValue('--ink').trim();
  const water = style.getPropertyValue('--water').trim();
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, card.width, card.height);
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(1080, 0);
  ctx.lineTo(1080, 214);
  ctx.bezierCurveTo(680, 90, 450, 358, 0, 200);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.font = '900 84px Verdana, sans-serif';
  ctx.fillText(currentLang === 'ru' ? 'Мойка' : 'Avtoyuvish', 68, 138);
  ctx.font = 'bold 52px Verdana, sans-serif';
  ctx.fillText(currentLang === 'ru' ? 'Avtoyuvish' : 'Мойка', 630, 138, 380);
  Array.from(list.children).forEach((row, index) => {
    const top = 280 + index * 260;
    ctx.fillStyle = ink;
    ctx.font = 'bold 94px Verdana, sans-serif';
    ctx.fillText(row.firstChild.textContent, 68, top + 97, 944);
    ctx.fillStyle = '#137268';
    ctx.font = 'bold 64px Verdana, sans-serif';
    ctx.fillText(row.lastChild.textContent, 68, top + 181, 944);
    ctx.fillStyle = water;
    ctx.fillRect(68, top + 230, 944, 5);
  });
  ctx.fillStyle = ink;
  ctx.font = 'bold 44px Verdana, sans-serif';
  ctx.fillText(document.querySelector('.brand').textContent.trim(), 68, card.height - 70, 490);
  ctx.textAlign = 'right';
  ctx.fillText(document.querySelector('.line').textContent.trim(), 1012, card.height - 70, 420);
  const link = document.createElement('a');
  link.download = 'underground-carwash.png';
  link.href = card.toDataURL('image/png');
  link.click();
});

setLang('uz');
