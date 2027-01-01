(() => {
  'use strict';

  const total = document.getElementById('total');
  const copy = document.getElementById('copy');
  const draft = document.getElementById('draft');
  const notice = document.querySelector('.notice');
  const vkSend = document.getElementById('vk-send');
  const generalRequest = draft.value;
  const rows = Array.from(document.querySelectorAll('.panel'), panel => {
    const name = panel.dataset.name;
    const row = panel.querySelector('.stepper');
    const value = document.createElement('output');
    value.setAttribute('aria-label', 'Количество. ' + name);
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

    item.minus = control('−', 'Убрать одну позицию', -1);
    item.plus = control('+', 'Добавить одну позицию', 1);
    row.append(item.minus, value, item.plus);
    row.hidden = false;
    return item;
  });

  function update() {
    const lines = [];
    rows.forEach(item => {
      item.value.value = String(item.count);
      item.minus.disabled = item.count === 0;
      item.plus.disabled = item.count === 999;
      if (item.count) lines.push(item.name + ' — ' + item.count);
    });

    const count = rows.reduce((sum, item) => sum + item.count, 0);
    total.textContent = count ? 'Всего позиций — ' + count : 'Общий запрос';
    draft.value = lines.length
      ? ['Здравствуйте! Хочу отправить заявку в ЕвроКомфорт.', 'Что нужно:', ...lines].join('\n')
      : generalRequest;
    notice.textContent = '';
  }

  function copyDraft(successText) {
    const message = draft.value;
    function selectText() {
      draft.focus();
      draft.select();
      notice.textContent = 'Текст выделен. Скопируйте его вручную и вставьте во ВКонтакте.';
    }
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      selectText();
      return;
    }
    navigator.clipboard.writeText(message).then(() => {
      if (draft.value === message) notice.textContent = successText;
    }, selectText);
  }

  update();
  document.querySelector('.selector-head').hidden = false;
  copy.hidden = false;
  copy.addEventListener('click', () => copyDraft('Сообщение скопировано'));
  if (vkSend) {
    vkSend.addEventListener('click', () => {
      copyDraft('Текст скопирован — вставьте его в сообщение ВКонтакте');
    });
  }
})();
