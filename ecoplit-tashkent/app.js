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
const telegram = requests[0].href;
let selected = rooms[0];
let worksEdited = false;
let currentLang = 'uz';

const metaDesc = document.querySelector('meta[name="description"]');
const uzTitle = document.title;
const ruTitle = 'Ремонт квартир под ключ в Ташкенте — Ecoplit';
const uzDesc = metaDesc ? metaDesc.content : '';
const ruDesc = 'Ecoplit в Ташкенте. Ремонт квартир под ключ. Посмотрите этапы ремонта и запросите смету.';
const i18nData = {
  uz: {
    defaultHint: 'Bosganda ariza matni nusxalanadi. Uni Ecoplit Telegram-kanaliga joylashtiring.',
    invalidArea: "Maydonni noldan katta kvadrat metrda kiriting.",
    greeting: "Assalomu alaykum! Smeta so'ramoqchiman.",
    fallbackWork: 'Ishlar tarkibini muhokama qilmoqchiman.',
    copied: 'Matn nusxalandi. Uni Ecoplit Telegram-kanaliga joylashtiring.',
    manual: "Yuqoridagi matnni qo'lda nusxalang va Ecoplit Telegram-kanaliga joylashtiring."
  },
  ru: {
    defaultHint: 'При нажатии текст заявки скопируется в буфер обмена. Вставьте его в Telegram-канале Ecoplit.',
    invalidArea: 'Введите площадь больше нуля в квадратных метрах.',
    greeting: 'Здравствуйте! Хочу запросить смету.',
    fallbackWork: 'Хочу обсудить состав работ.',
    copied: 'Текст скопирован. Вставьте его в Telegram-канале Ecoplit.',
    manual: 'Скопируйте текст выше вручную и вставьте его в Telegram-канале Ecoplit.'
  }
};

const i18nNodes = Array.from(document.querySelectorAll('[data-ru], [data-ru-html], [data-ru-placeholder], [data-ru-aria], [data-ru-alt]'));
i18nNodes.forEach(el => {
  if (el.hasAttribute('data-ru')) el.dataset.uz = el.textContent;
  if (el.hasAttribute('data-ru-html')) el.dataset.uzHtml = el.innerHTML;
  if (el.hasAttribute('data-ru-placeholder')) el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
  if (el.hasAttribute('data-ru-aria')) el.dataset.uzAria = el.getAttribute('aria-label') || '';
  if (el.hasAttribute('data-ru-alt')) el.dataset.uzAlt = el.getAttribute('alt') || '';
});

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

function syncRoomOptions() {
  rooms.forEach(button => {
    const id = button.getAttribute('aria-controls');
    const opt = Array.from(room.options).find(o => o.value === id);
    if (opt) opt.textContent = button.textContent.trim();
  });
}

function updateDraft() {
  const dict = i18nData[currentLang];
  const isRu = currentLang === 'ru';
  const size = area.value.trim();
  const valid = /^\d+(?:[.,]\d+)?$/.test(size) && Number(size.replace(',', '.')) > 0;
  area.setCustomValidity(size && !valid ? dict.invalidArea : '');

  const tasks = works.filter(item => item.checked).map(item => (isRu && item.dataset.ruValue ? item.dataset.ruValue : item.value));
  const lines = [dict.greeting];
  lines.push(room.selectedOptions[0].text + (valid ? ' · ' + size.replace('.', ',') + ' m²' : ''));
  lines.push(tasks.length ? tasks.join(', ') : dict.fallbackWork);
  preview.textContent = lines.join('\n');
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = currentLang === 'ru' ? ruTitle : uzTitle;
  if (metaDesc) metaDesc.setAttribute('content', currentLang === 'ru' ? ruDesc : uzDesc);
  i18nNodes.forEach(el => {
    if (el.hasAttribute('data-ru')) el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    if (el.hasAttribute('data-ru-html')) el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
    if (el.hasAttribute('data-ru-placeholder')) el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
    if (el.hasAttribute('data-ru-aria')) el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
    if (el.hasAttribute('data-ru-alt')) el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  syncRoomOptions();
  hint.textContent = i18nData[currentLang].defaultHint;
  updateDraft();
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});
setLang('uz');

function changeRoom(target) {
  room.value = target;
  area.value = '';
  if (!worksEdited) {
    works[0].checked = target === 'all';
    works[1].checked = target !== 'all';
  }
  updateDraft();
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
  dialog.append(field);
  field.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {}
  field.remove();
  return copied;
}

requests.forEach(link => {
  link.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const byRoom = link.dataset.request === 'room';
    const target = byRoom ? selected.getAttribute('aria-controls') : 'all';
    hint.textContent = i18nData[currentLang].defaultHint;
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
  hint.textContent = copied ? i18nData[currentLang].copied : i18nData[currentLang].manual;
  const opened = window.open(telegram, '_blank', 'noopener,noreferrer');
  if (!opened) window.location.assign(telegram);
});
