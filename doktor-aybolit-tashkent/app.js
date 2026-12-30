(() => {
  const META = {
    uz: {
      title: 'Doktor Aybolit — Toshkentda veterinariya klinikasi va laboratoriya',
      desc: "Uy hayvoningizni qabulga yozish yoki tahlil topshirishni aniqlash uchun Toshkentdagi Doktor Aybolit klinikasi bilan bog'laning. Telefon, Telegram, WhatsApp va Yandex Xaritalar."
    },
    ru: {
      title: 'Доктор Айболит — ветеринарная клиника и лаборатория в Ташкенте',
      desc: 'Свяжитесь с клиникой «Доктор Айболит» в Ташкенте, чтобы записать питомца на приём или уточнить сдачу анализов. Телефон, Telegram, WhatsApp и Яндекс Карты.'
    }
  };

  const COPY = {
    uz: {
      firstTask: 'Klinika bilan tashrif vaqtini kelishib olish',
      lastTask: "Safar uchun tashish sumkasi yoki bog'ich tayyorlash",
      visits: {
        concern: {
          request: "Uy hayvonimni shifokorga ko'rsatmoqchiman. Uning holatidagi o'zgarishlar meni xavotirga solyapti.",
          tasks: [
            "Nima o'zgargani va buni qachon sezganingizni yozib oling",
            "O'zgarishlarning foto yoki videosi bo'lsa, topib qo'ying"
          ]
        },
        checkup: {
          request: "Uy hayvonimni rejali ko'rikka yozdirmoqchiman.",
          tasks: [
            "Veterinariya pasporti bo'lsa, topib qo'ying",
            "Ovqatlanish, odatlar va parvarish bo'yicha savollarni yozib oling"
          ]
        },
        followup: {
          request: "Uy hayvonimni takroriy qabulga yozdirmoqchiman.",
          tasks: [
            "Oldingi tashrif sanasi va shifokor tayinlovlarini topib qo'ying",
            "Oldingi qabuldan beri holatida nimalar o'zgarganini belgilang"
          ]
        }
      },
      allDone: 'Hammasi tayyor',
      progress: (c, m) => c + ' / ' + m,
      openChannel: name => name + "'ni ochish",
      copyAndOpen: name => "Nusxalab " + name + "'ni ochish",
      idleLabel: (verb, name) => name + "'da " + verb,
      verbWrite: 'yozish',
      verbAsk: "so'rash",
      manualNotice: "Belgilangan matndan qo'lda nusxa oling, so'ng messenjerni ochib chatga joylang.",
      copiedNotice: 'Matn nusxalandi. Uni chatga joylab yuboring.',
      visitMsg: (req, details) =>
        'Assalomu alaykum! ' + req + (details ? '\nUy hayvonim — ' + details + '.' : '') + '\nQabulga qachon kelish mumkin?',
      visitHint: "Matnni chatga joylang. Yuborishdan oldin tafsilotlar qo'shishingiz mumkin.",
      labPhotoMsg: details =>
        "Assalomu alaykum! Sizda rasmdagi yo'llanma bo'yicha tahlil topshirish mumkinmi?" +
        (details ? '\nUy hayvonim — ' + details + '.' : '') +
        '\nQanday tayyorlanish kerak va qachon kelish mumkin?',
      labPhotoHint: "Matnni chatga joylang va yo'llanma rasmini biriktiring.",
      labTestMsg: (testName, details) =>
        'Assalomu alaykum! Sizda ushbu tahlilni topshirish mumkinmi: ' + testName + '?' +
        (details ? '\nUy hayvonim — ' + details + '.' : '') +
        '\nQanday tayyorlanish kerak va qachon kelish mumkin?',
      labTestHint: 'Matnni chatga joylang va klinikaga yuboring.',
      labEmptyHint: 'Tayyor xabar uchun tahlil nomini yozing yoki rasm yuborish bandini tanlang.'
    },
    ru: {
      firstTask: 'Согласовать время визита с клиникой',
      lastTask: 'Подготовить переноску или поводок для поездки',
      visits: {
        concern: {
          request: 'Хочу показать питомца врачу. Меня беспокоят изменения в его самочувствии.',
          tasks: [
            'Записать, что изменилось и когда вы впервые это заметили',
            'Найти фото или видео изменений, если они есть'
          ]
        },
        checkup: {
          request: 'Хочу записать питомца на плановый осмотр.',
          tasks: [
            'Найти ветеринарный паспорт, если он есть',
            'Записать вопросы о питании, привычках и уходе'
          ]
        },
        followup: {
          request: 'Хочу записать питомца на повторный приём.',
          tasks: [
            'Найти дату прошлого визита и назначения врача',
            'Отметить, что изменилось в самочувствии с прошлого приёма'
          ]
        }
      },
      allDone: 'Всё готово',
      progress: (c, m) => c + ' из ' + m,
      openChannel: name => 'Открыть ' + name,
      copyAndOpen: name => 'Скопировать и открыть ' + name,
      idleLabel: (verb, name) => verb + ' в ' + name,
      verbWrite: 'Написать',
      verbAsk: 'Спросить',
      manualNotice: 'Скопируйте выделенный текст вручную, затем откройте мессенджер и вставьте его в чат.',
      copiedNotice: 'Текст скопирован. Вставьте его в чат и отправьте.',
      visitMsg: (req, details) =>
        'Здравствуйте! ' + req + (details ? '\nМой питомец — ' + details + '.' : '') + '\nКогда можно прийти на приём?',
      visitHint: 'Вставьте текст в чат. Перед отправкой можно добавить подробности.',
      labPhotoMsg: details =>
        'Здравствуйте! Подскажите, пожалуйста, можно ли сдать у вас анализ по назначению на фото?' +
        (details ? '\nМой питомец — ' + details + '.' : '') +
        '\nКак подготовиться и когда можно прийти?',
      labPhotoHint: 'Вставьте текст в чат и прикрепите фотографию назначения.',
      labTestMsg: (testName, details) =>
        'Здравствуйте! Подскажите, пожалуйста, можно ли сдать у вас анализ: ' + testName + '?' +
        (details ? '\nМой питомец — ' + details + '.' : '') +
        '\nКак подготовиться и когда можно прийти?',
      labTestHint: 'Вставьте текст в чат и отправьте его в клинику.',
      labEmptyHint: 'Для готового сообщения напишите название анализа или выберите вариант с фото.'
    }
  };

  const I18N_ATTRS = [
    ['ru', 'uz', (el, v) => { el.textContent = v; }, el => el.textContent],
    ['ruHtml', 'uzHtml', (el, v) => { el.innerHTML = v; }, el => el.innerHTML],
    ['ruPlaceholder', 'uzPlaceholder', (el, v) => { el.setAttribute('placeholder', v); }, el => el.getAttribute('placeholder') || ''],
    ['ruAria', 'uzAria', (el, v) => { el.setAttribute('aria-label', v); }, el => el.getAttribute('aria-label') || ''],
    ['ruAlt', 'uzAlt', (el, v) => { el.setAttribute('alt', v); }, el => el.getAttribute('alt') || '']
  ];
  const descMeta = document.querySelector('meta[name="description"]');
  const langButtons = document.querySelectorAll('[data-set-lang]');
  let currentLang = 'uz';

  function snapshotUz() {
    I18N_ATTRS.forEach(([ruKey, uzKey, , getter]) => {
      const attr = 'data-' + ruKey.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
      document.querySelectorAll('[' + attr + ']').forEach(el => {
        if (!(uzKey in el.dataset)) el.dataset[uzKey] = getter(el);
      });
    });
  }

  const byId = id => document.getElementById(id);
  const reason = byId('reason');
  const pet = byId('pet');
  const list = byId('tasks');
  const meter = document.querySelector('.meter');
  const progress = meter.querySelector('progress');
  const done = new Set();
  const test = byId('test');
  const patient = byId('patient');
  const photo = byId('photo');

  function updateProgress() {
    const t = COPY[currentLang];
    const count = list.querySelectorAll('input:checked').length;
    progress.max = list.children.length;
    progress.value = count;
    meter.querySelector('span').textContent = count === progress.max ? t.allDone : t.progress(count, progress.max);
  }

  function showTasks() {
    const t = COPY[currentLang];
    const key = reason.value;
    const tasks = [
      ['first', t.firstTask],
      [key + ':1', t.visits[key].tasks[0]],
      [key + ':2', t.visits[key].tasks[1]],
      ['last', t.lastTask]
    ];
    list.textContent = '';
    tasks.forEach(([taskKey, taskText]) => {
      const li = document.createElement('li');
      const label = document.createElement('label');
      const box = document.createElement('input');
      const text = document.createElement('span');
      text.textContent = taskText;
      box.type = 'checkbox';
      box.checked = done.has(taskKey);
      box.addEventListener('change', () => {
        if (box.checked) done.add(taskKey);
        else done.delete(taskKey);
        updateProgress();
      });
      label.append(box, text);
      li.append(label);
      list.append(li);
    });
    updateProgress();
  }

  function prepareChat(id, verbKey) {
    const block = byId(id);
    const preview = block.querySelector('.preview');
    const chats = block.querySelectorAll('a[data-channel]');
    const notice = block.querySelector('.notice');
    let manual = false;

    function caption(textFn) {
      chats.forEach(chat => {
        chat.querySelector('span').textContent = textFn(chat.dataset.channel);
      });
    }

    function selectText() {
      const t = COPY[currentLang];
      manual = true;
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      caption(name => t.openChannel(name));
      notice.textContent = t.manualNotice;
    }

    chats.forEach(chat => chat.addEventListener('click', event => {
      if (manual || !preview.textContent) return;
      event.preventDefault();
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        selectText();
        return;
      }
      const t = COPY[currentLang];
      navigator.clipboard.writeText(preview.textContent).then(() => {
        notice.textContent = t.copiedNotice;
        window.location.assign(chat.href);
      }, selectText);
    }));

    return (message, hint) => {
      const t = COPY[currentLang];
      manual = false;
      preview.textContent = message;
      preview.hidden = !message;
      caption(name => (message ? t.copyAndOpen(name) : t.idleLabel(t[verbKey], name)));
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat', 'verbWrite');
  const labChat = prepareChat('lab-chat', 'verbAsk');

  function updateVisit() {
    const t = COPY[currentLang];
    visitChat(t.visitMsg(t.visits[reason.value].request, pet.value.trim()), t.visitHint);
  }

  function updateLab() {
    const t = COPY[currentLang];
    test.disabled = photo.checked;
    const details = patient.value.trim();
    if (photo.checked) {
      labChat(t.labPhotoMsg(details), t.labPhotoHint);
    } else if (test.value.trim()) {
      labChat(t.labTestMsg(test.value.trim(), details), t.labTestHint);
    } else {
      labChat('', t.labEmptyHint);
    }
  }

  function setLang(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'uz';
    document.documentElement.lang = currentLang;
    document.title = META[currentLang].title;
    if (descMeta) descMeta.setAttribute('content', META[currentLang].desc);
    langButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
    });
    I18N_ATTRS.forEach(([ruKey, uzKey, setter]) => {
      const attr = 'data-' + ruKey.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
      document.querySelectorAll('[' + attr + ']').forEach(el => {
        const value = currentLang === 'ru' ? el.dataset[ruKey] : el.dataset[uzKey];
        if (value !== undefined) setter(el, value);
      });
    });
    showTasks();
    updateVisit();
    updateLab();
  }

  snapshotUz();
  langButtons.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.setLang)));
  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);
  test.addEventListener('input', updateLab);
  patient.addEventListener('input', updateLab);
  photo.addEventListener('change', updateLab);
  setLang('uz');
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();
