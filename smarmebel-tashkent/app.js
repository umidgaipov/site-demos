(() => {
  'use strict';

  const META = {
    uz: {
      title: 'Toshkentda buyurtma asosida oshxona — SmarMebel',
      description: "Tarhni tanlang, fasad rangi va oshxona o'lchamlarini ko'rsating. Toshkentdagi SmarMebel ustaxonasiga hisob-kitob so'rovini tayyorlang.",
      statusIdle: "Tugmani bossangiz, so'rov matni nusxalanadi va Telegram-kanal ochiladi.",
      statusCopied: "Matn nusxalandi. Telegram-kanal ochildi — uni murojaatga joylashtiring.",
      statusFail: "Nusxalab bo'lmadi. Yuqoridagi «Xabar matni»ni qo'lda nusxalang.",
    },
    ru: {
      title: 'Кухни на заказ в Ташкенте — SmarMebel',
      description: 'Выберите планировку, укажите цвет фасадов и размеры кухни. Подготовьте запрос на расчёт в SmarMebel в Ташкенте.',
      statusIdle: 'При нажатии текст запроса копируется и открывается Telegram-канал.',
      statusCopied: 'Текст скопирован. Telegram-канал открыт — вставьте текст в обращение.',
      statusFail: 'Не удалось скопировать. Скопируйте «Текст сообщения» выше вручную.',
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

  function copyBrief() {
    updateMessage();
    const failed = () => {
      sheet.querySelector('details').open = true;
      statusState = 'Fail';
      renderStatus();
    };
    if (!navigator.clipboard) return failed();
    navigator.clipboard.writeText(preview.textContent).then(() => {
      statusState = 'Copied';
      renderStatus();
    }, failed);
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
    copyBrief();
    window.open(form.action, '_blank', 'noopener');
  });
  sheet.querySelector('[data-telegram]').addEventListener('click', copyBrief);
  sheet.querySelector('.close').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', event => {
    if (event.target === sheet && event.clientX < sheet.getBoundingClientRect().left) sheet.close();
  });

  setLang('uz');
})();
