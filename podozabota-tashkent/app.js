(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const dialog = byId('message');
  const metaDesc = document.querySelector('meta[name="description"]');

  const I18N = {
    uz: {
      title: "Podozabota — Toshkentdagi tibbiy podologiya",
      desc: "Podozabota — Toshkentdagi tibbiy podologiya (Yakkasaroy tumani, Abdulla Qahhor ko‘chasi, 2B). Ichga o‘sgan tirnoq bilan ishlash (150 000 so‘mdan), titan ip, Unibrace, tirnoq protezlash va onixogrifozda ishlov berish.",
      greeting: "Assalomu alaykum! ",
      visitStart: "Qabulga yozilmoqchiman.",
      serviceStart: "Xizmat bo‘yicha savolim bor.",
      priceStart: "Narxni aniqlashtirmoqchiman.",
      hoursStart: "Qabul vaqtini aniqlashtirmoqchiman (10:00–18:00).",
      servicePick: name => ` Xizmat: ${name}.`,
      wish: t => ` Menga ${t} qulay.`,
      visitEnd: " Qaysi vaqt bo‘sh ekanligini ayta olasizmi?",
      priceEnd: " Aniq narx va qabul tartibini ayta olasizmi?",
      serviceEnd: " Bu holatda qanday tayyorgarlik kerak bo‘ladi?",
      hoursEnd: " Oldindan yozilish uchun bo‘sh vaqtingiz bormi?",
      times: {
        morning: "10:00–12:00 oralig‘ida",
        afternoon: "12:00–15:00 oralig‘ida",
        evening: "15:00–18:00 oralig‘ida"
      },
      services: {
        consult: "mutaxassis konsultatsiyasi",
        foot_care: "oyoq kafti va barmoqlarga ishlov berish",
        ingrown: "ichga o‘sgan tirnoq bilan ishlash (150 000 so‘mdan)",
        correction: "korreksion tizimlar (titan ip, Unibrace)",
        prosthetics: "tirnoq plastinkalarini protezlash",
        onychogryphosis: "onixogrifoz va boshqa o‘zgarishlarda tirnoqlarga ishlov berish"
      },
      copyFail: "Avtomatik nusxalab bo‘lmadi. Belgilangan matnni qo‘lda nusxalang.",
      copiedTg: "Matn nusxalandi. Uni shaxsiy Telegram (El'vira) chatiga joylang.",
      copiedIg: "Matn nusxalandi. Uni Instagram chatiga joylang.",
      copied: "Xabar nusxalandi.",
      openTg: "Telegram'ni ochish ↗",
      openIg: "Instagram'ni ochish ↗"
    },
    ru: {
      title: "Подозабота — медицинская подология в Ташкенте",
      desc: "Подозабота в Ташкенте (Яккасарайский район, ул. Абдуллы Каххара, 2Б). Работа с вросшим ногтем (от 150 000 сум), титановая нить, Unibrace, протезирование ногтевых пластин и обработка при онихогрифозе.",
      greeting: "Здравствуйте! ",
      visitStart: "Хочу записаться на приём.",
      serviceStart: "Есть вопрос по услуге.",
      priceStart: "Хочу уточнить стоимость.",
      hoursStart: "Хочу уточнить время приёма (10:00–18:00).",
      servicePick: name => ` Услуга: ${name}.`,
      wish: t => ` Мне удобно ${t}.`,
      visitEnd: " Подскажите, пожалуйста, какое время свободно?",
      priceEnd: " Подскажите, пожалуйста, точную стоимость и порядок приёма?",
      serviceEnd: " Подскажите, как проходит приём и нужна ли подготовка?",
      hoursEnd: " Есть ли свободное время по предварительной записи?",
      times: {
        morning: "с 10:00 до 12:00",
        afternoon: "с 12:00 до 15:00",
        evening: "с 15:00 до 18:00"
      },
      services: {
        consult: "консультация специалиста",
        foot_care: "обработка стоп и пальцев",
        ingrown: "работа с вросшим ногтем (от 150 000 сум)",
        correction: "коррекционные системы (титановая нить, Unibrace)",
        prosthetics: "протезирование ногтевых пластин",
        onychogryphosis: "обработка ногтей при онихогрифозе и изменениях"
      },
      copyFail: "Не удалось скопировать автоматически. Скопируйте выделенный текст вручную.",
      copiedTg: "Текст скопирован. Вставьте его в личный чат Telegram (El'vira).",
      copiedIg: "Текст скопирован. Вставьте его в сообщение в Instagram.",
      copied: "Сообщение скопировано.",
      openTg: "Открыть Telegram ↗",
      openIg: "Открыть Instagram ↗"
    }
  };

  document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
  document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
  document.querySelectorAll('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => { el.dataset.uzPlaceholder = el.getAttribute('placeholder') || ''; });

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
  const tgHref = byId('telegram') ? byId('telegram').href : 'https://t.me/podozabota';
  const igHref = byId('instagram') ? byId('instagram').href : 'https://instagram.com/podozabota';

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
    document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
      el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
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
