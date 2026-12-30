'use strict';

const channels = document.querySelector('.channels');
document.addEventListener('click', event => {
  if (!channels.contains(event.target) || event.target.closest('a')) channels.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && channels.open) {
    channels.open = false;
    channels.querySelector('summary').focus();
  }
});
channels.addEventListener('focusout', event => {
  if (event.relatedTarget && !channels.contains(event.relatedTarget)) channels.open = false;
});

const options = document.querySelector('#options');
const form = document.querySelector('#custom');
const input = form.querySelector('input');
const hint = document.querySelector('#hint');
const topics = document.querySelector('fieldset');
const message = document.querySelector('#message');
const feedback = document.querySelector('#feedback');
const metaDesc = document.querySelector('meta[name="description"]');

const copy = {
  uz: {
    title: 'Iac — Toshkentdagi allergiya markazi',
    desc: "Sizni nima bezovta qilayotganini belgilang va Toshkentdagi Iac klinikasidan shu holat bilan murojaat qilish mumkinmi, qabul narxi va tayyorgarlikni aniqlashtiring.",
    hint: "Qisqa yozing, shaxsiy ma'lumotlarsiz.",
    feedback: "Qayerga yozishni tanlang. Matn nusxalanadi, yuborishdan oldin uni chatga joylashingiz mumkin.",
    empty: "Nima bezovta qilayotganini yozing.",
    remove: name => "Ro'yxatdan olib tashlash — " + name,
    added: label => "Savol qo'shildi. Uni olib tashlash uchun «" + label + "» belgisini olib tashlang.",
    copied: "Nusxalandi. Matnni chatga joylang va yuborishdan oldin tekshiring.",
    retry: "Matn nusxalandi. Uni ochish uchun kerakli messenjerni yana bosing.",
    manual: "Belgilangan matnni qo'lda nusxalang, so'ng Telegram yoki Instagram'ni bosing.",
    greeting: 'Assalomu alaykum!',
    one: "Iltimos, shu shikoyat bilan sizga murojaat qilish mumkinmi?",
    many: "Iltimos, shu shikoyatlar bilan sizga murojaat qilish mumkinmi?",
    book: "Iltimos, qabulga yozilish mumkinmi?",
    details: list => list + " haqida aniqlashtirmoqchiman.",
    interests: {
      cost: 'narx',
      prep: 'tayyorgarlik',
      address: 'aniq manzil',
      hours: 'qabul vaqti'
    },
    questions: {
      visit: ['Qabulga yozilish', "Oldindan yozilish kerakmi va qachon kelish mumkin?"],
      prep: ["O'zim bilan nima olish kerak", "O'zim bilan nima olish kerak va oldingi tahlil hamda xulosalar kerak bo'ladimi?"],
      child: ['Bola qabuli', "Bolani qabulga yozdirish mumkinmi va qaysi yoshdan?"]
    }
  },
  ru: {
    title: 'Iac — аллергоцентр в Ташкенте',
    desc: 'Отметьте, что беспокоит, и уточните в клинике Iac в Ташкенте, можно ли обратиться с этим, сколько стоит приём и как подготовиться.',
    hint: 'Напишите коротко, без личных данных.',
    feedback: 'Выберите, куда написать. Текст скопируется, и вы сможете вставить его в чат перед отправкой.',
    empty: 'Напишите, что вас беспокоит.',
    remove: name => 'Убрать из списка — ' + name,
    added: label => 'Вопрос добавлен. Чтобы убрать его, снимите отметку «' + label + '».',
    copied: 'Скопировано. Вставьте текст в чат и проверьте его перед отправкой.',
    retry: 'Текст скопирован. Нажмите на нужный мессенджер ещё раз, чтобы открыть его.',
    manual: 'Скопируйте выделенный текст вручную, затем нажмите Telegram или Instagram.',
    greeting: 'Здравствуйте!',
    one: 'Подскажите, пожалуйста, можно ли обратиться к вам с такой жалобой?',
    many: 'Подскажите, пожалуйста, можно ли обратиться к вам с такими жалобами?',
    book: 'Подскажите, пожалуйста, можно ли записаться к вам на приём?',
    details: list => 'Хочу уточнить ' + list + '.',
    interests: {
      cost: 'стоимость',
      prep: 'правила подготовки',
      address: 'точный адрес',
      hours: 'время приёма'
    },
    questions: {
      visit: ['Запись на приём', 'Нужна ли запись заранее и когда можно приехать?'],
      prep: ['Что взять с собой', 'Что взять с собой и пригодятся ли прошлые анализы и заключения?'],
      child: ['Приём ребёнка', 'Можно ли записать на приём ребёнка и с какого возраста?']
    }
  }
};

document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
  el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
});
document.querySelectorAll('[data-ru-aria]').forEach(el => {
  el.dataset.uzAria = el.getAttribute('aria-label') || '';
});
document.querySelectorAll('[data-ru-alt]').forEach(el => {
  el.dataset.uzAlt = el.getAttribute('alt') || '';
});

let currentLang = 'uz';
let manual = false;
let copying = false;
let revision = 0;

function t() {
  return copy[currentLang];
}

function render() {
  const dict = t();
  const names = Array.from(options.querySelectorAll('[aria-pressed="true"]'), item => item.textContent);
  const interests = Array.from(topics.querySelectorAll('input:checked:not([data-extra])'), item => dict.interests[item.value]).filter(Boolean);
  const extra = Array.from(topics.querySelectorAll('[data-extra]:checked'), item => dict.questions[item.value][1]);
  const request = names.length
    ? (names.length === 1 ? dict.one : dict.many) +
      '\n' + names.map(name => '• ' + name).join('\n')
    : dict.book;
  const list = new Intl.ListFormat(currentLang === 'ru' ? 'ru' : 'uz', { type: 'conjunction' });
  const details = interests.length ? dict.details(list.format(interests)) : '';
  message.textContent = [dict.greeting, request, [details, ...extra].filter(Boolean).join(' ')].filter(Boolean).join('\n\n');
  message.scrollTop = 0;
  feedback.textContent = dict.feedback;
  hint.textContent = dict.hint;
  manual = false;
  revision++;
}

