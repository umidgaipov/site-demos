const floor = document.querySelector('.floor');
const rooms = Array.from(floor.querySelectorAll('button'));
const dialog = document.querySelector('dialog');
const form = dialog.querySelector('form');
const room = form.elements.room;
const area = form.elements.area;
const works = Array.from(form.querySelectorAll('[name="work"]'));
const preview = document.querySelector('#preview');
const hint = form.querySelector('.hint');
const defaultHint = hint.textContent;
const requests = document.querySelectorAll('[data-request]');
const telegram = requests[0].href;
let selected = rooms[0];
let worksEdited = false;

// Миниатюра повторяет геометрию плана без интерактивных элементов.
const miniature = document.createElement('span');
miniature.className = 'floor';
rooms.forEach(button => {
  const id = button.getAttribute('aria-controls');
  const shape = document.createElement('span');
  shape.className = button.className;
  button.querySelectorAll('i').forEach(line => shape.append(line.cloneNode()));
  miniature.append(shape);

  room.add(new Option(button.textContent.trim(), id));
  button.addEventListener('click', () => {
    selected = button;
    rooms.forEach(item => {
      const active = item === selected;
      item.setAttribute('aria-pressed', String(active));
      document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
    });
  });
});
document.querySelector('.mini').append(miniature);

function updateDraft() {
  const size = area.value.trim();
  const valid = /^\d+(?:[.,]\d+)?$/.test(size) && Number(size.replace(',', '.')) > 0;
  area.setCustomValidity(size && !valid ? 'Введите площадь больше нуля в квадратных метрах.' : '');

  const tasks = works.filter(item => item.checked).map(item => item.value);
  const lines = ['Здравствуйте! Хочу запросить смету.'];
  lines.push(room.selectedOptions[0].text + (valid ? ' · ' + size.replace('.', ',') + ' м²' : ''));
  lines.push(tasks.length ? tasks.join(', ') : 'Хочу обсудить состав работ.');
  preview.textContent = lines.join('\n');
  hint.textContent = defaultHint;
}

function changeRoom(target) {
  room.value = target;
  area.value = '';
  if (!worksEdited) {
    works[0].checked = target === 'all';
    works[1].checked = target !== 'all';
  }
  updateDraft();
}

function fallbackCopy(text) {
  const temp = document.createElement('textarea');
  temp.value = text;
  temp.setAttribute('readonly', '');
  temp.style.position = 'fixed';
  temp.style.opacity = '0';
  document.body.append(temp);
  temp.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  temp.remove();
  return ok;
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return fallbackCopy(text);
    }
  }
  return fallbackCopy(text);
}

requests.forEach(link => {
  link.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const byRoom = link.dataset.request === 'room';
    const target = byRoom ? selected.getAttribute('aria-controls') : 'all';
    if (room.value !== target) changeRoom(target);
    else updateDraft();
    dialog.showModal();
  });
});

form.addEventListener('input', event => {
  if (works.includes(event.target)) worksEdited = true;
  updateDraft();
});
room.addEventListener('change', () => changeRoom(room.value));
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  updateDraft();
  if (!form.reportValidity()) return;
  const copied = await copyText(preview.textContent);
  if (copied) {
    hint.textContent = 'Текст скопирован. Открываем бот Orp строй — вставьте его в чат и отправьте.';
    setTimeout(() => window.location.assign(telegram), 200);
    return;
  }
  const link = document.createElement('a');
  link.href = telegram;
  link.textContent = 't.me/orp_feedback_bot';
  link.style.textDecoration = 'underline';
  hint.textContent = 'Выделите текст выше и скопируйте вручную, потом откройте бот: ';
  hint.append(link);
});
