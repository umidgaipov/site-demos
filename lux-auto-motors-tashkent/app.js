'use strict';

const metaDesc = document.querySelector('meta[name="description"]');
const pageMeta = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.getAttribute('content') : ''
  },
  ru: {
    title: 'Lux Auto Motors — автосалон и выкуп авто в Ташкенте',
    desc: 'Lux Auto Motors в Ташкенте. Уточните наличие автомобилей или обсудите выкуп своей машины по телефону +998 71 262 92 92.'
  }
};

const topicsByLang = {
  uz: {
    buy: {
      opening: 'Assalomu alaykum! Avtomobil sotib olmoqchiman. Hozir salonda qanday mashinalar bor?',
      questions: [
        ['Narxi', 'Narxlari qancha?'],
        ['Yurgan masofasi', 'Yurgan masofasi qancha?'],
        ["Ko'rik", "Qachon kelib mashinalarni ko'rish mumkin?"]
      ]
    },
    sell: {
      opening: 'Assalomu alaykum! Avtomobilimni sizlarga sotmoqchiman. Baholash uchun mashina haqida nimalarni yuborishim kerak?',
      questions: [
        ['Suratlar', "Qanday suratlar kerak bo'ladi?"],
        ['Hujjatlar', "O'zim bilan qanday hujjatlarni olishim kerak?"],
        ["Ko'rik", "Ko'rikka qanday kelishib olsak bo'ladi?"]
      ]
    }
  },
  ru: {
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
};

const statusCopy = {
  uz: {
    copied: 'Matn nusxalandi.',
    manual: "Matn belgilandi. Uni qo'lda nusxalang."
  },
  ru: {
    copied: 'Текст скопирован.',
    manual: 'Текст выделен. Скопируйте его вручную.'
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

const langButtons = document.querySelectorAll('[data-set-lang]');
const modes = document.querySelectorAll('[data-mode]');
const questions = document.querySelectorAll('.questions button');
const message = document.getElementById('message');
const statusLine = document.getElementById('status');
const selected = { buy: new Set(), sell: new Set() };
let mode = 'buy';
let currentLang = 'uz';

function render() {
  const topic = topicsByLang[currentLang][mode];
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
  render();
}

langButtons.forEach(btn => {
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
      statusLine.textContent = statusCopy[currentLang].manual;
      return;
    }
    selection.removeAllRanges();
  }
  if (text === message.textContent) statusLine.textContent = statusCopy[currentLang].copied;
}

document.getElementById('copy').addEventListener('click', copyMessage);
// Keep the link's native navigation so the channel opens from the original click.
document.getElementById('channel').addEventListener('click', copyMessage);
setLang('uz');
