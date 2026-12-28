'use strict';

const scenes = Array.from(document.querySelectorAll('.scene'));
const score = document.querySelector('#score');
const again = document.querySelector('#again');
const feedback = document.querySelector('.feedback');

function updateScore() {
  const count = scenes.filter(scene => scene.classList.contains('found')).length;
  score.textContent = `Найдено ${count} из ${scenes.length}`;
  again.hidden = count !== scenes.length;
  feedback.textContent = again.hidden ? '' : 'Ура! Все предметы нашлись.';
}

document.querySelector('.progress').hidden = false;
scenes.forEach(scene => {
  const picture = scene.querySelector('.picture');
  const object = scene.querySelector('.object');
  const hint = scene.querySelector('.hint');
  object.hidden = hint.hidden = false;

  function showHint() {
    if (object.disabled) return;
    if (scene.classList.contains('hinted')) {
      scene.classList.add('revealed');
      hint.textContent = 'Нажми на предмет в кружке';
    } else {
      scene.classList.add('hinted');
      hint.textContent = hint.dataset.clue;
    }
  }

  hint.addEventListener('click', showHint);
  picture.addEventListener('click', event => {
    if (object.disabled) return;
    if (event.target !== object) {
      showHint();
      return;
    }
    scene.classList.add('found');
    object.disabled = hint.disabled = true;
    hint.textContent = 'Нашли!';
    updateScore();
  });
});

again.addEventListener('click', () => {
  scenes.forEach(scene => {
    scene.classList.remove('found', 'hinted', 'revealed');
    scene.querySelector('.object').disabled = false;
    const hint = scene.querySelector('.hint');
    hint.disabled = false;
    hint.textContent = 'Подсказка';
  });
  updateScore();
  scenes[0].querySelector('.hint').focus();
});

const message = document.querySelector('.message');
const initialText = message.textContent;
const notice = document.querySelector('.notice');
const instruction = 'Нажмите на мессенджер. Текст скопируется, останется вставить его в чат.';
const topics = document.querySelectorAll('.topics button');

document.querySelector('.topics').hidden = false;
notice.textContent = instruction;
topics.forEach(topic => {
  topic.addEventListener('click', () => {
    topics.forEach(button => button.setAttribute('aria-pressed', String(button === topic)));
    message.textContent = topic.dataset.message || initialText;
    notice.textContent = instruction;
  });
});

function copySelection() {
  const selection = window.getSelection();
  if (!selection) return false;
  selection.selectAllChildren(message);
  try {
    if (document.execCommand && document.execCommand('copy')) {
      selection.removeAllRanges();
      return true;
    }
  } catch {
    // Keep the text selected for manual copying.
  }
  return false;
}

async function copyMessage() {
  const text = message.textContent;
  let copied = false;
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      copied = true;
    }
  } catch {
    // Some browsers restrict clipboard access when a new tab opens.
  }
  if (message.textContent !== text) return;
  if (!copied) copied = copySelection();
  notice.textContent = copied
    ? 'Текст скопирован. Вставьте его в чат и отправьте, когда будете готовы.'
    : 'Скопируйте сообщение выше вручную и вставьте его в чат.';
}

// Native links open even if clipboard access is unavailable.
document.querySelectorAll('.channels a').forEach(link => {
  link.addEventListener('click', copyMessage);
});
