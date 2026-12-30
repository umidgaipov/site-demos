(() => {
  'use strict';

  const find = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));

  const I18N = {
    uz: {
      title: 'Zr Performance — Toshkentdagi avtoatelye va tyuning studiyasi',
      description: 'Suratda avtomobilingizda nimani o\'zgartirmoqchi ekaningizni belgilang va loyihangizni Toshkentdagi Zr Performance bilan muhokama qiling.',
      greeting: 'Assalomu alaykum, Zr Performance!',
      carPrefix: 'Avtomobil — ',
      discussParts: 'Quyidagi o\'zgartirishlarni muhokama qilmoqchiman.',
      discussGeneral: 'Avtomobilim uchun tyuning variantlarini muhokama qilmoqchiman.',
      closing: 'Nimalar qilish mumkinligi va narxi qancha bo\'lishini ayta olasizmi?',
      removeAria: label => '«' + label + '» istagini olib tashlash',
      copied: 'Matn nusxalandi. Uni yozishmaga joylashtiring.',
      manual: 'So\'rov matni belgilandi. Uni qo\'lda nusxalab, yozishmaga joylashtiring.',
    },
    ru: {
      title: 'Zr Performance — автоателье и студия тюнинга в Ташкенте',
      description: 'Отметьте на фото, что хотите изменить в автомобиле, и обсудите свой проект с Zr Performance в Ташкенте.',
      greeting: 'Здравствуйте, Zr Performance!',
      carPrefix: 'Автомобиль — ',
      discussParts: 'Хочу обсудить доработки.',
      discussGeneral: 'Хочу обсудить варианты тюнинга для своей машины.',
      closing: 'Подскажите, что можно сделать и сколько это будет стоить?',
      removeAria: label => 'Убрать пожелание «' + label + '»',
      copied: 'Текст скопирован. Вставьте его в переписку.',
      manual: 'Выделили текст заявки. Скопируйте его вручную и вставьте в переписку.',
    },
  };

  let currentLang = 'uz';
  const metaDesc = find('meta[name="description"]');
  const langButtons = all('[data-set-lang]');

  // Capture initial UZ text before any switching.
  all('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
  all('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
  all('[data-ru-placeholder]').forEach(el => { el.dataset.uzPlaceholder = el.placeholder; });
  all('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
  all('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.alt; });

  const dialog = find('#brief');
  const car = find('#car');
  const notes = find('#notes');
  const message = find('#message');
  const status = find('#status');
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
    remove.removeAttribute('data-ru');
    remove.removeAttribute('data-uz');
    remove.removeAttribute('aria-pressed');
    remove.setAttribute('aria-label', I18N[currentLang].removeAria(option.textContent));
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
    const t = I18N[currentLang];
    const lines = [t.greeting];
    if (car.value.trim()) lines.push(t.carPrefix + car.value.trim() + '.');
    const active = parts.filter(part => hasPart(part.dataset.part));
    if (active.length) {
      lines.push(t.discussParts);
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
    lines.push(t.closing);
    message.value = lines.join('\n');
    status.textContent = '';
  }

  function render() {
    const t = I18N[currentLang];
    controls.forEach(button => {
      button.setAttribute('aria-pressed', String(hasPart(button.dataset.part)));
    });
    guides.forEach(guide => guide.classList.toggle('active', hasPart(guide.dataset.guide)));
    options.forEach((option, index) => {
      option.setAttribute('aria-pressed', String(wishes.has(option)));
      removers[index].textContent = option.textContent;
      removers[index].setAttribute('aria-label', t.removeAria(option.textContent));
      removers[index].hidden = !wishes.has(option);
    });
    extras.hidden = !wishes.size;
    const labels = parts.filter(part => hasPart(part.dataset.part)).map(part => part.textContent);
    summary.textContent = labels.join(' · ') || summary.dataset[currentLang];
    updateMessage();
  }

  function setLang(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'uz';
    const isRu = currentLang === 'ru';
    document.documentElement.lang = currentLang;
    document.title = I18N[currentLang].title;
    if (metaDesc) metaDesc.setAttribute('content', I18N[currentLang].description);
    langButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
    });
    all('[data-ru]').forEach(el => {
      el.textContent = isRu ? el.dataset.ru : el.dataset.uz;
    });
    all('[data-ru-html]').forEach(el => {
      el.innerHTML = isRu ? el.dataset.ruHtml : el.dataset.uzHtml;
    });
    all('[data-ru-placeholder]').forEach(el => {
      el.placeholder = isRu ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder;
    });
    all('[data-ru-aria]').forEach(el => {
      el.setAttribute('aria-label', isRu ? el.dataset.ruAria : el.dataset.uzAria);
    });
    all('[data-ru-alt]').forEach(el => {
      el.alt = isRu ? el.dataset.ruAlt : el.dataset.uzAlt;
    });
    render();
  }

  langButtons.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.setLang)));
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
  render();
})();

document.querySelectorAll('[data-copy-contact]').forEach(link => {
  link.addEventListener('click', () => {
    const box = document.querySelector('#message');
    const fallback = document.documentElement.lang === 'ru'
      ? 'Здравствуйте! Хочу обсудить проект.'
      : 'Assalomu alaykum! Loyihani muhokama qilmoqchiman.';
    const text = ((box && box.value) || '').trim() || fallback;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  });
});
