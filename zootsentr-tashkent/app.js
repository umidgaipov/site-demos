(() => {
  const byId = id => document.getElementById(id);
  const reason = byId('reason');
  const pet = byId('pet');
  const list = byId('tasks');
  const meter = document.querySelector('.meter');
  const progress = meter.querySelector('progress');
  const done = new Set();
  const item = byId('item');
  const size = byId('size');
  const photo = byId('photo');
  let lastMessage = '';

  const visits = {
    concern: {
      request: 'Хочу показать питомца врачу. Меня беспокоят изменения в его самочувствии.',
      tasks: [
        'Записать, что изменилось и когда вы впервые это заметили',
        'Найти фото или видео изменений, если они есть'
      ]
    },
    checkup: {
      request: 'Хочу записать питомца на плановый осмотр.',
      tasks: [
        'Найти ветеринарный паспорт, если он есть',
        'Записать вопросы о питании, привычках и уходе'
      ]
    },
    followup: {
      request: 'Хочу записать питомца на повторный приём.',
      tasks: [
        'Найти дату прошлого визита и назначения врача',
        'Отметить, что изменилось в самочувствии с прошлого приёма'
      ]
    }
  };

  function updateProgress() {
    const count = list.querySelectorAll('input:checked').length;
    progress.max = list.children.length;
    progress.value = count;
    meter.querySelector('span').textContent = count === progress.max
      ? 'Всё готово' : count + ' из ' + progress.max;
  }

  function showTasks() {
    const tasks = [
      'Согласовать время визита с клиникой',
      ...visits[reason.value].tasks,
      'Подготовить переноску или поводок для поездки'
    ];
    list.textContent = '';
    tasks.forEach(task => {
      const item = document.createElement('li');
      const label = document.createElement('label');
      const box = document.createElement('input');
      const text = document.createElement('span');
      text.textContent = task;
      box.type = 'checkbox';
      box.checked = done.has(task);
      box.addEventListener('change', () => {
        if (box.checked) done.add(task);
        else done.delete(task);
        updateProgress();
      });
      label.append(box, text);
      item.append(label);
      list.append(item);
    });
    updateProgress();
  }

  function prepareChat(id) {
    const block = byId(id);
    const preview = block.querySelector('.preview');
    const chats = block.querySelectorAll('a[data-channel]');
    const notice = block.querySelector('.notice');
    let manual = false;

    const caption = (chat, text) => { chat.querySelector('span').textContent = text; };

    function selectText(name) {
      manual = true;
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      chats.forEach(chat => caption(chat, 'Открыть ' + chat.dataset.channel));
      notice.textContent = 'Скопируйте выделенный текст вручную, затем откройте ' + name + ' и вставьте его в чат.';
    }

    chats.forEach(chat => {
      chat.addEventListener('click', event => {
        if (manual || !preview.textContent) return;
        event.preventDefault();
        const fail = () => selectText(chat.dataset.channel);
        if (!navigator.clipboard || !navigator.clipboard.writeText) {
          fail();
          return;
        }
        navigator.clipboard.writeText(preview.textContent).then(() => {
          notice.textContent = 'Текст скопирован. Вставьте его в чат и отправьте.';
          window.location.assign(chat.href);
        }, fail);
      });
    });

    return (message, hint) => {
      manual = false;
      if (message) lastMessage = message;
      preview.textContent = message;
      preview.hidden = !message;
      chats.forEach(chat => caption(chat,
        (message ? 'Скопировать и открыть ' : 'Спросить в ') + chat.dataset.channel));
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat');
  const shopChat = prepareChat('shop-chat');

  byId('contact-instagram').addEventListener('click', event => {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return;
    event.preventDefault();
    const link = event.currentTarget;
    const status = document.querySelector('.copied');
    const open = () => window.location.assign(link.href);
    navigator.clipboard.writeText(lastMessage).then(() => {
      status.textContent = 'Текст заявки скопирован. Вставьте его в Direct.';
      open();
    }, open);
  });

  function updateVisit() {
    const details = pet.value.trim();
    const summary = details ? '\nМой питомец — ' + details + '.' : '';
    visitChat('Здравствуйте! ' + visits[reason.value].request + summary +
      '\nКогда можно прийти на приём?', 'Вставьте текст в чат. Перед отправкой можно добавить подробности.');
  }

  function updateShop() {
    item.disabled = size.disabled = photo.checked;
    if (photo.checked) {
      shopChat('Здравствуйте! Подскажите, пожалуйста, есть ли в зоомагазине товар с фото?',
        'Вставьте текст в чат и прикрепите фотографию упаковки.');
    } else if (item.value.trim()) {
      const description = [item.value.trim(), size.value.trim()].filter(Boolean).join(', ');
      shopChat('Здравствуйте! Подскажите, пожалуйста, есть ли в зоомагазине ' + description + '?',
        'Вставьте текст в чат и отправьте его в зоомагазин.');
    } else {
      shopChat('', 'Для готового сообщения напишите название или выберите вариант с фото.');
    }
  }

  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);
  item.addEventListener('input', updateShop);
  size.addEventListener('input', updateShop);
  photo.addEventListener('change', updateShop);
  showTasks();
  updateVisit();
  updateShop();
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();
