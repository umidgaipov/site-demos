'use strict';

const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));

const menu = one('.menu');
const nav = one('#navigation');

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('visible', open);
}

menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('visible')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('visible')) {
    toggleMenu(false);
    menu.focus();
  }
});

const scenes = all('.scene');
const showcase = one('.showcase');
const dialog = one('dialog');
const fullImage = one('dialog img');
let active = 0;

function fullPhoto() {
  const photo = scenes[active].querySelector('img');
  fullImage.src = photo.src;
  fullImage.alt = photo.alt;
}

function changeScene(step) {
  const previous = scenes[active];
  if (previous.contains(document.activeElement)) showcase.focus({ preventScroll: true });
  active = (active + step + scenes.length) % scenes.length;
  scenes.forEach((scene, index) => {
    scene.inert = active !== index;
    scene.classList.toggle('active', active === index);
  });
  one('#current').textContent = String(active + 1).padStart(2, '0');
  one('#scene-title').textContent = scenes[active].dataset.title;
  if (dialog.open) fullPhoto();
}

all('[data-step]').forEach(button => {
  button.addEventListener('click', () => changeScene(Number(button.dataset.step)));
});

[showcase, dialog].forEach(view => {
  view.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') changeScene(-1);
    if (event.key === 'ArrowRight') changeScene(1);
  });
  let start;
  view.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  view.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      changeScene(dx < 0 ? 1 : -1);
    }
    start = null;
  });
});
one('.enlarge').addEventListener('click', () => {
  fullPhoto();
  dialog.showModal();
});
one('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

const details = all('.choices details');
const fragment = one('.fragment img');
const zoom = one('#zoom');
const products = all('input[name="product"]');

function magnify() {
  fragment.style.setProperty('--zoom', zoom.value / 100);
  one('#scale').textContent = zoom.value + '%';
}

function showDetail(item) {
  details.forEach(other => { other.open = other === item; });
  const point = one('[data-detail="' + item.id + '"]');
  fragment.src = point.closest('.scene').querySelector('img').src;
  fragment.alt = item.querySelector('summary').textContent + ' крупным планом';
  const [x, y] = item.dataset.focus.split(' ');
  fragment.style.setProperty('--focus', x + '% ' + y + '%');
  zoom.value = item.id === 'hardware' ? '210' : '140';
  magnify();
}

zoom.addEventListener('input', magnify);
all('.point').forEach(point => {
  point.addEventListener('click', () => showDetail(document.getElementById(point.dataset.detail)));
});

details.forEach(item => {
  item.addEventListener('toggle', () => {
    if (item.open) showDetail(item);
  });
  item.querySelector('a').addEventListener('click', () => {
    products.forEach(product => {
      if (product.value === item.id) product.checked = true;
      else if (item.id !== 'hardware' && product.value !== 'hardware') product.checked = false;
    });
    updateRequest();
  });
});

const messengers = all('[data-messenger]');
messengers.forEach(link => { link.dataset.base = link.href; });
const qty = one('#qty');
const note = one('#note');
const preview = one('#preview');
const statusLine = one('#status');
const less = one('#less');
let count = 1;
const names = {
  glass: 'окон и перегородок',
  inside: 'межкомнатных дверей',
  entry: 'входных дверей',
  furniture: 'мебели на заказ',
  hardware: 'фурнитуры'
};

function updateRequest() {
  const selected = products.filter(product => product.checked).map(product => names[product.value]);
  const lines = ['Здравствуйте! Хочу договориться о замере в Ульяновске.'];
  if (selected.length) lines.push('Интересует подбор ' + selected.join(', ') + '.');
  lines.push('Количество проёмов и позиций — ' + count + '.');
  if (note.value.trim()) lines.push(note.value.trim());
  lines.push('Когда возможен замер?');

  const message = lines.join('\n');
  const encoded = '?text=' + encodeURIComponent(message);
  qty.textContent = count;
  less.disabled = count <= 1;
  preview.textContent = message;
  statusLine.textContent = '';
  messengers.forEach(link => { link.href = link.dataset.base + encoded; });
}

one('#request').addEventListener('input', updateRequest);
less.addEventListener('click', () => {
  count = Math.max(1, count - 1);
  updateRequest();
});
one('#more').addEventListener('click', () => {
  count += 1;
  updateRequest();
});

one('#copy').addEventListener('click', async () => {
  const message = preview.textContent;
  try {
    await navigator.clipboard.writeText(message);
    if (message === preview.textContent) statusLine.textContent = 'Заявка скопирована';
  } catch {
    preview.focus();
    const range = document.createRange();
    range.selectNodeContents(preview);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    statusLine.textContent = 'Текст выделен. Скопируйте его через меню или Ctrl+C.';
  }
});

updateRequest();
window.addEventListener('pageshow', updateRequest);
