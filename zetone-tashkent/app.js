(() => {
  'use strict';

  const I18N = {
    uz: {
      title: "Zetone — Toshkentdagi tyuning va deteyling studiyasi",
      description: "Surati ustida avtomobilingizda nimani o'zgartirmoqchi ekaningizni belgilang va loyihangizni Toshkentdagi Zetone studiyasi bilan muhokama qiling.",
      prompt: "Suratda qismlarni tanlang",
      greeting: "Assalomu alaykum, Zetone!",
      carLine: v => `Avtomobil — ${v}.`,
      discussLine: "O'zgartirishlarni muhokama qilmoqchiman.",
      defaultLine: "Mashinam uchun tyuning variantlarini muhokama qilmoqchiman.",
      tail: "Nimalar qilish mumkinligi va narxini ayta olasizmi?",
      copied: "Matn nusxalandi. Uni chatga joylashtiring.",
      manual: "Ariza matni belgilandi. Uni qo'lda nusxalab chatga joylashtiring.",
      removeWish: label => `«${label}» istagini olib tashlash`,
    },
    ru: {
      title: "Zetone — студия тюнинга и детейлинга в Ташкенте",
      description: "Отметьте на фото, что хотите изменить в автомобиле, и обсудите свой проект с Zetone в Ташкенте.",
      prompt: "Выберите детали на фото",
      greeting: "Здравствуйте, Zetone!",
      carLine: v => `Автомобиль — ${v}.`,
      discussLine: "Хочу обсудить доработки.",
      defaultLine: "Хочу обсудить варианты тюнинга для своей машины.",
      tail: "Подскажите, что можно сделать и сколько это будет стоить?",
      copied: "Текст скопирован. Вставьте его в переписку.",
      manual: "Выделили текст заявки. Скопируйте его вручную и вставьте в переписку.",
      removeWish: label => `Убрать пожелание «${label}»`,
    }
  };

  let currentLang = 'uz';
  document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
  document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => { el.dataset.uzPlaceholder = el.getAttribute('placeholder') || ''; });
  document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
  document.querySelectorAll('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

  const find = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const dialog = find('#brief');
  const car = find('#car');
  const notes = find('#notes');
  const message = find('#message');
  const status = find('#status');
  const telegram = find('#telegram');
  const telegramBase = telegram.href;
  const parts = all('.hotspots [data-part]');
  const options = all('article [data-option]');
  const selected = new Set();
  const wishes = new Set();

  // A wish selects its section implicitly. A separate manual selection survives removal of the wish.
  const hasPart = key => selected.has(key) || options.some(option =>
    option.dataset.option === key && wishes.has(option)
  );

  function togglePart(key) {
    if (hasPart(key)) {
      selected.delete(key);
      options.forEach(option => {
        if (option.dataset.option === key) wishes.delete(option);
      });
    } else {
      selected.add(key);
    }
    render();
  }

  const extras = find('#extras');
  const removers = options.map(option => {
    const remove = option.cloneNode(true);
    remove.removeAttribute('aria-pressed');
    remove.hidden = true;
    extras.append(remove);

    option.addEventListener('click', () => {
      if (wishes.has(option)) wishes.delete(option);
      else wishes.add(option);
      render();
    });
    remove.addEventListener('click', () => {
      wishes.delete(option);
      render();
      const next = removers.find(button => !button.hidden);
      (next || car).focus();
    });
    return remove;
  });

  const controls = all('[data-part]');
  const guides = all('[data-guide]');
  const summary = find('#selection');

  function syncRemovers() {
    const t = I18N[currentLang];
    options.forEach((option, index) => {
      removers[index].textContent = option.textContent;
      removers[index].setAttribute('aria-label', t.removeWish(option.textContent));
    });
  }

  function updateMessage() {
    const t = I18N[currentLang];
    const lines = [t.greeting];
    if (car.value.trim()) lines.push(t.carLine(car.value.trim()));
    const active = parts.filter(part => hasPart(part.dataset.part));
    if (active.length) {
      lines.push(t.discussLine);
      active.forEach(part => {
        const details = options
          .filter(option => option.dataset.option === part.dataset.part && wishes.has(option))
          .map(option => option.textContent.toLowerCase());
        lines.push('• ' + part.textContent + (details.length ? ' — ' + details.join(', ') : ''));
      });
    } else if (!notes.value.trim()) {
      lines.push(t.defaultLine);
    }
    if (notes.value.trim()) lines.push(notes.value.trim());
    lines.push(t.tail);
    message.value = lines.join('\n');
    telegram.href = telegramBase + '?text=' + encodeURIComponent(message.value);
    status.textContent = '';
  }

  function render() {
    controls.forEach(button => {
      button.setAttribute('aria-pressed', String(hasPart(button.dataset.part)));
    });
    guides.forEach(guide => guide.classList.toggle('active', hasPart(guide.dataset.guide)));
    options.forEach((option, index) => {
      option.setAttribute('aria-pressed', String(wishes.has(option)));
      removers[index].hidden = !wishes.has(option);
    });
    extras.hidden = !wishes.size;
    const labels = parts.filter(part => hasPart(part.dataset.part)).map(part => part.textContent);
    summary.textContent = labels.join(' · ') || I18N[currentLang].prompt;
    updateMessage();
  }

  function setLang(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'uz';
    const t = I18N[currentLang];
    document.documentElement.lang = currentLang;
    document.title = t.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', t.description);

    document.querySelectorAll('[data-ru]').forEach(el => {
      el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    });
    document.querySelectorAll('[data-ru-html]').forEach(el => {
      el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
    });
    document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
      el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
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

    syncRemovers();
    render();
  }

  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.setLang));
  });

  controls.forEach(button => button.addEventListener('click', () => togglePart(button.dataset.part)));
  [car, notes].forEach(field => field.addEventListener('input', updateMessage));
  all('[data-open]').forEach(button => {
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => {
      updateMessage();
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
  find('#close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  async function copyMessage() {
    const text = message.value;
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      // Local files and privacy settings can block the async clipboard.
      if (message.value !== text || !dialog.open) return;
      message.focus();
      message.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
    }
    if (message.value !== text) return;
    status.textContent = copied ? I18N[currentLang].copied : I18N[currentLang].manual;
  }

  find('#copy-text').addEventListener('click', copyMessage);
  find('#instagram').addEventListener('click', copyMessage);
  setLang('uz');
})();
