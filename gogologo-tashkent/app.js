const sentence = document.querySelector('.sentence');
const words = Array.from(sentence.children);
const alternatives = [
  ['Лисичка'],
  ['прячет', 'рисует', 'находит'],
  ['зелёный шарик.', 'зеркало.', 'домик из кубиков.', 'сокровище.']
];

const spoken = document.getElementById('spoken');
words.forEach((word, index) => {
  const choices = [word.textContent, ...alternatives[index]];
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = '<svg aria-hidden="true"><use href="#swap"></use></svg>';
  button.prepend(word);
  sentence.append(button);

  let current = 0;
  button.addEventListener('click', () => {
    current = (current + 1) % choices.length;
    word.textContent = choices[current];
    spoken.textContent = words.map(part => part.textContent).join(' ');
  });
});
document.getElementById('hint').hidden = false;

const exampleEl = document.getElementById('example-message');
const igStatus = document.getElementById('ig-status');
const draftMessage = exampleEl
  ? exampleEl.textContent.trim().replace(/^[«"]|[»"]$/g, '')
  : 'Здравствуйте! Хочу узнать о занятиях в Gogologo.';
let toastTimer = 0;

function fallbackCopy(text) {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.append(field);
  field.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  field.remove();
  return copied;
}

function showCopiedNote(copied) {
  if (!igStatus) return;
  igStatus.textContent = copied
    ? 'Сообщение скопировано. Вставьте его в Instagram.'
    : 'Откроется Instagram. Пример сообщения можно скопировать внизу.';
  igStatus.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    igStatus.hidden = true;
  }, 4500);
}

function copyDraft() {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(draftMessage).then(
      () => showCopiedNote(true),
      () => showCopiedNote(fallbackCopy(draftMessage))
    );
    return;
  }
  showCopiedNote(fallbackCopy(draftMessage));
}

document.querySelectorAll('[data-ig-copy]').forEach(link => {
  link.addEventListener('click', () => {
    copyDraft();
  });
});
