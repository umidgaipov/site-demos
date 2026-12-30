(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const dialog = byId('message');
  const metaDesc = document.querySelector('meta[name="description"]');

  const I18N = {
    uz: {
      title: "Doctor Vays — Toshkentdagi xususiy tibbiy markaz",
      desc: "Doctor Vays — Toshkentdagi xususiy tibbiy markaz. Qabulga yozilish, tashrifdan oldingi savollar va klinika aloqalari.",
      greeting: "Assalomu alaykum! ",
      visitStart: "Qabulga yozilmoqchiman.",
      wish: t => ` Menga ${t} qulay.`,
      visitEnd: " Qaysi sanalar va vaqt bo'sh ekanligini ayta olasizmi?",
      prepAsk: " Qabulga tayyorlanish kerakmi?",
      times: { morning: "ertalab", afternoon: "kunduzi", evening: "kechqurun" },
      questions: {
        doctor: "Qaysi shifokorga yozilishni bilmayapman. Mutaxassis tanlashda yordam bera olasizmi?",
        prepare: "Iltimos, qabulga qanday tayyorlanish va o'zim bilan nima olish kerakligini ayta olasizmi?",
        price: "Iltimos, qabul narxi qancha va unga nimalar kirishini ayta olasizmi?"
      },
      copyFail: "Avtomatik nusxalab bo'lmadi. Belgilangan matnni qo'lda nusxalang.",
      copiedIg: "Matn nusxalandi. Uni Instagram'dagi xabarga joylang.",
      copied: "Xabar nusxalandi."
    },
    ru: {
      title: "Doctor Vays — частный медицинский центр в Ташкенте",
      desc: "Doctor Vays — частный медицинский центр в Ташкенте. Запись на приём, вопросы перед визитом и контакты клиники.",
      greeting: "Здравствуйте! ",
      visitStart: "Хочу записаться на приём.",
      wish: t => ` Мне удобно ${t}.`,
      visitEnd: " Подскажите, пожалуйста, какие даты и время свободны?",
      prepAsk: " Нужно ли подготовиться к приёму?",
      times: { morning: "утром", afternoon: "днём", evening: "вечером" },
      questions: {
        doctor: "Не знаю, к какому врачу записаться. Поможете выбрать специалиста?",
        prepare: "Подскажите, пожалуйста, как подготовиться к приёму и что взять с собой?",
        price: "Подскажите, пожалуйста, сколько стоит приём и что входит в стоимость?"
      },
      copyFail: "Не удалось скопировать автоматически. Скопируйте выделенный текст вручную.",
      copiedIg: "Текст скопирован. Вставьте его в сообщение в Instagram.",
      copied: "Сообщение скопировано."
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
  const instagram = byId('send-ig');
  if (manual && byId('instagram')) manual.href = byId('instagram').href;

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
    byId('send-tg').href = byId('telegram').href + '?text=' + encoded;
    byId('send-wa').href = byId('whatsapp').href + '?text=' + encoded;
    manual.hidden = true;
    status.textContent = '';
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

  async function copyDraft(openProfile) {
    const t = I18N[currentLang];
    const text = draft.value;
    manual.hidden = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (!dialog.open || draft.value !== text) return;
      draft.focus();
      draft.select();
      status.textContent = t.copyFail;
      manual.hidden = !openProfile;
      status.scrollIntoView({ block: 'nearest' });
      if (openProfile) manual.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (!dialog.open || draft.value !== text) return;
    status.textContent = openProfile ? t.copiedIg : t.copied;
    if (openProfile) window.location.assign(manual.href);
    else status.scrollIntoView({ block: 'nearest' });
  }

  byId('copy').addEventListener('click', () => copyDraft(false));
  instagram.addEventListener('click', () => copyDraft(true));
})();
