(() => {
  'use strict';

  const i18n = {
    uz: {
      generalRequest: "Assalomu alaykum! O'lchov haqida qanday kelishib olish mumkinligini ayta olasizmi?",
      generalTotal: "Umumiy so'rov",
      totalPrefix: "Jami pozitsiyalar — ",
      draftHeader: ["Assalomu alaykum! O'lchovni muhokama qilmoqchiman.", "Turlar bo'yicha pozitsiyalar soni:"],
      copied: "Xabar nusxalandi",
      manual: "Matn belgilandi. Uni qo'lda nusxalang.",
      outputLabel: "Pozitsiyalar soni. ",
      minusLabel: "Bitta pozitsiyani olib tashlash. ",
      plusLabel: "Bitta pozitsiya qo'shish. ",
      names: {
        gates: "Avtomatik darvozalar",
        autodoors: "Avtomatik eshiklar",
        fencing: "Devor va to'siqlar"
      }
    },
    ru: {
      generalRequest: "Здравствуйте! Подскажите, пожалуйста, как договориться о замере?",
      generalTotal: "Общий запрос",
      totalPrefix: "Всего позиций — ",
      draftHeader: ["Здравствуйте! Хочу обсудить замер.", "Количество позиций по типам:"],
      copied: "Сообщение скопировано",
      manual: "Текст выделен. Скопируйте его вручную.",
      outputLabel: "Число позиций. ",
      minusLabel: "Убрать одну позицию. ",
      plusLabel: "Добавить одну позицию. ",
      names: {
        gates: "Автоматические ворота",
        autodoors: "Автоматические двери",
        fencing: "Заборы и ограждения"
      }
    }
  };

  const titleEl = document.querySelector('title');
  const metaDesc = document.querySelector('meta[name="description"]');
  const langBtns = document.querySelectorAll('[data-set-lang]');
  const textNodes = document.querySelectorAll('[data-ru]');
  const htmlNodes = document.querySelectorAll('[data-ru-html]');
  const ariaNodes = document.querySelectorAll('[data-ru-aria]');
  const altNodes = document.querySelectorAll('[data-ru-alt]');

  textNodes.forEach(el => { if (el.tagName !== 'TITLE') el.dataset.uz = el.textContent; });
  htmlNodes.forEach(el => { el.dataset.uzHtml = el.innerHTML; });
  ariaNodes.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
  altNodes.forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });
  if (titleEl) titleEl.dataset.uz = titleEl.textContent;
  if (metaDesc) metaDesc.dataset.uzContent = metaDesc.getAttribute('content') || '';

  let currentLang = 'uz';
  const total = document.getElementById('total');
  const copy = document.getElementById('copy');
  const draft = document.getElementById('draft');
  const notice = document.querySelector('.notice');
  const messengers = Array.from(document.querySelectorAll('.messengers a'));

  const rows = Array.from(document.querySelectorAll('.panel'), panel => {
    const key = panel.dataset.key;
    const row = panel.querySelector('.stepper');
    const value = document.createElement('output');
    const item = { key, value, count: 0 };

    function control(symbol, delta) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = symbol;
      button.addEventListener('click', () => {
        item.count += delta;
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

  function update() {
    const t = i18n[currentLang];
    const lines = [];
    rows.forEach(item => {
      const name = t.names[item.key];
      item.value.value = String(item.count);
      item.value.setAttribute('aria-label', t.outputLabel + name);
      item.minus.setAttribute('aria-label', t.minusLabel + name);
      item.plus.setAttribute('aria-label', t.plusLabel + name);
      item.minus.disabled = item.count === 0;
      item.plus.disabled = item.count === 999;
      if (item.count) lines.push(name + ' — ' + item.count);
    });

    const count = rows.reduce((sum, item) => sum + item.count, 0);
    total.textContent = count ? t.totalPrefix + count : t.generalTotal;
    draft.value = lines.length
      ? [...t.draftHeader, ...lines].join('\n')
      : t.generalRequest;
    notice.textContent = '';
    messengers.forEach(link => {
      link.search = '?text=' + encodeURIComponent(draft.value);
    });
  }

  function setLang(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'uz';
    document.documentElement.lang = currentLang;
    if (titleEl) document.title = currentLang === 'ru' ? (titleEl.dataset.ru || titleEl.dataset.uz) : titleEl.dataset.uz;
    if (metaDesc) metaDesc.setAttribute('content', currentLang === 'ru' ? (metaDesc.dataset.ruContent || metaDesc.dataset.uzContent) : metaDesc.dataset.uzContent);
    textNodes.forEach(el => { if (el.tagName !== 'TITLE') el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz; });
    htmlNodes.forEach(el => { el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml; });
    ariaNodes.forEach(el => { el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria); });
    altNodes.forEach(el => { el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt); });
    langBtns.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang)));
    update();
  }

  langBtns.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.setLang)));

  setLang('uz');
  document.querySelector('.selector-head').hidden = false;
  copy.hidden = false;
  copy.addEventListener('click', () => {
    const message = draft.value;
    function selectText() {
      draft.focus();
      draft.select();
      notice.textContent = i18n[currentLang].manual;
    }
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      selectText();
      return;
    }
    navigator.clipboard.writeText(message).then(() => {
      if (draft.value === message) notice.textContent = i18n[currentLang].copied;
    }, selectText);
  });
})();
