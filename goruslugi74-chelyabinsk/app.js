'use strict';

const studio = document.querySelector('.studio');
const roomTitle = document.getElementById('room-title');
const switches = document.querySelectorAll('[data-view]');
const choices = document.querySelector('.choices');
const message = document.getElementById('message');
const statusBox = document.getElementById('status');
const whatsappLinks = document.querySelectorAll('.whatsapp');
const work = {
  restore: 'реставрацию ванны',
  enamel: 'эмалировку ванны',
  advice: 'подходящий вариант работ для ванны'
};
const materials = {
  iron: 'Ванна чугунная.',
  steel: 'Ванна стальная.',
  unsure: 'Материал ванны не знаю.'
};
const states = {
  dull: 'Покрытие пожелтело или потемнело.',
  chips: 'На покрытии есть сколы.',
  rough: 'Покрытие стало шероховатым.'
};

function selected(name) {
  return choices.querySelector(`input[name="${name}"]:checked`).value;
}

function updateRequest() {
  message.textContent = `Здравствуйте! Хочу обсудить ${work[selected('scope')]} в Челябинске. ${materials[selected('material')]} ${states[selected('state')]} Подскажите, пожалуйста, что нужно для оценки работ?`;
  whatsappLinks.forEach(link => {
    const url = new URL(link.href);
    url.searchParams.set('text', message.textContent);
    link.href = url.href;
  });
}

switches.forEach(button => {
  button.addEventListener('click', () => {
    const before = button.dataset.view === 'before';
    studio.classList.toggle('is-before', before);
    roomTitle.textContent = `Рисунок ванной комнаты. Ванна ${before ? 'с изношенным покрытием' : 'после обновления покрытия'}`;
    switches.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  });
});
choices.addEventListener('change', updateRequest);
window.addEventListener('pageshow', updateRequest);
updateRequest();

let statusTimer;
function notify(text) {
  clearTimeout(statusTimer);
  statusBox.textContent = text;
  statusTimer = setTimeout(() => { statusBox.textContent = ''; }, 4500);
}

function copySelection() {
  const range = document.createRange();
  range.selectNodeContents(message);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  try {
    if (document.execCommand('copy')) {
      selection.removeAllRanges();
      return true;
    }
  } catch {
    // Текст остаётся выделенным для ручного копирования.
  }
  message.scrollIntoView({ block: 'center' });
  return false;
}

async function copyRequest() {
  let copied = false;
  try {
    await navigator.clipboard.writeText(message.textContent);
    copied = true;
  } catch {
    copied = copySelection();
  }
  notify(copied ? 'Текст заявки скопирован' : 'Скопируйте выделенный текст заявки вручную');
}

document.getElementById('copy').addEventListener('click', copyRequest);
// Ссылка открывается самим браузером в момент клика, независимо от доступа к буферу.
document.querySelectorAll('.telegram').forEach(link => link.addEventListener('click', copyRequest));
