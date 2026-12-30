const studio = document.querySelector('#studio');
const colour = document.querySelector('#colour');
const motif = document.querySelector('#motif');
const thread = document.querySelector('.thread');
const dialog = document.querySelector('dialog');
const product = document.querySelector('#product');
const seats = document.querySelector('#seats');
const car = document.querySelector('#car');
const message = document.querySelector('#message');
const hint = document.querySelector('.hint');
const send = document.querySelector('#send');

let currentLang = 'uz';
let copyState = 'idle'; // 'idle' | 'copied' | 'failed'

const PAGE_META = {
  uz: {
    title: 'Keep Nakidka — Toshkentda avtochexollar va nakidkalar',
    description: "Avto-o'rindiq eskizida rang va chokni sinab ko'ring. Toshkentdagi Keep Nakidka bilan avtomobilingiz uchun chexol va nakidkalarni muhokama qiling."
  },
  ru: {
    title: 'Keep Nakidka — авточехлы и накидки в Ташкенте',
    description: 'Примерьте цвет и строчку на эскизе автокресла. Обсудите чехлы и накидки для своей машины с Keep Nakidka в Ташкенте.'
  }
};

const HINTS = {
  uz: {
    idle: 'Matnni @keep_nakidka shaxsiy xabarlariga joylang va yuboring.',
    copied: 'Matn nusxalandi. Uni @keep_nakidka bilan yozishmaga joylang.',
    failed: "Avtomatik nusxalab bo'lmadi. Yuqoridagi matnni qo'lda nusxalab, yozishmaga joylang."
  },
  ru: {
    idle: 'Вставьте текст в личные сообщения @keep_nakidka и отправьте его.',
    copied: 'Текст скопирован. Вставьте его в переписку с @keep_nakidka.',
    failed: 'Не удалось скопировать автоматически. Скопируйте текст выше вручную и вставьте его в переписку.'
  }
};

function cacheUzTexts() {
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.dataset.uz = el.textContent;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.dataset.uzHtml = el.innerHTML;
  });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
    el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.dataset.uzAria = el.getAttribute('aria-label') || '';
  });
  document.querySelectorAll('[data-ru-title]').forEach(el => {
    el.dataset.uzTitle = el.getAttribute('title') || '';
  });
}

function renderSample() {
  const tone = studio.querySelector('[name="tone"]:checked');
  const pattern = studio.querySelector('[name="pattern"]:checked');
  studio.dataset.tone = tone.value;
  studio.dataset.pattern = pattern.value;
  colour.value = tone.getAttribute('aria-label');
  motif.value = pattern.getAttribute('aria-label');
  const contrast = thread.getAttribute('aria-pressed') === 'true';
  studio.classList.toggle('tonal', !contrast);
  if (currentLang === 'ru') {
    const sample = `${colour.value}, ${motif.value.toLowerCase()}, нить ${contrast ? 'контрастная' : 'в тон'}`;
    studio.querySelector('.chair').setAttribute('aria-label', 'Эскиз автокресла. ' + sample);
  } else {
    const sample = `${colour.value}, chok: ${motif.value.toLowerCase()}, ip: ${contrast ? 'kontrast' : 'rangiga mos'}`;
    studio.querySelector('.chair').setAttribute('aria-label', "Avto-o'rindiq eskizi. " + sample);
  }
}

function updateHint() {
  hint.textContent = HINTS[currentLang][copyState];
}

function compose() {
  const vehicle = car.value.trim();
  const tonal = studio.classList.contains('tonal');
  const selectedSeat = seats.options[seats.selectedIndex].textContent;
  const selectedProd = product.options[product.selectedIndex].textContent;
  copyState = 'idle';

  if (currentLang === 'ru') {
    const item = product.value === 'help'
      ? 'Помогите выбрать между чехлом и накидкой.'
      : `Интересует ${selectedProd.toLowerCase()}.`;
    const model = vehicle ? ` Автомобиль — ${vehicle}.` : '';
    const threadName = tonal ? 'в тон' : 'контрастная';
    message.value = [
      `Здравствуйте! ${item}${model}`,
      `Сиденья — ${selectedSeat.toLowerCase()}. Цвет «${colour.value}», строчка — ${motif.value.toLowerCase()}, нить ${threadName}.`,
      'Есть ли у вас похожий вариант и сколько он будет стоить?'
    ].join('\n');
  } else {
    const item = product.value === 'help'
      ? "Chexol va nakidka o'rtasida tanlashda yordam bering."
      : `${selectedProd} bo'yicha ma'lumot kerak edi.`;
    const model = vehicle ? ` Avtomobil — ${vehicle}.` : '';
    const threadName = tonal ? 'rangiga mos' : 'kontrast';
    message.value = [
      `Assalomu alaykum! ${item}${model}`,
      `O'rindiqlar — ${selectedSeat.toLowerCase()}. Rang: ${colour.value}, chok: ${motif.value.toLowerCase()}, ip: ${threadName}.`,
      "Shunga o'xshash variant bormi va narxi qancha bo'ladi?"
    ].join('\n');
  }
  updateHint();
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  const meta = PAGE_META[currentLang];
  document.title = meta.title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', meta.description);

  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
    el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-ru-title]').forEach(el => {
    el.setAttribute('title', currentLang === 'ru' ? el.dataset.ruTitle : el.dataset.uzTitle);
  });

  renderSample();
  const prevState = copyState;
  compose();
  copyState = prevState;
  updateHint();
}

cacheUzTexts();
document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

studio.addEventListener('change', () => {
  renderSample();
  if (dialog.open) compose();
});
thread.addEventListener('click', () => {
  thread.setAttribute('aria-pressed', String(thread.getAttribute('aria-pressed') !== 'true'));
  renderSample();
  if (dialog.open) compose();
});
renderSample();
compose();

document.querySelectorAll('[data-order]').forEach(button => {
  button.addEventListener('click', () => {
    product.value = button.dataset.order;
    compose();
    dialog.showModal();
  });
});
dialog.addEventListener('input', compose);
dialog.addEventListener('change', compose);
dialog.querySelector('.close').addEventListener('click', () => dialog.close());

function copySelection() {
  message.focus();
  message.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  }
}

// Keep navigation in the original click so the profile can open on mobile.
send.addEventListener('click', async () => {
  const draft = message.value;
  let copied;
  try {
    await navigator.clipboard.writeText(draft);
    copied = true;
  } catch {
    if (!dialog.open || draft !== message.value) return;
    copied = copySelection();
  }
  if (dialog.open && draft === message.value) {
    copyState = copied ? 'copied' : 'failed';
    updateHint();
  }
});
