(() => {
  const META = {
    uz: {
      title: "Zootsentr — Toshkentda veterinariya klinikasi va zoodo'kon",
      desc: "Uy hayvoningizni qabulga yozish yoki zoodo'konda mahsulot borligini aniqlash uchun Toshkentdagi Zootsentr bilan bog'laning. Telefon, Telegram, Instagram va Yandex Xaritalar."
    },
    ru: {
      title: 'Зооцентр — ветеринарная клиника и зоомагазин в Ташкенте',
      desc: 'Свяжитесь с Зооцентром в Ташкенте, чтобы записать питомца на приём или уточнить наличие товара в зоомагазине. Телефон, Telegram, Instagram и Яндекс Карты.'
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
      askIn: name => name + "'da so'rash",
      manualNotice: name => "Belgilangan matndan qo'lda nusxa oling, so'ng " + name + "'ni ochib chatga joylang.",
      copiedNotice: 'Matn nusxalandi. Uni chatga joylab yuboring.',
      igCopied: "Murojaat matni nusxalandi. Uni Direct'ga joylang.",
      visitMsg: (req, details) =>
        'Assalomu alaykum! ' + req + (details ? '\nUy hayvonim — ' + details + '.' : '') + '\nQabulga qachon kelish mumkin?',
      visitHint: "Matnni chatga joylang. Yuborishdan oldin tafsilotlar qo'shishingiz mumkin.",
      shopPhotoMsg: "Assalomu alaykum! Zoodo'konda rasmdagi mahsulot bormi, aytib bera olasizmi?",
      shopPhotoHint: 'Matnni chatga joylang va qadoq rasmini biriktiring.',
      shopItemMsg: desc => "Assalomu alaykum! Zoodo'konda " + desc + ' bormi, aytib bera olasizmi?',
      shopItemHint: "Matnni chatga joylang va zoodo'konga yuboring.",
      shopEmptyHint: 'Tayyor xabar uchun mahsulot nomini yozing yoki rasm yuborish bandini tanlang.'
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
      askIn: name => 'Спросить в ' + name,
      manualNotice: name => 'Скопируйте выделенный текст вручную, затем откройте ' + name + ' и вставьте его в чат.',
      copiedNotice: 'Текст скопирован. Вставьте его в чат и отправьте.',
      igCopied: 'Текст заявки скопирован. Вставьте его в Direct.',
      visitMsg: (req, details) =>
        'Здравствуйте! ' + req + (details ? '\nМой питомец — ' + details + '.' : '') + '\nКогда можно прийти на приём?',
      visitHint: 'Вставьте текст в чат. Перед отправкой можно добавить подробности.',
      shopPhotoMsg: 'Здравствуйте! Подскажите, пожалуйста, есть ли в зоомагазине товар с фото?',
      shopPhotoHint: 'Вставьте текст в чат и прикрепите фотографию упаковки.',
      shopItemMsg: desc => 'Здравствуйте! Подскажите, пожалуйста, есть ли в зоомагазине ' + desc + '?',
      shopItemHint: 'Вставьте текст в чат и отправьте его в зоомагазин.',
      shopEmptyHint: 'Для готового сообщения напишите название или выберите вариант с фото.'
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
  const item = byId('item');
  const size = byId('size');
  const photo = byId('photo');
  let lastMessage = '';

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

  function prepareChat(id) {
    const block = byId(id);
    const preview = block.querySelector('.preview');
    const chats = block.querySelectorAll('a[data-channel]');
    const notice = block.querySelector('.notice');
    let manual = false;

    const caption = (chat, text) => { chat.querySelector('span').textContent = text; };

    function selectText(name) {
      const t = COPY[currentLang];
      manual = true;
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      chats.forEach(chat => caption(chat, t.openChannel(chat.dataset.channel)));
      notice.textContent = t.manualNotice(name);
    }

    chats.forEach(chat => {
      chat.addEventListener('click', event => {
        if (manual || !preview.textContent) return;
        event.preventDefault();
        const fail = () => selectText(chat.dataset.channel);
        if (!navigator.clipboard || !navigator.clipboard.writeText) {
          fail();
          return;
        }
        const t = COPY[currentLang];
        navigator.clipboard.writeText(preview.textContent).then(() => {
          notice.textContent = t.copiedNotice;
          window.location.assign(chat.href);
        }, fail);
      });
    });

    return (message, hint) => {
      const t = COPY[currentLang];
      manual = false;
      if (message) lastMessage = message;
      preview.textContent = message;
      preview.hidden = !message;
      chats.forEach(chat => caption(chat, message ? t.copyAndOpen(chat.dataset.channel) : t.askIn(chat.dataset.channel)));
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat');
  const shopChat = prepareChat('shop-chat');

  byId('contact-instagram').addEventListener('click', event => {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return;
    event.preventDefault();
    const link = event.currentTarget;
    const status = document.querySelector('.copied');
    const t = COPY[currentLang];
    const open = () => window.location.assign(link.href);
    navigator.clipboard.writeText(lastMessage).then(() => {
      status.textContent = t.igCopied;
      open();
    }, open);
  });

  function updateVisit() {
    const t = COPY[currentLang];
    visitChat(t.visitMsg(t.visits[reason.value].request, pet.value.trim()), t.visitHint);
  }

  function updateShop() {
    const t = COPY[currentLang];
    item.disabled = size.disabled = photo.checked;
    if (photo.checked) {
      shopChat(t.shopPhotoMsg, t.shopPhotoHint);
    } else if (item.value.trim()) {
      const description = [item.value.trim(), size.value.trim()].filter(Boolean).join(', ');
      shopChat(t.shopItemMsg(description), t.shopItemHint);
    } else {
      shopChat('', t.shopEmptyHint);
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
    updateShop();
  }

  snapshotUz();
  langButtons.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.setLang)));
  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);
  item.addEventListener('input', updateShop);
  size.addEventListener('input', updateShop);
  photo.addEventListener('change', updateShop);
  setLang('uz');
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();
