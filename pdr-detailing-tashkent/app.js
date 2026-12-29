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
const instagram = document.getElementById('instagram');
const feedback = document.getElementById('feedback');
const manual = document.getElementById('manual');

const advice = {
  body: 'Снимите деталь кузова целиком, затем покажите вмятину под углом к свету. Оставьте в кадре край двери или фары для ориентира.',
  interior: 'Покажите, где в салоне остался след. Снимите обивку при открытой двери без вспышки, чтобы была видна фактура материала.',
  rims: 'Сфотографируйте колесо прямо, затем крупно снимите участок между спицами, где остался налёт.',
  polish: 'Снимите лак под углом к свету. Медленно сместите телефон в сторону, пока в отражении не станут заметны мелкие царапины.'
};

function names() {
  return [...selected].map(zone => zone.textContent.trim()).join(', ');
}

function message() {
  const text = [
    'Здравствуйте, Pdr detailing!',
    vehicle.value && 'Автомобиль: ' + vehicle.value,
    selected.size ? 'Интересует: ' + names() : 'Помогите подобрать уход за автомобилем.',
    question.value.trim(),
    visit.value.trim() && 'Мне удобно: ' + visit.value.trim(),
    'Подскажите, пожалуйста, стоимость и возможное время записи.'
  ];
  return text.filter(Boolean).join('\n');
}

let followLink = false;
let revision = 0;

function updateDraft() {
  revision++;
  followLink = false;
  manual.hidden = true;
  manual.value = '';
  feedback.textContent = '';
  subject.textContent = names() || 'Нужен совет по выбору ухода';
  const draft = message();
  const tgDestination = new URL(telegramProfile);
  tgDestination.searchParams.set('text', draft);
  telegram.href = tgDestination.href;
  const waDestination = new URL(whatsappProfile);
  waDestination.searchParams.set('text', draft);
  whatsapp.href = waDestination.href;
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
inquiry.addEventListener('close', () => { revision++; });
inquiry.addEventListener('input', updateDraft);
vehicle.addEventListener('change', updateDraft);

instagram.addEventListener('click', async event => {
  if (followLink) {
    followLink = false;
    return;
  }
  event.preventDefault();
  const current = ++revision;
  const draft = message();
  try {
    await navigator.clipboard.writeText(draft);
  } catch {
    if (current !== revision || !inquiry.open) return;
    manual.value = draft;
    manual.hidden = false;
    manual.focus();
    manual.select();
    feedback.textContent = 'Скопируйте выделенное сообщение и нажмите Instagram ещё раз.';
    followLink = true;
    return;
  }
  if (current !== revision || !inquiry.open) return;
  const tab = window.open(instagram.href, '_blank');
  if (tab) {
    tab.opener = null;
    feedback.textContent = 'Текст скопирован. Вставьте его в чат с Pdr detailing.';
  } else {
    feedback.textContent = 'Текст скопирован. Нажмите Instagram ещё раз, чтобы открыть профиль.';
    followLink = true;
  }
});
