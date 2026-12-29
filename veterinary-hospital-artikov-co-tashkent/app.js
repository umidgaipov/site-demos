(() => {
  const byId = id => document.getElementById(id);
  const reason = byId('reason');
  const pet = byId('pet');
  const list = byId('tasks');
  const meter = document.querySelector('.meter');
  const progress = meter.querySelector('progress');
  const done = new Set();
  const questionTopic = byId('question-topic');
  const questionText = byId('question-text');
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

  const topics = {
    general: 'Есть вопрос перед визитом в клинику.',
    preparation: 'Подскажите, как лучше подготовить питомца к приёму.',
    timing: 'Подскажите, когда можно подойти с питомцем на приём.'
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
    const chat = block.querySelector('a');
    const caption = chat.querySelector('span');
    const notice = block.querySelector('.notice');
    let manual = false;

    function selectText() {
      manual = true;
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      caption.textContent = 'Открыть Instagram';
      notice.textContent = 'Скопируйте выделенный текст вручную, затем откройте Instagram и вставьте его в сообщения.';
    }

    chat.addEventListener('click', event => {
      if (manual || !preview.textContent) return;
      event.preventDefault();
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        selectText();
        return;
      }
      navigator.clipboard.writeText(preview.textContent).then(() => {
        notice.textContent = 'Текст скопирован. Вставьте его в сообщения Instagram и отправьте.';
        window.location.assign(chat.href);
      }, selectText);
    });

    return (message, hint) => {
      manual = false;
      preview.textContent = message;
      preview.hidden = !message;
      caption.textContent = message ? 'Скопировать и открыть Instagram' : 'Спросить в Instagram';
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat');
  const questionChat = prepareChat('question-chat');

  function updateVisit() {
    const details = pet.value.trim();
    const summary = details ? '\nМой питомец — ' + details + '.' : '';
    visitChat('Здравствуйте! ' + visits[reason.value].request + summary +
      '\nКогда можно прийти на приём?', 'Вставьте текст в сообщения Instagram. Перед отправкой можно добавить подробности.');
  }

  function updateQuestion() {
    questionText.disabled = photo.checked;
    const base = 'Здравствуйте! ' + topics[questionTopic.value];
    if (photo.checked) {
      questionChat(base + '\nПриложу фото в чате.',
        'Вставьте текст в сообщения Instagram и прикрепите фотографию.');
    } else if (questionText.value.trim()) {
      questionChat(base + '\n' + questionText.value.trim(),
        'Вставьте текст в сообщения Instagram и отправьте его в клинику.');
    } else {
      questionChat(base,
        'Для уточнения напишите свой вопрос или отметьте вариант с фото.');
    }
  }

  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);
  questionTopic.addEventListener('change', updateQuestion);
  questionText.addEventListener('input', updateQuestion);
  photo.addEventListener('change', updateQuestion);
  showTasks();
  updateVisit();
  updateQuestion();
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();

document.querySelectorAll("[data-copy-contact]").forEach(link => {
  link.addEventListener("click", () => {
    const text = "Здравствуйте! Хочу записаться в клинику.";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  });
});
