(() => {
  'use strict';

  const total = document.getElementById('total');
  const copy = document.getElementById('copy');
  const draft = document.getElementById('draft');
  const notice = document.querySelector('.notice');
  const messengers = Array.from(document.querySelectorAll('.messengers a'));
  const generalRequest = draft.value;

  function plural(n, one, few, many) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return n + ' ' + one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return n + ' ' + few;
    return n + ' ' + many;
  }

  function formatCount(unit, n) {
    return unit === 'door'
      ? plural(n, 'проём', 'проёма', 'проёмов')
      : plural(n, 'помещение', 'помещения', 'помещений');
  }

  const rows = Array.from(document.querySelectorAll('.panel'), panel => {
    const name = panel.dataset.name;
    const unit = panel.dataset.unit || 'room';
    const row = panel.querySelector('.stepper');
    const value = document.createElement('output');
    value.setAttribute('aria-label', (unit === 'door' ? 'Число проёмов. ' : 'Число помещений. ') + name);
    const item = { name, unit, value, count: 0 };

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

    item.minus = control('−', unit === 'door' ? 'Убрать один проём' : 'Убрать одно помещение', -1);
    item.plus = control('+', unit === 'door' ? 'Добавить один проём' : 'Добавить одно помещение', 1);
    row.append(item.minus, value, item.plus);
    row.hidden = false;
    return item;
  });

  function update() {
    const lines = [];
    let rooms = 0;
    let doors = 0;

    rows.forEach(item => {
      item.value.value = String(item.count);
      item.minus.disabled = item.count === 0;
      item.plus.disabled = item.count === 999;
      if (item.count) {
        lines.push(item.name + ' — ' + formatCount(item.unit, item.count));
        if (item.unit === 'door') doors += item.count;
        else rooms += item.count;
      }
    });

    const summary = [];
    if (rooms) summary.push(formatCount('room', rooms));
    if (doors) summary.push(formatCount('door', doors));
    total.textContent = summary.length ? 'Выбрано: ' + summary.join(', ') : 'Общий запрос';

    draft.value = lines.length
      ? ['Здравствуйте! Помогите, пожалуйста, с подбором:', ...lines].join('\n')
      : generalRequest;
    notice.textContent = '';

    messengers.forEach(link => {
      if (/^https:\/\/wa\.me\/\d+/.test(link.href)) {
        link.search = '?text=' + encodeURIComponent(draft.value);
      }
    });
  }

  update();
  document.querySelector('.selector-head').hidden = false;
  copy.hidden = false;
  copy.addEventListener('click', () => {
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
  });
})();
