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

  const uzTitle = document.title;
  const ruTitle = 'Doctor & Animals — ветеринарная клиника и ветаптека в Ташкенте';
  const uzDesc = metaDesc ? metaDesc.content : '';
  const ruDesc = 'Свяжитесь с Doctor & Animals в Ташкенте, чтобы записать питомца на приём или уточнить наличие препарата в ветаптеке. Телефон, Telegram, Instagram и Яндекс Карты.';

  const i18nText = [...document.querySelectorAll('[data-ru]')];
  const i18nHtml = [...document.querySelectorAll('[data-ru-html]')];
  const i18nPlaceholder = [...document.querySelectorAll('[data-ru-placeholder]')];
  const i18nAria = [...document.querySelectorAll('[data-ru-aria]')];
  const i18nAlt = [...document.querySelectorAll('[data-ru-alt]')];
  const langBtns = [...document.querySelectorAll('[data-set-lang]')];

  i18nText.forEach(el => { el.dataset.uz = el.textContent; });
  i18nHtml.forEach(el => { el.dataset.uzHtml = el.innerHTML; });
  i18nPlaceholder.forEach(el => { el.dataset.uzPlaceholder = el.placeholder; });
  i18nAria.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label'); });
  i18nAlt.forEach(el => { el.dataset.uzAlt = el.getAttribute('alt'); });

  let currentLang = 'uz';

  const copy = {
    uz: {
      allDone: 'Hammasi tayyor',
      progress: (c, m) => `${c} / ${m}`,
      commonTasks: [
        { id: 'agree', text: 'Klinika bilan tashrif vaqtini kelishib olish' }
      ],
      endTasks: [
        { id: 'carry', text: 'Olib borish uchun tashish qutisi yoki tasmachani tayyorlash' }
      ],
      visits: {
        concern: {
          request: 'Uy hayvonimni shifokorga ko\'rsatmoqchiman. Ahvolidagi o\'zgarishlar meni xavotirga solyapti.',
          tasks: [
            { id: 'c1', text: 'Nima o\'zgarganini va buni qachon sezganingizni yozib olish' },
            { id: 'c2', text: 'Agar bo\'lsa, o\'zgarishlar surat yoki videosini tayyorlash' }
          ]
        },
        checkup: {
          request: 'Uy hayvonimni rejali ko\'rikka yozdirmoqchiman.',
          tasks: [
            { id: 'k1', text: 'Agar bo\'lsa, veterinariya pasportini olish' },
            { id: 'k2', text: 'Ovqatlanish, odatlar va parvarish bo\'yicha savollarni yozib olish' }
          ]
        },
        followup: {
          request: 'Uy hayvonimni qayta qabulga yozdirmoqchiman.',
          tasks: [
            { id: 'f1', text: 'Oldingi tashrif sanasi va shifokor tavsiyalarini topish' },
            { id: 'f2', text: 'Oldingi qabuldan beri ahvolida nima o\'zgarganini qayd etish' }
          ]
        }
      },
      visitIdle: ch => ch + ' orqali yozish',
      medIdle: ch => ch + ' orqali so\'rash',
      openCh: ch => 'Ochish: ' + ch,
      copyOpenCh: ch => 'Nusxalab, ochish: ' + ch,
      manualHint: 'Belgilangan matnni qo\'lda nusxalang, so\'ng Telegram yoki Instagramni ochib chatga joylang.',
      copiedHint: 'Matn nusxalandi. Uni chatga joylab, yuboring.',
      visitMsg: (req, details) => 'Assalomu alaykum! ' + req +
        (details ? '\nUy hayvonim: ' + details + '.' : '') +
        '\nQabulga qachon kelishimiz mumkin?',
      visitHint: 'Matnni chatga joylang. Yuborishdan oldin qo\'shimcha ma\'lumot kiritishingiz mumkin.',
      medPhotoMsg: 'Assalomu alaykum! Vetdorixonada suratdagi dori bormi, iltimos, aytib bera olasizmi?',
      medPhotoHint: 'Matnni chatga joylang va qadoq suratini biriktiring.',
      medMsg: desc => 'Assalomu alaykum! Vetdorixonada ' + desc + ' bormi, iltimos, aytib bera olasizmi?',
      medHint: 'Matnni chatga joylab, vetdorixonaga yuboring.',
      medEmptyHint: 'Tayyor xabar uchun dori nomini yozing yoki surat yuborish variantini tanlang.'
    },
    ru: {
      allDone: 'Всё готово',
      progress: (c, m) => c + ' из ' + m,
      commonTasks: [
        { id: 'agree', text: 'Согласовать время визита с клиникой' }
      ],
      endTasks: [
        { id: 'carry', text: 'Подготовить переноску или поводок для поездки' }
      ],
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
      visitIdle: ch => 'Написать в ' + ch,
      medIdle: ch => 'Спросить в ' + ch,
      openCh: ch => 'Открыть ' + ch,
      copyOpenCh: ch => 'Скопировать и открыть ' + ch,
      manualHint: 'Скопируйте выделенный текст вручную, затем откройте Telegram или Instagram и вставьте его в чат.',
      copiedHint: 'Текст скопирован. Вставьте его в чат и отправьте.',
      visitMsg: (req, details) => 'Здравствуйте! ' + req +
        (details ? '\nМой питомец — ' + details + '.' : '') +
        '\nКогда можно прийти на приём?',
      visitHint: 'Вставьте текст в чат. Перед отправкой можно добавить подробности.',
      medPhotoMsg: 'Здравствуйте! Подскажите, пожалуйста, есть ли в ветаптеке препарат с фото?',
      medPhotoHint: 'Вставьте текст в чат и прикрепите фотографию упаковки.',
      medMsg: desc => 'Здравствуйте! Подскажите, пожалуйста, есть ли в ветаптеке ' + desc + '?',
      medHint: 'Вставьте текст в чат и отправьте его в ветаптеку.',
      medEmptyHint: 'Для готового сообщения напишите название или выберите вариант с фото.'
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

  function prepareChat(id, idleKey) {
    const block = byId(id);
    const preview = block.querySelector('.preview');
    const chats = block.querySelectorAll('a');
    const notice = block.querySelector('.notice');
    let manual = false;

    function selectText() {
      manual = true;
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      chats.forEach(chat => {
        chat.querySelector('span').textContent = t().openCh(chat.dataset.channel);
      });
      notice.textContent = t().manualHint;
    }

    chats.forEach(chat => {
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
    });

    return (message, hint) => {
      manual = false;
      preview.textContent = message;
      preview.hidden = !message;
      chats.forEach(chat => {
        chat.querySelector('span').textContent = message
          ? t().copyOpenCh(chat.dataset.channel)
          : t()[idleKey](chat.dataset.channel);
      });
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat', 'visitIdle');
  const medicineChat = prepareChat('medicine-chat', 'medIdle');

  function updateVisit() {
    const dict = t();
    visitChat(
      dict.visitMsg(dict.visits[reason.value].request, pet.value.trim()),
      dict.visitHint
    );
  }

  function updateMedicine() {
    const dict = t();
    medicine.disabled = strength.disabled = photo.checked;
    if (photo.checked) {
      medicineChat(dict.medPhotoMsg, dict.medPhotoHint);
    } else if (medicine.value.trim()) {
      const description = [medicine.value.trim(), strength.value.trim()].filter(Boolean).join(', ');
      medicineChat(dict.medMsg(description), dict.medHint);
    } else {
      medicineChat('', dict.medEmptyHint);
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
      el.placeholder = currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder;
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
    updateMedicine();
  }

  langBtns.forEach(btn => {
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
