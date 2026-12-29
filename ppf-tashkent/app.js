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
const profile = telegram.href;
const copy = document.getElementById('copy');
const feedback = document.getElementById('feedback');
const manual = document.getElementById('manual');

const advice = {
  body: 'Снимите капот или деталь кузова целиком, затем покажите скол или край элемента вблизи. Оставьте в кадре край двери или фары для ориентира.',
  roof: 'Снимите крышу и верхние стойки под небольшим углом без яркого встречного солнца, чтобы были видны кромки и возможные следы.',
  sills: 'Сфотографируйте порог сбоку целиком, затем крупно снимите участок возле арки, где чаще появляются сколы.',
  film: 'Снимите поверхность под углом к свету. Медленно сместите телефон в сторону, чтобы показать состояние лака и ровность блика.'
};

function names() {
  return [...selected].map(zone => zone.textContent.trim()).join(', ');
}

function message() {
  const text = [
    'Здравствуйте, Ppf!',
    vehicle.value && 'Автомобиль: ' + vehicle.value,
    selected.size ? 'Интересуют зоны: ' + names() : 'Нужна консультация по оклейке автомобиля.',
    question.value.trim(),
    visit.value.trim() && 'Мне удобно: ' + visit.value.trim(),
    'Подскажите, пожалуйста, стоимость и возможное время записи.'
  ];
  return text.filter(Boolean).join('\n');
}

let revision = 0;

function updateDraft() {
  revision++;
  manual.hidden = true;
  manual.value = '';
  feedback.textContent = '';
  subject.textContent = names() || 'Нужен совет по выбору зон';
  const destination = new URL(profile);
  destination.searchParams.set('text', message());
  telegram.href = destination.href;
}

for (const zone of zones) {
  zone.addEventListener('click', () => {
    if (selected.has(zone)) selected.delete(zone);
    else selected.add(zone);
    zone.setAttribute('aria-pressed', String(selected.has(zone)));
    selection.textContent = names() || 'Можно попросить совет по выбору зон';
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

copy.addEventListener('click', async () => {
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
    feedback.textContent = 'Скопируйте выделенное сообщение и вставьте его в чат с Ppf.';
    return;
  }
  if (current !== revision || !inquiry.open) return;
  feedback.textContent = 'Текст скопирован. Вставьте его в чат с Ppf.';
});
