(() => {
  const byId = id => document.getElementById(id);
  const reason = byId('reason');
  const pet = byId('pet');
  const list = byId('tasks');
  const meter = document.querySelector('.meter');
  const progress = meter.querySelector('progress');
  const done = new Set();
  const ask = byId('ask');
  const about = byId('about');
  const photo = byId('photo');
  let visitMessage = '';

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
    const chats = [...block.querySelectorAll('a[data-channel]')];
    const notice = block.querySelector('.notice');
    let manual = false;

    function setCaptions(prefix) {
      chats.forEach(chat => {
        chat.querySelector('span').textContent = prefix + ' ' + chat.dataset.channel;
      });
    }

    function selectText() {
      manual = true;
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setCaptions('Открыть');
      notice.textContent = 'Скопируйте выделенный текст вручную, затем откройте нужный канал и вставьте его в сообщение.';
    }

    chats.forEach(chat => chat.addEventListener('click', event => {
      if (manual || !preview.textContent) return;
      event.preventDefault();
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        selectText();
        return;
      }
      navigator.clipboard.writeText(preview.textContent).then(() => {
        notice.textContent = 'Текст скопирован. Вставьте его в сообщение клинике.';
        window.location.assign(chat.href);
      }, selectText);
    }));

    return (message, hint) => {
      manual = false;
      preview.textContent = message;
      preview.hidden = !message;
      setCaptions(message ? 'Скопировать и открыть' : 'Открыть');
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat');
  const questionChat = prepareChat('question-chat');

  function updateVisit() {
    const details = pet.value.trim();
    const summary = details ? '\nМой питомец — ' + details + '.' : '';
    visitMessage = 'Здравствуйте! ' + visits[reason.value].request + summary +
      '\nКогда можно прийти на приём?';
    visitChat(visitMessage, 'Вставьте текст в сообщение. Перед отправкой можно добавить подробности.');
  }

  function updateQuestion() {
    ask.disabled = about.disabled = photo.checked;
    if (photo.checked) {
      questionChat('Здравствуйте! Хочу задать вопрос о питомце и прислать фото. Как лучше подготовиться к визиту?',
        'Вставьте текст в сообщение и прикрепите фотографию.');
    } else if (ask.value.trim()) {
      const details = about.value.trim();
      const summary = details ? '\nО питомце: ' + details + '.' : '';
      questionChat('Здравствуйте! ' + ask.value.trim() + summary,
        'Вставьте текст в сообщение и отправьте его клинике.');
    } else {
      questionChat('', 'Для готового сообщения напишите вопрос или выберите вариант с фото.');
    }
  }

  document.querySelectorAll('[data-copy-visit]').forEach(link => {
    link.addEventListener('click', event => {
      if (!navigator.clipboard || !navigator.clipboard.writeText) return;
      event.preventDefault();
      const open = () => window.location.assign(link.href);
      navigator.clipboard.writeText(visitMessage).then(open, open);
    });
  });

  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);
  ask.addEventListener('input', updateQuestion);
  about.addEventListener('input', updateQuestion);
  photo.addEventListener('change', updateQuestion);
  showTasks();
  updateVisit();
  updateQuestion();
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
  document.querySelector('.copy-hint').hidden = false;
})();
