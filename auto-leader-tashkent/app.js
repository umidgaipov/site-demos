'use strict';

const i18n = {
  uz: {
    copied: 'Matn nusxalandi.',
    manual: "Matn belgilandi. Uni qo'lda nusxalang.",
    topics: {
      buy: {
        opening: "Assalomu alaykum! Avtomobil sotib olmoqchiman. Hozir salonda qanday mashinalar bor?",
        questions: [
          ['Narx', 'Ular qancha turadi?'],
          ['Yurgan masofa', 'Yurgan masofasi qancha?'],
          ["Ko'rish", "Qachon kelib mashinalarni ko'rish mumkin?"]
        ]
      },
      sell: {
        opening: "Assalomu alaykum! O'z avtomobilimni sizga sotmoqchiman. Baholash uchun mashina haqida nimalarni yuborish kerak?",
        questions: [
          ['Surat', "Qanday suratlar kerak bo'ladi?"],
          ['Hujjatlar', "O'zim bilan qanday hujjatlarni olib kelay?"],
          ["Ko'rik", "Ko'rikka qanday kelishib olsak bo'ladi?"]
        ]
      }
    }
  },
  ru: {
    copied: 'Текст скопирован.',
    manual: 'Текст выделен. Скопируйте его вручную.',
    topics: {
      buy: {
        opening: 'Здравствуйте! Хочу купить автомобиль. Какие машины сейчас есть в салоне?',
        questions: [
          ['Цена', 'Сколько они стоят?'],
          ['Пробег', 'Какой у них пробег?'],
          ['Осмотр', 'Когда можно приехать и посмотреть машины?']
        ]
      },
      sell: {
        opening: 'Здравствуйте! Хочу продать вам свой автомобиль. Что нужно сообщить о машине для оценки?',
        questions: [
          ['Фото', 'Какие фотографии понадобятся?'],
          ['Документы', 'Какие документы взять с собой?'],
          ['Осмотр', 'Как договориться об осмотре?']
        ]
      }
    }
  }
};

const metaDesc = document.querySelector('meta[name="description"]');
const titleEl = document.querySelector('title');
const langBtns = document.querySelectorAll('[data-set-lang]');
const textNodes = document.querySelectorAll('[data-ru]');
const ariaNodes = document.querySelectorAll('[data-ru-aria]');

textNodes.forEach(el => {
  if (el.tagName !== 'TITLE') el.dataset.uz = el.textContent;
});
if (titleEl) titleEl.dataset.uz = titleEl.textContent;
if (metaDesc) metaDesc.dataset.uzContent = metaDesc.getAttribute('content') || '';
ariaNodes.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });

let currentLang = 'uz';

const modes = document.querySelectorAll('[data-mode]');
const questions = document.querySelectorAll('.questions button');
const message = document.getElementById('message');
const statusLine = document.getElementById('status');
const selected = { buy: new Set(), sell: new Set() };
let mode = 'buy';

function render() {
  const topic = i18n[currentLang].topics[mode];
  const parts = [topic.opening];
  modes.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  });
  questions.forEach((button, index) => {
    const [title, phrase] = topic.questions[index];
    const active = selected[mode].has(index);
    button.textContent = title;
    button.setAttribute('aria-pressed', String(active));
    if (active) parts.push(phrase);
  });
  message.textContent = parts.join(' ');
  statusLine.textContent = '';
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  if (titleEl) {
    document.title = currentLang === 'ru' ? (titleEl.dataset.ru || titleEl.dataset.uz) : titleEl.dataset.uz;
  }
  if (metaDesc) {
    metaDesc.setAttribute('content', currentLang === 'ru'
      ? (metaDesc.dataset.ruContent || metaDesc.dataset.uzContent)
      : metaDesc.dataset.uzContent);
  }
  textNodes.forEach(el => {
    if (el.tagName === 'TITLE') return;
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  ariaNodes.forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  langBtns.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  render();
}

langBtns.forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

document.querySelectorAll('[data-route], [data-mode]').forEach(control => {
  control.addEventListener('click', () => {
    mode = control.dataset.route || control.dataset.mode;
    render();
  });
});

questions.forEach((button, index) => {
  button.addEventListener('click', () => {
    const items = selected[mode];
    if (items.has(index)) items.delete(index);
    else items.add(index);
    render();
  });
});

async function copyMessage() {
  const text = message.textContent;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    if (text !== message.textContent) return;
    const range = document.createRange();
    range.selectNodeContents(message);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    try {
      if (!document.execCommand('copy')) throw new Error('copy unavailable');
    } catch {
      statusLine.textContent = i18n[currentLang].manual;
      return;
    }
    selection.removeAllRanges();
  }
  if (text === message.textContent) statusLine.textContent = i18n[currentLang].copied;
}

document.getElementById('copy').addEventListener('click', copyMessage);
// Keep the link's native navigation so the channel opens from the original click.
document.getElementById('channel').addEventListener('click', copyMessage);
setLang('uz');
