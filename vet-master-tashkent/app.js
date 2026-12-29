(() => {
  const byId = id => document.getElementById(id);
  const reason = byId('reason');
  const pet = byId('pet');
  const list = byId('tasks');
  const meter = document.querySelector('.meter');
  const progress = meter.querySelector('progress');
  const done = new Set();
  const ask = byId('ask');
  const animal = byId('animal');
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
    const chats = block.querySelectorAll('a[data-channel]');
    const notice = block.querySelector('.notice');
    let manual = false;

    function setCaptions(prefix) {
      chats.forEach(chat => {
        chat.querySelector('span').textContent = prefix + ' ' + chat.dataset.channel;
      });
    }

    function selectText(channel) {
      manual = true;
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setCaptions('Открыть');
      notice.textContent = 'Скопируйте выделенный текст вручную, затем откройте ' + channel + ' и вставьте его в чат.';
    }

    chats.forEach(chat => {
      chat.addEventListener('click', event => {
        if (manual || !preview.textContent) return;
        event.preventDefault();
        if (!navigator.clipboard || !navigator.clipboard.writeText) {
          selectText(chat.dataset.channel);
          return;
        }
        navigator.clipboard.writeText(preview.textContent).then(() => {
          notice.textContent = 'Текст скопирован. Вставьте его в чат и отправьте.';
          window.location.assign(chat.href);
        }, () => selectText(chat.dataset.channel));
      });
    });

    return (message, hint) => {
      manual = false;
      preview.textContent = message;
      preview.hidden = !message;
      setCaptions(message ? 'Скопировать и открыть' : 'Спросить в');
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat');
  const questionChat = prepareChat('question-chat');

  function updateVisit() {
    const details = pet.value.trim();
    const summary = details ? '\nМой питомец — ' + details + '.' : '';
    visitChat('Здравствуйте! ' + visits[reason.value].request + summary +
      '\nКогда можно прийти на приём?', 'Вставьте текст в чат. Перед отправкой можно добавить подробности.');
  }

  function updateQuestion() {
    const question = ask.value.trim();
    if (!question && !photo.checked) {
      questionChat('', 'Для готового сообщения напишите вопрос или отметьте, что приложите фото.');
      return;
    }
    const details = animal.value.trim();
    const message = [
      'Здравствуйте! ' + (question ? 'У меня вопрос: ' + question : 'Хочу задать вопрос о питомце по фото.'),
      details ? 'Мой питомец — ' + details + '.' : '',
      photo.checked ? 'Фото приложу в этом чате.' : ''
    ].filter(Boolean).join('\n');
    questionChat(message, photo.checked
      ? 'Вставьте текст в чат и прикрепите фото.'
      : 'Вставьте текст в чат и отправьте его клинике.');
  }

  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);
  ask.addEventListener('input', updateQuestion);
  animal.addEventListener('input', updateQuestion);
  photo.addEventListener('change', updateQuestion);
  showTasks();
  updateVisit();
  updateQuestion();
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();
