(() => {
  'use strict';

  const total = document.getElementById('total');
  const copy = document.getElementById('copy');
  const draft = document.getElementById('draft');
  const notice = document.querySelector('.notice');
  const waLinks = Array.from(document.querySelectorAll('a[data-wa-text]'));
  const copyLinks = Array.from(document.querySelectorAll('a[data-copy]'));
  const generalRequest = draft.value;
  const rows = Array.from(document.querySelectorAll('.panel'), panel => {
    const name = panel.dataset.name;
    const row = panel.querySelector('.stepper');
    const value = document.createElement('output');
    value.setAttribute('aria-label', 'Число проёмов. ' + name);
    const item = { name, value, count: 0 };

    function control(symbol, label, delta) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = symbol;
      button.setAttribute('aria-label', label + '. ' + name);
      button.addEventListener('click', () => {
        item.count += delta;
        update();
      });
      return button;
    }

    item.minus = control('−', 'Убрать один проём', -1);
    item.plus = control('+', 'Добавить один проём', 1);
    row.append(item.minus, value, item.plus);
    row.hidden = false;
    return item;
  });

  function copyDraft() {
    const message = draft.value;
    function selectText() {
      draft.focus();
      draft.select();
      notice.textContent = 'Текст выделен. Скопируйте его вручную.';
    }
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      selectText();
      return;
    }
    navigator.clipboard.writeText(message).then(() => {
      if (draft.value === message) notice.textContent = 'Сообщение скопировано';
    }, selectText);
  }

  function update() {
    const lines = [];
    rows.forEach(item => {
      item.value.value = String(item.count);
      item.minus.disabled = item.count === 0;
      item.plus.disabled = item.count === 999;
      if (item.count) lines.push(item.name + ' — ' + item.count);
    });

    const count = rows.reduce((sum, item) => sum + item.count, 0);
    total.textContent = count ? 'Всего проёмов — ' + count : 'Общий запрос';
    draft.value = lines.length
      ? ['Здравствуйте! Хочу подобрать двери.', 'Количество проёмов по типам:', ...lines].join('\n')
      : generalRequest;
    notice.textContent = '';
    waLinks.forEach(link => {
      link.search = '?text=' + encodeURIComponent(draft.value);
    });
  }

  copyLinks.forEach(link => {
    link.addEventListener('click', () => {
      copyDraft();
    });
  });

  update();
  document.querySelector('.selector-head').hidden = false;
  copy.hidden = false;
  copy.addEventListener('click', copyDraft);
})();
