'use strict';

(() => {
  const metaDesc = document.querySelector('meta[name="description"]');
  const uzTitle = document.title;
  const ruTitle = 'Kolesnitsa Avtomaktab — автошкола в Ташкенте';
  const uzDesc = metaDesc ? metaDesc.content : '';
  const ruDesc = 'Спросите в автошколе Kolesnitsa Avtomaktab в Ташкенте о занятиях по теории, практике вождения, стоимости и записи. Соберите сообщение или позвоните.';

  const i18nText = [...document.querySelectorAll('[data-ru]')];
  const i18nHtml = [...document.querySelectorAll('[data-ru-html]')];
  const i18nPlaceholder = [...document.querySelectorAll('[data-ru-placeholder]')];
  const i18nAria = [...document.querySelectorAll('[data-ru-aria]')];
  const i18nAlt = [...document.querySelectorAll('[data-ru-alt]')];
  const i18nTitle = [...document.querySelectorAll('[data-ru-title]')];
  const langBtns = [...document.querySelectorAll('[data-set-lang]')];

  i18nText.forEach(el => { el.dataset.uz = el.textContent; });
  i18nHtml.forEach(el => { el.dataset.uzHtml = el.innerHTML; });
  i18nPlaceholder.forEach(el => { el.dataset.uzPlaceholder = el.placeholder; });
  i18nAria.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label'); });
  i18nAlt.forEach(el => { el.dataset.uzAlt = el.getAttribute('alt'); });
  i18nTitle.forEach(el => { el.dataset.uzTitle = el.getAttribute('title'); });

  let currentLang = 'uz';

  const copy = {
    uz: {
      greeting: 'Assalomu alaykum! Kolesnitsa Avtomaktabda ta\'lim olish haqida bilmoqchi edim.',
      questions: {
        price: 'Ta\'lim narxi qancha va unga nimalar kiradi?',
        timing: 'Qabul qachon boshlanadi va darslar qaysi vaqtda o\'tadi?',
        theory: 'Nazariya darslari qanday o\'tadi? Chorrahadagi vaziyatlar tahlil qilinadimi?',
        practice: 'Haydash bo\'yicha birinchi amaliy dars qayerda va qanday o\'tadi?',
        signup: 'Qanday yozilish mumkin va qaysi hujjatlar kerak bo\'ladi?'
      },
      initialStatus: 'Instagram uchun matnni nusxalaymiz. Uni yozishmaga joylang.',
      emptyStatus: 'Avval savol yozing yoki mavzuni tanlang.',
      manualStatus: 'Belgilangan matnni qo\'lda nusxalang. So\'ng «Instagramga» tugmasini bosing.',
      copiedStatus: 'Matn nusxalandi. Uni chatga joylang.'
    },
    ru: {
      greeting: 'Здравствуйте! Хочу узнать об обучении в Kolesnitsa Avtomaktab.',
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

  const t = () => copy[currentLang];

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
    statusLine.textContent = t().initialStatus;
  }

  function buildDraft() {
    const dict = t();
    const selected = choices.filter(choice => choice.checked);
    message.value = selected.length
      ? [dict.greeting, ...selected.map(choice => dict.questions[choice.value])].join('\n')
      : '';
    syncLinks();
  }

  function changeTopic(choice) {
    if (!edited) {
      buildDraft();
      return;
    }

    const question = t().questions[choice.value];
    const lines = message.value ? message.value.split('\n') : [];
    if (choice.checked && !lines.includes(question)) lines.push(question);
    message.value = (choice.checked ? lines : lines.filter(line => line !== question)).join('\n');
    syncLinks();
  }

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
    const text = message.value.trim();
    if (!text) {
      message.focus();
      statusLine.textContent = t().emptyStatus;
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      message.focus();
      message.select();
      manualCopy = true;
      statusLine.textContent = t().manualStatus;
      return;
    }

    statusLine.textContent = t().copiedStatus;
    if (openProfile) window.location.assign(instagram.href);
  }

  copyButton.addEventListener('click', () => copyMessage(false));
  instagram.addEventListener('click', event => {
    if (manualCopy || !message.value.trim()) return;
    event.preventDefault();
    copyMessage(true);
  });

  function setLang(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'uz';
    document.documentElement.lang = currentLang;
    document.title = currentLang === 'ru' ? ruTitle : uzTitle;
    if (metaDesc) metaDesc.content = currentLang === 'ru' ? ruDesc : uzDesc;

    i18nText.forEach(el => {
      el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    });
    i18nHtml.forEach(el => {
      el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
    });
    i18nPlaceholder.forEach(el => {
      el.placeholder = currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder;
    });
    i18nAria.forEach(el => {
      el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
    });
    i18nAlt.forEach(el => {
      el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
    });
    i18nTitle.forEach(el => {
      el.setAttribute('title', currentLang === 'ru' ? el.dataset.ruTitle : el.dataset.uzTitle);
    });
    langBtns.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
    });

    if (!edited) {
      buildDraft();
    } else {
      syncLinks();
    }
  }

  langBtns.forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.setLang));
  });

  setLang('uz');
  topics.hidden = false;
  draft.hidden = false;
})();
