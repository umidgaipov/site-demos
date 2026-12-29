'use strict';

const studio = document.querySelector('.studio');
const colors = studio.querySelectorAll('[data-color]');
colors.forEach(button => {
  button.addEventListener('click', () => {
    studio.dataset.laces = button.dataset.color;
    colors.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  });
});

const feet = [document.getElementById('left'), document.getElementById('right')];
const question = document.getElementById('question');
const error = document.getElementById('error');
const statusLine = document.getElementById('status');
const whatsappLink = document.getElementById('whatsapp');

function compose() {
  const person = document.querySelector('input[name="who"]:checked').value;
  const measurements = [];
  const invalid = [];
  feet.forEach((field, index) => {
    const raw = field.value.trim().replace(',', '.');
    const valid = !raw || (/^\d{1,2}(?:\.\d{1,2})?$/.test(raw) && Number(raw) > 0);
    field.setAttribute('aria-invalid', String(!valid));
    if (!valid) {
      invalid.push(index ? 'правая' : 'левая');
    } else if (raw) {
      const cm = String(Number(raw)).replace('.', ',');
      measurements.push((index ? 'правая' : 'левая') + ' ' + cm + ' см');
    }
  });
  error.textContent = invalid.length
    ? 'Проверьте замеры (' + invalid.join(', ') + '). Введите длину в сантиметрах или оставьте поле пустым.'
    : '';
  const details = measurements.length ? ' Длина стопы: ' + measurements.join(', ') + '.' : '';
  const text = 'Здравствуйте! Ищу ортопедическую обувь ' + person + '.' + details +
    ' Какие пары есть в наличии и где их можно примерить в Ташкенте?';
  question.textContent = text;
  if (whatsappLink) {
    whatsappLink.href = 'https://wa.me/998999964448?text=' + encodeURIComponent(text);
  }
  statusLine.textContent = '';
}

document.querySelectorAll('input[name="who"]').forEach(field => field.addEventListener('change', compose));
feet.forEach(field => field.addEventListener('input', compose));
window.addEventListener('pageshow', compose);
compose();

function copySelection() {
  const range = document.createRange();
  range.selectNodeContents(question);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  const copied = document.execCommand && document.execCommand('copy');
  if (copied) selection.removeAllRanges();
  return copied;
}

async function copyQuestion() {
  compose();
  const text = question.textContent;
  let copied = false;
  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    if (question.textContent !== text) return;
    try {
      copied = copySelection();
    } catch {
      copied = false;
    }
  }
  if (question.textContent === text) {
    statusLine.textContent = copied
      ? 'Вопрос скопирован. Вставьте его в сообщение.'
      : 'Скопируйте текст вопроса вручную.';
  }
}

// Открытие ссылки остаётся штатным действием клика, без ожидания буфера.
document.querySelectorAll('.copy, .socials a').forEach(control => {
  control.addEventListener('click', copyQuestion);
});