options.addEventListener('click', event => {
  const item = event.target.closest('button');
  if (!item) return;
  if (item.hasAttribute('data-custom')) {
    item.remove();
    input.focus({ preventScroll: true });
  } else {
    item.setAttribute('aria-pressed', String(item.getAttribute('aria-pressed') !== 'true'));
  }
  render();
});

function addName() {
  const name = input.value.trim().replace(/\s+/g, ' ');
  if (!name) {
    input.value = '';
    hint.textContent = t().empty;
    input.focus();
    return false;
  }
  let item = Array.from(options.children).find(button =>
    button.textContent.localeCompare(name, currentLang === 'ru' ? 'ru' : 'uz', { sensitivity: 'accent' }) === 0
  );
  if (!item) {
    item = document.createElement('button');
    item.type = 'button';
    item.dataset.custom = '';
    item.textContent = name;
    item.setAttribute('aria-label', t().remove(name));
    options.append(item);
  }
  item.setAttribute('aria-pressed', 'true');
  input.value = '';
  render();
  return true;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (addName()) input.focus({ preventScroll: true });
});
topics.addEventListener('change', render);

document.querySelectorAll('[data-question]').forEach(link => {
  link.addEventListener('click', () => {
    const key = link.dataset.question;
    let checkbox = topics.querySelector('[value="' + key + '"]');
    if (!checkbox) {
      const label = document.createElement('label');
      checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.value = key;
      checkbox.dataset.extra = '';
      const text = document.createElement('span');
      text.dataset.extraLabel = key;
      text.textContent = t().questions[key][0];
      label.append(checkbox, text);
      topics.append(label);
    }
    checkbox.checked = true;
    render();
    hint.textContent = t().added(t().questions[key][0]);
  });
});

document.querySelector('#clear').addEventListener('click', () => {
  options.querySelectorAll('[data-custom]').forEach(item => item.remove());
  options.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', 'false'));
  topics.querySelectorAll('[data-extra]').forEach(item => item.parentElement.remove());
  topics.querySelectorAll('input').forEach(item => { item.checked = item.defaultChecked; });
  input.value = '';
  render();
});

function selectMessage() {
  message.focus({ preventScroll: true });
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(message);
  selection.removeAllRanges();
  selection.addRange(range);
}

async function copyDraft(event) {
  const link = event.currentTarget.closest('a');
  if (link && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
  if (manual && link && !input.value.trim()) return;
  event.preventDefault();
  if (copying) return;
  if (input.value.trim()) addName();
  const version = revision;
  copying = true;
  try {
    try {
      await navigator.clipboard.writeText(message.textContent);
    } catch {
      if (version !== revision) return;
      selectMessage();
      if (!document.execCommand?.('copy')) throw new Error('Clipboard unavailable');
      window.getSelection().removeAllRanges();
    }
    if (version !== revision) return;
    manual = false;
    feedback.textContent = t().copied;
    if (link) {
      const tab = window.open('about:blank', '_blank');
      if (tab) {
        tab.opener = null;
        tab.location.replace(link.href);
      } else {
        manual = true;
        feedback.textContent = t().retry;
      }
    }
  } catch {
    if (version !== revision) return;
    manual = true;
    selectMessage();
    feedback.textContent = t().manual;
  } finally {
    copying = false;
  }
}
document.querySelector('#copy-text').addEventListener('click', copyDraft);
document.querySelectorAll('.send a').forEach(link => link.addEventListener('click', copyDraft));

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = t().title;
  if (metaDesc) metaDesc.content = t().desc;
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
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });
  options.querySelectorAll('[data-custom]').forEach(item => {
    item.setAttribute('aria-label', t().remove(item.textContent));
  });
  topics.querySelectorAll('[data-extra-label]').forEach(el => {
    el.textContent = t().questions[el.dataset.extraLabel][0];
  });
  render();
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

setLang('uz');

const wave = document.querySelector('#wave');
const pen = wave.getContext('2d');
function drawWave() {
  const { width, height } = wave.getBoundingClientRect();
  if (!width || !height) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  wave.width = Math.round(width * scale);
  wave.height = Math.round(height * scale);
  pen.scale(scale, scale);
  const step = width < 560 ? 5 : 7;
  const rows = Math.floor(height / 8);
  const gradient = pen.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, 'rgba(93, 66, 217, 0)');
  gradient.addColorStop(.4, 'rgba(95, 73, 220, .65)');
  gradient.addColorStop(.72, 'rgba(73, 53, 190, .87)');
  gradient.addColorStop(1, 'rgba(111, 76, 228, .65)');
  pen.fillStyle = gradient;
  for (let row = 0; row < rows; row++) {
    const t = row / rows;
    pen.globalAlpha = .95 - .55 * t;
    pen.beginPath();
    for (let x = 0; x <= width; x += step) {
      const u = x / width;
      const y = height * (.83 + .42 * t - .48 * u + .23 * Math.sin(8.3 * u - 2.9 * t - .55));
      const radius = (1.5 - .67 * t) * step / 7;
      pen.moveTo(x + radius, y);
      pen.arc(x, y, radius, 0, 2 * Math.PI);
    }
    pen.fill();
  }
}
if (pen) {
  drawWave();
  if ('ResizeObserver' in window) new ResizeObserver(drawWave).observe(wave);
  else window.addEventListener('resize', drawWave);
}
