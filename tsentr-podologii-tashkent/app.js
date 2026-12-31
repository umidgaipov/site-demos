(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const dialog = byId('message');
  const metaDesc = document.querySelector('meta[name="description"]');

  const I18N = {
    uz: {
      title: "Podologiya Markazi — Toshkentdagi tibbiy podologiya",
      desc: "Podologiya Markazi — Toshkentdagi tibbiy podologiya markazi (Yunusobod, Qiyot M-5, 71). Ichga o‘sgan tirnoq, titan ip, Frezer skobasi, qadoq va mikozni davolash. Har kuni 24/7, oldindan yozilish bo‘yicha.",
      greeting: "Assalomu alaykum! ",
      visitStart: "Qabulga yozilmoqchiman.",
      serviceStart: "Muolaja bo‘yicha savolim bor.",
      priceStart: "Narxni aniqlashtirmoqchiman.",
      hoursStart: "Qabul vaqtini kelishmoqchiman (24/7).",
      servicePick: name => ` Xizmat: ${name}.`,
      wish: t => ` Menga ${t} qulay.`,
      visitEnd: " Qaysi vaqt bo‘sh ekanligini ayta olasizmi?",
      priceEnd: " Aniq narx va qabul tartibini ayta olasizmi?",
      serviceEnd: " Bu holatda qanday tayyorgarlik va qancha vaqt kerak bo‘ladi?",
      hoursEnd: " Oldindan yozilish uchun bo‘sh vaqtingiz bormi?",
      times: {
        morning: "ertalab",
        afternoon: "kunduzi",
        evening: "kechqurun yoki tunda"
      },
      services: {
        consult: "mutaxassis konsultatsiyasi (150 000 so‘mdan)",
        ingrown: "ichga o‘sgan tirnoqni olish (180 000 so‘mdan)",
        ingrown_infl: "yallig‘langan ichga o‘sgan tirnoqni olish (240 000 so‘mdan)",
        titanium: "titan ip o‘rnatish (400 000 so‘mdan)",
        fraser: "Frezer skobasini o‘rnatish (500 000 so‘mdan)",
        med_ped: "tibbiy pedikyur (480 000 so‘mdan)",
        corn: "o‘zakli qadoqni olish (180 000 so‘mdan)",
        wart: "so‘gallarga ishlov berish (180 000 so‘mdan)",
        foot_care: "oyoq kafti va tirnoqlarga ishlov berish (240 000 so‘mdan)",
        mycosis: "zamburug‘ (mikoz)ni tozalash (180 000 so‘mdan)"
      },
      copyFail: "Avtomatik nusxalab bo‘lmadi. Belgilangan matnni qo‘lda nusxalang.",
      copiedTg: "Matn nusxalandi. Uni Telegram chatiga joylang.",
      copiedIg: "Matn nusxalandi. Uni Instagram chatiga joylang.",
      copied: "Xabar nusxalandi.",
      openTg: "Telegram'ni ochish ↗",
      openIg: "Instagram'ni ochish ↗"
    },
    ru: {
      title: "Центр Подологии — медицинская подология в Ташкенте",
      desc: "Центр Подологии в Ташкенте (Юнусабад, массив Киёт Ц-5, 71). Вросший ноготь, титановая нить, скоба Фрезера, мозоли, бородавки и микоз. Ежедневно 24/7, по предварительной записи.",
      greeting: "Здравствуйте! ",
      visitStart: "Хочу записаться на приём.",
      serviceStart: "Есть вопрос по процедуре.",
      priceStart: "Хочу уточнить стоимость.",
      hoursStart: "Хочу согласовать время приёма (24/7).",
      servicePick: name => ` Услуга: ${name}.`,
      wish: t => ` Мне удобно ${t}.`,
      visitEnd: " Подскажите, пожалуйста, какое время свободно?",
      priceEnd: " Подскажите, пожалуйста, точную стоимость и порядок приёма?",
      serviceEnd: " Подскажите, как проходит приём и нужна ли подготовка?",
      hoursEnd: " Есть ли свободное время по предварительной записи?",
      times: {
        morning: "утром",
        afternoon: "днём",
        evening: "вечером или ночью"
      },
      services: {
        consult: "консультация специалиста (от 150 000 сум)",
        ingrown: "удаление вросшего ногтя (от 180 000 сум)",
        ingrown_infl: "удаление вросшего ногтя с воспалением (от 240 000 сум)",
        titanium: "установка титановой нити (от 400 000 сум)",
        fraser: "установка скобы Фрезера (от 500 000 сум)",
        med_ped: "медицинский педикюр (от 480 000 сум)",
        corn: "удаление стержневой мозоли (от 180 000 сум)",
        wart: "обработка бородавок (от 180 000 сум)",
        foot_care: "обработка стопы / ногтей (от 240 000 сум)",
        mycosis: "зачистка грибка (микоза) (от 180 000 сум)"
      },
      copyFail: "Не удалось скопировать автоматически. Скопируйте выделенный текст вручную.",
      copiedTg: "Текст скопирован. Вставьте его в сообщение в Telegram.",
      copiedIg: "Текст скопирован. Вставьте его в сообщение в Instagram.",
      copied: "Сообщение скопировано.",
      openTg: "Открыть Telegram ↗",
      openIg: "Открыть Instagram ↗"
    }
  };

  document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
  document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
  document.querySelectorAll('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

  let currentLang = 'uz';
  const hasModal = dialog && typeof dialog.showModal === 'function';
  const topic = byId('topic');
  const procedure = byId('procedure');
  const preferences = byId('preferences');
  const draft = byId('draft');
  const status = byId('status');
  const manual = byId('manual');
  const tgBtn = byId('send-tg');
  const igBtn = byId('send-ig');
  const tgHref = byId('telegram') ? byId('telegram').href : 'https://t.me/podolog_begzod';
  const igHref = byId('instagram') ? byId('instagram').href : 'https://www.instagram.com/podolog_begzod';

  function buildDraft() {
    const t = I18N[currentLang];
    const kind = topic.value;
    const svcKey = procedure ? procedure.value : '';
    const svcName = svcKey && t.services[svcKey] ? t.services[svcKey] : '';
    const timeInput = preferences.querySelector('input:checked');
    const timeKey = timeInput ? timeInput.value : '';
    const wish = timeKey && t.times[timeKey] ? t.wish(t.times[timeKey]) : '';

    if (kind === 'price') {
      return t.greeting + t.priceStart + (svcName ? t.servicePick(svcName) : '') + t.priceEnd;
    }
    if (kind === 'service') {
      return t.greeting + t.serviceStart + (svcName ? t.servicePick(svcName) : '') + t.serviceEnd;
    }
    if (kind === 'hours') {
      return t.greeting + t.hoursStart + (svcName ? t.servicePick(svcName) : '') + wish + t.hoursEnd;
    }
    return t.greeting + t.visitStart + (svcName ? t.servicePick(svcName) : '') + wish + t.visitEnd;
  }

  function updateDraft() {
    if (!topic || !draft) return;
    const kind = topic.value;
    preferences.hidden = !(kind === 'visit' || kind === 'hours');
    draft.value = buildDraft();
    if (manual) manual.hidden = true;
    if (status) status.textContent = '';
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
    document.querySelectorAll('[data-ru-aria]').forEach(el => {
      el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
    });
    document.querySelectorAll('[data-ru-alt]').forEach(el => {
      el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
    });
    updateDraft();
  }

  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.setLang));
  });

  setLang('uz');
  if (!hasModal) return;

  for (const link of document.querySelectorAll('[data-intent]')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      topic.value = link.dataset.intent;
      if (procedure) procedure.value = link.dataset.service || '';
      updateDraft();
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }

  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  topic.addEventListener('change', updateDraft);
  if (procedure) procedure.addEventListener('change', updateDraft);
  preferences.addEventListener('change', updateDraft);

  async function copyDraft(channel) {
    const t = I18N[currentLang];
    const text = draft.value;
    const isTg = channel === 'tg';
    const isIg = channel === 'ig';
    const targetHref = isTg ? tgHref : igHref;

    manual.hidden = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (!dialog.open || draft.value !== text) return;
      draft.focus();
      draft.select();
      status.textContent = t.copyFail;
      if (isTg || isIg) {
        manual.href = targetHref;
        manual.textContent = isTg ? t.openTg : t.openIg;
        manual.hidden = false;
        manual.scrollIntoView({ block: 'nearest' });
      }
      status.scrollIntoView({ block: 'nearest' });
      return;
    }

    if (!dialog.open || draft.value !== text) return;
    if (isTg) {
      status.textContent = t.copiedTg;
      manual.href = targetHref;
      manual.textContent = t.openTg;
      manual.hidden = false;
      window.location.assign(targetHref);
    } else if (isIg) {
      status.textContent = t.copiedIg;
      manual.href = targetHref;
      manual.textContent = t.openIg;
      manual.hidden = false;
      window.location.assign(targetHref);
    } else {
      status.textContent = t.copied;
    }
    status.scrollIntoView({ block: 'nearest' });
  }

  byId('copy').addEventListener('click', () => copyDraft('copy'));
  if (tgBtn) tgBtn.addEventListener('click', () => copyDraft('tg'));
  if (igBtn) igBtn.addEventListener('click', () => copyDraft('ig'));
})();
