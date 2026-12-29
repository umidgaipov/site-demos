(() => {
  const byId = id => document.getElementById(id);
  const reason = byId('reason');
  const pet = byId('pet');
  const list = byId('tasks');
  const meter = document.querySelector('.meter');
  const progress = meter.querySelector('progress');
  const done = new Set();
  const medicine = byId('medicine');
  const strength = byId('strength');
  const photo = byId('photo');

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
    const chats = block.querySelectorAll('a');
    const notice = block.querySelector('.notice');
    let manual = false;

    function updateCaptions() {
      chats.forEach(chat => {
        const channel = chat.classList.contains('instagram') ? 'Instagram' : 'Telegram';
        const action = manual ? 'Открыть ' : preview.textContent ? 'Скопировать и открыть ' : 'Написать в ';
        chat.querySelector('span').textContent = action + channel;
      });
    }

    function selectText() {
      manual = true;
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      updateCaptions();
      notice.textContent = 'Скопируйте выделенный текст вручную, затем откройте нужный чат и вставьте его.';
    }

    function openChat(event) {
      if (manual || !preview.textContent) return;
      event.preventDefault();
      const chat = event.currentTarget;
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        selectText();
        return;
      }
      navigator.clipboard.writeText(preview.textContent).then(() => {
        notice.textContent = 'Текст скопирован. Вставьте его в чат и отправьте.';
        window.location.assign(chat.href);
      }, selectText);
    }
    chats.forEach(chat => chat.addEventListener('click', openChat));

    return (message, hint) => {
      manual = false;
      preview.textContent = message;
      preview.hidden = !message;
      updateCaptions();
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat');
  const medicineChat = prepareChat('medicine-chat');

  function updateVisit() {
    const details = pet.value.trim();
    const summary = details ? '\nМой питомец — ' + details + '.' : '';
    visitChat('Здравствуйте! ' + visits[reason.value].request + summary +
      '\nКогда можно прийти на приём?', 'Вставьте текст в чат. Перед отправкой можно добавить подробности.');
  }

  function updateMedicine() {
    medicine.disabled = strength.disabled = photo.checked;
    if (photo.checked) {
      medicineChat('Здравствуйте! Подскажите, пожалуйста, есть ли в ветаптеке препарат с фото?',
        'Вставьте текст в чат и прикрепите фотографию упаковки.');
    } else if (medicine.value.trim()) {
      const description = [medicine.value.trim(), strength.value.trim()].filter(Boolean).join(', ');
      medicineChat('Здравствуйте! Подскажите, пожалуйста, есть ли в ветаптеке ' + description + '?',
        'Вставьте текст в чат и отправьте его в ветаптеку.');
    } else {
      medicineChat('', 'Для готового сообщения напишите название или выберите вариант с фото.');
    }
  }

  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);
  medicine.addEventListener('input', updateMedicine);
  strength.addEventListener('input', updateMedicine);
  photo.addEventListener('change', updateMedicine);
  showTasks();
  updateVisit();
  updateMedicine();
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();
