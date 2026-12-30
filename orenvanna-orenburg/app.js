'use strict';

const studio = document.querySelector('.studio');
const roomTitle = document.getElementById('room-title');
const switches = document.querySelectorAll('[data-fixture]');
const choices = document.querySelector('.choices');
const message = document.getElementById('message');
const statusBox = document.getElementById('status');
const work = {
  full: 'ремонт санузла под ключ',
  tile: 'укладку плитки в санузле',
  plumbing: 'сантехнические работы'
};
const fittings = {
  bath: 'Планирую установить ванну.',
  shower: 'Планирую установить душевую.',
  unsure: 'Пока выбираю между ванной и душевой.'
};

function selected(name) {
  return choices.querySelector(`input[name="${name}"]:checked`).value;
}

function updateRequest() {
  const fixture = selected('fixture');
  const layout = selected('layout') === 'combined' ? 'совмещённый' : 'раздельный';
  const scope = work[selected('scope')];
  message.textContent = `Здравствуйте! Хочу обсудить ${scope} в Оренбурге. Санузел ${layout}. ${fittings[fixture]} Что нужно для оценки работ?`;

  // При ответе «Пока выбираю» на иллюстрации остаётся последний просмотренный вариант.
  if (fixture === 'unsure') return;
  const shower = fixture === 'shower';
  studio.classList.toggle('is-shower', shower);
  roomTitle.textContent = `Ванная в разрезе. ${shower ? 'Душевая' : 'Ванна'}, тумба с раковиной и зеркало`;
  switches.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.fixture === fixture));
  });
}

switches.forEach(button => {
  button.addEventListener('click', () => {
    choices.querySelector(`input[name="fixture"][value="${button.dataset.fixture}"]`).checked = true;
    updateRequest();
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
