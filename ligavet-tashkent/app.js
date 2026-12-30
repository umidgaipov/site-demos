(() => {
  const byId = id => document.getElementById(id);
  const reason = byId('reason');
  const pet = byId('pet');
  const list = byId('tasks');
  const meter = document.querySelector('.meter');
  const progress = meter.querySelector('progress');
  const done = new Set();
  const question = byId('question');
  const about = byId('about');
  const photo = byId('photo');
  const metaDesc = document.querySelector('meta[name="description"]');

  const uzTitle = document.title;
  const ruTitle = 'ЛигаВет — ветеринарная клиника в Ташкенте';
  const uzDesc = metaDesc ? metaDesc.content : '';
  const ruDesc = 'Свяжитесь с клиникой ЛигаВет в Ташкенте, чтобы записать питомца на приём или задать вопрос перед визитом. Телефон, Instagram, Telegram-канал и Яндекс Карты.';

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
      channels: {
        instagram: {
          name: 'Instagram',
          done: 'Matn nusxalandi. Uni klinikaga xabarda joylab, yuboring.'
        },
        telegram: {
          name: 'Telegram-kanal',
          done: 'Matn nusxalandi. Klinikaning Telegram-kanali ochilmoqda.'
        }
      },
      igOpen: 'Instagramni ochish',
      igCopyOpen: 'Nusxalab, ochish: Instagram',
      tgLabel: 'Telegram-kanal',
      manualHint: 'Belgilangan matnni qo\'lda nusxalab, tugmani yana bir marta bosing.',
      contactCopied: 'Tashrif haqidagi xabar nusxalandi.',
      contactFail: 'Xabarni nusxalab bo\'lmadi. Usiz ochish uchun yana bir marta bosing.',
      visitMsg: (req, details) => 'Assalomu alaykum! ' + req +
        (details ? '\nUy hayvonim: ' + details + '.' : '') +
        '\nQabulga qachon kelishimiz mumkin?',
      visitHint: 'Tugma matnni nusxalaydi. Yuborishdan oldin qo\'shimcha ma\'lumot kiritishingiz mumkin.',
      qPhotoMsg: details => 'Assalomu alaykum! Uy hayvonim bo\'yicha savolim bor, suratda ko\'rsatmoqchiman.' +
        (details ? '\nUy hayvonim: ' + details + '.' : '') +
        '\nSuratni yuborsam bo\'ladimi?',
      qPhotoHint: 'Matnni xabarga joylang va suratni biriktiring.',
      qMsg: (q, details) => 'Assalomu alaykum! Tashrifdan oldin savolim bor: ' + q +
        (details ? '\nUy hayvonim: ' + details + '.' : ''),
      qHint: 'Tugma matnni nusxalaydi. Uni klinikaga xabarda joylang.',
      qEmptyHint: 'Tayyor xabar uchun savolingizni yozing yoki surat bilan ko\'rsatish variantini tanlang.'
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
      channels: {
        instagram: {
          name: 'Instagram',
          done: 'Текст скопирован. Вставьте его в сообщении клинике и отправьте.'
        },
        telegram: {
          name: 'Telegram-канал',
          done: 'Текст скопирован. Открываем Telegram-канал клиники.'
        }
      },
      igOpen: 'Открыть Instagram',
      igCopyOpen: 'Скопировать и открыть Instagram',
      tgLabel: 'Telegram-канал',
      manualHint: 'Скопируйте выделенный текст вручную, затем нажмите кнопку ещё раз.',
      contactCopied: 'Сообщение о визите скопировано.',
      contactFail: 'Не получилось скопировать сообщение. Нажмите ещё раз, чтобы открыть без него.',
      visitMsg: (req, details) => 'Здравствуйте! ' + req +
        (details ? '\nМой питомец — ' + details + '.' : '') +
        '\nКогда можно прийти на приём?',
      visitHint: 'Кнопка скопирует текст. Перед отправкой можно добавить подробности.',
      qPhotoMsg: details => 'Здравствуйте! У меня вопрос о питомце, хочу показать его на фото.' +
        (details ? '\nМой питомец — ' + details + '.' : '') +
        '\nМожно прислать вам снимок?',
      qPhotoHint: 'Вставьте текст в сообщении и прикрепите фотографию.',
      qMsg: (q, details) => 'Здравствуйте! У меня вопрос перед визитом: ' + q +
        (details ? '\nМой питомец — ' + details + '.' : ''),
      qHint: 'Кнопка скопирует текст. Вставьте его в сообщении клинике.',
      qEmptyHint: 'Для готового сообщения напишите вопрос или выберите вариант с фото.'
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

  function copyAndOpen(link, getText, onCopied, onFail) {
    let manual = false;
    link.addEventListener('click', event => {
      const text = getText();
      if (manual || !text) return;
      event.preventDefault();
      const fail = () => {
        manual = true;
        onFail();
      };
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        fail();
        return;
      }
      navigator.clipboard.writeText(text).then(() => {
        onCopied();
        window.location.assign(link.href);
      }, fail);
    });
    return () => { manual = false; };
  }

  function prepareChat(id) {
    const block = byId(id);
    const preview = block.querySelector('.preview');
    const notice = block.querySelector('.notice');

    const links = [...block.querySelectorAll('a[data-channel]')].map(link => {
      const key = link.dataset.channel;
      const caption = link.querySelector('span');
      const reset = copyAndOpen(link, () => preview.textContent, () => {
        notice.textContent = t().channels[key].done;
      }, () => {
        const range = document.createRange();
        range.selectNodeContents(preview);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        notice.textContent = t().manualHint;
      });
      return message => {
        reset();
        if (key === 'instagram') {
          caption.textContent = message ? t().igCopyOpen : t().igOpen;
        } else {
          caption.textContent = t().tgLabel;
        }
      };
    });

    return (message, hint) => {
      preview.textContent = message;
      preview.hidden = !message;
      notice.textContent = hint;
      links.forEach(update => update(message));
    };
  }

  const visitChat = prepareChat('visit-chat');
  const questionChat = prepareChat('question-chat');
  const contactNotice = document.querySelector('.details .notice');

  document.querySelectorAll('.contact[data-channel]').forEach(link => {
    copyAndOpen(link, () => byId('visit-chat').querySelector('.preview').textContent, () => {
      contactNotice.textContent = t().contactCopied;
    }, () => {
      contactNotice.textContent = t().contactFail;
    });
  });

  function updateVisit() {
    const dict = t();
    visitChat(
      dict.visitMsg(dict.visits[reason.value].request, pet.value.trim()),
      dict.visitHint
    );
  }

  function updateQuestion() {
    const dict = t();
    question.disabled = photo.checked;
    const details = about.value.trim();
    if (photo.checked) {
      questionChat(dict.qPhotoMsg(details), dict.qPhotoHint);
    } else if (question.value.trim()) {
      questionChat(dict.qMsg(question.value.trim(), details), dict.qHint);
    } else {
      questionChat('', dict.qEmptyHint);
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
    i18nAria.forEach(el => {
      el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
    });
    i18nAlt.forEach(el => {
      el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
    });
    langBtns.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
    });

    contactNotice.textContent = '';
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
  question.addEventListener('input', updateQuestion);
  about.addEventListener('input', updateQuestion);
  photo.addEventListener('change', updateQuestion);

  setLang('uz');
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();
