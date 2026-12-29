(() => {
  const byId = id => document.getElementById(id);
  const reason = byId('reason');
  const pet = byId('pet');
  const list = byId('tasks');
  const meter = document.querySelector('.meter');
  const progress = meter.querySelector('progress');
  const done = new Set();
  const item = byId('item');
  const variant = byId('variant');
  const photo = byId('photo');
  const whatsapp = 'https://wa.me/998909480923';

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
      const row = document.createElement('li');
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
      row.append(label);
      list.append(row);
    });
    updateProgress();
  }

  function prepareChat(id) {
    const block = byId(id);
    const preview = block.querySelector('.preview');
    const chat = block.querySelector('a');
    const notice = block.querySelector('.notice');

    return (message, hint) => {
      preview.textContent = message;
      preview.hidden = !message;
      chat.href = message ? whatsapp + '?text=' + encodeURIComponent(message) : whatsapp;
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat');
  const itemChat = prepareChat('item-chat');

  function updateVisit() {
    const details = pet.value.trim();
    const summary = details ? '\nМой питомец — ' + details + '.' : '';
    visitChat('Здравствуйте! ' + visits[reason.value].request + summary +
      '\nКогда можно прийти на приём?', 'Текст подставится в чат. Перед отправкой можно добавить подробности.');
  }

  function updateItem() {
    item.disabled = variant.disabled = photo.checked;
    if (photo.checked) {
      itemChat('Здравствуйте! Подскажите, пожалуйста, есть ли в зоомагазине товар с фото?',
        'Текст подставится в чат. Прикрепите к нему фотографию упаковки.');
    } else if (item.value.trim()) {
      const description = [item.value.trim(), variant.value.trim()].filter(Boolean).join(', ');
      itemChat('Здравствуйте! Подскажите, пожалуйста, есть ли в зоомагазине ' + description + '?',
        'Текст подставится в чат. Проверьте его и отправьте.');
    } else {
      itemChat('', 'Для готового сообщения напишите название или выберите вариант с фото.');
    }
  }

  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);
  item.addEventListener('input', updateItem);
  variant.addEventListener('input', updateItem);
  photo.addEventListener('change', updateItem);
  showTasks();
  updateVisit();
  updateItem();
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();
