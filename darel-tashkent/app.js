(() => {
  const byId = id => document.getElementById(id);
  const reason = byId('reason');
  const pet = byId('pet');
  const list = byId('tasks');
  const meter = document.querySelector('.meter');
  const progress = meter.querySelector('progress');
  const metaDesc = document.querySelector('meta[name="description"]');
  const done = new Set();
  const question = byId('question');
  const animal = byId('animal');
  const photo = byId('photo');

  const I18N = {
    uz: {
      title: "Darel — Toshkentdagi veterinariya klinikasi",
      desc: "Uy hayvoningizni qabulga yozish yoki savol berish uchun Toshkentdagi Darel veterinariya klinikasi bilan bog'laning. Telefon, Instagram va Yandex Xaritalar.",
      allDone: "Hammasi tayyor",
      of: (c, m) => `${c} / ${m}`,
      openIg: "Instagram'ni ochish",
      manualCopy: "Belgilangan matnni qo'lda nusxalang, so'ng Instagram'ni oching va chatga joylang.",
      copied: "Matn nusxalandi. Uni chatga joylab yuboring.",
      copyAndOpen: "Nusxalash va Instagram'ni ochish",
      askIg: "Instagram'dan so'rash",
      visitPrefix: "Assalomu alaykum! ",
      petLine: d => "\nMening uy hayvonim — " + d + ".",
      visitEnd: "\nQabulga qachon kelish mumkin?",
      visitHint: "Matnni chatga joylang. Yuborishdan oldin tafsilotlar qo'shish mumkin.",
      askPhotoMsg: "Assalomu alaykum! Rasm bo'yicha savolim bor, ko'rib bera olasizmi?",
      askPhotoHint: "Matnni chatga joylang va rasmni ilova qiling.",
      askTextMsg: d => "Assalomu alaykum! Savolim bor: " + d,
      askTextHint: "Matnni chatga joylab klinikaga yuboring.",
      askEmptyHint: "Tayyor xabar uchun savolingizni yozing yoki rasm yuborish variantini tanlang.",
      baseStart: "Klinika bilan tashrif vaqtini kelishish",
      baseEnd: "Borish uchun tashish qutisi yoki bo'yinbog' tasmasi tayyorlash",
      visits: {
        concern: {
          request: "Uy hayvonimni shifokorga ko'rsatmoqchiman. Ahvolidagi o'zgarishlar meni bezovta qilmoqda.",
          tasks: [
            "Nima o'zgarganini va buni qachon ilk bor sezganingizni yozib olish",
            "O'zgarishlarning foto yoki videosini topish (agar bo'lsa)"
          ]
        },
        checkup: {
          request: "Uy hayvonimni rejali ko'rikka yozdirmoqchiman.",
          tasks: [
            "Veterinariya pasportini topish (agar bo'lsa)",
            "Ovqatlanish, odatlar va parvarish haqidagi savollarni yozib olish"
          ]
        },
        followup: {
          request: "Uy hayvonimni takroriy qabulga yozdirmoqchiman.",
          tasks: [
            "Oldingi tashrif sanasi va shifokor tavsiyalarini topish",
            "Oldingi qabuldan beri ahvolida nima o'zgarganini belgilab olish"
          ]
        }
      }
    },
    ru: {
      title: "Darel — ветеринарная клиника в Ташкенте",
      desc: "Свяжитесь с ветеринарной клиникой Darel в Ташкенте, чтобы записать питомца на приём или задать вопрос. Телефон, Instagram и Яндекс Карты.",
      allDone: "Всё готово",
      of: (c, m) => `${c} из ${m}`,
      openIg: "Открыть Instagram",
      manualCopy: "Скопируйте выделенный текст вручную, затем откройте Instagram и вставьте его в чат.",
      copied: "Текст скопирован. Вставьте его в чат и отправьте.",
      copyAndOpen: "Скопировать и открыть Instagram",
      askIg: "Спросить в Instagram",
      visitPrefix: "Здравствуйте! ",
      petLine: d => "\nМой питомец — " + d + ".",
      visitEnd: "\nКогда можно прийти на приём?",
      visitHint: "Вставьте текст в чат. Перед отправкой можно добавить подробности.",
      askPhotoMsg: "Здравствуйте! У меня вопрос по фото. Посмотрите, пожалуйста.",
      askPhotoHint: "Вставьте текст в чат и прикрепите фотографию.",
      askTextMsg: d => "Здравствуйте! У меня вопрос: " + d,
      askTextHint: "Вставьте текст в чат и отправьте его в клинику.",
      askEmptyHint: "Для готового сообщения напишите вопрос или выберите вариант с фото.",
      baseStart: "Согласовать время визита с клиникой",
      baseEnd: "Подготовить переноску или поводок для поездки",
      visits: {
        concern: {
          request: "Хочу показать питомца врачу. Меня беспокоят изменения в его самочувствии.",
          tasks: [
            "Записать, что изменилось и когда вы впервые это заметили",
            "Найти фото или видео изменений, если они есть"
          ]
        },
        checkup: {
          request: "Хочу записать питомца на плановый осмотр.",
          tasks: [
            "Найти ветеринарный паспорт, если он есть",
            "Записать вопросы о питании, привычках и уходе"
          ]
        },
        followup: {
          request: "Хочу записать питомца на повторный приём.",
          tasks: [
            "Найти дату прошлого визита и назначения врача",
            "Отметить, что изменилось в самочувствии с прошлого приёма"
          ]
        }
      }
    }
  };

  document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
  document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
  document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
  document.querySelectorAll('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

  let currentLang = 'uz';

  function updateProgress() {
    const t = I18N[currentLang];
    const count = list.querySelectorAll('input:checked').length;
    progress.max = list.children.length;
    progress.value = count;
    meter.querySelector('span').textContent = count === progress.max
      ? t.allDone : t.of(count, progress.max);
  }

  function showTasks() {
    const t = I18N[currentLang];
    const tasks = [
      t.baseStart,
      ...t.visits[reason.value].tasks,
      t.baseEnd
    ];
    list.textContent = '';
    tasks.forEach((task, idx) => {
      const item = document.createElement('li');
      const label = document.createElement('label');
      const box = document.createElement('input');
      const text = document.createElement('span');
      text.textContent = task;
      box.type = 'checkbox';
      box.checked = done.has(idx);
      box.addEventListener('change', () => {
        if (box.checked) done.add(idx);
        else done.delete(idx);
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
    const chat = block.querySelector('a');
    const caption = chat.querySelector('span');
    const notice = block.querySelector('.notice');
    let manual = false;

    function selectText() {
      const t = I18N[currentLang];
      manual = true;
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      caption.textContent = t.openIg;
      notice.textContent = t.manualCopy;
    }

    chat.addEventListener('click', event => {
      if (manual || !preview.textContent) return;
      event.preventDefault();
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        selectText();
        return;
      }
      navigator.clipboard.writeText(preview.textContent).then(() => {
        notice.textContent = I18N[currentLang].copied;
        window.location.assign(chat.href);
      }, selectText);
    });

    return (message, hint) => {
      const t = I18N[currentLang];
      manual = false;
      preview.textContent = message;
      preview.hidden = !message;
      caption.textContent = message ? t.copyAndOpen : t.askIg;
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat');
  const askChat = prepareChat('ask-chat');

  function updateVisit() {
    const t = I18N[currentLang];
    const details = pet.value.trim();
    const summary = details ? t.petLine(details) : '';
    visitChat(t.visitPrefix + t.visits[reason.value].request + summary + t.visitEnd, t.visitHint);
  }

  function updateQuestion() {
    const t = I18N[currentLang];
    question.disabled = animal.disabled = photo.checked;
    if (photo.checked) {
      askChat(t.askPhotoMsg, t.askPhotoHint);
    } else if (question.value.trim()) {
      const description = [question.value.trim(), animal.value.trim()].filter(Boolean).join('\n');
      askChat(t.askTextMsg(description), t.askTextHint);
    } else {
      askChat('', t.askEmptyHint);
    }
  }

  function setLang(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'uz';
    document.documentElement.lang = currentLang;
    const t = I18N[currentLang];
    document.title = t.title;
    if (metaDesc) metaDesc.content = t.desc;
    document.querySelectorAll('[data-set-lang]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
    });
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
    showTasks();
    updateVisit();
    updateQuestion();
  }

  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.setLang));
  });

  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);
  question.addEventListener('input', updateQuestion);
  animal.addEventListener('input', updateQuestion);
  photo.addEventListener('change', updateQuestion);
  showTasks();
  updateVisit();
  updateQuestion();
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();
