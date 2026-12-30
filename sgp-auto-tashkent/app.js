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
const whatsapp = document.querySelector("#whatsapp");
const prefilled = [telegram, whatsapp].map(link => [link, link.href]);
const metaDesc = document.querySelector('meta[name="description"]');

// Snapshot original Uzbek strings before any toggle.
for (const el of document.querySelectorAll("[data-ru]")) el.dataset.uz = el.textContent;
for (const el of document.querySelectorAll("[data-ru-html]")) el.dataset.uzHtml = el.innerHTML;
for (const el of document.querySelectorAll("[data-ru-placeholder]")) el.dataset.uzPlaceholder = el.placeholder;
for (const el of document.querySelectorAll("[data-ru-aria]")) el.dataset.uzAria = el.getAttribute("aria-label") || "";
for (const el of document.querySelectorAll("[data-ru-alt]")) el.dataset.uzAlt = el.getAttribute("alt") || "";

let currentLang = "uz";

const i18n = {
  uz: {
    title: document.title,
    description: metaDesc ? metaDesc.getAttribute("content") : "",
    greeting: "Assalomu alaykum! ",
    carPrefix: "Avtomobil — ",
    timePrefix: "Kelishga qulay vaqt — ",
    askWhen: "Qachon va qayerga kelish mumkin, aytib bera olasizmi?",
    emptyMsg: "Xabar matnini kiriting.",
    copied: "Matn nusxalandi. Uni Instagram xabariga joylashtiring.",
    copyFail: "Avtomatik nusxalab bo'lmadi. Belgilangan matnni nusxalab, Instagram chatiga joylashtiring."
  },
  ru: {
    title: "Автосервис Sgp в Ташкенте — запись в автотехцентр",
    description: "Автосервис Sgp в Ташкенте. Опишите, что происходит с машиной, и договоритесь о визите по телефону, в Telegram, WhatsApp или Instagram.",
    greeting: "Здравствуйте! ",
    carPrefix: "Автомобиль — ",
    timePrefix: "Удобно приехать — ",
    askWhen: "Подскажите, когда и куда можно подъехать?",
    emptyMsg: "Введите текст сообщения.",
    copied: "Текст скопирован. Вставьте его в сообщение в Instagram.",
    copyFail: "Не удалось скопировать автоматически. Скопируйте выделенный текст и вставьте его в чат Instagram."
  }
};

// Local display fonts vary in width. Keep both lines clear of the photo controls.
const headline = document.querySelector("#headline");
function fitHeadline() {
  for (const line of headline.children) {
    if (!line.offsetWidth) continue;
    const fit = headline.clientWidth / line.offsetWidth;
    // A short name must not be stretched across the whole column.
    line.style.setProperty("--fit", line.tagName === "STRONG" ? Math.min(fit, 1.15) : fit);
  }
}
fitHeadline();
if ("ResizeObserver" in window) {
  new ResizeObserver(fitHeadline).observe(headline);
} else {
  window.addEventListener("resize", fitHeadline);
}

const topicsByLang = {
  uz: {
    visit: ["Ko'rikka yozilmoqchiman.", "Nimani tekshirmoqchisiz?"],
    suspension: ["Podveskani tekshirtirmoqchiman.", "Yurishda yoki notekisliklarda nima sezdingiz?"],
    brakes: ["Tormozlarni tekshirtirmoqchiman.", "Tormozlaganda nima sodir bo'lmoqda?"],
    noise: ["Begona ovoz eshitilmoqda.", "Ovoz qayerdan va qachon chiqmoqda?"],
    vibration: ["Vibratsiya sezilmoqda.", "Vibratsiya qayerda va qaysi tezlikda sezilyapti?"],
    warning: ["Panelda ogohlantirish chirog'i yondi.", "Belgi qanday ko'rinishda va rangi qanaqa?"],
    other: ["Maslahat olmoqchiman.", "Servisga savolingizni yozing"]
  },
  ru: {
    visit: ["Хочу записаться на осмотр.", "Что хотите проверить?"],
    suspension: ["Хочу проверить подвеску.", "Что заметили на ходу или на неровностях?"],
    brakes: ["Хочу проверить тормоза.", "Что происходит при торможении?"],
    noise: ["Слышу посторонний звук.", "Откуда слышен звук и когда он появляется?"],
    vibration: ["Чувствую вибрацию.", "Где ощущается вибрация и на какой скорости?"],
    warning: ["На панели загорелся индикатор.", "Как выглядит значок и какого он цвета?"],
    other: ["Хочу проконсультироваться.", "Задайте вопрос сервису"]
  }
};

