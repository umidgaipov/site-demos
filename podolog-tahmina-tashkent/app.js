(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const dialog = byId('message');
  const metaDesc = document.querySelector('meta[name="description"]');

  const I18N = {
    uz: {
      title: "Podolog Taxmina — Toshkentdagi tibbiy podologiya",
      desc: "Podolog Taxmina — Toshkentdagi tibbiy podologiya kabineti. Yunusobod tumani, Chingiz Aytmatov ko‘chasi, 71A. Faqat oldindan yozilish bo‘yicha.",
      greeting: "Assalomu alaykum! ",
      visitStart: "Qabulga oldindan yozilmoqchiman.",
      wish: t => ` Men uchun ${t} vaqtini kelishish qulay.`,
      visitEnd: " Bo‘sh sanalar va vaqt bo‘yicha ma’lumot bera olasizmi?",
      prepAsk: " Tashrifdan oldingi tavsiyalarni ham ayta olasizmi?",
      times: { morning: "ertalabki", afternoon: "kunduzgi", evening: "kechqurungi" },
      questions: {
        ingrown: "O‘sib kirgan tirnoq bo‘yicha davolash va to‘g‘rilash uchun qabulga yozilmoqchiman. Qaysi vaqtda kelsam bo‘ladi?",
        mycosis: "Zamburug‘li kasallik, qadoq yoki yoriqlar bo‘yicha murojaat qilmoqchiman. Qabulga qanday yozilish mumkin?",
        diabetic: "Tibbiy pedikyur yoki diabetik oyoq profilaktikasi bo‘yicha qabulga yozilmoqchiman. Qaysi sanalar bo‘sh?",
        care: "Oyoq gigiyenasi va uyda parvarish qilish bo‘yicha maslahat olmoqchiman. Qachon qabul qilasiz?"
      },
      copyFail: "Avtomatik nusxalab bo‘lmadi. Belgilangan matnni qo‘lda nusxalang.",
      copiedTg: "Matn nusxalandi. Uni Telegram‘dagi xabarga joylang.",
      copiedIg: "Matn nusxalandi. Uni Instagram‘dagi xabarga joylang.",
      copied: "Xabar nusxalandi.",
      openTg: "Telegram‘ni ochish ↗",
      openIg: "Instagram‘ni ochish ↗"
    },
    ru: {
      title: "Подолог Тахмина — медицинская подология в Ташкенте",
      desc: "Подолог Тахмина — кабинет медицинской подологии в Ташкенте. Юнусабадский район, ул. Чингиза Айтматова, 71А. Строго по предварительной записи.",
      greeting: "Здравствуйте! ",
      visitStart: "Хочу записаться на приём к подологу.",
      wish: t => ` Мне удобнее обсудить время ${t}.`,
      visitEnd: " Подскажите, пожалуйста, какие даты и время свободны?",
      prepAsk: " Есть ли рекомендации перед визитом?",
      times: { morning: "утром", afternoon: "днём", evening: "вечером" },
      questions: {
        ingrown: "Нужна консультация и лечение вросшего ногтя. Подскажите, пожалуйста, когда можно записаться на приём?",
        mycosis: "Хочу обратиться по поводу грибковых изменений, мозолей или трещин. Как записаться на приём?",
        diabetic: "Интересует медицинский педикюр или профилактика диабетической стопы. Какие даты свободны для записи?",
        care: "Хочу записаться на консультацию по гигиене и домашнему уходу за стопами. Когда удобно подойти?"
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
  document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
  document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
  document.querySelectorAll('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

  let currentLang = 'uz';
  const hasModal = dialog && typeof dialog.showModal === 'function';
  const topic = byId('topic');
  const preferences = byId('preferences');
  const draft = byId('draft');
  const status = byId('status');
  const manual = byId('manual');
  const waBtn = byId('send-wa');
  const tgBtn = byId('send-tg');
  const igBtn = byId('send-ig');
  const tgHref = byId('telegram') ? byId('telegram').href : 'https://t.me/podolog_tahmina';
  const igHref = byId('instagram') ? byId('instagram').href : 'https://www.instagram.com/tahmina_podolog';
  const waHref = byId('whatsapp') ? byId('whatsapp').href : 'https://wa.me/998951793399';

  function visitRequest() {
    const t = I18N[currentLang];
    const timeKey = preferences.querySelector('input:checked').value;
    const wish = timeKey && t.times[timeKey] ? t.wish(t.times[timeKey]) : '';
    const prep = byId('prep').checked ? t.prepAsk : '';
    return t.visitStart + wish + t.visitEnd + prep;
  }

  function updateDraft() {
    if (!topic || !draft) return;
    const t = I18N[currentLang];
    const visit = topic.value === 'visit';
    preferences.hidden = !visit;
    draft.value = t.greeting + (visit ? visitRequest() : t.questions[topic.value]);
    const encoded = encodeURIComponent(draft.value);
    if (waBtn) waBtn.href = waHref + '?text=' + encoded;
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
    document.querySelectorAll('[data-ru-html]').forEach(el => {
      el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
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
  preferences.addEventListener('change', updateDraft);

  async function copyDraft(channel) {
    const t = I18N[currentLang];
    const text = draft.value;
    const targetHref = channel === 'tg' ? tgHref : channel === 'ig' ? igHref : '';
    manual.hidden = true;
    if (targetHref) {
      manual.href = targetHref;
      manual.textContent = channel === 'tg' ? t.openTg : t.openIg;
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (!dialog.open || draft.value !== text) return;
      draft.focus();
      draft.select();
      status.textContent = t.copyFail;
      manual.hidden = !targetHref;
      status.scrollIntoView({ block: 'nearest' });
      if (targetHref) manual.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (!dialog.open || draft.value !== text) return;
    status.textContent = channel === 'tg' ? t.copiedTg : channel === 'ig' ? t.copiedIg : t.copied;
    if (targetHref) window.location.assign(targetHref);
    else status.scrollIntoView({ block: 'nearest' });
  }

  byId('copy').addEventListener('click', () => copyDraft(''));
  if (tgBtn) tgBtn.addEventListener('click', () => copyDraft('tg'));
  if (igBtn) igBtn.addEventListener('click', () => copyDraft('ig'));
})();
