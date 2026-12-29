const floor = document.querySelector('.floor');
const rooms = Array.from(floor.querySelectorAll('button'));
const dialog = document.querySelector('dialog');
const form = dialog.querySelector('form');
const room = form.elements.room;
const area = form.elements.area;
const works = Array.from(form.querySelectorAll('[name="work"]'));
const preview = document.querySelector('#preview');
const hint = form.querySelector('.hint');
const requests = document.querySelectorAll('[data-request]');
const telegramChannel = requests[0].href;
const defaultHint = hint.textContent;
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
  const lines = ['Здравствуйте! Хочу обсудить проект.'];
  lines.push(room.selectedOptions[0].text + (valid ? ' · ' + size.replace('.', ',') + ' м²' : ''));
  lines.push(tasks.length ? tasks.join(', ') : 'Хочу обсудить состав работ.');
  preview.textContent = lines.join('\n');
}

function changeRoom(target) {
  room.value = target;
  area.value = '';
  if (!worksEdited) {
    works[0].checked = target === 'all';
    works[2].checked = target !== 'all';
  }
  updateDraft();
}

function copyText(text) {
  const fallback = () => {
    const buffer = document.createElement('textarea');
    buffer.value = text;
    buffer.setAttribute('readonly', '');
    buffer.style.position = 'fixed';
    buffer.style.opacity = '0';
    form.append(buffer);
    buffer.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    buffer.remove();
    return ok;
  };
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true).catch(fallback);
  }
  return Promise.resolve(fallback());
}

requests.forEach(link => {
  link.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    hint.textContent = defaultHint;
    const byRoom = link.dataset.request === 'room';
    const target = byRoom ? selected.getAttribute('aria-controls') : 'all';
    if (room.value !== target) changeRoom(target);
    else updateDraft();
    dialog.showModal();
  });
});

form.addEventListener('input', event => {
  if (works.includes(event.target)) worksEdited = true;
  hint.textContent = defaultHint;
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
    hint.textContent = 'Текст скопирован. Открываем Telegram-канал Olly. S.';
    window.location.assign(telegramChannel);
    return;
  }
  hint.textContent = 'Не удалось скопировать автоматически. Скопируйте текст выше и откройте ';
  const fallbackLink = document.createElement('a');
  fallbackLink.href = telegramChannel;
  fallbackLink.target = '_blank';
  fallbackLink.rel = 'noopener noreferrer';
  fallbackLink.className = 'text-link';
  fallbackLink.textContent = 'Telegram-канал Olly. S';
  hint.append(fallbackLink, '.');
});