function updatePrompt() {
  comment.placeholder = topicsByLang[currentLang][topic.value][1];
}

function showDetails() {
  review.hidden = true;
  details.hidden = false;
  booking.scrollTop = 0;
  topic.focus({ preventScroll: true });
}

function updateLinks() {
  const text = message.value.trim();
  statusLine.textContent = "";
  message.setCustomValidity(text ? "" : i18n[currentLang].emptyMsg);
  for (const [link, base] of prefilled) {
    const url = new URL(base);
    if (text) url.searchParams.set("text", text);
    link.href = url.href;
  }
}

function composeMessage() {
  const t = i18n[currentLang];
  const lines = [t.greeting + topicsByLang[currentLang][topic.value][0]];
  if (car.value.trim()) lines.push(t.carPrefix + car.value.trim() + ".");
  if (comment.value.trim()) lines.push(comment.value.trim());
  if (time.value.trim()) lines.push(t.timePrefix + time.value.trim() + ".");
  if (topic.value !== "other") lines.push(t.askWhen);
  message.value = lines.join("\n");
  updateLinks();
}

function setLang(lang) {
  currentLang = lang === "ru" ? "ru" : "uz";
  const isRu = currentLang === "ru";
  document.documentElement.lang = currentLang;
  document.title = i18n[currentLang].title;
  if (metaDesc) metaDesc.setAttribute("content", i18n[currentLang].description);
  for (const el of document.querySelectorAll("[data-ru]")) {
    el.textContent = isRu ? el.dataset.ru : el.dataset.uz;
  }
  for (const el of document.querySelectorAll("[data-ru-html]")) {
    el.innerHTML = isRu ? el.dataset.ruHtml : el.dataset.uzHtml;
  }
  for (const el of document.querySelectorAll("[data-ru-placeholder]")) {
    el.placeholder = isRu ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder;
  }
  for (const el of document.querySelectorAll("[data-ru-aria]")) {
    el.setAttribute("aria-label", isRu ? el.dataset.ruAria : el.dataset.uzAria);
  }
  for (const el of document.querySelectorAll("[data-ru-alt]")) {
    el.setAttribute("alt", isRu ? el.dataset.ruAlt : el.dataset.uzAlt);
  }
  for (const btn of document.querySelectorAll("[data-set-lang]")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.setLang === currentLang));
  }
  updatePrompt();
  if (!review.hidden) composeMessage();
  else message.setCustomValidity(message.value.trim() ? "" : i18n[currentLang].emptyMsg);
  fitHeadline();
}

for (const btn of document.querySelectorAll("[data-set-lang]")) {
  btn.addEventListener("click", () => setLang(btn.dataset.setLang));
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

details.addEventListener("submit", event => {
  event.preventDefault();
  composeMessage();
  details.hidden = true;
  review.hidden = false;
  booking.scrollTop = 0;
  message.focus({ preventScroll: true });
});
message.addEventListener("input", updateLinks);

function copyManually() {
  message.focus();
  message.select();
  statusLine.textContent = i18n[currentLang].copyFail;
}

for (const [link] of prefilled) {
  link.addEventListener("click", event => {
    if (!message.reportValidity()) event.preventDefault();
  });
}

instagram.addEventListener("click", event => {
  if (!message.reportValidity()) {
    event.preventDefault();
    return;
  }
  // Start copying during the click. The unmodified link opens in its own tab.
  const copied = () => {
    statusLine.textContent = i18n[currentLang].copied;
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(message.value.trim()).then(copied, copyManually);
  } else {
    message.select();
    if (document.execCommand && document.execCommand("copy")) copied();
    else copyManually();
  }
});

setLang("uz");
