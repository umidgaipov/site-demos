const floor = document.querySelector('.floor');
const rooms = Array.from(floor.querySelectorAll('button'));
const dialog = document.querySelector('dialog');
const form = dialog.querySelector('form');
const room = form.elements.room;
const area = form.elements.area;
const works = Array.from(form.querySelectorAll('[name="work"]'));
const preview = document.querySelector('#preview');
const hint = document.querySelector('#draft-hint');
const requests = document.querySelectorAll('[data-request]');
const instagramLinks = document.querySelectorAll('[data-instagram]');
const titleEl = document.querySelector('title');
const metaDesc = document.querySelector('meta[name="description"]');
const whatsapp = requests[0].href;
let selected = rooms[0];
let worksEdited = false;
let currentLang = 'uz';
let hintState = 'default';

const COPY = {
  uz: {
    invalidArea: "Maydonni noldan katta son qilib kvadrat metrda kiriting.",
    greeting: "Assalomu alaykum! Smeta so'ramoqchiman.",
    noWorks: "Ishlar tarkibini muhokama qilmoqchiman.",
    unit: "m²",
    defaultHint: "WhatsAppda matn darhol qo'yiladi, Instagram uchun esa buferga nusxalanadi.",
    igCopied: "Matn nusxalandi — uni Instagramdagi xabarga joylashtiring.",
    igManual: "Yuqoridagi matnni qo'lda nusxalang va Instagramdagi xabarga joylashtiring."
  },
  ru: {
    invalidArea: "Введите площадь больше нуля в квадратных метрах.",
    greeting: "Здравствуйте! Хочу запросить смету.",
    noWorks: "Хочу обсудить состав работ.",
    unit: "м²",
    defaultHint: "В WhatsApp текст подставится сразу, а для Instagram скопируется в буфер.",
    igCopied: "Текст скопирован — вставьте его в сообщение в Instagram.",
    igManual: "Скопируйте текст выше вручную и вставьте в сообщение в Instagram."
  }
};

function snapshotUz() {
  if (titleEl) titleEl.dataset.uz = titleEl.textContent;
  if (metaDesc) metaDesc.dataset.uzContent = metaDesc.getAttribute('content') || '';
  document.querySelectorAll('[data-ru]').forEach(el => {
    if (el.tagName !== 'TITLE' && el.dataset.uz === undefined) el.dataset.uz = el.textContent;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    if (el.dataset.uzHtml === undefined) el.dataset.uzHtml = el.innerHTML;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    if (el.dataset.uzAria === undefined) el.dataset.uzAria = el.getAttribute('aria-label') || '';
  });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
    if (el.dataset.uzPlaceholder === undefined) el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    if (el.dataset.uzAlt === undefined) el.dataset.uzAlt = el.getAttribute('alt') || '';
  });
  document.querySelectorAll('[data-ru-val]').forEach(el => {
    if (el.dataset.uzVal === undefined) el.dataset.uzVal = el.value;
  });
}

function renderHint() {
  const t = COPY[currentLang];
  hint.textContent = hintState === 'copied' ? t.igCopied : hintState === 'manual' ? t.igManual : t.defaultHint;
}

// Миниатюра повторяет геометрию плана без интерактивных элементов.
const miniature = document.createElement('span');
miniature.className = 'floor';
const roomOptions = [];
rooms.forEach(button => {
  const id = button.getAttribute('aria-controls');
  const labelSpan = button.querySelector('span');
  const shape = document.createElement('span');
  shape.className = button.className;
  button.querySelectorAll('i').forEach(line => shape.append(line.cloneNode()));
  miniature.append(shape);

  const opt = new Option(labelSpan.textContent.trim(), id);
  room.add(opt);
  roomOptions.push({ opt, span: labelSpan });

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
  const allOpt = room.options[0];
  if (allOpt && allOpt.dataset.uz !== undefined) {
    allOpt.text = currentLang === 'ru' ? allOpt.dataset.ru : allOpt.dataset.uz;
  }
  roomOptions.forEach(({ opt, span }) => {
    opt.text = span.textContent.trim();
  });
}

function updateDraft() {
  const t = COPY[currentLang];
  const size = area.value.trim();
  const valid = /^\d+(?:[.,]\d+)?$/.test(size) && Number(size.replace(',', '.')) > 0;
  area.setCustomValidity(size && !valid ? t.invalidArea : '');

  const tasks = works.filter(item => item.checked).map(item =>
    currentLang === 'ru' ? (item.dataset.ruVal || item.value) : (item.dataset.uzVal || item.value)
  );
  const lines = [t.greeting];
  lines.push(room.selectedOptions[0].text + (valid ? ' · ' + size.replace('.', ',') + ' ' + t.unit : ''));
  lines.push(tasks.length ? tasks.join(', ') : t.noWorks);
  preview.textContent = lines.join('\n');
}

function changeRoom(target) {
  room.value = target;
  area.value = '';
  if (!worksEdited) {
    works[0].checked = target === 'all';
    works[1].checked = false;
    works[2].checked = target !== 'all';
  }
  updateDraft();
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  if (titleEl && titleEl.dataset.ru) {
    document.title = currentLang === 'ru' ? titleEl.dataset.ru : titleEl.dataset.uz;
  }
  if (metaDesc && metaDesc.dataset.ruContent) {
    metaDesc.setAttribute('content', currentLang === 'ru' ? metaDesc.dataset.ruContent : metaDesc.dataset.uzContent);
  }
  document.querySelectorAll('[data-ru]').forEach(el => {
    if (el.tagName !== 'TITLE') {
      el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    }
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
    el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  syncRoomOptions();
  updateDraft();
  renderHint();
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text) {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  const container = dialog.open ? dialog : document.body;
  container.append(field);
  field.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  field.remove();
  return ok;
}

snapshotUz();
document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});
setLang('uz');

requests.forEach(link => {
  link.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const byRoom = link.dataset.request === 'room';
    const target = byRoom ? selected.getAttribute('aria-controls') : 'all';
    hintState = 'default';
    renderHint();
    if (room.value !== target) changeRoom(target);
    else updateDraft();
    dialog.showModal();
  });
});

instagramLinks.forEach(link => {
  link.addEventListener('click', event => {
    const insideDialog = dialog.contains(link);
    if (insideDialog) {
      updateDraft();
      if (!form.reportValidity()) {
        event.preventDefault();
        return;
      }
    }
    copyText(preview.textContent).then(ok => {
      if (insideDialog) {
        hintState = ok ? 'copied' : 'manual';
        renderHint();
      }
    });
  });
});

form.addEventListener('input', event => {
  if (works.includes(event.target)) worksEdited = true;
  hintState = 'default';
  renderHint();
  updateDraft();
});
room.addEventListener('change', () => {
  hintState = 'default';
  renderHint();
  changeRoom(room.value);
});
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
