'use strict';

let currentLang = 'uz';

const i18n = {
  uz: {
    title: 'Avtolider — Toshkentdagi avtomaktab',
    description: "Toshkentdagi Avtolider avtomaktabidan nazariy darslar, haydash amaliyoti, narxlar va ro'yxatdan o'tish haqida so'rang. Xabar tayyorlang yoki qo'ng'iroq qiling.",
    greeting: "Assalomu alaykum! Avtolider'da o'qish haqida ma'lumot olmoqchiman.",
    questions: {
      price: "O'qish narxi qancha va unga nimalar kiradi?",
      timing: "Qabul qachon boshlanadi va darslar qaysi vaqtda o'tiladi?",
      theory: "Nazariy darslar qanday o'tadi? Chorrahadagi vaziyatlar tahlil qilinadimi?",
      practice: "Birinchi haydash amaliyoti qayerda va qanday o'tadi?",
      signup: "Qanday ro'yxatdan o'tish mumkin va qanday hujjatlar kerak bo'ladi?"
    },
    initialStatus: 'Instagram uchun matnni nusxalaymiz. Uni yozishmaga joylashtiring.',
    emptyStatus: 'Avval savolingizni yozing yoki mavzuni tanlang.',
    manualStatus: "Belgilangan matnni qo'lda nusxalang. So'ng «Instagram'ga» tugmasini bosing.",
    copiedStatus: 'Matn nusxalandi. Uni chatga joylashtiring.'
  },
  ru: {
    title: 'Avtolider — автошкола в Ташкенте',
    description: 'Спросите в автошколе Avtolider в Ташкенте о занятиях по теории, практике вождения, стоимости и записи. Соберите сообщение или позвоните.',
    greeting: 'Здравствуйте! Хочу узнать об обучении в Avtolider.',
    questions: {
      price: 'Сколько стоит обучение и что входит в стоимость?',
      timing: 'Когда начинается набор и в какое время проходят занятия?',
      theory: 'Как проходят занятия по теории? Разбираете ли вы ситуации на перекрёстках?',
      practice: 'Где и как проходит первое занятие по вождению?',
      signup: 'Как записаться и какие документы понадобятся?'
    },
    initialStatus: 'Для Instagram скопируем текст. Вставьте его в переписку.',
    emptyStatus: 'Сначала напишите вопрос или выберите тему.',
    manualStatus: 'Скопируйте выделенный текст вручную. Затем нажмите «В Instagram».',
    copiedStatus: 'Текст скопирован. Вставьте его в чат.'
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
document.querySelectorAll('[data-ru-title]').forEach(el => {
  el.dataset.uzTitle = el.getAttribute('title') || '';
});
document.querySelectorAll('[data-ru-alt]').forEach(el => {
  el.dataset.uzAlt = el.getAttribute('alt') || '';
});

const metaDesc = document.querySelector('meta[name="description"]');
const topics = document.querySelector('#topics');
const choices = [...topics.querySelectorAll('input')];
const draft = document.querySelector('#draft');
const message = document.querySelector('#message');
const telegram = document.querySelector('#telegram');
const instagram = document.querySelector('#instagram');
const copyButton = document.querySelector('#copy-message');
const statusLine = document.querySelector('#status');
const chat = telegram.href;
let edited = false;
let topicsTouched = false;
let manualCopy = false;

function syncLinks() {
  const text = message.value.trim();
  telegram.href = text ? chat + '?text=' + encodeURIComponent(text) : chat;
  manualCopy = false;
  statusLine.textContent = i18n[currentLang].initialStatus;
}

function buildDraft() {
  const t = i18n[currentLang];
  const selected = choices.filter(choice => choice.checked);
  message.value = selected.length
    ? [t.greeting, ...selected.map(choice => t.questions[choice.value])].join('\n')
    : '';
  syncLinks();
}

function changeTopic(choice) {
  if (!edited) {
    buildDraft();
    return;
  }

  const question = i18n[currentLang].questions[choice.value];
  const lines = message.value ? message.value.split('\n') : [];
  if (choice.checked && !lines.includes(question)) lines.push(question);
  message.value = (choice.checked ? lines : lines.filter(line => line !== question)).join('\n');
  syncLinks();
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = i18n[currentLang].title;
  if (metaDesc) metaDesc.setAttribute('content', i18n[currentLang].description);

  document.querySelectorAll('[data-set-lang]').forEach(btn => {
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
  document.querySelectorAll('[data-ru-title]').forEach(el => {
    el.setAttribute('title', currentLang === 'ru' ? el.dataset.ruTitle : el.dataset.uzTitle);
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });

  if (!edited) {
    buildDraft();
  } else {
    syncLinks();
  }
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

choices.forEach(choice => {
  choice.addEventListener('change', () => {
    topicsTouched = true;
    changeTopic(choice);
  });
});

document.querySelectorAll('[data-topic]').forEach(link => {
  link.addEventListener('click', () => {
    const selected = choices.find(choice => choice.value === link.dataset.topic);
    if (!topicsTouched && !edited) {
      choices.forEach(choice => { choice.checked = choice === selected; });
      buildDraft();
    } else if (!selected.checked) {
      selected.checked = true;
      changeTopic(selected);
    }
    topicsTouched = true;
  });
});

message.addEventListener('input', () => {
  edited = true;
  syncLinks();
});

async function copyMessage(openProfile) {
  const t = i18n[currentLang];
  const text = message.value.trim();
  if (!text) {
    message.focus();
    statusLine.textContent = t.emptyStatus;
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
  } catch {
    message.focus();
    message.select();
    manualCopy = true;
    statusLine.textContent = t.manualStatus;
    return;
  }

  statusLine.textContent = t.copiedStatus;
  if (openProfile) window.location.assign(instagram.href);
}

copyButton.addEventListener('click', () => copyMessage(false));
instagram.addEventListener('click', event => {
  if (manualCopy || !message.value.trim()) return;
  event.preventDefault();
  copyMessage(true);
});

setLang('uz');
topics.hidden = false;
draft.hidden = false;
