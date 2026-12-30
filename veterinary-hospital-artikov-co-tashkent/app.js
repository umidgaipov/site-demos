(() => {
  const byId = id => document.getElementById(id);
  const reason = byId('reason');
  const pet = byId('pet');
  const list = byId('tasks');
  const meter = document.querySelector('.meter');
  const progress = meter.querySelector('progress');
  const done = new Set();
  const questionTopic = byId('question-topic');
  const questionText = byId('question-text');
  const photo = byId('photo');
  const metaDesc = document.querySelector('meta[name="description"]');

  const uzTitle = document.title;
  const ruTitle = 'Veterinary Hospital Artikov&Co — ветеринарная клиника в Ташкенте';
  const uzDesc = metaDesc ? metaDesc.content : '';
  const ruDesc = 'Свяжитесь с Veterinary Hospital Artikov&Co в Ташкенте, чтобы записать питомца на приём или задать вопрос клинике. Телефон, Instagram и Яндекс Карты.';

  const i18nText = [...document.querySelectorAll('[data-ru]')];
  const i18nHtml = [...document.querySelectorAll('[data-ru-html]')];
  const i18nPlaceholder = [...document.querySelectorAll('[data-ru-placeholder]')];
  const i18nAria = [...document.querySelectorAll('[data-ru-aria]')];
  const i18nAlt = [...document.querySelectorAll('[data-ru-alt]')];
  const langBtns = [...document.querySelectorAll('[data-set-lang]')];

  i18nText.forEach(el => { el.dataset.uz = el.textContent; });
  i18nHtml.forEach(el => { el.dataset.uzHtml = el.innerHTML; });
  i18nPlaceholder.forEach(el => { el.dataset.uzPlaceholder = el.getAttribute('placeholder') || ''; });
  i18nAria.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label'); });
  i18nAlt.forEach(el => { el.dataset.uzAlt = el.getAttribute('alt'); });

  let currentLang = 'uz';

  const copy = {
    uz: {
      allDone: 'Hammasi tayyor',
      progress: (c, m) => c + ' / ' + m,
      commonTasks: [{ id: 'agree', text: 'Klinika bilan tashrif vaqtini kelishib olish' }],
      endTasks: [{ id: 'carry', text: 'Olib borish uchun tashish qutisi yoki tasmachani tayyorlash' }],
      visits: {
        concern: {
          request: "Uy hayvonimni shifokorga ko'rsatmoqchiman. Ahvolidagi o'zgarishlar meni xavotirga solyapti.",
          tasks: [
            { id: 'c1', text: "Nima o'zgarganini va buni qachon sezganingizni yozib olish" },
            { id: 'c2', text: "Agar bo'lsa, o'zgarishlar surat yoki videosini tayyorlash" }
          ]
        },
        checkup: {
          request: "Uy hayvonimni rejali ko'rikka yozdirmoqchiman.",
          tasks: [
            { id: 'k1', text: "Agar bo'lsa, veterinariya pasportini olish" },
            { id: 'k2', text: "Ovqatlanish, odatlar va parvarish bo'yicha savollarni yozib olish" }
          ]
        },
        followup: {
          request: 'Uy hayvonimni qayta qabulga yozdirmoqchiman.',
          tasks: [
            { id: 'f1', text: 'Oldingi tashrif sanasi va shifokor tavsiyalarini topish' },
            { id: 'f2', text: "Oldingi qabuldan beri ahvolida nima o'zgarganini qayd etish" }
          ]
        }
      },
      topics: {
        general: 'Klinikaga tashrifdan oldin savolim bor.',
        preparation: "Uy hayvonini qabulga qanday tayyorlashni ayting.",
        timing: "Uy hayvoni bilan qabulga qachon kelish mumkinligini ayting."
      },
      openIg: "Instagram'ni ochish",
      copyVisit: "Nusxalab, Instagram'ni ochish",
      copyAsk: "Nusxalab, Instagram'ni ochish",
      idleVisit: "Instagram'ga yozish",
      idleAsk: "Instagram'da so'rash",
      manualHint: "Belgilangan matnni qo'lda nusxalang, so'ng Instagram'ni ochib xabarga joylang.",
      copiedHint: "Matn nusxalandi. Uni Instagram xabariga joylang va yuboring.",
      visitMsg: (req, details) => 'Assalomu alaykum! ' + req +
        (details ? '\nUy hayvonim: ' + details + '.' : '') +
        '\nQabulga qachon kelishimiz mumkin?',
      visitHint: "Matnni Instagram xabariga joylang. Yuborishdan oldin qo'shimcha ma'lumot kiritishingiz mumkin.",
      photoMsg: extra => extra + '\nChatda surat biriktiraman.',
      photoHint: "Matnni Instagram xabariga joylang va suratni biriktiring.",
      askMsg: (base, q) => base + '\n' + q,
      askHint: "Matnni Instagram xabariga joylab, klinikaga yuboring.",
      emptyHint: "Aniqlashtirish uchun savolingizni yozing yoki surat variantini belgilang.",
      greet: 'Assalomu alaykum! Klinikaga yozilmoqchiman.'
    },
    ru: {
      allDone: 'Всё готово',
      progress: (c, m) => c + ' из ' + m,
      commonTasks: [{ id: 'agree', text: 'Согласовать время визита с клиникой' }],
      endTasks: [{ id: 'carry', text: 'Подготовить переноску или поводок для поездки' }],
      visits: {
        concern: {
          request: 'Хочу показать питомца врачу. Меня беспокоят изменения в его самочувствии.',
          tasks: [
            { id: 'c1', text: 'Записать, что изменилось и когда вы впервые это заметили' },
            { id: 'c2', text: 'Найти фото или видео изменений, если они есть' }
          ]
        },
        checkup: {
          request: 'Хочу записать питомца на плановый осмотр.',
          tasks: [
            { id: 'k1', text: 'Найти ветеринарный паспорт, если он есть' },
            { id: 'k2', text: 'Записать вопросы о питании, привычках и уходе' }
          ]
        },
        followup: {
          request: 'Хочу записать питомца на повторный приём.',
          tasks: [
            { id: 'f1', text: 'Найти дату прошлого визита и назначения врача' },
            { id: 'f2', text: 'Отметить, что изменилось в самочувствии с прошлого приёма' }
          ]
        }
      },
      topics: {
        general: 'Есть вопрос перед визитом в клинику.',
        preparation: 'Подскажите, как лучше подготовить питомца к приёму.',
        timing: 'Подскажите, когда можно подойти с питомцем на приём.'
      },
      openIg: 'Открыть Instagram',
      copyVisit: 'Скопировать и открыть Instagram',
      copyAsk: 'Скопировать и открыть Instagram',
      idleVisit: 'Написать в Instagram',
      idleAsk: 'Спросить в Instagram',
      manualHint: 'Скопируйте выделенный текст вручную, затем откройте Instagram и вставьте его в сообщения.',
      copiedHint: 'Текст скопирован. Вставьте его в сообщения Instagram и отправьте.',
      visitMsg: (req, details) => 'Здравствуйте! ' + req +
        (details ? '\nМой питомец — ' + details + '.' : '') +
        '\nКогда можно прийти на приём?',
      visitHint: 'Вставьте текст в сообщения Instagram. Перед отправкой можно добавить подробности.',
      photoMsg: extra => extra + '\nПриложу фото в чате.',
      photoHint: 'Вставьте текст в сообщения Instagram и прикрепите фотографию.',
      askMsg: (base, q) => base + '\n' + q,
      askHint: 'Вставьте текст в сообщения Instagram и отправьте его в клинику.',
      emptyHint: 'Для уточнения напишите свой вопрос или отметьте вариант с фото.',
      greet: 'Здравствуйте! Хочу записаться в клинику.'
    }
  };

  function t() {
    return copy[currentLang];
  }

  function updateProgress() {
    const count = list.querySelectorAll('input:checked').length;
    progress.max = list.children.length;
    progress.value = count;
    meter.querySelector('span').textContent = count === progress.max
      ? t().allDone : t().progress(count, progress.max);
  }

  function showTasks() {
    const dict = t();
    const tasks = [
      ...dict.commonTasks,
      ...dict.visits[reason.value].tasks,
      ...dict.endTasks
    ];
    list.textContent = '';
    tasks.forEach(task => {
      const item = document.createElement('li');
      const label = document.createElement('label');
      const box = document.createElement('input');
      const text = document.createElement('span');
      text.textContent = task.text;
      box.type = 'checkbox';
      box.checked = done.has(task.id);
      box.addEventListener('change', () => {
        if (box.checked) done.add(task.id);
        else done.delete(task.id);
        updateProgress();
      });
      label.append(box, text);
      item.append(label);
      list.append(item);
    });
    updateProgress();
  }

  function prepareChat(id, idleKey, copyKey) {
    const block = byId(id);
    const preview = block.querySelector('.preview');
    const chat = block.querySelector('a');
    const caption = chat.querySelector('span');
    const notice = block.querySelector('.notice');
    let manual = false;

    function setCaption() {
      if (manual) caption.textContent = t().openIg;
      else if (preview.textContent) caption.textContent = t()[copyKey];
      else caption.textContent = t()[idleKey];
    }

    function selectText() {
      manual = true;
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setCaption();
      notice.textContent = t().manualHint;
    }

    chat.addEventListener('click', event => {
      if (manual || !preview.textContent) return;
      event.preventDefault();
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        selectText();
        return;
      }
      navigator.clipboard.writeText(preview.textContent).then(() => {
        notice.textContent = t().copiedHint;
        window.location.assign(chat.href);
      }, selectText);
    });

    return (message, hint) => {
      manual = false;
      preview.textContent = message;
      preview.hidden = !message;
      setCaption();
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat', 'idleVisit', 'copyVisit');
  const questionChat = prepareChat('question-chat', 'idleAsk', 'copyAsk');

  function updateVisit() {
    const dict = t();
    const details = pet.value.trim();
    visitChat(dict.visitMsg(dict.visits[reason.value].request, details), dict.visitHint);
  }

  function updateQuestion() {
    const dict = t();
    questionText.disabled = photo.checked;
    const base = (currentLang === 'ru' ? 'Здравствуйте! ' : 'Assalomu alaykum! ') + dict.topics[questionTopic.value];
    if (photo.checked) {
      questionChat(dict.photoMsg(base), dict.photoHint);
    } else if (questionText.value.trim()) {
      questionChat(dict.askMsg(base, questionText.value.trim()), dict.askHint);
    } else {
      questionChat(base, dict.emptyHint);
    }
  }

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
      el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
    });
    i18nAria.forEach(el => {
      el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
    });
    i18nAlt.forEach(el => {
      el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
    });
    langBtns.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
    });

    showTasks();
    updateVisit();
    updateQuestion();
  }

  langBtns.forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.setLang));
  });

  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);
  questionTopic.addEventListener('change', updateQuestion);
  questionText.addEventListener('input', updateQuestion);
  photo.addEventListener('change', updateQuestion);

  setLang('uz');
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();

document.querySelectorAll("[data-copy-contact]").forEach(link => {
  link.addEventListener("click", () => {
    const text = document.documentElement.lang === 'ru'
      ? 'Здравствуйте! Хочу записаться в клинику.'
      : 'Assalomu alaykum! Klinikaga yozilmoqchiman.';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  });
});
