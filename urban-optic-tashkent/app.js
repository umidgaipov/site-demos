'use strict';

let currentLang = 'uz';
let activeZoomFrame = null;
let lastStatusMode = 'idle';
let lastChannelName = '';

const titleEl = document.querySelector('title');
const descEl = document.querySelector('meta[name="description"]');
const langButtons = document.querySelectorAll('[data-set-lang]');
const i18nNodes = document.querySelectorAll('[data-ru], [data-ru-html], [data-ru-placeholder], [data-ru-aria], [data-ru-alt]');

i18nNodes.forEach(el => {
  if (el.hasAttribute('data-ru')) {
    if (el.tagName === 'META') el.dataset.uz = el.getAttribute('content') || '';
    else el.dataset.uz = el.textContent;
  }
  if (el.hasAttribute('data-ru-html')) el.dataset.uzHtml = el.innerHTML;
  if (el.hasAttribute('data-ru-placeholder')) el.dataset.uzPlaceholder = el.getAttribute('placeholder') || '';
  if (el.hasAttribute('data-ru-aria')) el.dataset.uzAria = el.getAttribute('aria-label') || '';
  if (el.hasAttribute('data-ru-alt')) el.dataset.uzAlt = el.getAttribute('alt') || '';
});

const i18n = {
  uz: {
    zoom: {
      amber: "Naqshli ramka haqida so'rash",
      metal: "Metall ramka haqida so'rash"
    },
    frames: {
      round: "dumaloq ramkalar",
      square: "to'rtburchak ramkalar",
      cat: "«mushuk ko'zi» shaklidagi ramkalar",
      aviator: "«aviator» shaklidagi ramkalar",
      amber: "saytdagi rasmdagidek qahrabo naqshli ramkalar",
      metal: "saytdagi rasmdagidek ingichka metall ramkalar"
    },
    greeting: "Assalomu alaykum!",
    glassesIntro: "Ko'zoynak tanlamoqchiman.",
    frameQ: f => "Sizda " + f + " bormi?",
    rxYes: "Menda retsept bor.",
    rxNo: "Retseptim yo'q. Sizlarda ko'rishni tekshirtirish mumkinmi?",
    glassesEmpty: "Tanlash uchun o'zim bilan nima olib kelishim kerak?",
    lensNamed: name => "«" + name + "» kontakt linzalari sotuvda bormi?",
    lensEmpty: "Kontakt linza tanlamoqchiman. Buning uchun nima kerak?",
    visitTime: t => "Menga " + t + " kelish qulay. Shu vaqt mos keladimi?",
    hintIdle: "Messenjerni tanlaganda matn nusxalanadi. Uni salon bilan chatga joylab yuboring.",
    hintManual: "Matn belgilandi. Uni qo'lda nusxalang, so'ng profilni ochib chatga joylang.",
    hintCopied: "Matn nusxalandi. Uni salon bilan yozishmaga joylang.",
    openManual: ch => ch + "'ni ochish ↗"
  },
  ru: {
    zoom: {
      amber: "Спросить об узорчатой оправе",
      metal: "Спросить о металлической оправе"
    },
    frames: {
      round: "круглые оправы",
      square: "прямоугольные оправы",
      cat: "оправы формы «кошачий глаз»",
      aviator: "оправы формы «авиатор»",
      amber: "оправы с янтарным узором, как на фото на сайте",
      metal: "тонкие металлические оправы, как на фото на сайте"
    },
    greeting: "Здравствуйте!",
    glassesIntro: "Хочу подобрать очки.",
    frameQ: f => "Есть ли у вас " + f + "?",
    rxYes: "У меня есть рецепт.",
    rxNo: "Рецепта нет. Можно ли проверить зрение у вас?",
    glassesEmpty: "Что взять с собой на подбор?",
    lensNamed: name => "Подскажите, есть ли в наличии контактные линзы «" + name + "»?",
    lensEmpty: "Хочу подобрать контактные линзы. Что нужно для подбора?",
    visitTime: t => "Мне удобно прийти " + t + ". Подойдёт ли это время?",
    hintIdle: "При выборе мессенджера текст скопируется. Вставьте его в чат с салоном и отправьте.",
    hintManual: "Текст выделен. Скопируйте его вручную, затем откройте профиль и вставьте сообщение в чат.",
    hintCopied: "Текст скопирован. Вставьте его в переписку с салоном.",
    openManual: ch => "Открыть " + ch + " ↗"
  }
};

