'use strict';

const message = document.querySelector('#message');
const telegram = document.querySelector('#telegram');
const whatsapp = document.querySelector('#whatsapp');
const whatsappBase = whatsapp.href;
const notice = document.querySelector('#notice');
const hint = notice.textContent;
const manual = document.querySelector('#manual');

function prepareQuestion() {
  const goal = document.querySelector('[name="goal"]:checked').value;
  const person = document.querySelector('[name="person"]:checked').value;
  const text = `Здравствуйте! Ищу медицинскую реабилитацию для ${person}. Цель — снова ${goal}. Подскажите, можно ли с этим обратиться к вам и как попасть на первый приём?`;
  message.textContent = text;
  whatsapp.href = whatsappBase + '?text=' + encodeURIComponent(text);
  notice.textContent = hint;
  manual.hidden = true;
}

function copySelection() {
  const range = document.createRange();
  range.selectNodeContents(message);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  if (document.execCommand && document.execCommand('copy')) {
    selection.removeAllRanges();
    return true;
  }
  return false;
}

async function copyQuestion(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Some browsers allow copying a selection even when clipboard access is denied.
    }
  }
  try {
    return copySelection();
  } catch {
    return false;
  }
}

telegram.addEventListener('click', async event => {
  event.preventDefault();
  const text = message.textContent;
  const copied = await copyQuestion(text);
  if (text !== message.textContent) return;

  if (copied) {
    notice.textContent = 'Вопрос скопирован. Вставьте его в чат Telegram.';
    window.location.assign(telegram.href);
  } else {
    notice.textContent = 'Не удалось скопировать автоматически. Скопируйте вопрос вручную и вставьте его в чат.';
    manual.hidden = false;
  }
});

document.querySelector('.questions').addEventListener('change', prepareQuestion);
window.addEventListener('pageshow', prepareQuestion);
prepareQuestion();
