'use strict';

const langButtons = [...document.querySelectorAll('[data-set-lang]')];
const metaDesc = document.querySelector('meta[name="description"]');
const titleEl = document.querySelector('title');

const ruTextEls = [...document.querySelectorAll('[data-ru]')];
const ruPlaceholderEls = [...document.querySelectorAll('[data-ru-placeholder]')];
const ruAriaEls = [...document.querySelectorAll('[data-ru-aria]')];
const ruAltEls = [...document.querySelectorAll('[data-ru-alt]')];

ruTextEls.forEach(el => {
  if (el === metaDesc) el.dataset.uz = el.getAttribute('content') || '';
  else el.dataset.uz = el.textContent;
});
ruPlaceholderEls.forEach(el => { el.dataset.uzPlaceholder = el.getAttribute('placeholder') || ''; });
ruAriaEls.forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
ruAltEls.forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

let currentLang = 'uz';

const i18n = {
  uz: {
    askAmber: "Naqshli ramka haqida so'rash",
    askMetal: "Metall ramka haqida so'rash",
    frames: {
      round: 'dumaloq ramkalar',
      square: "to'rtburchak ramkalar",
      cat: "«mushuk ko'z» shaklidagi ramkalar",
      aviator: '«aviator» shaklidagi ramkalar',
      amber: "saytdagi suratdagi kabi kahrabo naqshli ramkalar",
      metal: "saytdagi suratdagi kabi ingichka metall ramkalar"
    },
    greeting: 'Assalomu alaykum!',
    glassesIntro: "Ko'zoynak tanlamoqchiman.",
    frameQuestion: name => `${name[0].toUpperCase() + name.slice(1)} bormi?`,
    rxYes: 'Menda retsept bor.',
    rxNo: "Retsept yo'q. Sizlarda ko'rish qobiliyatini tekshirtirsa bo'ladimi?",
    noParams: "Tanlashga nimalarni olib kelish kerak?",
    lensNamed: name => `«${name}» kontakt linzalari bormi, aytib bera olasizmi?`,
    lensGeneral: 'Kontakt linza tanlamoqchiman. Buning uchun nima kerak?',
    visitTime: t => `${t} kelish menga qulay. Shu vaqt mos keladimi?`,
    defaultStatus: "Messenjerni tanlasangiz, matn nusxalanadi. Uni salon bilan chatga joylashtirib yuboring.",
    openManual: ch => `${ch} profilini ochish ↗`,
    copyManual: "Matn belgilandi. Uni qo'lda nusxalang, keyin profilni ochib xabarni chatga joylashtiring.",
    copied: 'Matn nusxalandi. Uni salon bilan yozishmaga joylashtiring.'
  },
  ru: {
    askAmber: 'Спросить об узорчатой оправе',
    askMetal: 'Спросить о металлической оправе',
    frames: {
      round: 'круглые оправы',
      square: 'прямоугольные оправы',
      cat: 'оправы формы «кошачий глаз»',
      aviator: 'оправы формы «авиатор»',
      amber: 'оправы с янтарным узором, как на фото на сайте',
      metal: 'тонкие металлические оправы, как на фото на сайте'
    },
    greeting: 'Здравствуйте!',
    glassesIntro: 'Хочу подобрать очки.',
    frameQuestion: name => 'Есть ли у вас ' + name + '?',
    rxYes: 'У меня есть рецепт.',
    rxNo: 'Рецепта нет. Можно ли проверить зрение у вас?',
    noParams: 'Что взять с собой на подбор?',
    lensNamed: name => 'Подскажите, есть ли в наличии контактные линзы «' + name + '»?',
    lensGeneral: 'Хочу подобрать контактные линзы. Что нужно для подбора?',
    visitTime: t => 'Мне удобно прийти ' + t + '. Подойдёт ли это время?',
    defaultStatus: 'При выборе мессенджера текст скопируется. Вставьте его в чат с салоном и отправьте.',
    openManual: ch => 'Открыть ' + ch + ' ↗',
    copyManual: 'Текст выделен. Скопируйте его вручную, затем откройте профиль и вставьте сообщение в чат.',
    copied: 'Текст скопирован. Вставьте его в переписку с салоном.'
  }
};

const showcase = document.querySelector('.showcase');
const spots = showcase.querySelectorAll('.spot');
const detail = showcase.querySelector('.detail');
const inquiry = detail.querySelector('a');
const exitZoom = detail.querySelector('button');

