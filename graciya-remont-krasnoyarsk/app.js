const floor = document.querySelector('.floor');
const rooms = Array.from(floor.querySelectorAll('button'));
const dialog = document.querySelector('dialog');
const form = dialog.querySelector('form');
const room = form.elements.room;
const area = form.elements.area;
const works = Array.from(form.querySelectorAll('[name="work"]'));
const preview = document.querySelector('#preview');
const copyStatus = document.querySelector('#copy-status');
const copyLinks = document.querySelectorAll('[data-copy-channel]');
const requests = document.querySelectorAll('[data-request]');
const whatsapp = requests[0].href;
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
  const lines = ['Здравствуйте! Хочу запросить расчёт сметы.'];
  lines.push(room.selectedOptions[0].text + (valid ? ' · ' + size.replace('.', ',') + ' м²' : ''));
  lines.push(tasks.length ? tasks.join(', ') : 'Хочу обсудить состав работ.');
  preview.textContent = lines.join('\n');
}

function changeRoom(target) {
  room.value = target;
  area.value = '';
  if (!worksEdited) {
    const isWhole = target === 'all' || target === 'newbuild' || target === 'house';
    works[0].checked = isWhole;
    works[1].checked = !isWhole && target !== 'bath';
    works[3].checked = target === 'bath';
  }
  copyStatus.textContent = '';
  updateDraft();
}

function copyText(text) {
  const fallbackCopy = () => {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.append(helper);
    helper.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    helper.remove();
    return ok;
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(fallbackCopy);
    return true;
  }
  return fallbackCopy();
}

requests.forEach(link => {
  link.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const byRoom = link.dataset.request === 'room';
    const target = byRoom ? selected.getAttribute('aria-controls') : 'all';
    if (room.value !== target) changeRoom(target);
    else {
      copyStatus.textContent = '';
      updateDraft();
    }
    dialog.showModal();
  });
});

form.addEventListener('input', event => {
  if (works.includes(event.target)) worksEdited = true;
  copyStatus.textContent = '';
  updateDraft();
});
room.addEventListener('change', () => changeRoom(room.value));
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

// Telegram (личный аккаунт) и ВКонтакте открываем без ?text=, копируя черновик в буфер.
copyLinks.forEach(link => {
  link.addEventListener('click', event => {
    updateDraft();
    if (!form.reportValidity()) {
      event.preventDefault();
      return;
    }
    const channel = link.dataset.copyChannel;
    const copied = copyText(preview.textContent);
    copyStatus.textContent = copied
      ? 'Текст заявки скопирован — вставьте его в чат ' + channel + '.'
      : 'Скопируйте текст выше вручную и вставьте в чат ' + channel + '.';
  });
});

form.addEventListener('submit', event => {
  event.preventDefault();
  updateDraft();
  if (!form.reportValidity()) return;
  const destination = new URL(whatsapp);
  destination.searchParams.set('text', preview.textContent);
  window.location.assign(destination.href);
});
