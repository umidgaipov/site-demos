(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const dialog = byId('message');
  if (typeof dialog.showModal !== 'function') return;

  const topic = byId('topic');
  const preferences = byId('preferences');
  const draft = byId('draft');
  const status = byId('status');
  const manual = byId('manual');
  const instagram = byId('send-ig');
  const questions = {
    doctor: 'Не знаю, к какому врачу записаться. Поможете выбрать специалиста?',
    prepare: 'Подскажите, пожалуйста, как подготовиться к приёму и что взять с собой?',
    price: 'Подскажите, пожалуйста, сколько стоит приём и что входит в стоимость?'
  };
  manual.href = byId('instagram').href;

  function visitRequest() {
    const time = preferences.querySelector('input:checked').value;
    const wish = time ? ` Мне удобно ${time}.` : '';
    const prep = byId('prep').checked ? ' Нужно ли подготовиться к приёму?' : '';
    return `Хочу записаться на приём.${wish} Подскажите, пожалуйста, какие даты и время свободны?${prep}`;
  }

  function updateDraft() {
    const visit = topic.value === 'visit';
    preferences.hidden = !visit;
    draft.value = 'Здравствуйте! ' + (visit ? visitRequest() : questions[topic.value]);
    const encoded = encodeURIComponent(draft.value);
    byId('send-tg').href = byId('telegram').href + '?text=' + encoded;
    byId('send-wa').href = byId('whatsapp').href + '?text=' + encoded;
    manual.hidden = true;
    status.textContent = '';
  }

  for (const link of document.querySelectorAll('[data-intent]')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      topic.value = link.dataset.intent;
      updateDraft();
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }

  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  topic.addEventListener('change', updateDraft);
  preferences.addEventListener('change', updateDraft);

  async function copyDraft(openProfile) {
    const text = draft.value;
    manual.hidden = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (!dialog.open || draft.value !== text) return;
      draft.focus();
      draft.select();
      status.textContent = 'Не удалось скопировать автоматически. Скопируйте выделенный текст вручную.';
      manual.hidden = !openProfile;
      status.scrollIntoView({ block: 'nearest' });
      if (openProfile) manual.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (!dialog.open || draft.value !== text) return;
    status.textContent = openProfile ? 'Текст скопирован. Вставьте его в сообщение в Instagram.' : 'Сообщение скопировано.';
    if (openProfile) window.location.assign(manual.href);
    else status.scrollIntoView({ block: 'nearest' });
  }

  byId('copy').addEventListener('click', () => copyDraft(false));
  instagram.addEventListener('click', () => copyDraft(true));
})();
