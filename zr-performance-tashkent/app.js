(() => {
  'use strict';

  const find = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const dialog = find('#brief');
  const car = find('#car');
  const notes = find('#notes');
  const message = find('#message');
  const status = find('#status');
  const parts = all('.hotspots [data-part]');
  const options = all('article [data-option]');
  const selected = new Set();
  const wishes = new Set();

  // A wish selects its section implicitly. A separate manual selection survives removal of the wish.
  const hasPart = key => selected.has(key) || options.some(option =>
    option.dataset.option === key && wishes.has(option)
  );

  function togglePart(key) {
    if (hasPart(key)) {
      selected.delete(key);
      options.forEach(option => {
        if (option.dataset.option === key) wishes.delete(option);
      });
    } else {
      selected.add(key);
    }
    render();
  }

  const extras = find('#extras');
  const removers = options.map(option => {
    const remove = option.cloneNode(true);
    remove.setAttribute('aria-label', 'Убрать пожелание «' + option.textContent + '»');
    remove.removeAttribute('aria-pressed');
    remove.hidden = true;
    extras.append(remove);

    option.addEventListener('click', () => {
      if (wishes.has(option)) wishes.delete(option);
      else wishes.add(option);
      render();
    });
    remove.addEventListener('click', () => {
      wishes.delete(option);
      render();
      const next = removers.find(button => !button.hidden);
      (next || car).focus();
    });
    return remove;
  });

  const controls = all('[data-part]');
  const guides = all('[data-guide]');
  const summary = find('#selection');
  const prompt = summary.textContent;

  function updateMessage() {
    const lines = ['Здравствуйте, Zr Performance!'];
    if (car.value.trim()) lines.push('Автомобиль — ' + car.value.trim() + '.');
    const active = parts.filter(part => hasPart(part.dataset.part));
    if (active.length) {
      lines.push('Хочу обсудить доработки.');
      active.forEach(part => {
        const details = options
          .filter(option => option.dataset.option === part.dataset.part && wishes.has(option))
          .map(option => option.textContent.toLowerCase());
        lines.push('• ' + part.textContent + (details.length ? ' — ' + details.join(', ') : ''));
      });
    } else if (!notes.value.trim()) {
      lines.push('Хочу обсудить варианты тюнинга для своей машины.');
    }
    if (notes.value.trim()) lines.push(notes.value.trim());
    lines.push('Подскажите, что можно сделать и сколько это будет стоить?');
    message.value = lines.join('\n');
    status.textContent = '';
  }

  function render() {
    controls.forEach(button => {
      button.setAttribute('aria-pressed', String(hasPart(button.dataset.part)));
    });
    guides.forEach(guide => guide.classList.toggle('active', hasPart(guide.dataset.guide)));
    options.forEach((option, index) => {
      option.setAttribute('aria-pressed', String(wishes.has(option)));
      removers[index].hidden = !wishes.has(option);
    });
    extras.hidden = !wishes.size;
    const labels = parts.filter(part => hasPart(part.dataset.part)).map(part => part.textContent);
    summary.textContent = labels.join(' · ') || prompt;
    updateMessage();
  }

  controls.forEach(button => button.addEventListener('click', () => togglePart(button.dataset.part)));
  [car, notes].forEach(field => field.addEventListener('input', updateMessage));
  all('[data-open]').forEach(button => {
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => {
      updateMessage();
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });
  find('#close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  async function copyMessage() {
    const text = message.value;
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      // Local files and privacy settings can block the async clipboard.
      if (message.value !== text || !dialog.open) return;
      message.focus();
      message.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
    }
    if (message.value !== text) return;
    status.textContent = copied
      ? 'Текст скопирован. Вставьте его в переписку.'
      : 'Выделили текст заявки. Скопируйте его вручную и вставьте в переписку.';
  }

  find('#copy-text').addEventListener('click', copyMessage);
  find('#instagram').addEventListener('click', copyMessage);
  render();
})();

document.querySelectorAll("[data-copy-contact]").forEach(link => {
  link.addEventListener("click", () => {
    const box = document.querySelector("#message");
    const text = ((box && box.value) || "").trim() || "Здравствуйте! Хочу обсудить проект.";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  });
});
