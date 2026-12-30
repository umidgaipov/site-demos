'use strict';

const metaDesc = document.querySelector('meta[name="description"]');
const pageMeta = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.getAttribute('content') : ''
  },
  ru: {
    title: 'Сам Мой H2O — автомойка в Ташкенте',
    desc: 'Мойка кузова, дисков и арок, уборка салона в Ташкенте. Выберите зоны, напишите в Instagram и откройте маршрут до автомойки Сам Мой H2O в Яндекс Картах.'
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

const langButtons = document.querySelectorAll('[data-set-lang]');
const zones = document.querySelector('fieldset');
const show = document.querySelector('.show');
const count = show.querySelector('.count');
const board = document.querySelector('dialog');
const boardTitle = document.getElementById('board-title');
const list = board.querySelector('ul');
let currentLang = 'uz';

function updateSelection() {
  const total = zones.querySelectorAll('input:checked').length;
  count.textContent = String(total);
  show.disabled = total === 0;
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
  if (board.open) buildBoardList();
}

langButtons.forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

zones.addEventListener('change', updateSelection);
window.addEventListener('pageshow', updateSelection);
updateSelection();

show.addEventListener('click', () => {
  buildBoardList();
  board.showModal();
});

// Keep the selection readable at the bay even without a connection.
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
  ctx.fillText(document.querySelector('.brand').textContent.trim(), 68, card.height - 70, 440);
  ctx.textAlign = 'right';
  ctx.fillText(document.querySelector('.line').textContent.trim(), 1012, card.height - 70, 440);
  const link = document.createElement('a');
  link.download = 'sam-moy-h2o-wash.png';
  link.href = card.toDataURL('image/png');
  link.click();
});

setLang('uz');
