(() => {
  'use strict';

  const total = document.getElementById('total');
  const copy = document.getElementById('copy');
  const draft = document.getElementById('draft');
  const notice = document.querySelector('.notice');
  const messengers = Array.from(document.querySelectorAll('.messengers a'));
  const titleEl = document.querySelector('title');
  const metaDesc = document.querySelector('meta[name="description"]');

  const COPY = {
    uz: {
      generalRequest: "Assalomu alaykum! Surma eshik-kupe, to'siq yoki penal eshik buyurtmasi va o'lchov haqida ma'lumot bersangiz.",
      totalNone: "Umumiy so'rov",
      totalPrefix: "Jami o'yilmalar — ",
      draftHead: "Assalomu alaykum! Buyurtma asosida eshik-kupe va o'lchov masalasini muhokama qilmoqchiman.",
      draftSub: "Turlari bo'yicha o'yilmalar soni:",
      outAria: "O'yilmalar soni. ",
      minusAria: "Bitta o'yilmani kamaytirish",
      plusAria: "Bitta o'yilmani qo'shish",
      copiedPage: "Xabar nusxalandi — ochilgan Telegram sahifasiga joylashtiring.",
      copiedBtn: "Xabar nusxalandi",
      manual: "Matn ajratildi. Uni qo'lda nusxalang."
    },
    ru: {
      generalRequest: "Здравствуйте! Подскажите, пожалуйста, по раздвижным дверям-купе, перегородкам и возможности замера.",
      totalNone: "Общий запрос",
      totalPrefix: "Всего проёмов — ",
      draftHead: "Здравствуйте! Хочу обсудить заказ раздвижных дверей-купе и замер.",
      draftSub: "Количество проёмов по типам:",
      outAria: "Число проёмов. ",
      minusAria: "Убрать один проём",
      plusAria: "Добавить один проём",
      copiedPage: "Сообщение скопировано — вставьте его на открывшейся странице Telegram.",
      copiedBtn: "Сообщение скопировано",
      manual: "Текст выделен. Скопируйте его вручную."
    }
  };

  let currentLang = 'uz';
  let noticeState = '';

  const rows = Array.from(document.querySelectorAll('.panel'), panel => {
    const nameUz = panel.dataset.name;
    const nameRu = panel.dataset.nameRu || nameUz;
    const row = panel.querySelector('.stepper');
    const value = document.createElement('output');
    const item = { nameUz, nameRu, value, count: 0 };

    function control(symbol, delta) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = symbol;
      button.addEventListener('click', () => {
        item.count += delta;
        noticeState = '';
        update();
      });
      return button;
    }

    item.minus = control('−', -1);
    item.plus = control('+', 1);
    row.append(item.minus, value, item.plus);
    row.hidden = false;
    return item;
  });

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

  function renderNotice() {
    const t = COPY[currentLang];
    if (noticeState === 'page') notice.textContent = t.copiedPage;
    else if (noticeState === 'btn') notice.textContent = t.copiedBtn;
    else if (noticeState === 'manual') notice.textContent = t.manual;
    else notice.textContent = '';
  }

  function copyText(message, mode) {
    function selectText() {
      draft.focus();
      draft.select();
      noticeState = 'manual';
      renderNotice();
    }
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      selectText();
      return;
    }
    navigator.clipboard.writeText(message).then(() => {
      if (draft.value === message) {
        noticeState = mode;
        renderNotice();
      }
    }, selectText);
  }

  function update() {
    const t = COPY[currentLang];
    const lines = [];
    rows.forEach(item => {
      const name = currentLang === 'ru' ? item.nameRu : item.nameUz;
      item.value.value = String(item.count);
      item.value.setAttribute('aria-label', t.outAria + name);
      item.minus.setAttribute('aria-label', t.minusAria + '. ' + name);
      item.plus.setAttribute('aria-label', t.plusAria + '. ' + name);
      item.minus.disabled = item.count === 0;
      item.plus.disabled = item.count === 999;
      if (item.count) lines.push(name + ' — ' + item.count);
    });

    const count = rows.reduce((sum, item) => sum + item.count, 0);
    total.textContent = count ? t.totalPrefix + count : t.totalNone;
    draft.value = lines.length
      ? [t.draftHead, t.draftSub, ...lines].join('\n')
      : t.generalRequest;
    renderNotice();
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
    update();
  }

  messengers.forEach(link => {
    link.addEventListener('click', () => {
      copyText(draft.value, 'page');
    });
  });

  snapshotUz();
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.setLang));
  });
  setLang('uz');
  document.querySelector('.selector-head').hidden = false;
  copy.hidden = false;
  copy.addEventListener('click', () => {
    copyText(draft.value, 'btn');
  });
})();
