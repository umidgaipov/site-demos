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

function renderSample() {
  const tone = studio.querySelector('[name="tone"]:checked');
  const pattern = studio.querySelector('[name="pattern"]:checked');
  studio.dataset.tone = tone.value;
  studio.dataset.pattern = pattern.value;
  colour.value = tone.getAttribute('aria-label');
  motif.value = pattern.getAttribute('aria-label');
  const contrast = thread.getAttribute('aria-pressed') === 'true';
  studio.classList.toggle('tonal', !contrast);
  const sample = `${colour.value}, ${motif.value.toLowerCase()}, нить ${contrast ? 'контрастная' : 'в тон'}`;
  studio.querySelector('.chair').setAttribute('aria-label', 'Эскиз автокресла. ' + sample);
}

function compose() {
  const item = product.value === 'Помогите выбрать'
    ? 'Помогите выбрать между чехлом и накидкой.'
    : `Интересует ${product.value.toLowerCase()}.`;
  const vehicle = car.value.trim();
  const model = vehicle ? ` Автомобиль — ${vehicle}.` : '';
  const threadName = studio.classList.contains('tonal') ? 'в тон' : 'контрастная';
  message.value = [
    `Здравствуйте! ${item}${model}`,
    `Сиденья — ${seats.value.toLowerCase()}. Цвет «${colour.value}», строчка — ${motif.value.toLowerCase()}, нить ${threadName}.`,
    'Есть ли у вас похожий вариант и сколько он будет стоить?'
  ].join('\n');
  hint.textContent = 'Вставьте текст в личные сообщения @keep_nakidka и отправьте его.';
}

studio.addEventListener('change', renderSample);
thread.addEventListener('click', () => {
  thread.setAttribute('aria-pressed', String(thread.getAttribute('aria-pressed') !== 'true'));
  renderSample();
});
renderSample();

document.querySelectorAll('[data-order]').forEach(button => {
  button.addEventListener('click', () => {
    product.value = button.dataset.order;
    compose();
    dialog.showModal();
  });
});
dialog.addEventListener('input', compose);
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
    hint.textContent = copied
      ? 'Текст скопирован. Вставьте его в переписку с @keep_nakidka.'
      : 'Не удалось скопировать автоматически. Скопируйте текст выше вручную и вставьте его в переписку.';
  }
});
