(() => {
  const byId = id => document.getElementById(id);
  const reason = byId('reason');
  const pet = byId('pet');
  const list = byId('tasks');
  const meter = document.querySelector('.meter');
  const progress = meter.querySelector('progress');
  const done = new Set();
  const question = byId('question');
  const about = byId('about');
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

  const channels = {
    instagram: {
      name: 'Instagram',
      done: 'Текст скопирован. Вставьте его в сообщении клинике и отправьте.'
    },
    telegram: {
      name: 'Telegram-канал',
      done: 'Текст скопирован. Открываем Telegram-канал клиники.'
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

  // Ни один из каналов не принимает готовый текст в ссылке: копируем его и открываем чистый адрес.
  function copyAndOpen(link, getText, onCopied, onFail) {
    let manual = false;
    link.addEventListener('click', event => {
      const text = getText();
      if (manual || !text) return;
      event.preventDefault();
      const fail = () => {
        manual = true;
        onFail();
      };
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        fail();
        return;
      }
      navigator.clipboard.writeText(text).then(() => {
        onCopied();
        window.location.assign(link.href);
      }, fail);
    });
    return () => { manual = false; };
  }

  function prepareChat(id) {
    const block = byId(id);
    const preview = block.querySelector('.preview');
    const notice = block.querySelector('.notice');

    const links = [...block.querySelectorAll('a[data-channel]')].map(link => {
      const channel = channels[link.dataset.channel];
      const caption = link.querySelector('span');
      const reset = copyAndOpen(link, () => preview.textContent, () => {
        notice.textContent = channel.done;
      }, () => {
        const range = document.createRange();
        range.selectNodeContents(preview);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        notice.textContent = 'Скопируйте выделенный текст вручную, затем нажмите кнопку ещё раз.';
      });
      return message => {
        reset();
        if (link.dataset.channel === 'instagram') {
          caption.textContent = (message ? 'Скопировать и открыть ' : 'Открыть ') + channel.name;
        }
      };
    });

    return (message, hint) => {
      preview.textContent = message;
      preview.hidden = !message;
      notice.textContent = hint;
      links.forEach(update => update(message));
    };
  }

  const visitChat = prepareChat('visit-chat');
  const questionChat = prepareChat('question-chat');
  const contactNotice = document.querySelector('.details .notice');

  document.querySelectorAll('.contact[data-channel]').forEach(link => {
    copyAndOpen(link, () => byId('visit-chat').querySelector('.preview').textContent, () => {
      contactNotice.textContent = 'Сообщение о визите скопировано.';
    }, () => {
      contactNotice.textContent = 'Не получилось скопировать сообщение. Нажмите ещё раз, чтобы открыть без него.';
    });
  });

  function updateVisit() {
    const details = pet.value.trim();
    const summary = details ? '\nМой питомец — ' + details + '.' : '';
    visitChat('Здравствуйте! ' + visits[reason.value].request + summary +
      '\nКогда можно прийти на приём?', 'Кнопка скопирует текст. Перед отправкой можно добавить подробности.');
  }

  function updateQuestion() {
    question.disabled = photo.checked;
    const details = about.value.trim();
    const summary = details ? '\nМой питомец — ' + details + '.' : '';
    if (photo.checked) {
      questionChat('Здравствуйте! У меня вопрос о питомце, хочу показать его на фото.' + summary +
        '\nМожно прислать вам снимок?', 'Вставьте текст в сообщении и прикрепите фотографию.');
    } else if (question.value.trim()) {
      questionChat('Здравствуйте! У меня вопрос перед визитом: ' + question.value.trim() + summary,
        'Кнопка скопирует текст. Вставьте его в сообщении клинике.');
    } else {
      questionChat('', 'Для готового сообщения напишите вопрос или выберите вариант с фото.');
    }
  }

  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);
  question.addEventListener('input', updateQuestion);
  about.addEventListener('input', updateQuestion);
  photo.addEventListener('change', updateQuestion);
  showTasks();
  updateVisit();
  updateQuestion();
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();
