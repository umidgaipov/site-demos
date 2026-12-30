(() => {
  'use strict';

  const find = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const dialog = find('#brief');
  const car = find('#car');
  const notes = find('#notes');
  const message = find('#message');
  const status = find('#status');
  const whatsapp = find('#whatsapp');
  const whatsappBase = whatsapp.href;
  const telegram = find('#telegram');
  const parts = all('.hotspots [data-part]');
  const options = all('article [data-option]');
  const selected = new Set();
  const wishes = new Set();

  // --- UZ / RU i18n ---
  let currentLang = 'uz';
  const metaDesc = find('meta[name="description"]');
  const titleUz = document.title;
  const titleRu = 'Wise tuning vs detailing — студия тюнинга в Ташкенте';
  const descUz = metaDesc ? metaDesc.content : '';
  const descRu = 'Отметьте на фото, что хотите изменить в автомобиле, и обсудите свой проект с Wise tuning vs detailing в Ташкенте.';

  const ruTextEls = all('[data-ru]');
  const ruHtmlEls = all('[data-ru-html]');
  const ruPhEls = all('[data-ru-placeholder]');
  const ruAriaEls = all('[data-ru-aria]');
  const ruAltEls = all('[data-ru-alt]');
  const langBtns = all('[data-set-lang]');

  ruTextEls.forEach(el => { el.dataset.uz = el.textContent; });
  ruHtmlEls.forEach(el => { el.dataset.uzHtml = el.innerHTML; });
  ruPhEls.forEach(el => { el.dataset.uzPlaceholder = el.placeholder; });
  ruAriaEls.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
  ruAltEls.forEach(el => { el.dataset.uzAlt = el.alt; });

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
    remove.removeAttribute('data-ru');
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

  function updateMessage() {
    const isRu = currentLang === 'ru';
    const lines = [isRu ? 'Здравствуйте, Wise tuning vs detailing!' : 'Assalomu alaykum, Wise tuning vs detailing!'];
    if (car.value.trim()) lines.push((isRu ? 'Автомобиль — ' : 'Avtomobil — ') + car.value.trim() + '.');
    const active = parts.filter(part => hasPart(part.dataset.part));
    if (active.length) {
      lines.push(isRu ? 'Хочу обсудить доработки.' : "O'zgartirishlarni muhokama qilmoqchiman.");
      active.forEach(part => {
        const details = options
          .filter(option => option.dataset.option === part.dataset.part && wishes.has(option))
          .map(option => option.textContent.toLowerCase());
        lines.push('• ' + part.textContent + (details.length ? ' — ' + details.join(', ') : ''));
      });
    } else if (!notes.value.trim()) {
      lines.push(isRu ? 'Хочу обсудить варианты тюнинга для своей машины.' : 'Avtomobilim uchun tyuning variantlarini muhokama qilmoqchiman.');
    }
    if (notes.value.trim()) lines.push(notes.value.trim());
    lines.push(isRu ? 'Подскажите, что можно сделать и сколько это будет стоить?' : "Nimalar qilish mumkinligi va narxi qancha bo'lishini ayta olasizmi?");
    message.value = lines.join('\n');
    whatsapp.href = whatsappBase + '?text=' + encodeURIComponent(message.value);
    status.textContent = '';
  }

  function render() {
    const isRu = currentLang === 'ru';
    controls.forEach(button => {
      button.setAttribute('aria-pressed', String(hasPart(button.dataset.part)));
    });
    guides.forEach(guide => guide.classList.toggle('active', hasPart(guide.dataset.guide)));
    options.forEach((option, index) => {
      option.setAttribute('aria-pressed', String(wishes.has(option)));
      removers[index].textContent = option.textContent;
      removers[index].setAttribute(
        'aria-label',
        isRu ? 'Убрать пожелание «' + option.textContent + '»' : '«' + option.textContent + '» istagini olib tashlash'
      );
      removers[index].hidden = !wishes.has(option);
    });
    extras.hidden = !wishes.size;
    const labels = parts.filter(part => hasPart(part.dataset.part)).map(part => part.textContent);
    const promptText = isRu ? summary.dataset.ru : summary.dataset.uz;
    summary.textContent = labels.join(' · ') || promptText;
    updateMessage();
  }

  function setLang(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'uz';
    const isRu = currentLang === 'ru';
    document.documentElement.lang = currentLang;
    document.title = isRu ? titleRu : titleUz;
    if (metaDesc) metaDesc.setAttribute('content', isRu ? descRu : descUz);
    langBtns.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang)));
    ruTextEls.forEach(el => { el.textContent = isRu ? el.dataset.ru : el.dataset.uz; });
    ruHtmlEls.forEach(el => { el.innerHTML = isRu ? el.dataset.ruHtml : el.dataset.uzHtml; });
    ruPhEls.forEach(el => { el.placeholder = isRu ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder; });
    ruAriaEls.forEach(el => { el.setAttribute('aria-label', isRu ? el.dataset.ruAria : el.dataset.uzAria); });
    ruAltEls.forEach(el => { el.alt = isRu ? el.dataset.ruAlt : el.dataset.uzAlt; });
    render();
  }

  langBtns.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.setLang)));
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
    const isRu = currentLang === 'ru';
    status.textContent = copied
      ? (isRu ? 'Текст скопирован. Вставьте его в переписку.' : 'Matn nusxalandi. Uni yozishmaga joylang.')
      : (isRu ? 'Выделили текст заявки. Скопируйте его вручную и вставьте в переписку.' : "Ariza matni belgilandi. Uni qo'lda nusxalab, yozishmaga joylang.");
  }

  find('#copy-text').addEventListener('click', copyMessage);
  all('a[href*="t.me/"]').forEach(link => link.addEventListener('click', copyMessage));
  setLang('uz');
})();
