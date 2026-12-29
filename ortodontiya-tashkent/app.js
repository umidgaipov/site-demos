'use strict';

const model = document.querySelector('.model');
const assemble = document.querySelector('.assemble');
const separatedLabel = model.getAttribute('aria-label');

assemble.hidden = false;
assemble.addEventListener('click', () => {
  const joined = model.classList.toggle('assembled');
  assemble.querySelector('span').textContent = joined ? 'Разобрать брекет' : 'Собрать брекет';
  model.setAttribute('aria-label', joined
    ? 'Собранный брекет. Дуга проходит через паз замка под вишнёвым кольцом.'
    : separatedLabel);
});

const draft = document.querySelector('#draft');
const hint = document.querySelector('#hint');
const instruction = 'При переходе текст скопируется. Вставьте его в чат и отправьте.';
hint.textContent = instruction;

draft.addEventListener('input', () => {
  hint.textContent = draft.value.trim() ? instruction : 'Можно открыть чат и написать там.';
});

function copySelection() {
  draft.focus({ preventScroll: true });
  draft.select();
  try {
    return document.execCommand('copy');
  } catch (error) {
    return false;
  }
}

function showResult(copied) {
  hint.textContent = copied
    ? 'Текст скопирован. Вставьте его в чат и отправьте.'
    : 'Не удалось скопировать автоматически. Выделите сообщение и скопируйте его вручную.';
}

document.querySelectorAll('.channels a').forEach(link => {
  link.addEventListener('click', () => {
    const message = draft.value.trim();
    if (!message) return;

    // Keep the original link activation so the browser can open the chat immediately.
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(message).then(
        () => showResult(true),
        () => showResult(copySelection())
      );
    } else {
      showResult(copySelection());
    }
  });
});
