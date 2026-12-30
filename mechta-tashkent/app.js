(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  const preview = sheet ? sheet.querySelector('#message') : null;
  const status = sheet ? sheet.querySelector('#brief-status') : null;
  const metaDesc = document.querySelector('meta[name="description"]');
  let currentLang = 'uz';
  let defaultStatus = status ? status.textContent : '';

  const PAGE_META = {
    uz: {
      title: document.title,
      description: metaDesc ? metaDesc.content : ''
    },
    ru: {
      title: 'Кухни на заказ в Ташкенте — Мечта',
      description: 'Выберите планировку, укажите цвет фасадов и размеры кухни. Подготовьте запрос на расчёт для Мечта в Ташкенте.'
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
    const fallback = () => {
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (_) {
        ok = false;
      }
      helper.remove();
      return ok;
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(() => true, fallback);
    }
    return Promise.resolve(fallback());
  }

  function updateMessage() {
    if (!sheet || !preview) return;
    const form = sheet.querySelector('form');
    const lines = [currentLang === 'ru'
      ? 'Здравствуйте! Хочу узнать стоимость кухни на заказ.'
      : "Assalomu alaykum! Buyurtma asosidagi oshxona narxini bilmoqchiman."];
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
      if (status) status.textContent = defaultStatus;
      updateMessage();
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  form.addEventListener('input', updateMessage);
  form.addEventListener('reset', () => requestAnimationFrame(() => {
    if (status) status.textContent = defaultStatus;
    updateMessage();
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    updateMessage();
    copyText(preview.textContent).then(copied => {
      if (!status) return;
      status.textContent = copied
        ? (currentLang === 'ru'
          ? 'Текст скопирован — вставьте его в директ Instagram.'
          : "Matn nusxalandi — uni Instagram direktiga joylang.")
        : (currentLang === 'ru'
          ? 'Скопируйте текст выше и вставьте его в директ Instagram.'
          : "Yuqoridagi matnni nusxalab, Instagram direktiga joylang.");
    });
    window.open(form.action, '_blank', 'noopener');
  });
  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
  updateMessage();
})();
