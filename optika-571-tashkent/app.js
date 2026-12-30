'use strict';

const I18N = {
  uz: {
    title: "Optika 571 — Toshkentda ko'zoynak tanlash va kontakt linzalar",
    description: "Toshkentdagi Shota Rustaveli ko'chasi, 52-uydagi «Optika 571» saloni. Ramka shaklini tanlang, kontakt linzalar haqida so'rang yoki tashrif vaqtini kelishib oling.",
    spotAmber: "Naqshli ramka haqida so'rash",
    spotMetal: "Metall ramka haqida so'rash",
    frames: {
      round: "dumaloq ramkalar",
      square: "to'g'ri to'rtburchak ramkalar",
      cat: "«mushuk ko'zi» shaklidagi ramkalar",
      aviator: "«aviator» shaklidagi ramkalar",
      amber: "saytdagi rasmdagi kabi kahrabo naqshli ramkalar",
      metal: "saytdagi rasmdagi kabi ingichka metall ramkalar"
    },
    hello: "Assalomu alaykum!",
    wantGlasses: "Ko'zoynak tanlamoqchiman.",
    hasFrame: f => `Sizda ${f} bormi?`,
    rxYes: "Menda retsept bor.",
    rxNo: "Retseptim yo'q. Ko'rish qobiliyatini sizda tekshirish mumkinmi?",
    noPrefs: "Tanlashga nima olib borish kerak?",
    lensNamed: n => `«${n}» kontakt linzalari bormi?`,
    lensEmpty: "Kontakt linza tanlamoqchiman. Buning uchun nima kerak?",
    visitAt: t => `Menga ${t} kelish qulay. Shu vaqt mos keladimi?`,
    statusIdle: "Messenjerni tanlaganda matn nusxalanadi. Uni salon chatiga joylashtiring va yuboring.",
    statusManual: "Matn belgilandi. Uni qo'lda nusxalang, so'ng profilni ochib chatga joylashtiring.",
    statusCopied: "Matn nusxalandi. Uni salon bilan yozishmaga joylashtiring.",
    openLabel: name => `${name}'ni ochish ↗`,
  },
  ru: {
    title: "Оптика 571 — подбор очков и контактные линзы в Ташкенте",
    description: "Салон оптики «Оптика 571» в Ташкенте на улице Шота Руставели, 52. Выберите форму оправы, спросите о контактных линзах или согласуйте визит в салон.",
    spotAmber: "Спросить об узорчатой оправе",
    spotMetal: "Спросить о металлической оправе",
    frames: {
      round: "круглые оправы",
      square: "прямоугольные оправы",
      cat: "оправы формы «кошачий глаз»",
      aviator: "оправы формы «авиатор»",
      amber: "оправы с янтарным узором, как на фото на сайте",
      metal: "тонкие металлические оправы, как на фото на сайте"
    },
    hello: "Здравствуйте!",
    wantGlasses: "Хочу подобрать очки.",
    hasFrame: f => `Есть ли у вас ${f}?`,
    rxYes: "У меня есть рецепт.",
    rxNo: "Рецепта нет. Можно ли проверить зрение у вас?",
    noPrefs: "Что взять с собой на подбор?",
    lensNamed: n => `Подскажите, есть ли в наличии контактные линзы «${n}»?`,
    lensEmpty: "Хочу подобрать контактные линзы. Что нужно для подбора?",
    visitAt: t => `Мне удобно прийти ${t}. Подойдёт ли это время?`,
    statusIdle: "При выборе мессенджера текст скопируется. Вставьте его в чат с салоном и отправьте.",
    statusManual: "Текст выделен. Скопируйте его вручную, затем откройте профиль и вставьте сообщение в чат.",
    statusCopied: "Текст скопирован. Вставьте его в переписку с салоном.",
    openLabel: name => `Открыть ${name} ↗`,
  }
};

let currentLang = 'uz';
document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
document.querySelectorAll('[data-ru-placeholder]').forEach(el => { el.dataset.uzPlaceholder = el.getAttribute('placeholder') || ''; });
document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
document.querySelectorAll('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

const showcase = document.querySelector('.showcase');
const spots = showcase.querySelectorAll('.spot');
const detail = showcase.querySelector('.detail');
const inquiry = detail.querySelector('a');
const exitZoom = detail.querySelector('button');

function updateSpotLabel() {
  const f = showcase.dataset.zoom;
  if (!f) return;
  inquiry.querySelector('span').textContent = f === 'amber'
    ? I18N[currentLang].spotAmber
    : I18N[currentLang].spotMetal;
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
    updateSpotLabel();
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
const profile = sheet.querySelector('.manual');
const instagram = sheet.querySelector('#ig');
const statusLine = sheet.querySelector('[role="status"]');
let copying = false;

function compose(isGlasses) {
  const t = I18N[currentLang];
  const parts = [t.hello];
  if (isGlasses) {
    parts.push(t.wantGlasses);
    if (frame.value) parts.push(t.hasFrame(t.frames[frame.value]));
    if (prescription.value === 'yes') parts.push(t.rxYes);
    if (prescription.value === 'no') parts.push(t.rxNo);
    if (!frame.value && !prescription.value) parts.push(t.noPrefs);
  } else {
    const name = product.value.trim();
    parts.push(name ? t.lensNamed(name) : t.lensEmpty);
  }
  if (time.value.trim()) parts.push(t.visitAt(time.value.trim()));
  return parts.join(' ');
}

function refresh() {
  const isGlasses = sheet.querySelector('[value="glasses"]').checked;
  glasses.hidden = !isGlasses;
  lensChoice.hidden = isGlasses;
  message.value = compose(isGlasses);
  profile.hidden = true;
  statusLine.textContent = I18N[currentLang].statusIdle;
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  const t = I18N[currentLang];
  document.documentElement.lang = currentLang;
  document.title = t.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', t.description);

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
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });

  updateSpotLabel();
  refresh();
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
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
  const t = I18N[currentLang];
  profile.href = channel.href;
  profile.textContent = t.openLabel(channel.textContent.trim());
  profile.hidden = false;
  if (!copied) {
    statusLine.textContent = t.statusManual;
    return;
  }
  statusLine.textContent = t.statusCopied;
  window.location.assign(channel.href);
}

telegram.addEventListener('click', openChannel);
whatsapp.addEventListener('click', openChannel);
instagram.addEventListener('click', openChannel);

setLang('uz');
