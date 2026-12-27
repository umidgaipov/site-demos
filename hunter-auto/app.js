'use strict';

const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const branch = one('#location');
const offices = all('input[name="branch"]');
const work = one('#work');
const workButtons = all('article button');
const vehicle = one('#vehicle');
const note = one('#note');
const preview = one('#preview');
const telegram = all('[data-messenger="telegram"]');
const telegramBase = telegram[0].getAttribute('href');
const selectedText = select => select.selectedOptions[0].textContent;

function renderRequest() {
  const lines = [
    'Здравствуйте! Хочу записаться в Hunter.',
    'Филиал: ' + selectedText(branch),
    'Услуга: ' + selectedText(work)
  ];
  if (vehicle.value.trim()) lines.push('Автомобиль: ' + vehicle.value.trim());
  if (note.value.trim()) lines.push('Комментарий: ' + note.value.trim());
  lines.push('Подскажите, пожалуйста, когда можно приехать?');
  const message = lines.join('\n');
  preview.textContent = message;
  const url = telegramBase + '?text=' + encodeURIComponent(message);
  telegram.forEach(link => { link.href = url; });
}

function chooseBranch(value) {
  branch.value = value;
  offices.forEach(radio => { radio.checked = radio.value === value; });
  renderRequest();
}

function chooseWork(value) {
  work.value = value;
  workButtons.forEach(button => {
    const active = button.dataset.work === value;
    button.setAttribute('aria-expanded', String(active));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
  });
  const twoDigits = n => ('0' + n).slice(-2);
  one('#work-number').textContent = twoDigits(work.selectedIndex + 1) + ' / ' + twoDigits(work.options.length);
  one('#work-label').textContent = selectedText(work);
  renderRequest();
}

offices.forEach(radio => radio.addEventListener('change', () => chooseBranch(radio.value)));
branch.addEventListener('change', () => chooseBranch(branch.value));
work.addEventListener('change', () => chooseWork(work.value));
all('.pin').forEach(pin => pin.addEventListener('click', () => chooseWork(pin.dataset.work)));
workButtons.forEach(button => button.addEventListener('click', () => {
  if (button.getAttribute('aria-expanded') === 'true') {
    button.setAttribute('aria-expanded', 'false');
    document.getElementById(button.getAttribute('aria-controls')).hidden = true;
  } else {
    chooseWork(button.dataset.work);
  }
}));
[vehicle, note].forEach(field => field.addEventListener('input', renderRequest));

const scenes = all('.scene');
let frame = 0;
function changeFrame(step) {
  frame = (frame + step + scenes.length) % scenes.length;
  scenes.forEach((scene, index) => { scene.hidden = frame !== index; });
  one('#frame').textContent = '0' + (frame + 1);
  one('.gallery').classList.toggle('second', frame === 1);
}
all('.gallery button').forEach((button, i) => {
  button.addEventListener('click', () => changeFrame(i ? 1 : -1));
});

const toggle = one('#toggle');
const nav = one('#nav');
function menu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
toggle.addEventListener('click', () => menu(toggle.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) menu(false);
});

const notice = one('#notice');
const manual = one('#notice textarea');
let timer;
function closeNotice() {
  clearTimeout(timer);
  notice.hidden = true;
  manual.value = '';
}
one('#notice button').addEventListener('click', closeNotice);
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (nav.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
  closeNotice();
});

// The calling link keeps its native navigation, including when clipboard access is denied.
function legacyCopy(message) {
  const area = document.createElement('textarea');
  const previous = document.activeElement;
  area.value = message;
  area.readOnly = true;
  area.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px';
  document.body.appendChild(area);
  try {
    area.focus();
    area.select();
    area.setSelectionRange(0, message.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    area.remove();
    if (previous) previous.focus({ preventScroll: true });
  }
}

async function copyRequest(forDirect) {
  const message = preview.textContent;
  let copied = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(message);
      copied = true;
    }
  } catch {
    // Some browsers restrict clipboard writes once a new tab is opened.
  }
  if (!copied) copied = legacyCopy(message);

  closeNotice();
  manual.hidden = copied;
  const hint = forDirect ? ' Вставьте текст в директ @hunter_avtoservis.' : '';
  one('#notice p').textContent = (copied ? 'Заявка скопирована.' : 'Скопируйте текст вручную.') + hint;
  notice.hidden = false;
  if (!copied) {
    manual.value = message;
    manual.focus({ preventScroll: true });
    manual.select();
  } else if (!forDirect) {
    timer = setTimeout(closeNotice, 3500);
  }
}

one('#copy-request').addEventListener('click', () => copyRequest(false));
all('[data-messenger="instagram"]').forEach(link => {
  link.addEventListener('click', () => copyRequest(true));
});

chooseBranch(branch.value);
chooseWork(work.value);
