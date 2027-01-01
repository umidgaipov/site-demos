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
const whatsapp = document.querySelector("#whatsapp");
const telegramBase = telegram.href;
const whatsappBase = whatsapp.href;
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
    askWhen: "Qachon ko'rikka kelish mumkin, aytib bera olasizmi?",
    emptyMsg: "Xabar matnini kiriting."
  },
  ru: {
    title: "Идеал Кузов в Ташкенте — кузовной ремонт и покраска",
    description: "Автосервис Идеал Кузов в Ташкенте: восстановление геометрии, покраска, выправление вмятин и сварка. Запишитесь на осмотр по телефону, в Telegram или WhatsApp.",
    greeting: "Здравствуйте! ",
    carPrefix: "Автомобиль — ",
    timePrefix: "Удобно приехать — ",
    askWhen: "Подскажите, когда можно подъехать на осмотр?",
    emptyMsg: "Введите текст сообщения."
  }
};

// Local display fonts vary in width. Keep both lines clear of the photo controls.
const headline = document.querySelector("#headline");
function fitHeadline() {
  for (const line of headline.children) {
    if (line.offsetWidth) line.style.setProperty("--fit", headline.clientWidth / line.offsetWidth);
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
    visit: ["Ko'rikka yozilmoqchiman.", "Qaysi qismni ko'rsatmoqchisiz?"],
    geometry: ["Kuzov geometriyasini tiklash bo'yicha murojaat qilmoqchiman.", "Qaysi tomondan zarba bo'lgan?"],
    paint: ["Kuzovni bo'yash narxini bilmoqchiman.", "Qaysi detallarni bo'yash kerak?"],
    dents: ["Botiqliklarni tekislash kerak.", "Botiqlik qayerda va o'lchami qanday?"],
    welding: ["Payvandlash ishlari bo'yicha maslahat kerak.", "Qaysi qismda payvandlash talab etiladi?"],
    other: ["Maslahat olmoqchiman.", "Servisga savolingizni yozing"]
  },
  ru: {
    visit: ["Хочу записаться на осмотр.", "Какую часть нужно посмотреть?"],
    geometry: ["Нужно восстановление геометрии кузова.", "С какой стороны было повреждение?"],
    paint: ["Хочу уточнить покраску кузова.", "Какие детали нужно покрасить?"],
    dents: ["Нужно выправление вмятин.", "Где находится вмятина и какого она размера?"],
    welding: ["Нужны сварочные работы.", "На каком участке требуется сварка?"],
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
  for (const [link, base] of [[telegram, telegramBase], [whatsapp, whatsappBase]]) {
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

for (const link of [telegram, whatsapp]) {
  link.addEventListener("click", event => {
    if (!message.reportValidity()) event.preventDefault();
  });
}

setLang("uz");
