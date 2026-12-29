const zones = document.querySelector('fieldset');
const show = document.querySelector('.show');
const count = show.querySelector('.count');
const board = document.querySelector('dialog');
const list = board.querySelector('ul');
const toast = document.getElementById('copy-toast');
let toastTimer = null;

function updateSelection() {
  const total = zones.querySelectorAll('input:checked').length;
  count.textContent = String(total);
  show.disabled = total === 0;
  updateDraftLinks();
}

function buildChannelMessage() {
  const picked = Array.from(zones.querySelectorAll('input:checked'))
    .map((input) => input.closest('label').querySelector('b').textContent.trim());
  if (picked.length > 0) {
    return `Здравствуйте! Хочу заехать на мойку Moon (${picked.join(', ')}). Подскажите, есть ли очередь?`;
  }
  return 'Здравствуйте! Хочу заехать на мойку Moon. Подскажите, есть ли очередь?';
}

function updateDraftLinks() {
  const text = encodeURIComponent(buildChannelMessage());
  for (const link of document.querySelectorAll('a[data-draft]')) {
    const base = link.getAttribute('href').split('?')[0];
    link.href = `${base}?text=${text}`;
  }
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

for (const link of document.querySelectorAll('a[data-instagram]')) {
  link.addEventListener('click', () => {
    copyText(buildChannelMessage());
    showToast('Текст обращения скопирован, можно вставить в чат');
  });
}

zones.addEventListener('change', updateSelection);
window.addEventListener('pageshow', updateSelection);
updateSelection();

show.addEventListener('click', () => {
  list.textContent = '';
  for (const zone of zones.querySelectorAll('input:checked')) {
    const item = document.createElement('li');
    item.textContent = zone.closest('label').querySelector('b').textContent;
    const translation = document.createElement('span');
    translation.lang = 'uz';
    translation.textContent = zone.value;
    item.appendChild(translation);
    list.appendChild(item);
  }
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
  ctx.fillText('Мойка', 68, 138);
  ctx.font = 'bold 52px Verdana, sans-serif';
  ctx.fillText('Avtoyuvish', 630, 138, 380);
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
  link.download = 'moon-wash.png';
  link.href = card.toDataURL('image/png');
  link.click();
});
