const floor = document.querySelector('.floor');
const rooms = Array.from(floor.querySelectorAll('button'));
const dialog = document.querySelector('dialog');
const form = dialog.querySelector('form');
const room = form.elements.room;
const area = form.elements.area;
const works = Array.from(form.querySelectorAll('[name="work"]'));
const preview = document.querySelector('#preview');
const requests = document.querySelectorAll('[data-request]');
const whatsapp = requests[0].href;
const copyStatus = document.querySelector('#copy-status');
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

// Telegram-группа не принимает текст в ссылке: копируем черновик, ссылка открывается сама.
document.querySelectorAll('[data-channel]').forEach(link => {
  link.addEventListener('click', event => {
    updateDraft();
    if (form.contains(link) && !form.reportValidity()) {
      event.preventDefault();
      return;
    }
    const copied = navigator.clipboard
      ? navigator.clipboard.writeText(preview.textContent)
      : Promise.reject();
    copied.then(
      () => { copyStatus.textContent = 'Текст заявки скопирован.'; },
      () => { copyStatus.textContent = 'Не удалось скопировать. Выделите текст заявки и скопируйте вручную.'; }
    );
  });
});

requests.forEach(link => {
  link.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const byRoom = link.dataset.request === 'room';
    const target = byRoom ? selected.getAttribute('aria-controls') : 'all';
    if (room.value !== target) changeRoom(target);
    else updateDraft();
    copyStatus.textContent = '';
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

form.addEventListener('submit', event => {
  event.preventDefault();
  updateDraft();
  if (!form.reportValidity()) return;
  const destination = new URL(whatsapp);
  destination.searchParams.set('text', preview.textContent);
  window.location.assign(destination.href);
});
