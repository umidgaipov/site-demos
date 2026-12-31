'use strict';

const montage = document.querySelector('.montage');
const swatches = [...document.querySelectorAll('.samples button')];
const chosen = document.querySelector('#chosen');
const groups = [...document.querySelectorAll('.drawing')];
const summary = document.querySelector('#summary');
const letter = document.querySelector('#letter');
const bodyText = document.querySelector('#body');
const personal = document.querySelector('#personal');
const sendWa = document.querySelector('#send-wa');
const sendTg = document.querySelector('#send-tg');
const send = document.querySelector('#send');
const statusText = document.querySelector('#status');
const manual = document.querySelector('#manual');
const titleEl = document.querySelector('title');
const metaDesc = document.querySelector('meta[name="description"]');
const waBase = 'https://wa.me/998888008007';

const COPY = {
  uz: {
    greeting: "Assalomu alaykum! Geometry byurosi bilan loyihani muhokama qilmoqchiman.",
    paletteLine: p => `Saytda «${p}» palitrasi yoqdi.`,
    fallbackLine: "Nimadan boshlash yaxshiroq bo'lishini ayta olasizmi?",
    selectedTasks: n => `Tanlangan vazifalar: ${n}`,
    paletteSummary: p => `«${p}» palitrasi`,
    emptySummary: "O'z savolingizdan boshlashingiz mumkin.",
    manualHint: "Ajratilgan xabarni qo'lda nusxalang.",
    igCopied: "Matn nusxalandi — uni Instagram direktiga joylashtiring.",
    tgCopied: "Matn nusxalandi — uni Telegramda joylashtiring.",
    copied: "Matn nusxalandi."
  },
  ru: {
    greeting: "Здравствуйте! Хочу обсудить проект с бюро Geometry.",
    paletteLine: p => `На сайте мне понравилась палитра «${p}».`,
    fallbackLine: "Подскажите, с чего лучше начать?",
    selectedTasks: n => `Выбрано задач: ${n}`,
    paletteSummary: p => `Палитра «${p}»`,
    emptySummary: "Можно начать со своего вопроса.",
    manualHint: "Скопируйте выделенное сообщение вручную.",
    igCopied: "Текст скопирован — вставьте его в директ Instagram.",
    tgCopied: "Текст скопирован — вставьте его в Telegram.",
    copied: "Текст скопирован."
  }
};

let currentLang = 'uz';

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
  document.querySelectorAll('[data-ru-title]').forEach(el => {
    if (el.dataset.uzTitle === undefined) el.dataset.uzTitle = el.getAttribute('title') || '';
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

function activePaletteLabel() {
  const active = swatches.find(item => item.getAttribute('aria-pressed') === 'true') || swatches[0];
  return currentLang === 'ru' ? active.dataset.ruAria : active.dataset.uzAria;
}

function message() {
  return [bodyText.textContent, personal.value.trim()].filter(Boolean).join('\n\n');
}

function syncWaLink() {
  const text = message().trim();
  sendWa.href = text ? waBase + '?text=' + encodeURIComponent(text) : waBase;
}

function resetStatus() {
  manual.hidden = true;
  manual.value = '';
  statusText.textContent = '';
}

function compose() {
  const t = COPY[currentLang];
  const sections = [];
  let total = 0;
  for (const group of groups) {
    const selected = [...group.querySelectorAll('input:checked')];
    if (!selected.length) continue;
    const title = group.querySelector('h3').textContent;
    const goals = selected.map(input =>
      currentLang === 'ru' ? (input.dataset.ruVal || input.value) : (input.dataset.uzVal || input.value)
    ).join(', ');
    sections.push(title + ' — ' + goals + '.');
    total += selected.length;
  }

  chosen.textContent = activePaletteLabel();
  const palette = montage.dataset.tone === 'original' ? '' : chosen.textContent;
  const lines = [t.greeting];
  if (sections.length) lines.push(sections.join('\n'));
  if (palette) lines.push(t.paletteLine(palette));
  if (!sections.length && !palette) lines.push(t.fallbackLine);
  bodyText.textContent = lines.join('\n\n');

  const parts = [];
  if (total) parts.push(t.selectedTasks(total));
  if (palette) parts.push(t.paletteSummary(palette));
  summary.textContent = parts.join(' · ') || t.emptySummary;
  syncWaLink();
  resetStatus();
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
  document.querySelectorAll('[data-ru-title]').forEach(el => {
    el.setAttribute('title', currentLang === 'ru' ? el.dataset.ruTitle : el.dataset.uzTitle);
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
  compose();
}

async function copyMessage(mode) {
  const t = COPY[currentLang];
  const successText = mode === 'ig' ? t.igCopied : mode === 'tg' ? t.tgCopied : t.copied;
  const text = message();
  try {
    await navigator.clipboard.writeText(text);
    if (text !== message()) return;
    manual.hidden = true;
    statusText.textContent = successText;
  } catch {
    manual.value = message();
    manual.hidden = false;
    manual.focus();
    manual.select();
    statusText.textContent = t.manualHint;
  }
}

for (const swatch of swatches) {
  swatch.addEventListener('click', () => {
    for (const item of swatches) item.setAttribute('aria-pressed', String(item === swatch));
    montage.dataset.tone = swatch.dataset.key;
    compose();
  });
}

document.querySelector('.blueprints').addEventListener('change', compose);
document.querySelector('#open').addEventListener('click', () => {
  compose();
  letter.showModal();
});
document.querySelector('#close').addEventListener('click', () => letter.close());
letter.addEventListener('click', event => {
  if (event.target === letter && event.clientX < letter.getBoundingClientRect().left) letter.close();
});
personal.addEventListener('input', () => {
  syncWaLink();
  resetStatus();
});
sendTg.addEventListener('click', () => {
  copyMessage('tg');
});
send.addEventListener('click', () => {
  copyMessage('ig');
});
document.querySelector('#copy').addEventListener('click', () => {
  copyMessage('btn');
});

snapshotUz();
document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});
window.addEventListener('pageshow', compose);
setLang('uz');
