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

  function copyAndOpen(link, getText, notice, onFail) {
    let manual = false;
    link.addEventListener('click', event => {
      const text = getText();
      if (manual || !text) return;
      event.preventDefault();
      const fail = () => {
        manual = true;
        onFail(link.dataset.copy);
      };
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        fail();
        return;
      }
      navigator.clipboard.writeText(text).then(() => {
        notice.textContent = 'Текст скопирован. Вставьте его в сообщение клинике.';
        window.location.assign(link.href);
      }, fail);
    });
    return () => { manual = false; };
  }

  function prepareChat(id) {
    const block = byId(id);
    const preview = block.querySelector('.preview');
    const whatsapp = block.querySelector('[data-whatsapp]');
    const base = whatsapp.getAttribute('href');
    const notice = block.querySelector('.notice');

    function selectText(channel) {
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      notice.textContent = 'Скопируйте выделенный текст вручную, затем ещё раз нажмите «' + channel + '».';
    }

    const resets = [...block.querySelectorAll('[data-copy]')]
      .map(link => copyAndOpen(link, () => preview.textContent, notice, selectText));

    return (message, hint) => {
      resets.forEach(reset => reset());
      preview.textContent = message;
      preview.hidden = !message;
      whatsapp.href = message ? base + '?text=' + encodeURIComponent(message) : base;
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat');
  const askChat = prepareChat('ask-chat');
  const contactNotice = document.querySelector('.details .notice');
  const visitPreview = byId('visit-chat').querySelector('.preview');

  document.querySelectorAll('.contact[data-copy]').forEach(link => {
    copyAndOpen(link, () => visitPreview.textContent, contactNotice, channel => {
      contactNotice.textContent = 'Не удалось скопировать текст. Нажмите «' + channel + '» ещё раз, чтобы перейти.';
    });
  });

  function updateVisit() {
    const details = pet.value.trim();
    const summary = details ? '\nМой питомец — ' + details + '.' : '';
    visitChat('Здравствуйте! ' + visits[reason.value].request + summary +
      '\nКогда можно прийти на приём?',
      'В WhatsApp текст подставится сам, для Instagram и Telegram-канала он скопируется. Перед отправкой можно добавить подробности.');
  }

  function updateAsk() {
    ask.disabled = photo.checked;
    const details = about.value.trim();
    const summary = details ? '\nМой питомец — ' + details + '.' : '';
    if (photo.checked) {
      askChat('Здравствуйте! Хочу задать вопрос о питомце и показать его на фото.' + summary,
        'Отправьте сообщение клинике и прикрепите фотографию.');
    } else if (ask.value.trim()) {
      askChat('Здравствуйте! У меня вопрос: ' + ask.value.trim() + summary,
        'В WhatsApp вопрос подставится сам, для Instagram и Telegram-канала он скопируется.');
    } else {
      askChat('', 'Для готового сообщения напишите вопрос или выберите вариант с фото.');
    }
  }

  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);
  ask.addEventListener('input', updateAsk);
  about.addEventListener('input', updateAsk);
  photo.addEventListener('change', updateAsk);
  showTasks();
  updateVisit();
  updateAsk();
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();
