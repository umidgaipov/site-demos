(() => {
  const byId = id => document.getElementById(id);
  const reason = byId('reason');
  const pet = byId('pet');
  const list = byId('tasks');
  const meter = document.querySelector('.meter');
  const progress = meter.querySelector('progress');
  const done = new Set();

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
    const notice = block.querySelector('.notice');
    const links = {
      telegram: block.querySelector('[data-channel="telegram"]'),
      whatsapp: block.querySelector('[data-channel="whatsapp"]'),
      instagram: block.querySelector('[data-channel="instagram"]')
    };
    const whatsappBase = links.whatsapp.getAttribute('href');
    const labels = {
      telegram: 'Telegram',
      instagram: 'Instagram'
    };
    const manual = new Set();

    function selectText(channel) {
      manual.add(channel);
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      links[channel].querySelector('span').textContent = 'Открыть ' + labels[channel];
      notice.textContent = 'Скопируйте выделенный текст вручную, затем откройте ' +
        labels[channel] + ' и вставьте его в чат.';
    }

    ['telegram', 'instagram'].forEach(channel => {
      const link = links[channel];
      link.addEventListener('click', event => {
        if (manual.has(channel) || !preview.textContent) return;
        event.preventDefault();
        if (!navigator.clipboard || !navigator.clipboard.writeText) {
          selectText(channel);
          return;
        }
        navigator.clipboard.writeText(preview.textContent).then(() => {
          notice.textContent = 'Текст скопирован. Вставьте его в ' + labels[channel] + ' и отправьте.';
          window.location.assign(link.href);
        }, () => selectText(channel));
      });
    });

    return (message, hint) => {
      manual.clear();
      preview.textContent = message;
      preview.hidden = !message;
      links.telegram.querySelector('span').textContent = labels.telegram;
      links.instagram.querySelector('span').textContent = labels.instagram;
      links.whatsapp.href = message
        ? whatsappBase + '?text=' + encodeURIComponent(message)
        : whatsappBase;
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat');

  function updateVisit() {
    const details = pet.value.trim();
    const summary = details ? '\nМой питомец — ' + details + '.' : '';
    visitChat(
      'Здравствуйте! ' + visits[reason.value].request + summary + '\nКогда можно прийти на приём?',
      'В WhatsApp текст подставится сразу, для Telegram и Instagram скопируется при нажатии.'
    );
  }

  reason.addEventListener('change', () => {
    showTasks();
    updateVisit();
  });
  pet.addEventListener('input', updateVisit);
  showTasks();
  updateVisit();
  document.querySelectorAll('.fields').forEach(fields => { fields.hidden = false; });
  meter.hidden = false;
})();
