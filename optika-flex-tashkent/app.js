'use strict';

const showcase = document.querySelector('.showcase');
const spots = showcase.querySelectorAll('.spot');
const detail = showcase.querySelector('.detail');
const inquiry = detail.querySelector('a');
const exitZoom = detail.querySelector('button');
const metaDesc = document.querySelector('meta[name="description"]');
const langButtons = [...document.querySelectorAll('[data-set-lang]')];

const i18n = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.content : '',
    zoomAmber: "Naqshli ramka haqida so'rash",
    zoomMetal: "Metall ramka haqida so'rash",
    frames: {
      round: 'dumaloq ramkalar',
      square: "to'rtburchak ramkalar",
      cat: "«mushuk ko'zi» shaklidagi ramkalar",
      aviator: '«aviator» shaklidagi ramkalar',
      amber: 'saytdagi rasmdagidek qahrabo naqshli ramkalar',
      metal: 'saytdagi rasmdagidek yupqa metall ramkalar'
    },
    msg: {
      hi: 'Assalomu alaykum!',
      wantGlasses: "Optika-Flex salonida ko'zoynak tanlamoqchiman.",
      hasFrame: (f) => `Sizda ${f} bormi?`,
      rxYes: 'Menda retsept bor.',
      rxNo: "Kompyuterda ko'rish diagnostikasidan o'tish mumkinmi?",
      bring: "Tanlash uchun o'zim bilan nima olib kelishim kerak?",
      lensNamed: (n) => `«${n}» bo'yicha ma'lumot va mavjudlikni aniqlashtirmoqchiman.`,
      lensAny: "Linzalar tanlash yoki ko'rish diagnostikasi haqida so'ramoqchiman.",
      when: (t) => `Menga ${t} kelish qulay. Shu vaqt to'g'ri keladimi?`
    },
    statusDefault: "Telegram yoki Instagramga o'tishda matn nusxalanadi. Uni salon bilan chatga joylashtirib yuboring.",
    statusManual: "Matn belgilandi. Uni qo'lda nusxalang, so'ng profilni ochib xabarni chatga joylashtiring.",
    statusCopied: 'Matn nusxalandi. Uni salon bilan yozishmaga joylashtiring.',
    openLabel: (name) => `${name}ni ochish ↗`
  },
  ru: {
    title: 'Optika-Flex — подбор очков, линзы и диагностика зрения в Ташкенте',
    desc: 'Салон оптики Optika-Flex в Ташкенте. Выберите форму оправы, уточните наличие линз или запишитесь на диагностику зрения.',
    zoomAmber: 'Спросить об узорчатой оправе',
    zoomMetal: 'Спросить о металлической оправе',
    frames: {
      round: 'круглые оправы',
      square: 'прямоугольные оправы',
      cat: 'оправы формы «кошачий глаз»',
      aviator: 'оправы формы «авиатор»',
      amber: 'оправы с янтарным узором, как на фото на сайте',
      metal: 'тонкие металлические оправы, как на фото на сайте'
    },
    msg: {
      hi: 'Здравствуйте!',
      wantGlasses: 'Хочу подобрать очки в салоне Optika-Flex.',
      hasFrame: (f) => 'Есть ли у вас ' + f + '?',
      rxYes: 'У меня есть рецепт.',
      rxNo: 'Можно ли пройти у вас компьютерную диагностику зрения?',
      bring: 'Что взять с собой на подбор?',
      lensNamed: (n) => 'Подскажите по наличию и условиям: «' + n + '».',
      lensAny: 'Хочу уточнить по подбору линз или диагностике зрения.',
      when: (t) => 'Мне удобно прийти ' + t + '. Подойдёт ли это время?'
    },
    statusDefault: 'При переходе в Telegram или Instagram текст скопируется. Вставьте его в чат с салоном и отправьте.',
    statusManual: 'Текст выделен. Скопируйте его вручную, затем откройте профиль и вставьте сообщение в чат.',
    statusCopied: 'Текст скопирован. Вставьте его в переписку с салоном.',
    openLabel: (name) => 'Открыть ' + name + ' ↗'
  }
};

document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
document.querySelectorAll('[data-ru-placeholder]').forEach(el => { el.dataset.uzPlaceholder = el.placeholder; });
document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
document.querySelectorAll('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

let currentLang = 'uz';
let activeChannelName = 'Telegram';

function syncZoomText() {
  const zoom = showcase.dataset.zoom;
  if (!zoom) return;
  inquiry.querySelector('span').textContent = zoom === 'amber'
    ? i18n[currentLang].zoomAmber
    : i18n[currentLang].zoomMetal;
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
    const frameKey = spot.dataset.focus;
    showcase.dataset.zoom = frameKey;
    inquiry.dataset.frame = frameKey;
    syncZoomText();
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
const instagram = sheet.querySelector('#ig');
const profile = sheet.querySelector('.manual');
const statusLine = sheet.querySelector('[role="status"]');
let copying = false;

function compose(isGlasses) {
  const dict = i18n[currentLang];
  const m = dict.msg;
  const parts = [m.hi];
  if (isGlasses) {
    parts.push(m.wantGlasses);
    if (frame.value) parts.push(m.hasFrame(dict.frames[frame.value]));
    if (prescription.value === 'yes') parts.push(m.rxYes);
    if (prescription.value === 'no') parts.push(m.rxNo);
    if (!frame.value && !prescription.value) parts.push(m.bring);
  } else {
    const name = product.value.trim();
    parts.push(name ? m.lensNamed(name) : m.lensAny);
  }
  if (time.value.trim()) parts.push(m.when(time.value.trim()));
  return parts.join(' ');
}

function refresh() {
  const isGlasses = sheet.querySelector('[value="glasses"]').checked;
  glasses.hidden = !isGlasses;
  lensChoice.hidden = isGlasses;
  message.value = compose(isGlasses);
  profile.hidden = true;
  statusLine.textContent = i18n[currentLang].statusDefault;
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  const isRu = currentLang === 'ru';
  document.documentElement.lang = currentLang;
  document.title = i18n[currentLang].title;
  if (metaDesc) metaDesc.setAttribute('content', i18n[currentLang].desc);
  for (const btn of langButtons) {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  }
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.textContent = isRu ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.innerHTML = isRu ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
    el.placeholder = isRu ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', isRu ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    el.setAttribute('alt', isRu ? el.dataset.ruAlt : el.dataset.uzAlt);
  });
  syncZoomText();
  refresh();
  if (!profile.hidden) {
    profile.textContent = i18n[currentLang].openLabel(activeChannelName);
  }
}

for (const btn of langButtons) {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
}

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
  activeChannelName = channel.textContent.trim();
  profile.href = channel.href;
  profile.textContent = i18n[currentLang].openLabel(activeChannelName);
  profile.hidden = false;
  if (!copied) {
    statusLine.textContent = i18n[currentLang].statusManual;
    return;
  }
  statusLine.textContent = i18n[currentLang].statusCopied;
  window.location.assign(channel.href);
}

telegram.addEventListener('click', openChannel);
instagram.addEventListener('click', openChannel);

setLang('uz');
