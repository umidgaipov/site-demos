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

const sampleEl = document.getElementById('sample-message');
const toastEl = document.getElementById('copy-toast');
let toastTimer = null;

function getSampleMessage() {
  if (!sampleEl) return '';
  return sampleEl.textContent.trim().replace(/^[«"]+|[»"]+$/g, '');
}

function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

function copyText(text) {
  if (!text) return Promise.resolve(false);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 3500);
}

document.querySelectorAll('[data-copy-channel]').forEach(link => {
  link.addEventListener('click', () => {
    const channel = link.dataset.copyChannel;
    copyText(getSampleMessage()).then(copied => {
      if (copied) {
        showToast(`Пример сообщения скопирован — откройте ${channel}`);
      }
    });
  });
});
