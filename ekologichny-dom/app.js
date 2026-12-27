'use strict';

const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const form = one('#builder');
const fields = form.elements;
const details = all('[name="detail"]');
const preview = one('#preview');
const statusLine = one('#status');
const hint = statusLine.textContent;
const messenger = one('[data-messenger]');
const whatsapp = messenger.getAttribute('href');
const copyButton = one('#copy-request');

function composeRequest() {
  const timber = one('#timber').checked;
  const area = fields.area.value.trim().replace(',', '.');
  const invalid = !timber && area !== '' &&
    (!/^\d+(?:\.\d{1,2})?$/.test(area) || Number(area) <= 0);
  const lines = ['Здравствуйте!'];

  if (timber) {
    lines.push('Прошу рассчитать стоимость пиломатериалов.');
    const size = fields.size.value.trim();
    const amount = fields.amount.value.trim();
    if (size) lines.push('Вид и размеры: ' + size + '.');
    if (amount) lines.push('Количество: ' + amount + '.');
    if (!size) lines.push('Помогите подобрать материал и размеры.');
  } else {
    lines.push('Прошу рассчитать стоимость строительства.');
    lines.push('Тип дома: ' + fields.kind.value.toLowerCase() + '.');
    if (area && !invalid) lines.push('Площадь: ' + area.replace('.', ',') + ' м².');
    const scope = fields.scope.value;
    lines.push(scope ? 'Комплектация: ' + scope.toLowerCase() + '.' : 'Нужен совет по комплектации.');
    const selected = details.filter(item => item.checked).map(item => item.value.toLowerCase());
    if (selected.length) lines.push('Хочу обсудить: ' + selected.join(', ') + '.');
  }

  const wish = fields.wish.value.trim();
  if (wish) lines.push('Пожелания: ' + wish);
  return { message: lines.join('\n'), invalid };
}

function updateRequest() {
  const { message, invalid } = composeRequest();
  one('#building').hidden = one('#timber').checked;
  one('#lumber').hidden = !one('#timber').checked;
  one('#area-message').textContent = invalid ? 'Укажите число больше нуля, до двух знаков после запятой.' : '';
  fields.area.setAttribute('aria-invalid', String(invalid));
  preview.textContent = message;
  statusLine.textContent = invalid ? 'Проверьте площадь или оставьте поле пустым.' : hint;
  copyButton.disabled = invalid;
  if (invalid) {
    messenger.removeAttribute('href');
    messenger.setAttribute('aria-disabled', 'true');
  } else {
    messenger.removeAttribute('aria-disabled');
    messenger.href = whatsapp + '?text=' + encodeURIComponent(message);
  }
}

form.addEventListener('input', updateRequest);
form.addEventListener('submit', event => event.preventDefault());
window.addEventListener('pageshow', updateRequest);
updateRequest();

copyButton.addEventListener('click', async () => {
  const message = preview.textContent;
  try {
    await navigator.clipboard.writeText(message);
    if (message === preview.textContent) statusLine.textContent = 'Заявка скопирована.';
  } catch {
    preview.focus();
    const selection = window.getSelection();
    selection.selectAllChildren(preview);
    statusLine.textContent = 'Текст выделен. Скопируйте его через меню устройства или Ctrl+C.';
  }
});

const hero = one('.hero');
const scenes = all('.scene');
const frames = all('.frame');
const gallery = one('#gallery');
const full = one('#full');
const marker = one('#marker');
const note = one('#note');
const include = one('#include');
const notes = [
  'Стекло огибает угол гостиной. Если вам нравится такой вид, укажите, куда хочется смотреть из окон.',
  'Крыша продолжается над террасой. Подумайте, что разместить под ней — обеденный стол или кресла у сада.',
  'Балки остались на виду, а потолок повторяет скаты крыши. Такой объём можно обсудить для общей гостиной.'
];
let index = 0;

function toggleNote(open) {
  note.hidden = !open;
  marker.setAttribute('aria-expanded', String(open));
  if (open) {
    one('#note-title').textContent = details[index].value;
    one('#note-body').textContent = notes[index];
    include.firstChild.textContent = one('#timber').checked
      ? 'К заявке на коттедж '
      : details[index].checked ? 'К заявке ' : 'Добавить в заявку ';
  }
}

function showScene(next) {
  index = (next + scenes.length) % scenes.length;
  toggleNote(false);
  hero.dataset.scene = String(index);
  scenes.forEach((scene, i) => {
    scene.classList.toggle('current', i === index);
    scene.setAttribute('aria-hidden', String(i !== index));
    frames[i].setAttribute('aria-pressed', String(i === index));
  });
  one('#current').textContent = String(index + 1).padStart(2, '0');
  one('#marker-label').textContent = details[index].value;
  marker.setAttribute('aria-label', 'Деталь кадра: ' + details[index].value);
  full.src = scenes[index].src;
  full.alt = scenes[index].alt;
  one('#caption').textContent = full.alt;
}

marker.addEventListener('click', () => toggleNote(note.hidden));
one('#note .dismiss').addEventListener('click', () => {
  toggleNote(false);
  marker.focus();
});
document.addEventListener('click', event => {
  if (!event.target.closest('.feature')) toggleNote(false);
});
include.addEventListener('click', () => {
  if (one('#timber').checked) fields.kind.value = 'Коттедж';
  details[index].checked = true;
  updateRequest();
  toggleNote(false);
  details[index].focus({ preventScroll: true });
  one('#request').scrollIntoView();
});

frames.forEach((frame, i) => frame.addEventListener('click', () => showScene(i)));
all('[data-step]').forEach(button => {
  button.addEventListener('click', () => showScene(index + Number(button.dataset.step)));
});
all('[data-expand]').forEach(button => {
  button.addEventListener('click', () => {
    toggleNote(false);
    gallery.showModal();
  });
});
one('#gallery .dismiss').addEventListener('click', () => gallery.close());
gallery.addEventListener('click', event => {
  if (event.target === gallery) gallery.close();
});
document.addEventListener('keydown', event => {
  if (!note.hidden && event.key === 'Escape') {
    toggleNote(false);
    marker.focus();
  }
  if (!gallery.open && !event.target.closest('.film')) return;
  if (event.key === 'ArrowRight') showScene(index + 1);
  if (event.key === 'ArrowLeft') showScene(index - 1);
});

function enableSwipe(element) {
  let start = null;
  element.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  element.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 1.6 * Math.abs(dy)) showScene(index + (dx < 0 ? 1 : -1));
    start = null;
  }, { passive: true });
}

enableSwipe(hero);
enableSwipe(full);
showScene(0);
