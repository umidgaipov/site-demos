(() => {
  const byId = id => document.getElementById(id);
  const reason = byId('reason');
  const pet = byId('pet');
  const list = byId('tasks');
  const meter = document.querySelector('.meter');
  const progress = meter.querySelector('progress');
  const done = new Set();
  const medicine = byId('medicine');
  const strength = byId('strength');
  const photo = byId('photo');
  const metaDesc = document.querySelector('meta[name="description"]');

  const I18N = {
    uz: {
      title: 'Vet Lider — Toshkentdagi veterinariya klinikasi va vetdorixona',
      description: "Uy hayvoningizni qabulga yozdirish yoki vetdorixonada dori mavjudligini bilish uchun Toshkentdagi Vet Lider bilan bog'laning. Telefon, Telegram, WhatsApp va Yandex Xaritalar.",
      allDone: 'Barchasi tayyor',
      of: ' / ',
      baseFirst: 'Tashrif vaqtini klinika bilan kelishib olish',
      baseLast: "Yo'l uchun tashish qutisi yoki bog'ichni tayyorlash",
      openApp: app => app + "'ni ochish",
      copyOpenApp: app => 'Nusxalab ' + app + "'ni ochish",
      verbApp: (verb, app) => app + "'da " + verb,
      manualHint: "Belgilangan matnni qo'lda nusxalang, so'ng messenjerni ochib chatga joylashtiring.",
      copiedHint: 'Matn nusxalandi. Uni chatga joylashtiring va yuboring.',
      visitHello: 'Assalomu alaykum! ',
      visitPet: d => '\nUy hayvonim — ' + d + '.',
      visitEnd: '\nQabulga qachon kelishimiz mumkin?',
      visitHint: "Matnni chatga joylashtiring. Yuborishdan oldin qo'shimcha ma'lumot yozishingiz mumkin.",
      medPhoto: 'Assalomu alaykum! Vetdorixonangizda rasmdagi dori bormi?',
      medPhotoHint: 'Matnni chatga joylashtiring va qadoq rasmini biriktiring.',
      medNamed: d => 'Assalomu alaykum! Vetdorixonangizda ' + d + ' bormi?',
      medNamedHint: 'Matnni chatga joylashtiring va vetdorixonaga yuboring.',
      medEmptyHint: 'Tayyor xabar uchun dori nomini yozing yoki rasm yuborish variantini tanlang.',
      visits: {
        concern: {
          request: "Uy hayvonimni shifokorga ko'rsatmoqchiman. Ahvolidagi o'zgarishlar meni xavotirga solmoqda.",
          tasks: [
            "Nima o'zgarganini va buni qachon sezganingizni yozib oling",
            "Bor bo'lsa, o'zgarishlarning rasm yoki videosini toping"
          ]
        },
        checkup: {
          request: "Uy hayvonimni rejali ko'rikka yozdirmoqchiman.",
          tasks: [
            "Bor bo'lsa, veterinariya pasportini toping",
            'Ovqatlanish, odatlar va parvarish haqidagi savollarni yozib oling'
          ]
        },
        followup: {
          request: 'Uy hayvonimni takroriy qabulga yozdirmoqchiman.',
          tasks: [
            "Avvalgi tashrif sanasi va shifokor ko'rsatmalarini toping",
            "Avvalgi qabuldan beri ahvolida nima o'zgarganini belgilang"
          ]
        }
      }
    },
    ru: {
      title: 'Vet Lider — ветеринарная клиника и ветаптека в Ташкенте',
      description: 'Свяжитесь с Vet Lider в Ташкенте, чтобы записать питомца на приём или уточнить наличие препарата в ветаптеке. Телефон, Telegram, WhatsApp и Яндекс Карты.',
      allDone: 'Всё готово',
      of: ' из ',
      baseFirst: 'Согласовать время визита с клиникой',
      baseLast: 'Подготовить переноску или поводок для поездки',
      openApp: app => 'Открыть ' + app,
      copyOpenApp: app => 'Скопировать и открыть ' + app,
      verbApp: (verb, app) => verb + ' в ' + app,
      manualHint: 'Скопируйте выделенный текст вручную, затем откройте мессенджер и вставьте его в чат.',
      copiedHint: 'Текст скопирован. Вставьте его в чат и отправьте.',
      visitHello: 'Здравствуйте! ',
      visitPet: d => '\nМой питомец — ' + d + '.',
      visitEnd: '\nКогда можно прийти на приём?',
      visitHint: 'Вставьте текст в чат. Перед отправкой можно добавить подробности.',
      medPhoto: 'Здравствуйте! Подскажите, пожалуйста, есть ли в ветаптеке препарат с фото?',
      medPhotoHint: 'Вставьте текст в чат и прикрепите фотографию упаковки.',
      medNamed: d => 'Здравствуйте! Подскажите, пожалуйста, есть ли в ветаптеке ' + d + '?',
      medNamedHint: 'Вставьте текст в чат и отправьте его в ветаптеку.',
      medEmptyHint: 'Для готового сообщения напишите название или выберите вариант с фото.',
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
      }
    }
  };

  let currentLang = 'uz';
  document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
  document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
  document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
  document.querySelectorAll('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

  function updateProgress() {
    const t = I18N[currentLang];
    const count = list.querySelectorAll('input:checked').length;
    progress.max = list.children.length;
    progress.value = count;
    meter.querySelector('span').textContent = count === progress.max
      ? t.allDone : count + t.of + progress.max;
  }

  function showTasks() {
    const t = I18N[currentLang];
    const r = reason.value;
    const tasks = [
      { id: 'time', text: t.baseFirst },
      ...t.visits[r].tasks.map((text, i) => ({ id: r + '_' + i, text })),
      { id: 'carrier', text: t.baseLast }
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
    const chats = [...block.querySelectorAll('a')];
    const notice = block.querySelector('.notice');
    let manual = false;

    function label(fn) {
      chats.forEach(chat => { chat.querySelector('span').textContent = fn(chat); });
    }

    function selectText() {
      manual = true;
      const t = I18N[currentLang];
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      label(chat => t.openApp(chat.dataset.app));
      notice.textContent = t.manualHint;
    }

    chats.forEach(chat => chat.addEventListener('click', event => {
      if (manual || !preview.textContent) return;
      event.preventDefault();
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        selectText();
        return;
      }
      navigator.clipboard.writeText(preview.textContent).then(() => {
        notice.textContent = I18N[currentLang].copiedHint;
        window.location.assign(chat.href);
      }, selectText);
    }));

    return (message, hint) => {
      manual = false;
      const t = I18N[currentLang];
      preview.textContent = message;
      preview.hidden = !message;
      label(chat => message
        ? t.copyOpenApp(chat.dataset.app)
        : (currentLang === 'ru'
            ? t.verbApp(chat.dataset.verbRu, chat.dataset.app)
            : chat.dataset.app + (chat.dataset.verbUz === 'yozish' ? "'ga " : "'da ") + chat.dataset.verbUz));
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat');
  const medicineChat = prepareChat('medicine-chat');

  function updateVisit() {
    const t = I18N[currentLang];
    const details = pet.value.trim();
    const summary = details ? t.visitPet(details) : '';
    visitChat(t.visitHello + t.visits[reason.value].request + summary + t.visitEnd, t.visitHint);
  }

  function updateMedicine() {
    const t = I18N[currentLang];
    medicine.disabled = strength.disabled = photo.checked;
    if (photo.checked) {
      medicineChat(t.medPhoto, t.medPhotoHint);
    } else if (medicine.value.trim()) {
      const description = [medicine.value.trim(), strength.value.trim()].filter(Boolean).join(', ');
      medicineChat(t.medNamed(description), t.medNamedHint);
    } else {
      medicineChat('', t.medEmptyHint);
    }
  }

  function setLang(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'uz';
    const t = I18N[currentLang];
    document.documentElement.lang = currentLang;
    document.title = t.title;
    if (metaDesc) metaDesc.setAttribute('content', t.description);

    document.querySelectorAll('[data-ru]').forEach(el => {
      el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    });
    document.querySelectorAll('[data-ru-html]').forEach(el => {
      el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
    });
    document.querySelectorAll('[data-ru-aria]').forEach(el => {
      el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
    });
    document.querySelectorAll('[data-ru-alt]').forEach(el => {
      el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
    });
    document.querySelectorAll('[data-set-lang]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
    });

    showTasks();
    updateVisit();
    updateMedicine();
  }

  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.setLang));
  });

  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);
  medicine.addEventListener('input', updateMedicine);
  strength.addEventListener('input', updateMedicine);
  photo.addEventListener('change', updateMedicine);
  setLang('uz');
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();
