const floor = document.querySelector('.floor');
const rooms = Array.from(floor.querySelectorAll('button'));
const dialog = document.querySelector('dialog');
const form = dialog.querySelector('form');
const room = form.elements.room;
const area = form.elements.area;
const works = Array.from(form.querySelectorAll('[name="work"]'));
const preview = document.querySelector('#preview');
const copyBtn = document.querySelector('#copy-draft');
const copyHint = document.querySelector('#copy-hint');
const requests = document.querySelectorAll('[data-request]');
const whatsapp = requests[0].href;
const defaultHint = copyHint.innerHTML;
let selected = rooms[0];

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
}

function copyText(statusText) {
  updateDraft();
  const text = preview.textContent;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      copyHint.textContent = statusText;
    }, () => {
      copyHint.textContent = 'Не удалось скопировать автоматически. Выделите текст выше.';
    });
    return;
  }
  copyHint.textContent = 'Скопируйте текст заявки выше и вставьте в сообщение.';
}

function changeRoom(target) {
  room.value = target;
  area.value = '';
  updateDraft();
}

requests.forEach(link => {
  link.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const byRoom = link.dataset.request === 'room';
    const target = byRoom ? selected.getAttribute('aria-controls') : 'all';
    if (room.value !== target) changeRoom(target);
    else updateDraft();
    copyHint.innerHTML = defaultHint;
    dialog.showModal();
  });
});

form.addEventListener('input', updateDraft);
room.addEventListener('change', () => changeRoom(room.value));
copyBtn.addEventListener('click', () => copyText('Текст заявки скопирован. Вставьте его в сообщение во ВКонтакте.'));
dialog.querySelector('[data-copy-vk]').addEventListener('click', () => copyText('Текст скопирован в буфер обмена для ВКонтакте.'));
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

form.addEventListener('submit', event => {
  event.preventDefault();
  updateDraft();
  if (!form.reportValidity()) return;
  const target = new URL(whatsapp);
  target.searchParams.set('text', preview.textContent);
  window.location.assign(target.href);
});
