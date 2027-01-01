(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  const preview = document.querySelector('#message');
  const status = document.querySelector('#copy-status');
  const metaDesc = document.querySelector('meta[name="description"]');
  let currentLang = 'uz';
  let defaultStatus = status ? status.textContent : '';

  const PAGE_META = {
    uz: {
      title: document.title,
      description: metaDesc ? metaDesc.content : ''
    },
    ru: {
      title: 'Кухни на заказ в Ташкенте — Мир кухни',
      description: 'Выберите планировку, укажите цвет фасадов и размеры кухни. Соберите запрос на расчёт для Мир кухни в Ташкенте.'
    }
  };

  function cacheUzTexts() {
    document.querySelectorAll('[data-ru]').forEach(el => {
      el.dataset.uz = el.textContent;
    });
    document.querySelectorAll('[data-ru-html]').forEach(el => {
      el.dataset.uzHtml = el.innerHTML;
    });
    document.querySelectorAll('[data-ru-aria]').forEach(el => {
      el.dataset.uzAria = el.getAttribute('aria-label') || '';
    });
    document.querySelectorAll('[data-ru-alt]').forEach(el => {
      el.dataset.uzAlt = el.getAttribute('alt') || '';
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    helper.style.pointerEvents = 'none';
    document.body.appendChild(helper);
    helper.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    helper.remove();
    return ok;
  }

  function defaultGreeting() {
    return currentLang === 'ru'
      ? 'Здравствуйте! Хочу узнать стоимость кухни на заказ.'
      : "Assalomu alaykum! Buyurtma asosidagi oshxona narxini bilmoqchiman.";
  }

  function updateMessage() {
    if (!preview) return;
    const form = sheet ? sheet.querySelector('form') : null;
    const lines = [defaultGreeting()];
    if (form) {
      const plan = form.querySelector('[name="plan"]:checked');
      const finish = form.querySelector('[name="finish"]:checked');
      const sizes = form.elements.sizes.value.trim();
      const notes = form.elements.notes.value.trim();

      if (plan) {
        lines.push((currentLang === 'ru' ? 'Планировка — ' : 'Joylashuv — ') + plan.labels[0].textContent.trim() + '.');
      }
      if (finish) {
        lines.push(currentLang === 'ru'
          ? 'По цвету и материалам нравится сочетание «' + finish.labels[0].textContent.trim() + '».'
          : "Rang va materiallar bo'yicha «" + finish.labels[0].textContent.trim() + "» uyg'unligi yoqadi.");
      }
      if (sizes) lines.push((currentLang === 'ru' ? 'Длина стен (см) — ' : 'Devor uzunligi (sm) — ') + sizes);
      if (notes) lines.push(notes);
      lines.push(currentLang === 'ru'
        ? 'Подскажите, пожалуйста, что ещё нужно для расчёта?'
        : "Hisob uchun yana nima kerakligini ayting.");
    }
    preview.textContent = lines.join('\n');
  }

  function setLang(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'uz';
    document.documentElement.lang = currentLang;
    document.title = PAGE_META[currentLang].title;
    if (metaDesc) metaDesc.setAttribute('content', PAGE_META[currentLang].description);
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
    defaultStatus = status ? (currentLang === 'ru' ? status.dataset.ru : status.dataset.uz) : '';
    if (status) status.textContent = defaultStatus;
    updateMessage();
  }

  cacheUzTexts();
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.setLang));
  });

  document.querySelectorAll('a[href^="https://t.me/"]:not([data-brief]), a[href^="https://www.instagram.com/"]:not([data-brief])').forEach(link => {
    link.addEventListener('click', () => {
      copyText((preview && preview.textContent.trim()) || defaultGreeting());
    });
  });

  if (!sheet || typeof sheet.showModal !== 'function') return;

  const form = sheet.querySelector('form');
  const body = sheet.querySelector('.sheet-body');

  document.querySelectorAll('[data-brief]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', sheet.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.dataset.plan) form.elements.plan.value = link.dataset.plan;
      if (link.dataset.finish) form.elements.finish.value = link.dataset.finish;
      updateMessage();
      if (status) status.textContent = defaultStatus;
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  form.addEventListener('input', () => {
    updateMessage();
    if (status) status.textContent = defaultStatus;
  });
  form.addEventListener('reset', () => requestAnimationFrame(() => {
    updateMessage();
    if (status) status.textContent = defaultStatus;
  }));

  function handleSend(targetUrl, channelNameUz, channelNameRu) {
    updateMessage();
    const copyPromise = copyText(preview.textContent);
    window.open(targetUrl, '_blank', 'noopener');
    copyPromise.then(copied => {
      if (!status) return;
      status.textContent = copied
        ? (currentLang === 'ru'
          ? 'Текст скопирован в буфер. Вставьте его при обращении в ' + channelNameRu + '.'
          : "Matn buferga nusxalandi. " + channelNameUz + "ga murojaat qilganda uni joylang.")
        : (currentLang === 'ru'
          ? 'Не удалось скопировать автоматически — возьмите текст из блока «Текст сообщения».'
          : "Avtomatik nusxalab bo'lmadi — matnni «Xabar matni» blokidan oling.");
    });
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    handleSend(form.action, 'Telegram-kanal', 'Telegram-канале');
  });

  const igButton = sheet.querySelector('[data-instagram]');
  if (igButton) {
    igButton.addEventListener('click', event => {
      event.preventDefault();
      handleSend(igButton.href, 'Instagram', 'Instagram');
    });
  }

  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
  updateMessage();
})();
