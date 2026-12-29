'use strict';

const showcase = document.querySelector('.showcase');
const spots = showcase.querySelectorAll('.spot');
const detail = showcase.querySelector('.detail');
const inquiry = detail.querySelector('a');
const exitZoom = detail.querySelector('button');

function showBoth() {
  const previous = showcase.dataset.zoom;
  delete showcase.dataset.zoom;
  detail.hidden = true;
  spots.forEach(spot => {
    spot.hidden = false;
    if (previous === spot.dataset.focus) spot.focus({ preventScroll: true });
  });
}

spots.forEach(spot => {
  spot.hidden = false;
  spot.addEventListener('click', () => {
    const frame = spot.dataset.focus;
    showcase.dataset.zoom = frame;
    inquiry.dataset.frame = frame;
    inquiry.querySelector('span').textContent = frame === 'amber'
      ? 'Спросить об узорчатой оправе'
      : 'Спросить о металлической оправе';
    spots.forEach(point => { point.hidden = true; });
    detail.hidden = false;
    inquiry.focus({ preventScroll: true });
  });
});
exitZoom.addEventListener('click', showBoth);
showcase.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !detail.hidden) showBoth();
});

const sheet = document.querySelector('dialog');
const glasses = sheet.querySelector('#glasses');
const lensChoice = sheet.querySelector('#lenses-choice');
const frame = sheet.querySelector('#frame');
const prescription = sheet.querySelector('#prescription');
const product = sheet.querySelector('#product');
const time = sheet.querySelector('#visit-time');
const message = sheet.querySelector('#message');
const telegram = sheet.querySelector('#tg');
const whatsapp = sheet.querySelector('#wa');
const profile = sheet.querySelector('.manual');
const instagram = sheet.querySelector('#ig');
const statusLine = sheet.querySelector('[role="status"]');
let copying = false;

const frames = {
  round: 'круглые оправы',
  square: 'прямоугольные оправы',
  cat: 'оправы формы «кошачий глаз»',
  aviator: 'оправы формы «авиатор»',
  amber: 'оправы с янтарным узором, как на фото на сайте',
  metal: 'тонкие металлические оправы, как на фото на сайте'
};

function compose(isGlasses) {
  const parts = ['Здравствуйте!'];
  if (isGlasses) {
    parts.push('Хочу подобрать очки.');
    if (frame.value) parts.push('Есть ли у вас ' + frames[frame.value] + '?');
    if (prescription.value === 'yes') parts.push('У меня есть рецепт.');
    if (prescription.value === 'no') parts.push('Рецепта нет. Можно ли проверить зрение у вас?');
    if (!frame.value && !prescription.value) parts.push('Что взять с собой на подбор?');
  } else {
    const name = product.value.trim();
    parts.push(name
      ? 'Подскажите, есть ли в наличии контактные линзы «' + name + '»?'
      : 'Хочу подобрать контактные линзы. Что нужно для подбора?');
  }
  if (time.value.trim()) parts.push('Мне удобно прийти ' + time.value.trim() + '. Подойдёт ли это время?');
  return parts.join(' ');
}

function refresh() {
  const isGlasses = sheet.querySelector('[value="glasses"]').checked;
  glasses.hidden = !isGlasses;
  lensChoice.hidden = isGlasses;
  message.value = compose(isGlasses);
  profile.hidden = true;
  statusLine.textContent = 'При выборе мессенджера текст скопируется. Вставьте его в чат с салоном и отправьте.';
}

if (typeof sheet.showModal === 'function') {
  document.querySelectorAll('[data-request]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      sheet.querySelector('[value="' + link.dataset.request + '"]').checked = true;
      if (link.dataset.frame) frame.value = link.dataset.frame;
      refresh();
      sheet.showModal();
      sheet.scrollTop = 0;
    });
  });
}
sheet.addEventListener('input', refresh);
sheet.querySelector('.close').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', event => {
  if (event.target === sheet) sheet.close();
});

async function copyMessage(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Local files and restricted browsers may only allow selection-based copying.
    }
  }
  if (!sheet.open || message.value !== text) return false;
  message.focus();
  message.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  }
}

async function openChannel(event) {
  event.preventDefault();
  if (copying) return;
  const channel = event.currentTarget;
  const text = message.value;
  copying = true;
  const copied = await copyMessage(text);
  copying = false;
  if (!sheet.open || message.value !== text) return;
  profile.href = channel.href;
  profile.textContent = 'Открыть ' + channel.textContent.trim() + ' ↗';
  profile.hidden = false;
  if (!copied) {
    statusLine.textContent = 'Текст выделен. Скопируйте его вручную, затем откройте профиль и вставьте сообщение в чат.';
    return;
  }
  statusLine.textContent = 'Текст скопирован. Вставьте его в переписку с салоном.';
  window.location.assign(channel.href);
}

telegram.addEventListener('click', openChannel);
whatsapp.addEventListener('click', openChannel);
instagram.addEventListener('click', openChannel);
