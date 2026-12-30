'use strict';

const metaDesc = document.querySelector('meta[name="description"]');
const pageMeta = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.getAttribute('content') : ''
  },
  ru: {
    title: 'Home Concept — дизайн интерьеров в Ташкенте',
    desc: 'Студия дизайна интерьеров Home Concept в Ташкенте. Планировка, отделка и палитра, мебель и свет. Подберите палитру и соберите свой запрос в студию.'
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
const send = document.querySelector('#send');
const statusText = document.querySelector('#status');
const manual = document.querySelector('#manual');
let currentLang = 'uz';

function message() {
  return [bodyText.textContent, personal.value.trim()].filter(Boolean).join('\n\n');
}

function clearFeedback() {
  manual.hidden = true;
  manual.value = '';
  statusText.textContent = '';
}

async function copyMessage(successText) {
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
    statusText.textContent = currentLang === 'ru'
      ? 'Скопируйте выделенное сообщение вручную.'
      : "Belgilangan xabarni qo'lda nusxalang.";
  }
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
    ? 'Здравствуйте! Хочу обсудить дизайн интерьера со студией «Home Concept».'
    : "Assalomu alaykum! «Home Concept» studiyasi bilan interyer dizaynini muhokama qilmoqchiman."];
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
  clearFeedback();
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
personal.addEventListener('input', clearFeedback);

send.addEventListener('click', () => {
  copyMessage(currentLang === 'ru'
    ? 'Текст скопирован. Вставьте его в сообщения Instagram.'
    : "Matn nusxalandi. Uni Instagram xabarlariga joylashtiring.");
});

document.querySelector('#copy').addEventListener('click', () => {
  copyMessage(currentLang === 'ru' ? 'Текст скопирован.' : 'Matn nusxalandi.');
});

window.addEventListener('pageshow', compose);
setLang('uz');
