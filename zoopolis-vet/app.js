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
    const notice = block.querySelector('.notice');
    const links = [...block.querySelectorAll('[data-channel]')];
    const idle = links.map(link => link.querySelector('span').textContent);
    let manual = false;

    function selectText(chat) {
      manual = true;
      const range = document.createRange();
      range.selectNodeContents(preview);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      chat.querySelector('span').textContent = 'Открыть ' + chat.dataset.channel;
      notice.textContent = 'Скопируйте выделенный текст вручную, затем откройте ' + chat.dataset.channel + ' и вставьте его в чат.';
    }

    links.forEach(chat => {
      // WhatsApp принимает текст в ссылке, остальным каналам нужен буфер обмена.
      if (chat.dataset.channel === 'WhatsApp') return;
      chat.addEventListener('click', event => {
        if (manual || !preview.textContent) return;
        event.preventDefault();
        if (!navigator.clipboard || !navigator.clipboard.writeText) {
          selectText(chat);
          return;
        }
        navigator.clipboard.writeText(preview.textContent).then(() => {
          notice.textContent = 'Текст скопирован. Вставьте его в чат и отправьте.';
          window.location.assign(chat.href);
        }, () => selectText(chat));
      });
    });

    return (message, hint) => {
      manual = false;
      preview.textContent = message;
      preview.hidden = !message;
      links.forEach((chat, index) => {
        const name = chat.dataset.channel;
        const whatsapp = name === 'WhatsApp';
        if (whatsapp) {
          const base = chat.getAttribute('href').split('?')[0];
          chat.setAttribute('href', message ? base + '?text=' + encodeURIComponent(message) : base);
        }
        chat.querySelector('span').textContent = !message ? idle[index]
          : whatsapp ? 'Открыть WhatsApp с текстом' : 'Скопировать и открыть ' + name;
      });
      notice.textContent = hint;
    };
  }

  const visitChat = prepareChat('visit-chat');
  const medicineChat = prepareChat('medicine-chat');

  function updateVisit() {
    const details = pet.value.trim();
    const summary = details ? '\nМой питомец — ' + details + '.' : '';
    visitChat('Здравствуйте! ' + visits[reason.value].request + summary +
      '\nКогда можно прийти на приём?', 'В WhatsApp текст подставится сам, в Telegram и Instagram вставьте его из буфера.');
  }

  function updateMedicine() {
    medicine.disabled = strength.disabled = photo.checked;
    if (photo.checked) {
      medicineChat('Здравствуйте! Подскажите, пожалуйста, есть ли в зоомагазине товар с фото?',
        'Отправьте этот текст в чат и прикрепите фотографию товара.');
    } else if (medicine.value.trim()) {
      const description = [medicine.value.trim(), strength.value.trim()].filter(Boolean).join(', ');
      medicineChat('Здравствуйте! Подскажите, пожалуйста, есть ли в зоомагазине ' + description + '?',
        'В WhatsApp текст подставится сам, в Telegram и Instagram вставьте его из буфера.');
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
