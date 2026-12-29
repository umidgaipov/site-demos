'use strict';

const zones = [...document.querySelectorAll('[data-zone]')];
const selected = new Set();
const selection = document.getElementById('selection');
const tip = document.getElementById('tip');
const generalTip = tip.textContent;
const inquiry = document.getElementById('inquiry');
const subject = document.getElementById('subject');
const vehicle = document.getElementById('vehicle');
const question = document.getElementById('question');
const visit = document.getElementById('visit');
const telegram = document.getElementById('telegram');
const telegramProfile = telegram.href;
const whatsapp = document.getElementById('whatsapp');
const whatsappProfile = whatsapp.href;

const advice = {
  body: 'Снимите деталь кузова целиком, затем покажите пятно или след вблизи. Оставьте в кадре край двери или фары для ориентира.',
  interior: 'Покажите, где в салоне остался след. Снимите обивку при открытой двери без вспышки, чтобы была видна фактура материала.',
  rims: 'Сфотографируйте колесо прямо, затем крупно снимите участок между спицами, где остался налёт.',
  polish: 'Снимите лак под углом к свету. Медленно сместите телефон в сторону, пока в отражении не станут заметны мелкие царапины.'
};

function names() {
  return [...selected].map(zone => zone.textContent.trim()).join(', ');
}

function message() {
  const text = [
    'Здравствуйте, МД детейлинг!',
    vehicle.value && 'Автомобиль: ' + vehicle.value,
    selected.size ? 'Интересует уход: ' + names() : 'Помогите подобрать уход за автомобилем.',
    question.value.trim(),
    visit.value.trim() && 'Мне удобно: ' + visit.value.trim(),
    'Подскажите, пожалуйста, стоимость и возможное время записи.'
  ];
  return text.filter(Boolean).join('\n');
}

function withText(base) {
  const destination = new URL(base);
  destination.searchParams.set('text', message());
  return destination.href;
}

function updateDraft() {
  subject.textContent = names() || 'Нужен совет по выбору ухода';
  telegram.href = withText(telegramProfile);
  whatsapp.href = withText(whatsappProfile);
}

for (const zone of zones) {
  zone.addEventListener('click', () => {
    if (selected.has(zone)) selected.delete(zone);
    else selected.add(zone);
    zone.setAttribute('aria-pressed', String(selected.has(zone)));
    selection.textContent = names() || 'Можно попросить совет по уходу';
    const latest = [...selected].at(-1);
    tip.textContent = latest ? advice[latest.dataset.zone] : generalTip;
    updateDraft();
  });
}

document.getElementById('discuss').addEventListener('click', () => {
  updateDraft();
  inquiry.showModal();
});

inquiry.querySelector('.close').addEventListener('click', () => inquiry.close());
document.getElementById('edit').addEventListener('click', () => {
  inquiry.close();
  ([...selected].at(-1) || zones[0]).focus();
});
inquiry.addEventListener('click', event => {
  if (event.target !== inquiry) return;
  const box = inquiry.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) inquiry.close();
});
inquiry.addEventListener('input', updateDraft);
vehicle.addEventListener('change', updateDraft);
