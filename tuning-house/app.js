(() => {
  'use strict';

  let currentLang = 'uz';

  const i18n = {
    uz: {
      title: 'Tuning House — Toshkentdagi avtomobil tyuning studiyasi',
      description: "Suratda avtomobilingizda nimani o'zgartirmoqchi ekaningizni belgilang va loyihangizni Toshkentdagi Tuning House bilan muhokama qiling.",
      prompt: 'Suratdagi qismlarni tanlang',
      greeting: 'Assalomu alaykum, Tuning House!',
      carLine: car => 'Avtomobil — ' + car + '.',
      discussSelected: "O'zgartirishlarni muhokama qilmoqchiman.",
      discussGeneral: "Avtomobilim uchun tyuning variantlarini muhokama qilmoqchiman.",
      ending: "Nimalar qilish mumkinligini va taxminiy narxini aytib bera olasizmi?",
      removeAria: text => "Ushbu istakni olib tashlash: «" + text + '»',
      copied: 'Matn nusxalandi. Uni yozishmaga joylashtiring.',
      manualCopy: "Ariza matni belgilandi. Uni qo'lda nusxalab, yozishmaga joylashtiring."
    },
    ru: {
      title: 'Tuning House — студия тюнинга автомобилей в Ташкенте',
      description: 'Отметьте на фото, что хотите изменить в автомобиле, и обсудите свой проект с Tuning House в Ташкенте.',
      prompt: 'Выберите детали на фото',
      greeting: 'Здравствуйте, Tuning House!',
      carLine: car => 'Автомобиль — ' + car + '.',
      discussSelected: 'Хочу обсудить доработки.',
      discussGeneral: 'Хочу обсудить варианты тюнинга для своей машины.',
      ending: 'Подскажите, что можно сделать и сколько это будет стоить?',
      removeAria: text => 'Убрать пожелание «' + text + '»',
      copied: 'Текст скопирован. Вставьте его в переписку.',
      manualCopy: 'Выделили текст заявки. Скопируйте его вручную и вставьте в переписку.'
    }
  };

  const find = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));

  all('[data-ru]').forEach(el => {
    el.dataset.uz = el.textContent;
  });
  all('[data-ru-placeholder]').forEach(el => {
    el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
  });
  all('[data-ru-aria]').forEach(el => {
    el.dataset.uzAria = el.getAttribute('aria-label') || '';
  });
  all('[data-ru-alt]').forEach(el => {
    el.dataset.uzAlt = el.getAttribute('alt') || '';
  });

  const metaDesc = find('meta[name="description"]');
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
    remove.setAttribute('aria-label', i18n[currentLang].removeAria(option.textContent));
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

  function updateMessage() {
    const t = i18n[currentLang];
    const lines = [t.greeting];
    if (car.value.trim()) lines.push(t.carLine(car.value.trim()));
    const active = parts.filter(part => hasPart(part.dataset.part));
    if (active.length) {
      lines.push(t.discussSelected);
      active.forEach(part => {
        const details = options
          .filter(option => option.dataset.option === part.dataset.part && wishes.has(option))
          .map(option => option.textContent.toLowerCase());
        lines.push('• ' + part.textContent + (details.length ? ' — ' + details.join(', ') : ''));
      });
    } else if (!notes.value.trim()) {
      lines.push(t.discussGeneral);
    }
    if (notes.value.trim()) lines.push(notes.value.trim());
    lines.push(t.ending);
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
      removers[index].textContent = option.textContent;
      removers[index].setAttribute('aria-label', i18n[currentLang].removeAria(option.textContent));
    });
    extras.hidden = !wishes.size;
    const labels = parts.filter(part => hasPart(part.dataset.part)).map(part => part.textContent);
    summary.textContent = labels.join(' · ') || i18n[currentLang].prompt;
    updateMessage();
  }

  function setLang(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'uz';
    document.documentElement.lang = currentLang;
    document.title = i18n[currentLang].title;
    if (metaDesc) metaDesc.setAttribute('content', i18n[currentLang].description);

    all('[data-set-lang]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
    });
    all('[data-ru]').forEach(el => {
      if (el.parentElement === extras) return;
      el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    });
    all('[data-ru-placeholder]').forEach(el => {
      el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
    });
    all('[data-ru-aria]').forEach(el => {
      el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
    });
    all('[data-ru-alt]').forEach(el => {
      el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
    });

    render();
  }

  all('[data-set-lang]').forEach(btn => {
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
    const t = i18n[currentLang];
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
    status.textContent = copied ? t.copied : t.manualCopy;
  }

  find('#copy-text').addEventListener('click', copyMessage);
  find('#instagram').addEventListener('click', copyMessage);
  setLang('uz');
})();
