(() => {
  'use strict';

  const sheet = document.querySelector('#brief');
  const form = sheet ? sheet.querySelector('form') : null;
  const body = sheet ? sheet.querySelector('.sheet-body') : null;
  const preview = sheet ? sheet.querySelector('#message') : null;
  const status = sheet ? sheet.querySelector('#copy-status') : null;
  const titleEl = document.querySelector('title');
  const metaDesc = document.querySelector('meta[name="description"]');

  const COPY = {
    uz: {
      greeting: "Assalomu alaykum! Focus'da buyurtma bo'yicha oshxona narxini bilmoqchiman.",
      planPrefix: "Rejalashtirish — ",
      finishPrefix: "Rang va materiallar bo'yicha «",
      finishSuffix: "» uyg'unligi yoqdi.",
      sizesPrefix: "Devorlar uzunligi (sm) — ",
      closing: "Hisob-kitob uchun yana nimalar kerakligini ayta olasizmi?",
      copied: "Matn nusxalandi. Xabar yuborishda uni joylashtiring.",
      manual: "Yuqoridagi blokdan matnni qo'lda nusxalang."
    },
    ru: {
      greeting: "Здравствуйте! Хочу узнать стоимость кухни на заказ в Focus.",
      planPrefix: "Планировка — ",
      finishPrefix: "По цвету и материалам нравится сочетание «",
      finishSuffix: "».",
      sizesPrefix: "Длина стен (см) — ",
      closing: "Подскажите, пожалуйста, что ещё нужно для расчёта?",
      copied: "Текст скопирован. Вставьте его при отправке.",
      manual: "Скопируйте текст из блока выше вручную."
    }
  };

  let currentLang = 'uz';
  let statusState = '';

  function snapshotUz() {
    if (titleEl) titleEl.dataset.uz = titleEl.textContent;
    if (metaDesc) metaDesc.dataset.uzContent = metaDesc.getAttribute('content') || '';
    document.querySelectorAll('[data-ru]').forEach(el => {
      if (el.tagName !== 'TITLE' && el.dataset.uz === undefined) el.dataset.uz = el.textContent;
    });
    document.querySelectorAll('[data-ru-html]').forEach(el => {
      if (el.dataset.uzHtml === undefined) el.dataset.uzHtml = el.innerHTML;
    });
    document.querySelectorAll('[data-ru-aria]').forEach(el => {
      if (el.dataset.uzAria === undefined) el.dataset.uzAria = el.getAttribute('aria-label') || '';
    });
    document.querySelectorAll('[data-ru-alt]').forEach(el => {
      if (el.dataset.uzAlt === undefined) el.dataset.uzAlt = el.getAttribute('alt') || '';
    });
  }

  function renderStatus() {
    if (!status) return;
    const t = COPY[currentLang];
    status.textContent = statusState === 'copied' ? t.copied : statusState === 'manual' ? t.manual : '';
  }

  function buildMessage() {
    const t = COPY[currentLang];
    const lines = [t.greeting];
    if (form) {
      const plan = form.querySelector('[name="plan"]:checked');
      const finish = form.querySelector('[name="finish"]:checked');
      const sizes = form.elements.sizes.value.trim();
      const notes = form.elements.notes.value.trim();

      if (plan) lines.push(t.planPrefix + plan.labels[0].textContent.trim() + '.');
      if (finish) lines.push(t.finishPrefix + finish.labels[0].textContent.trim() + t.finishSuffix);
      if (sizes) lines.push(t.sizesPrefix + sizes);
      if (notes) lines.push(notes);
    }
    lines.push(t.closing);
    return lines.join('\n');
  }

  function updateMessage() {
    if (preview) preview.textContent = buildMessage();
  }

  function setLang(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'uz';
    document.documentElement.lang = currentLang;
    if (titleEl && titleEl.dataset.ru) {
      document.title = currentLang === 'ru' ? titleEl.dataset.ru : titleEl.dataset.uz;
    }
    if (metaDesc && metaDesc.dataset.ruContent) {
      metaDesc.setAttribute('content', currentLang === 'ru' ? metaDesc.dataset.ruContent : metaDesc.dataset.uzContent);
    }
    document.querySelectorAll('[data-ru]').forEach(el => {
      if (el.tagName !== 'TITLE') {
        el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
      }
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
    document.querySelectorAll('[data-set-lang]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
    });
    updateMessage();
    renderStatus();
  }

  function fallbackCopy(text) {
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
    } catch {
      ok = false;
    }
    helper.remove();
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(
        () => {
          statusState = 'copied';
          renderStatus();
        },
        () => {
          statusState = fallbackCopy(text) ? 'copied' : 'manual';
          renderStatus();
        }
      );
      return;
    }
    statusState = fallbackCopy(text) ? 'copied' : 'manual';
    renderStatus();
  }

  snapshotUz();
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.setLang));
  });
  setLang('uz');

  document.querySelectorAll('a[href="https://t.me/focus_mebel"]:not([data-brief]), a[href="https://instagram.com/focus.mebel"]:not([data-brief])').forEach(link => {
    link.addEventListener('click', () => {
      copyText(buildMessage());
    });
  });

  if (!sheet || typeof sheet.showModal !== 'function' || !form) return;

  document.querySelectorAll('[data-brief]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', sheet.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.dataset.plan) form.elements.plan.value = link.dataset.plan;
      if (link.dataset.finish) form.elements.finish.value = link.dataset.finish;
      statusState = '';
      renderStatus();
      updateMessage();
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  form.addEventListener('input', updateMessage);
  form.addEventListener('reset', () => requestAnimationFrame(() => {
    statusState = '';
    renderStatus();
    updateMessage();
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = buildMessage();
    if (preview) preview.textContent = text;
    copyText(text);
    window.open(form.action, '_blank', 'noopener');
  });
  sheet.querySelectorAll('[data-channel]').forEach(button => {
    button.addEventListener('click', () => {
      const text = buildMessage();
      if (preview) preview.textContent = text;
      copyText(text);
      window.open(button.dataset.channel, '_blank', 'noopener');
    });
  });
  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });
})();
