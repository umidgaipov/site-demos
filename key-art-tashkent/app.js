'use strict';

const metaDesc = document.querySelector('meta[name="description"]');
const pageMeta = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.getAttribute('content') : ''
  },
  ru: {
    title: 'Key Art — ремонт под ключ и дизайн интерьеров в Ташкенте',
    desc: 'Key Art в Ташкенте (ООО «KEY ART ARCHITECT»). Ремонт квартир, офисов и коммерческих помещений под ключ, отделочные работы и дизайн интерьеров.'
  }
};

document.querySelectorAll('[data-ru]').forEach(el => {
  el.dataset.uz = el.textContent;
});
document.querySelectorAll('[data-ru-html]').forEach(el => {
  el.dataset.uzHtml = el.innerHTML;
});
document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
  el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
});
document.querySelectorAll('[data-ru-aria]').forEach(el => {
  el.dataset.uzAria = el.getAttribute('aria-label') || '';
});
document.querySelectorAll('[data-ru-alt]').forEach(el => {
  el.dataset.uzAlt = el.getAttribute('alt') || '';
});
document.querySelectorAll('[data-ru-title]').forEach(el => {
  el.dataset.uzTitle = el.getAttribute('title') || '';
});
document.querySelectorAll('[data-ru-value]').forEach(el => {
  el.dataset.uzValue = el.getAttribute('value') || '';
});

const langButtons = document.querySelectorAll('[data-set-lang]');
const montage = document.querySelector('.montage');
const swatches = [...document.querySelectorAll('.samples button')];
const chosen = document.querySelector('#chosen');
const groups = [...document.querySelectorAll('.drawing')];
const summary = document.querySelector('#summary');
const letter = document.querySelector('#letter');
const bodyText = document.querySelector('#body');
const personal = document.querySelector('#personal');
const tgLinks = [...document.querySelectorAll('[data-tg]')];
const tgBase = 'https://t.me/KeyArtDirector';
const instagramLinks = [...document.querySelectorAll('[data-instagram]')];
const statusText = document.querySelector('#status');
const manual = document.querySelector('#manual');
let currentLang = 'uz';

function message() {
  return [bodyText.textContent, personal.value.trim()].filter(Boolean).join('\n\n');
}

function syncTgHref() {
  const text = message().trim();
  const target = text ? tgBase + '?text=' + encodeURIComponent(text) : tgBase;
  tgLinks.forEach(link => {
    link.href = letter.contains(link) ? target : tgBase;
  });
}

function resetStatus() {
  manual.hidden = true;
  manual.value = '';
  statusText.textContent = '';
}

function compose() {
  const sections = [];
  let total = 0;
  for (const group of groups) {
    const selected = [...group.querySelectorAll('input:checked')];
    if (!selected.length) continue;
    const title = group.querySelector('h3').textContent;
    const goals = selected.map(input => input.value).join(', ');
    sections.push(title + ' — ' + goals + '.');
    total += selected.length;
  }

  const palette = montage.dataset.tone === 'original' ? '' : chosen.textContent;
  const lines = [currentLang === 'ru'
    ? 'Здравствуйте! Хочу обсудить проект с Key Art.'
    : 'Assalomu alaykum! Key Art bilan loyihani muhokama qilmoqchiman.'];
  if (sections.length) lines.push(sections.join('\n'));
  if (palette) {
    lines.push(currentLang === 'ru'
      ? 'На сайте мне понравилась палитра «' + palette + '».'
      : 'Saytda menga «' + palette + '» palitrasi yoqdi.');
  }
  if (!sections.length && !palette) {
    lines.push(currentLang === 'ru' ? 'Подскажите, с чего лучше начать?' : 'Qayerdan boshlashni maslahat berasiz?');
  }
  bodyText.textContent = lines.join('\n\n');

  const parts = [];
  if (total) parts.push((currentLang === 'ru' ? 'Выбрано задач: ' : 'Tanlangan vazifalar: ') + total);
  if (palette) parts.push((currentLang === 'ru' ? 'Палитра «' : 'Palitra «') + palette + '»');
  summary.textContent = parts.join(' · ') || (currentLang === 'ru'
    ? 'Можно начать со своего вопроса.'
    : "O'z savolingizdan boshlashingiz mumkin.");
  syncTgHref();
  resetStatus();
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = pageMeta[currentLang].title;
  if (metaDesc) metaDesc.setAttribute('content', pageMeta[currentLang].desc);
  langButtons.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
    el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });
  document.querySelectorAll('[data-ru-title]').forEach(el => {
    el.setAttribute('title', currentLang === 'ru' ? el.dataset.ruTitle : el.dataset.uzTitle);
  });
  document.querySelectorAll('[data-ru-value]').forEach(el => {
    el.setAttribute('value', currentLang === 'ru' ? el.dataset.ruValue : el.dataset.uzValue);
  });
  const pressed = swatches.find(item => item.getAttribute('aria-pressed') === 'true') || swatches[0];
  chosen.textContent = pressed.getAttribute('aria-label');
  compose();
}

langButtons.forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

for (const swatch of swatches) {
  swatch.addEventListener('click', () => {
    for (const item of swatches) item.setAttribute('aria-pressed', String(item === swatch));
    montage.dataset.tone = swatch.dataset.key;
    chosen.textContent = swatch.getAttribute('aria-label');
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
  syncTgHref();
  resetStatus();
});

function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  (letter.open ? letter : document.body).append(area);
  area.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }
  area.remove();
  return copied;
}

function showManual(text) {
  if (!letter.open) letter.showModal();
  manual.value = text;
  manual.hidden = false;
  manual.focus();
  manual.select();
  statusText.textContent = currentLang === 'ru'
    ? 'Скопируйте выделенное сообщение вручную.'
    : "Belgilangan xabarni qo'lda nusxalang.";
}

function showCopied(note) {
  manual.hidden = true;
  statusText.textContent = note;
}

async function copyMessage(note) {
  const text = message();
  let copied = false;
  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    copied = fallbackCopy(text);
  }
  if (text !== message()) return;
  if (copied) showCopied(note);
  else showManual(text);
}

document.querySelector('#copy').addEventListener('click', () => copyMessage(
  currentLang === 'ru' ? 'Текст скопирован.' : 'Matn nusxalandi.'
));

for (const link of instagramLinks) {
  link.addEventListener('click', () => {
    if (!letter.open) compose();
    copyMessage(currentLang === 'ru'
      ? 'Текст скопирован. Вставьте его в переписку в Instagram.'
      : "Matn nusxalandi. Uni Instagram yozishmasiga joylashtiring.");
  });
}

window.addEventListener('pageshow', compose);
setLang('uz');
