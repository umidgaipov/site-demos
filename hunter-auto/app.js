"use strict";

const booking = document.querySelector("#booking");
const details = document.querySelector("#details");
const review = document.querySelector("#review");
const topic = document.querySelector("#topic");
const car = document.querySelector("#car");
const comment = document.querySelector("#comment");
const time = document.querySelector("#time");
const message = document.querySelector("#message");
const statusLine = document.querySelector("#status");
const telegram = document.querySelector("#telegram");
const instagram = document.querySelector("#instagram");
const telegramBase = telegram.href;

// Local display fonts vary in width. Keep both lines clear of the photo controls.
const headline = document.querySelector("#headline");
function fitHeadline() {
  for (const line of headline.children) {
    line.style.setProperty("--fit", headline.clientWidth / line.offsetWidth);
  }
}
fitHeadline();
if ("ResizeObserver" in window) {
  new ResizeObserver(fitHeadline).observe(headline);
} else {
  window.addEventListener("resize", fitHeadline);
}

const metaDesc = document.querySelector('meta[name="description"]');

const I18N = {
  uz: {
    title: "Hunter avtoservisi Toshkentda — avtotexmarkazga yozilish",
    desc: "Toshkentda Hunter avtoservisining ikkita filiali. Mashinada nima bo'layotganini yozing va telefon, Telegram yoki Instagram orqali tashrifni kelishib oling.",
    greeting: "Assalomu alaykum! ",
    carPrefix: "Avtomobil — ",
    timePrefix: "Kelish qulay vaqt — ",
    branchAsk: "Qaysi filialga va qachon kelish mumkinligini ayta olasizmi?",
    enterMessage: "Xabar matnini kiriting.",
    copyFail: "Avtomatik nusxalab bo'lmadi. Belgilangan matnni nusxalang va Instagram chatiga joylang.",
    copiedIg: "Matn nusxalandi. Uni Instagram'dagi xabarga joylang.",
    topics: {
      visit: ["Ko'rikka yozilmoqchiman.", "Nimani tekshirmoqchisiz?"],
      suspension: ["Podveskani tekshirtirmoqchiman.", "Yo'lda yoki notekisliklarda nimani sezdingiz?"],
      brakes: ["Tormozlarni tekshirtirmoqchiman.", "Tormoz bosilganda nima bo'lmoqda?"],
      noise: ["Begona ovoz eshitilmoqda.", "Ovoz qayerdan va qachon eshitiladi?"],
      vibration: ["Tebranish (vibratsiya) sezilmoqda.", "Tebranish qayerda va qaysi tezlikda seziladi?"],
      warning: ["Panelda indikator yondi.", "Belgi qanday ko'rinadi va rangi qanaqa?"],
      other: ["Maslahat olmoqchiman.", "Servisga savolingizni yozing"]
    }
  },
  ru: {
    title: "Автосервис Hunter в Ташкенте — запись в автотехцентр",
    desc: "Два филиала автосервиса Hunter в Ташкенте. Опишите, что происходит с машиной, и договоритесь о визите по телефону, в Telegram или Instagram.",
    greeting: "Здравствуйте! ",
    carPrefix: "Автомобиль — ",
    timePrefix: "Удобно приехать — ",
    branchAsk: "Подскажите, в какой филиал и когда можно подъехать?",
    enterMessage: "Введите текст сообщения.",
    copyFail: "Не удалось скопировать автоматически. Скопируйте выделенный текст и вставьте его в чат Instagram.",
    copiedIg: "Текст скопирован. Вставьте его в сообщение в Instagram.",
    topics: {
      visit: ["Хочу записаться на осмотр.", "Что хотите проверить?"],
      suspension: ["Хочу проверить подвеску.", "Что заметили на ходу или на неровностях?"],
      brakes: ["Хочу проверить тормоза.", "Что происходит при торможении?"],
      noise: ["Слышу посторонний звук.", "Откуда слышен звук и когда он появляется?"],
      vibration: ["Чувствую вибрацию.", "Где ощущается вибрация и на какой скорости?"],
      warning: ["На панели загорелся индикатор.", "Как выглядит значок и какого он цвета?"],
      other: ["Хочу проконсультироваться.", "Задайте вопрос сервису"]
    }
  }
};

document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll('[data-ru-placeholder]').forEach(el => { el.dataset.uzPlaceholder = el.placeholder; });
document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
document.querySelectorAll('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

let currentLang = 'uz';
let messageDirty = false;

function updatePrompt() {
  comment.placeholder = I18N[currentLang].topics[topic.value][1];
}

function showDetails() {
  review.hidden = true;
  details.hidden = false;
  booking.scrollTop = 0;
  topic.focus({ preventScroll: true });
}

for (const button of document.querySelectorAll("[data-topic]")) {
  button.addEventListener("click", () => {
    topic.value = button.dataset.topic;
    updatePrompt();
    showDetails();
    booking.showModal();
  });
}
topic.addEventListener("change", updatePrompt);
booking.querySelector(".close").addEventListener("click", () => booking.close());
booking.addEventListener("click", event => {
  if (event.target === booking) booking.close();
});
booking.querySelector(".back").addEventListener("click", showDetails);

function buildMessage() {
  const t = I18N[currentLang];
  const lines = [t.greeting + t.topics[topic.value][0]];
  if (car.value.trim()) lines.push(t.carPrefix + car.value.trim() + ".");
  if (comment.value.trim()) lines.push(comment.value.trim());
  if (time.value.trim()) lines.push(t.timePrefix + time.value.trim() + ".");
  if (topic.value !== "other") lines.push(t.branchAsk);
  return lines.join("\n");
}

function updateLinks() {
  const text = message.value.trim();
  statusLine.textContent = "";
  message.setCustomValidity(text ? "" : I18N[currentLang].enterMessage);
  const url = new URL(telegramBase);
  if (text) url.searchParams.set("text", text);
  telegram.href = url.href;
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  const t = I18N[currentLang];
  document.title = t.title;
  if (metaDesc) metaDesc.content = t.desc;
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-placeholder]').forEach(el => {
    el.placeholder = currentLang === 'ru' ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });
  updatePrompt();
  if (!review.hidden && !messageDirty) {
    message.value = buildMessage();
  }
  updateLinks();
  fitHeadline();
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

details.addEventListener("submit", event => {
  event.preventDefault();
  messageDirty = false;
  message.value = buildMessage();
  updateLinks();
  details.hidden = true;
  review.hidden = false;
  booking.scrollTop = 0;
  message.focus({ preventScroll: true });
});
message.addEventListener("input", () => {
  messageDirty = true;
  updateLinks();
});

function copyManually() {
  message.focus();
  message.select();
  statusLine.textContent = I18N[currentLang].copyFail;
}

telegram.addEventListener("click", event => {
  if (!message.reportValidity()) event.preventDefault();
});

instagram.addEventListener("click", event => {
  if (!message.reportValidity()) {
    event.preventDefault();
    return;
  }
  // Start copying during the click. The unmodified link opens in its own tab.
  const copied = () => {
    statusLine.textContent = I18N[currentLang].copiedIg;
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(message.value.trim()).then(copied, copyManually);
  } else {
    message.select();
    if (document.execCommand && document.execCommand("copy")) copied();
    else copyManually();
  }
});
