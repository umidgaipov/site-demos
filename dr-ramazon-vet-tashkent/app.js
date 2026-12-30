(() => {
  const byId = id => document.getElementById(id);
  const reason = byId('reason');
  const pet = byId('pet');
  const list = byId('tasks');
  const meter = document.querySelector('.meter');
  const progress = meter.querySelector('progress');
  const done = new Set();
  const ask = byId('ask');
  const about = byId('about');
  const photo = byId('photo');
  const metaDesc = document.querySelector('meta[name="description"]');
  let visitMessage = '';

  const uzTitle = document.title;
  const ruTitle = 'Veterinary Clinic Dr. Ramazon — ветеринарная клиника в Ташкенте';
  const uzDesc = metaDesc ? metaDesc.content : '';
  const ruDesc = 'Свяжитесь с Veterinary Clinic Dr. Ramazon в Ташкенте, чтобы записать питомца на приём или задать вопрос клинике. Телефон, Instagram, Telegram-канал и Яндекс Карты.';

  const i18nText = [...document.querySelectorAll('[data-ru]')];
  const i18nHtml = [...document.querySelectorAll('[data-ru-html]')];
  const i18nAria = [...document.querySelectorAll('[data-ru-aria]')];
  const i18nAlt = [...document.querySelectorAll('[data-ru-alt]')];
  const langBtns = [...document.querySelectorAll('[data-set-lang]')];

  i18nText.forEach(el => { el.dataset.uz = el.textContent; });
  i18nHtml.forEach(el => { el.dataset.uzHtml = el.innerHTML; });
  i18nAria.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label'); });
  i18nAlt.forEach(el => { el.dataset.uzAlt = el.getAttribute('alt'); });

  let currentLang = 'uz';

  const copy = {
    uz: {
      allDone: 'Hammasi tayyor',
      progress: (c, m) => `${c} / ${m}`,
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
      channelName: { Instagram: 'Instagram', 'Telegram-kanal': 'Telegram-kanal' },
      actionLabel: (mode, ch) => {
        const name = copy.uz.channelName[ch] || ch;
        if (mode === 'open') return name + 'ni ochish';
        if (mode === 'copy') return 'Nusxalab, ' + name + 'ni ochish';
        return name + 'ni ochish';
      },
      manualHint: "Belgilangan matnni qo'lda nusxalang, so'ng kerakli kanalni ochib joylang.",
      copiedHint: 'Matn nusxalandi. Uni klinikaga yuboriladigan xabarga joylang.',
      visitMsg: (req, details) => 'Assalomu alaykum! ' + req +
        (details ? '\nUy hayvonim: ' + details + '.' : '') +
        '\nQabulga qachon kelishimiz mumkin?',
      visitHint: "Matnni xabarga joylang. Yuborishdan oldin qo'shimcha ma'lumot kiritishingiz mumkin.",
      photoMsg: "Assalomu alaykum! Uy hayvonim haqida savol bermoqchiman va surat yuboraman. Tashrifga qanday tayyorlanish kerak?",
      photoHint: 'Matnni xabarga joylang va suratni biriktiring.',
      askMsg: (q, details) => 'Assalomu alaykum! ' + q + (details ? '\nUy hayvoni haqida: ' + details + '.' : ''),
      askHint: 'Matnni xabarga joylab, klinikaga yuboring.',
      emptyHint: "Tayyor xabar uchun savol yozing yoki surat yuborish variantini tanlang."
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
      actionLabel: (mode, ch) => {
        if (mode === 'open') return 'Открыть ' + ch;
        if (mode === 'copy') return 'Скопировать и открыть ' + ch;
        return 'Открыть ' + ch;
      },
      manualHint: 'Скопируйте выделенный текст вручную, затем откройте нужный канал и вставьте его в сообщение.',
      copiedHint: 'Текст скопирован. Вставьте его в сообщение клинике.',
      visitMsg: (req, details) => 'Здравствуйте! ' + req +
        (details ? '\nМой питомец — ' + details + '.' : '') +
        '\nКогда можно прийти на приём?',
      visitHint: 'Вставьте текст в сообщение. Перед отправкой можно добавить подробности.',
      photoMsg: 'Здравствуйте! Хочу задать вопрос о питомце и прислать фото. Как лучше подготовиться к визиту?',
      photoHint: 'Вставьте текст в сообщение и прикрепите фотографию.',
      askMsg: (q, details) => 'Здравствуйте! ' + q + (details ? '\nО питомце: ' + details + '.' : ''),
      askHint: 'Вставьте текст в сообщение и отправьте его клинике.',
      emptyHint: 'Для готового сообщения напишите вопрос или выберите вариант с фото.'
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

  function prepareChat(id) {
    const block = byId(id);
    const preview = block.querySelector('.preview');
    const chats = [...block.querySelectorAll('a[data-channel]')];
    const notice = block.querySelector('.notice');
    let manual = false;

    function setCaptions() {
      const mode = manual ? 'open' : preview.textContent ? 'copy' : 'idle';
      chats.forEach(chat => {
        chat.querySelector('span').textContent = t().actionLabel(mode, chat.dataset.channel);
      });
    }

    function selectText() {
      manual = true;
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setCaptions();
      notice.textContent = t().manualHint;
    }

    chats.forEach(chat => chat.addEventListener('click', event => {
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
    }));

    return (message, hint) => {
      manual = false;
      preview.textContent = message;
      preview.hidden = !message;
      setCaptions();
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat');
  const questionChat = prepareChat('question-chat');

  function updateVisit() {
    const dict = t();
    visitMessage = dict.visitMsg(dict.visits[reason.value].request, pet.value.trim());
    visitChat(visitMessage, dict.visitHint);
  }

  function updateQuestion() {
    const dict = t();
    ask.disabled = about.disabled = photo.checked;
    if (photo.checked) {
      questionChat(dict.photoMsg, dict.photoHint);
    } else if (ask.value.trim()) {
      questionChat(dict.askMsg(ask.value.trim(), about.value.trim()), dict.askHint);
    } else {
      questionChat('', dict.emptyHint);
    }
  }

  document.querySelectorAll('[data-copy-visit]').forEach(link => {
    link.addEventListener('click', event => {
      if (!navigator.clipboard || !navigator.clipboard.writeText) return;
      event.preventDefault();
      const open = () => window.location.assign(link.href);
      navigator.clipboard.writeText(visitMessage).then(open, open);
    });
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
  ask.addEventListener('input', updateQuestion);
  about.addEventListener('input', updateQuestion);
  photo.addEventListener('change', updateQuestion);

  setLang('uz');
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
  document.querySelector('.copy-hint').hidden = false;
})();
