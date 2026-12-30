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

  const I18N = {
    uz: {
      title: 'Doctors Myaus — Toshkentdagi veterinariya klinikasi',
      description: "Uy hayvoningizni qabulga yozdirish yoki klinikaga savol berish uchun Toshkentdagi Doctors Myaus bilan bog'laning. Telefon, WhatsApp, Instagram, Telegram-kanal va Yandex Xaritalar.",
      allDone: 'Barchasi tayyor',
      of: ' / ',
      baseFirst: 'Tashrif vaqtini klinika bilan kelishib olish',
      baseLast: "Yo'l uchun tashish qutisi yoki bog'ichni tayyorlash",
      copied: 'Matn nusxalandi. Uni klinika xabariga joylashtiring.',
      manualSelect: ch => `Belgilangan matnni qo'lda nusxalang, so'ng yana «${ch}» tugmasini bosing.`,
      contactFail: ch => `Matnni nusxalab bo'lmadi. O'tish uchun «${ch}» tugmasini yana bosing.`,
      visitHello: 'Assalomu alaykum! ',
      visitPet: d => '\nUy hayvonim — ' + d + '.',
      visitEnd: '\nQabulga qachon kelishimiz mumkin?',
      visitHint: "WhatsApp'da matn o'zi qo'yiladi, Instagram va Telegram-kanal uchun nusxalanadi. Yuborishdan oldin qo'shimcha ma'lumot yozishingiz mumkin.",
      askPhoto: d => 'Assalomu alaykum! Uy hayvonim haqida savol berib, uni rasmda ko\'rsatmoqchiman.' + d,
      askPhotoHint: 'Xabarni klinikaga yuboring va fotosuratni biriktiring.',
      askText: (q, d) => 'Assalomu alaykum! Menda savol bor: ' + q + d,
      askTextHint: "WhatsApp'da savol o'zi qo'yiladi, Instagram va Telegram-kanal uchun nusxalanadi.",
      askEmptyHint: "Tayyor xabar uchun savol yozing yoki rasmda ko'rsatish variantini tanlang.",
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
      title: 'Doctors Myaus — ветеринарная клиника в Ташкенте',
      description: 'Свяжитесь с Doctors Myaus в Ташкенте, чтобы записать питомца на приём или задать вопрос клинике. Телефон, WhatsApp, Instagram, Telegram-канал и Яндекс Карты.',
      allDone: 'Всё готово',
      of: ' из ',
      baseFirst: 'Согласовать время визита с клиникой',
      baseLast: 'Подготовить переноску или поводок для поездки',
      copied: 'Текст скопирован. Вставьте его в сообщение клинике.',
      manualSelect: ch => `Скопируйте выделенный текст вручную, затем ещё раз нажмите «${ch}».`,
      contactFail: ch => `Не удалось скопировать текст. Нажмите «${ch}» ещё раз, чтобы перейти.`,
      visitHello: 'Здравствуйте! ',
      visitPet: d => '\nМой питомец — ' + d + '.',
      visitEnd: '\nКогда можно прийти на приём?',
      visitHint: 'В WhatsApp текст подставится сам, для Instagram и Telegram-канала он скопируется. Перед отправкой можно добавить подробности.',
      askPhoto: d => 'Здравствуйте! Хочу задать вопрос о питомце и показать его на фото.' + d,
      askPhotoHint: 'Отправьте сообщение клинике и прикрепите фотографию.',
      askText: (q, d) => 'Здравствуйте! У меня вопрос: ' + q + d,
      askTextHint: 'В WhatsApp вопрос подставится сам, для Instagram и Telegram-канала он скопируется.',
      askEmptyHint: 'Для готового сообщения напишите вопрос или выберите вариант с фото.',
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

  function channelLabel(link) {
    return currentLang === 'uz' && link.dataset.copyUz ? link.dataset.copyUz : link.dataset.copy;
  }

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

  function copyAndOpen(link, getText, notice, onFail) {
    let manual = false;
    link.addEventListener('click', event => {
      const text = getText();
      if (manual || !text) return;
      event.preventDefault();
      const fail = () => {
        manual = true;
        onFail(channelLabel(link));
      };
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        fail();
        return;
      }
      navigator.clipboard.writeText(text).then(() => {
        notice.textContent = I18N[currentLang].copied;
        window.location.assign(link.href);
      }, fail);
    });
    return () => { manual = false; };
  }

  function prepareChat(id) {
    const block = byId(id);
    const preview = block.querySelector('.preview');
    const whatsapp = block.querySelector('[data-whatsapp]');
    const base = whatsapp.getAttribute('href');
    const notice = block.querySelector('.notice');

    function selectText(channel) {
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      notice.textContent = I18N[currentLang].manualSelect(channel);
    }

    const resets = [...block.querySelectorAll('[data-copy]')]
      .map(link => copyAndOpen(link, () => preview.textContent, notice, selectText));

    return (message, hint) => {
      resets.forEach(reset => reset());
      preview.textContent = message;
      preview.hidden = !message;
      whatsapp.href = message ? base + '?text=' + encodeURIComponent(message) : base;
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat');
  const askChat = prepareChat('ask-chat');
  const contactNotice = document.querySelector('.details .notice');
  const visitPreview = byId('visit-chat').querySelector('.preview');

  document.querySelectorAll('.contact[data-copy]').forEach(link => {
    copyAndOpen(link, () => visitPreview.textContent, contactNotice, channel => {
      contactNotice.textContent = I18N[currentLang].contactFail(channel);
    });
  });

  function updateVisit() {
    const t = I18N[currentLang];
    const details = pet.value.trim();
    const summary = details ? t.visitPet(details) : '';
    visitChat(t.visitHello + t.visits[reason.value].request + summary + t.visitEnd, t.visitHint);
  }

  function updateAsk() {
    const t = I18N[currentLang];
    ask.disabled = photo.checked;
    const details = about.value.trim();
    const summary = details ? t.visitPet(details) : '';
    if (photo.checked) {
      askChat(t.askPhoto(summary), t.askPhotoHint);
    } else if (ask.value.trim()) {
      askChat(t.askText(ask.value.trim(), summary), t.askTextHint);
    } else {
      askChat('', t.askEmptyHint);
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
    updateAsk();
  }

  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.setLang));
  });

  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);
  ask.addEventListener('input', updateAsk);
  about.addEventListener('input', updateAsk);
  photo.addEventListener('change', updateAsk);
  setLang('uz');
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();
