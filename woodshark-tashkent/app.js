(() => {
  'use strict';

  const META = {
    uz: {
      title: 'Toshkentda buyurtma asosida oshxona — WoodShark',
      description: "Tarhni tanlang, fasad rangi va oshxona o'lchamlarini ko'rsating. Toshkentdagi WoodShark ustaxonasiga hisob-kitob so'rovini tayyorlang.",
      statusIdle: "Instagram uchun so'rov matni nusxalanadi: uni Direct chatiga joylashtiring.",
      statusCopied: "Matn nusxalandi. Uni Instagram Direct chatiga joylashtiring.",
      statusFail: "Nusxalab bo'lmadi. Yuqoridagi «Xabar matni»ni nusxalab chatga joylashtiring.",
    },
    ru: {
      title: 'Кухни на заказ в Ташкенте — WoodShark',
      description: 'Выберите планировку, укажите цвет фасадов и размеры кухни. Соберите запрос на расчёт для WoodShark в Ташкенте.',
      statusIdle: 'Для Instagram текст запроса копируется: вставьте его в Direct.',
      statusCopied: 'Текст скопирован. Вставьте его в чат Instagram Direct.',
      statusFail: 'Не удалось скопировать. Скопируйте «Текст сообщения» выше и вставьте в чат.',
    }
  };

  let currentLang = 'uz';
  let statusState = 'Idle';

  document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
  document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
  document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
  document.querySelectorAll('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

  const metaDesc = document.querySelector('meta[name="description"]');
  const sheet = document.querySelector('#brief');
  const form = sheet ? sheet.querySelector('form') : null;
  const body = sheet ? sheet.querySelector('.sheet-body') : null;
  const preview = sheet ? sheet.querySelector('#message') : null;
  const status = sheet ? sheet.querySelector('#send-status') : null;

  function renderStatus() {
    if (!status) return;
    status.textContent = META[currentLang]['status' + statusState];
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

  function updateMessage() {
    if (!form || !preview) return;
    const plan = form.querySelector('[name="plan"]:checked');
    const finish = form.querySelector('[name="finish"]:checked');
    const sizes = form.elements.sizes.value.trim();
    const notes = form.elements.notes.value.trim();
    let lines;

    if (currentLang === 'ru') {
      lines = ['Здравствуйте! Хочу узнать стоимость кухни на заказ.'];
      if (plan) lines.push('Планировка — ' + plan.labels[0].textContent.trim() + '.');
      if (finish) lines.push('По цвету и материалам нравится сочетание «' + finish.labels[0].textContent.trim() + '».');
      if (sizes) lines.push('Длина стен (см) — ' + sizes);
      if (notes) lines.push(notes);
      lines.push('Подскажите, пожалуйста, что ещё нужно для расчёта?');
    } else {
      lines = ["Assalomu alaykum! Buyurtma asosida oshxona narxini bilmoqchi edim."];
      if (plan) lines.push("Tarh — " + plan.labels[0].textContent.trim() + '.');
      if (finish) lines.push("Rang va material bo'yicha «" + finish.labels[0].textContent.trim() + "» uyg'unligi yoqdi.");
      if (sizes) lines.push("Devorlar uzunligi (sm) — " + sizes);
      if (notes) lines.push(notes);
      lines.push("Hisob-kitob uchun yana nima kerak bo'ladi?");
    }

    preview.textContent = lines.join('\n');
  }

  function setLang(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'uz';
    document.documentElement.lang = currentLang;
    document.title = META[currentLang].title;
    if (metaDesc) metaDesc.setAttribute('content', META[currentLang].description);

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
    document.querySelectorAll('[data-set-lang]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
    });

    updateMessage();
    renderStatus();
  }

  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.setLang));
  });

  document.querySelectorAll('a[href^="https://www.instagram.com/"]:not([data-brief])').forEach(link => {
    link.addEventListener('click', () => {
      updateMessage();
      if (preview && preview.textContent.trim()) copyText(preview.textContent.trim());
    });
  });

  if (!sheet || typeof sheet.showModal !== 'function') return;

  document.querySelectorAll('[data-brief]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', sheet.id);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.dataset.plan) form.elements.plan.value = link.dataset.plan;
      if (link.dataset.finish) form.elements.finish.value = link.dataset.finish;
      statusState = 'Idle';
      renderStatus();
      updateMessage();
      sheet.showModal();
      body.scrollTop = 0;
      sheet.scrollTop = 0;
    });
  });

  form.addEventListener('input', updateMessage);
  form.addEventListener('reset', () => requestAnimationFrame(updateMessage));
  form.addEventListener('submit', event => {
    event.preventDefault();
    updateMessage();
    const copyPromise = copyText(preview.textContent);
    window.open(form.action, '_blank', 'noopener');
    copyPromise.then(copied => {
      if (copied) {
        statusState = 'Copied';
      } else {
        sheet.querySelector('details').open = true;
        statusState = 'Fail';
      }
      renderStatus();
    });
  });
  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });

  setLang('uz');
})();
