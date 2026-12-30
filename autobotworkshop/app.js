(() => {
  'use strict';

  const find = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const dialog = find('#brief');
  const car = find('#car');
  const notes = find('#notes');
  const message = find('#message');
  const status = find('#status');
  const telegram = find('#telegram');
  const telegramBase = telegram.href;
  const whatsapp = find('#whatsapp');
  const whatsappBase = whatsapp.href;
  const parts = all('.hotspots [data-part]');
  const options = all('article [data-option]');
  const selected = new Set();
  const wishes = new Set();

  let currentLang = 'uz';
  let statusState = ''; // '' | 'copied' | 'selected'

  const MSG = {
    uz: {
      hello: 'Assalomu alaykum, Autobotworkshop!',
      carPrefix: 'Avtomobil — ',
      discuss: "Quyidagi ishlar bo'yicha maslahatlashmoqchiman:",
      fallback: 'Avtomobilim uchun tyuning variantlarini muhokama qilmoqchiman.',
      closing: 'Nimalar qilish mumkinligini va taxminiy narxini ayta olasizmi?',
      removeWish: label => `«${label}» istagini olib tashlash`,
      copied: 'Matn nusxalandi. Uni yozishmaga joylashtiring.',
      selected: "So'rov matni belgilandi. Uni qo'lda nusxalab yozishmaga joylashtiring.",
    },
    ru: {
      hello: 'Здравствуйте, Autobotworkshop!',
      carPrefix: 'Автомобиль — ',
      discuss: 'Хочу обсудить доработки.',
      fallback: 'Хочу обсудить варианты тюнинга для своей машины.',
      closing: 'Подскажите, что можно сделать и сколько это будет стоить?',
      removeWish: label => 'Убрать пожелание «' + label + '»',
      copied: 'Текст скопирован. Вставьте его в переписку.',
      selected: 'Выделили текст заявки. Скопируйте его вручную и вставьте в переписку.',
    },
  };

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
  all('[data-ru-content]').forEach(el => {
    el.dataset.uzContent = el.getAttribute('content') || '';
  });

  const labelOf = el => (currentLang === 'ru' ? el.dataset.ru || el.textContent : el.dataset.uz || el.textContent);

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
    remove.dataset.uz = option.dataset.uz;
    remove.dataset.ru = option.dataset.ru;
    remove.setAttribute('aria-label', MSG[currentLang].removeWish(labelOf(option)));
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
    const t = MSG[currentLang];
    const lines = [t.hello];
    if (car.value.trim()) lines.push(t.carPrefix + car.value.trim() + '.');
    const active = parts.filter(part => hasPart(part.dataset.part));
    if (active.length) {
      lines.push(t.discuss);
      active.forEach(part => {
        const details = options
          .filter(option => option.dataset.option === part.dataset.part && wishes.has(option))
          .map(option => labelOf(option).toLowerCase());
        lines.push('• ' + labelOf(part) + (details.length ? ' — ' + details.join(', ') : ''));
      });
    } else if (!notes.value.trim()) {
      lines.push(t.fallback);
    }
    if (notes.value.trim()) lines.push(notes.value.trim());
    lines.push(t.closing);
    message.value = lines.join('\n');
    telegram.href = telegramBase + '?text=' + encodeURIComponent(message.value);
    whatsapp.href = whatsappBase + '?text=' + encodeURIComponent(message.value);
    statusState = '';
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
      removers[index].textContent = labelOf(option);
      removers[index].setAttribute('aria-label', MSG[currentLang].removeWish(labelOf(option)));
    });
    extras.hidden = !wishes.size;
    const labels = parts.filter(part => hasPart(part.dataset.part)).map(part => labelOf(part));
    summary.textContent = labels.join(' · ') || labelOf(summary);
    updateMessage();
  }

  function setLang(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'uz';
    document.documentElement.lang = currentLang;

    all('[data-set-lang]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
    });
    all('[data-ru]').forEach(el => {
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
    all('[data-ru-content]').forEach(el => {
      el.setAttribute('content', currentLang === 'ru' ? el.dataset.ruContent : el.dataset.uzContent);
    });

    const titleEl = find('title');
    if (titleEl && titleEl.dataset.ru) {
      document.title = currentLang === 'ru' ? titleEl.dataset.ru : titleEl.dataset.uz;
    }

    const prevStatus = statusState;
    render();
    if (prevStatus) {
      statusState = prevStatus;
      status.textContent = MSG[currentLang][prevStatus];
    }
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
    statusState = copied ? 'copied' : 'selected';
    status.textContent = MSG[currentLang][statusState];
  }

  find('#copy-text').addEventListener('click', copyMessage);
  find('#instagram').addEventListener('click', copyMessage);
  setLang('uz');
})();