function updateZoomLabel() {
  const z = showcase.dataset.zoom;
  if (!z) return;
  const t = i18n[currentLang];
  inquiry.querySelector('span').textContent = z === 'amber' ? t.askAmber : t.askMetal;
}

function showBoth() {
  const previous = showcase.dataset.zoom;
  delete showcase.dataset.zoom;
  detail.hidden = true;
  spots.forEach(spot => {
    spot.hidden = false;
    if (previous === spot.dataset.focus) spot.focus({ preventScroll: true });
  });
}

spots.forEach(spot => {
  spot.hidden = false;
  spot.addEventListener('click', () => {
    const f = spot.dataset.focus;
    showcase.dataset.zoom = f;
    inquiry.dataset.frame = f;
    updateZoomLabel();
    spots.forEach(point => { point.hidden = true; });
    detail.hidden = false;
    inquiry.focus({ preventScroll: true });
  });
});
exitZoom.addEventListener('click', showBoth);
showcase.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !detail.hidden) showBoth();
});

const sheet = document.querySelector('dialog');
const glasses = sheet.querySelector('#glasses');
const lensChoice = sheet.querySelector('#lenses-choice');
const frame = sheet.querySelector('#frame');
const prescription = sheet.querySelector('#prescription');
const product = sheet.querySelector('#product');
const time = sheet.querySelector('#visit-time');
const message = sheet.querySelector('#message');
const telegram = sheet.querySelector('#tg');
const profile = sheet.querySelector('.manual');
const instagram = sheet.querySelector('#ig');
const statusLine = sheet.querySelector('[role="status"]');
let copying = false;

function compose(isGlasses) {
  const t = i18n[currentLang];
  const parts = [t.greeting];
  if (isGlasses) {
    parts.push(t.glassesIntro);
    if (frame.value) parts.push(t.frameQuestion(t.frames[frame.value]));
    if (prescription.value === 'yes') parts.push(t.rxYes);
    if (prescription.value === 'no') parts.push(t.rxNo);
    if (!frame.value && !prescription.value) parts.push(t.noParams);
  } else {
    const name = product.value.trim();
    parts.push(name ? t.lensNamed(name) : t.lensGeneral);
  }
  if (time.value.trim()) parts.push(t.visitTime(time.value.trim()));
  return parts.join(' ');
}

function refresh() {
  const isGlasses = sheet.querySelector('[value="glasses"]').checked;
  glasses.hidden = !isGlasses;
  lensChoice.hidden = isGlasses;
  message.value = compose(isGlasses);
  profile.hidden = true;
  statusLine.textContent = i18n[currentLang].defaultStatus;
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;

  langButtons.forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });

  ruTextEls.forEach(el => {
    const val = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    if (el === metaDesc) el.setAttribute('content', val);
    else el.textContent = val;
  });
  if (titleEl) {
    document.title = currentLang === 'ru' ? titleEl.dataset.ru : titleEl.dataset.uz;
  }
  ruPlaceholderEls.forEach(el => {
    el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  ruAriaEls.forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  ruAltEls.forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });

  updateZoomLabel();
  refresh();
}

langButtons.forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

if (typeof sheet.showModal === 'function') {
  document.querySelectorAll('[data-request]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      sheet.querySelector('[value="' + link.dataset.request + '"]').checked = true;
      if (link.dataset.frame) frame.value = link.dataset.frame;
      refresh();
      sheet.showModal();
      sheet.scrollTop = 0;
    });
  });
}
sheet.addEventListener('input', refresh);
sheet.querySelector('.close').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', event => {
  if (event.target === sheet) sheet.close();
});

async function copyMessage(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Local files and restricted browsers may only allow selection-based copying.
    }
  }
  if (!sheet.open || message.value !== text) return false;
  message.focus();
  message.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  }
}

async function openChannel(event) {
  event.preventDefault();
  if (copying) return;
  const channel = event.currentTarget;
  const text = message.value;
  const t = i18n[currentLang];
  copying = true;
  const copied = await copyMessage(text);
  copying = false;
  if (!sheet.open || message.value !== text) return;
  profile.href = channel.href;
  profile.textContent = t.openManual(channel.textContent.trim());
  profile.hidden = false;
  if (!copied) {
    statusLine.textContent = t.copyManual;
    return;
  }
  statusLine.textContent = t.copied;
  window.location.assign(channel.href);
}

telegram.addEventListener('click', openChannel);
instagram.addEventListener('click', openChannel);

setLang('uz');