const showcase = document.querySelector('.showcase');
const spots = showcase.querySelectorAll('.spot');
const detail = showcase.querySelector('.detail');
const inquiry = detail.querySelector('a');
const exitZoom = detail.querySelector('button');

function showBoth() {
  const previous = showcase.dataset.zoom;
  activeZoomFrame = null;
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
    const frameKey = spot.dataset.focus;
    activeZoomFrame = frameKey;
    showcase.dataset.zoom = frameKey;
    inquiry.dataset.frame = frameKey;
    inquiry.querySelector('span').textContent = i18n[currentLang].zoom[frameKey];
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
const whatsapp = sheet.querySelector('#wa');
const instagram = sheet.querySelector('#ig');
const profile = sheet.querySelector('.manual');
const statusLine = sheet.querySelector('[role="status"]');
let copying = false;

function compose(isGlasses) {
  const t = i18n[currentLang];
  const parts = [t.greeting];
  if (isGlasses) {
    parts.push(t.glassesIntro);
    if (frame.value) parts.push(t.frameQ(t.frames[frame.value]));
    if (prescription.value === 'yes') parts.push(t.rxYes);
    if (prescription.value === 'no') parts.push(t.rxNo);
    if (!frame.value && !prescription.value) parts.push(t.glassesEmpty);
  } else {
    const name = product.value.trim();
    parts.push(name ? t.lensNamed(name) : t.lensEmpty);
  }
  if (time.value.trim()) parts.push(t.visitTime(time.value.trim()));
  return parts.join(' ');
}

function renderStatus() {
  const t = i18n[currentLang];
  if (lastStatusMode === 'manual') {
    statusLine.textContent = t.hintManual;
    if (lastChannelName) profile.textContent = t.openManual(lastChannelName);
  } else if (lastStatusMode === 'copied') {
    statusLine.textContent = t.hintCopied;
    if (lastChannelName) profile.textContent = t.openManual(lastChannelName);
  } else {
    statusLine.textContent = t.hintIdle;
  }
}

function refresh() {
  const isGlasses = sheet.querySelector('[value="glasses"]').checked;
  glasses.hidden = !isGlasses;
  lensChoice.hidden = isGlasses;
  message.value = compose(isGlasses);
  profile.hidden = true;
  lastStatusMode = 'idle';
  lastChannelName = '';
  renderStatus();
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  langButtons.forEach(btn => {
    btn.setAttribute('aria-pressed', btn.dataset.setLang === currentLang ? 'true' : 'false');
  });
  i18nNodes.forEach(el => {
    if (el.hasAttribute('data-ru')) {
      const val = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
      if (el.tagName === 'META') el.setAttribute('content', val);
      else el.textContent = val;
    }
    if (el.hasAttribute('data-ru-html')) {
      el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
    }
    if (el.hasAttribute('data-ru-placeholder')) {
      el.setAttribute('placeholder', currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
    }
    if (el.hasAttribute('data-ru-aria')) {
      el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
    }
    if (el.hasAttribute('data-ru-alt')) {
      el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
    }
  });
  if (titleEl && titleEl.dataset.ru) {
    document.title = currentLang === 'ru' ? titleEl.dataset.ru : titleEl.dataset.uz;
  }
  if (descEl && descEl.dataset.ru) {
    descEl.setAttribute('content', currentLang === 'ru' ? descEl.dataset.ru : descEl.dataset.uz);
  }
  if (activeZoomFrame && !detail.hidden) {
    inquiry.querySelector('span').textContent = i18n[currentLang].zoom[activeZoomFrame];
  }
  const isGlasses = sheet.querySelector('[value="glasses"]').checked;
  message.value = compose(isGlasses);
  renderStatus();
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
  copying = true;
  const copied = await copyMessage(text);
  copying = false;
  if (!sheet.open || message.value !== text) return;
  lastChannelName = channel.textContent.trim();
  profile.href = channel.href;
  profile.textContent = i18n[currentLang].openManual(lastChannelName);
  profile.hidden = false;
  if (!copied) {
    lastStatusMode = 'manual';
    renderStatus();
    return;
  }
  lastStatusMode = 'copied';
  renderStatus();
  window.location.assign(channel.href);
}

telegram.addEventListener('click', openChannel);
whatsapp.addEventListener('click', openChannel);
instagram.addEventListener('click', openChannel);
setLang('uz');
