(() => {
  const byId = id => document.getElementById(id);
  const reason = byId('reason');
  const pet = byId('pet');
  const list = byId('tasks');
  const meter = document.querySelector('.meter');
  const progress = meter.querySelector('progress');
  const done = new Set();
  const metaDesc = document.querySelector('meta[name="description"]');

  const uzTitle = document.title;
  const ruTitle = 'Импульс вет — ветеринарная клиника в Ташкенте';
  const uzDesc = metaDesc ? metaDesc.content : '';
  const ruDesc = 'Свяжитесь с ветеринарной клиникой Импульс вет в Ташкенте, чтобы записать питомца на приём. Телефон, Telegram, WhatsApp, Instagram и Яндекс Карты.';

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
      openCh: ch => 'Ochish: ' + ch,
      manualHint: ch => 'Belgilangan matnni qo\'lda nusxalang, so\'ng ' + ch + 'ni ochib chatga joylang.',
      copiedHint: ch => 'Matn nusxalandi. Uni ' + ch + ' chatiga joylab, yuboring.',
      visitMsg: (req, details) => 'Assalomu alaykum! ' + req +
        (details ? '\nUy hayvonim: ' + details + '.' : '') +
        '\nQabulga qachon kelishimiz mumkin?',
      visitHint: 'WhatsAppda matn darhol joylanadi, Telegram va Instagram uchun bosganda nusxalanadi.'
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
      openCh: ch => 'Открыть ' + ch,
      manualHint: ch => 'Скопируйте выделенный текст вручную, затем откройте ' + ch + ' и вставьте его в чат.',
      copiedHint: ch => 'Текст скопирован. Вставьте его в ' + ch + ' и отправьте.',
      visitMsg: (req, details) => 'Здравствуйте! ' + req +
        (details ? '\nМой питомец — ' + details + '.' : '') +
        '\nКогда можно прийти на приём?',
      visitHint: 'В WhatsApp текст подставится сразу, для Telegram и Instagram скопируется при нажатии.'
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
    const notice = block.querySelector('.notice');
    const links = {
      telegram: block.querySelector('[data-channel="telegram"]'),
      whatsapp: block.querySelector('[data-channel="whatsapp"]'),
      instagram: block.querySelector('[data-channel="instagram"]')
    };
    const whatsappBase = links.whatsapp.getAttribute('href');
    const labels = {
      telegram: 'Telegram',
      instagram: 'Instagram'
    };
    const manual = new Set();

    function selectText(channel) {
      manual.add(channel);
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      links[channel].querySelector('span').textContent = t().openCh(labels[channel]);
      notice.textContent = t().manualHint(labels[channel]);
    }

    ['telegram', 'instagram'].forEach(channel => {
      const link = links[channel];
      link.addEventListener('click', event => {
        if (manual.has(channel) || !preview.textContent) return;
        event.preventDefault();
        if (!navigator.clipboard || !navigator.clipboard.writeText) {
          selectText(channel);
          return;
        }
        navigator.clipboard.writeText(preview.textContent).then(() => {
          notice.textContent = t().copiedHint(labels[channel]);
          window.location.assign(link.href);
        }, () => selectText(channel));
      });
    });

    return (message, hint) => {
      manual.clear();
      preview.textContent = message;
      preview.hidden = !message;
      links.telegram.querySelector('span').textContent = labels.telegram;
      links.instagram.querySelector('span').textContent = labels.instagram;
      links.whatsapp.href = message
        ? whatsappBase + '?text=' + encodeURIComponent(message)
        : whatsappBase;
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat');

  function updateVisit() {
    const dict = t();
    visitChat(
      dict.visitMsg(dict.visits[reason.value].request, pet.value.trim()),
      dict.visitHint
    );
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

    showTasks();
    updateVisit();
  }

  langBtns.forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.setLang));
  });

  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);

  setLang('uz');
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();
