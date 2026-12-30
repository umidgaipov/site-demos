"use strict";

const booking = document.querySelector("#booking");
const details = document.querySelector("#details");
const review = document.querySelector("#review");
const topic = document.querySelector("#topic");
const car = document.querySelector("#car");
const comment = document.querySelector("#comment");
const time = document.querySelector("#time");
const message = document.querySelector("#message");
const telegram = document.querySelector("#telegram");
const whatsapp = document.querySelector("#whatsapp");
const metaDesc = document.querySelector('meta[name="description"]');
const telegramBase = telegram.href;
const whatsappBase = whatsapp.href;

let currentLang = "uz";
let messageEdited = false;

const I18N = {
  uz: {
    title: "Toshkentdagi Pıtstop avtoservisi — avtotexmarkazga yozilish",
    description: "Toshkentdagi Pıtstop avtoservisi, Turkqo'rg'on ko'chasi, 63. Avtomobilda nima bo'layotganini yozing va telefon, Telegram yoki WhatsApp orqali tashrif vaqtini kelishib oling.",
    topics: {
      visit: ["Ko'rikka yozilmoqchiman.", "Nimani tekshirmoqchisiz?"],
      suspension: ["Osma qismini tekshirtirmoqchiman.", "Yurganda yoki notekis yo'lda nimani sezdingiz?"],
      brakes: ["Tormozlarni tekshirtirmoqchiman.", "Tormozlashda nima sodir bo'lyapti?"],
      noise: ["Begona ovoz eshitilyapti.", "Ovoz qayerdan eshitiladi va qachon paydo bo'ladi?"],
      vibration: ["Tebranish sezilyapti.", "Tebranish qayerda va qaysi tezlikda seziladi?"],
      warning: ["Panelda indikator yondi.", "Belgi qanday ko'rinishda va rangi qanaqa?"],
      other: ["Maslahat olmoqchiman.", "Servisga savolingizni yozing"]
    },
    greeting: "Assalomu alaykum! ",
    carPrefix: "Avtomobil — ",
    timePrefix: "Kelish qulay — ",
    askTime: "Ko'rikka qachon kelish mumkinligini aytib bera olasizmi?",
    emptyErr: "Xabar matnini kiriting."
  },
  ru: {
    title: "Автосервис Pıtstop в Ташкенте — запись в автотехцентр",
    description: "Автосервис Pıtstop в Ташкенте на улице Турккурганской, 63. Опишите, что происходит с машиной, и договоритесь о визите по телефону, в Telegram или WhatsApp.",
    topics: {
      visit: ["Хочу записаться на осмотр.", "Что хотите проверить?"],
      suspension: ["Хочу проверить подвеску.", "Что заметили на ходу или на неровностях?"],
      brakes: ["Хочу проверить тормоза.", "Что происходит при торможении?"],
      noise: ["Слышу посторонний звук.", "Откуда слышен звук и когда он появляется?"],
      vibration: ["Чувствую вибрацию.", "Где ощущается вибрация и на какой скорости?"],
      warning: ["На панели загорелся индикатор.", "Как выглядит значок и какого он цвета?"],
      other: ["Хочу проконсультироваться.", "Задайте вопрос сервису"]
    },
    greeting: "Здравствуйте! ",
    carPrefix: "Автомобиль — ",
    timePrefix: "Удобно приехать — ",
    askTime: "Подскажите, когда можно подъехать на осмотр?",
    emptyErr: "Введите текст сообщения."
  }
};

// Preserve initial Uzbek DOM values for lossless UZ/RU switching.
const ruTextEls = [...document.querySelectorAll("[data-ru]")];
const ruHtmlEls = [...document.querySelectorAll("[data-ru-html]")];
const ruPlaceholderEls = [...document.querySelectorAll("[data-ru-placeholder]")];
const ruAriaEls = [...document.querySelectorAll("[data-ru-aria]")];
const ruAltEls = [...document.querySelectorAll("[data-ru-alt]")];
for (const el of ruTextEls) el.dataset.uz = el.textContent;
for (const el of ruHtmlEls) el.dataset.uzHtml = el.innerHTML;
for (const el of ruPlaceholderEls) el.dataset.uzPlaceholder = el.getAttribute("placeholder") || "";
for (const el of ruAriaEls) el.dataset.uzAria = el.getAttribute("aria-label") || "";
for (const el of ruAltEls) el.dataset.uzAlt = el.getAttribute("alt") || "";
const langBtns = [...document.querySelectorAll("[data-set-lang]")];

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

function updatePrompt() {
  comment.placeholder = I18N[currentLang].topics[topic.value][1];
}

function composeMessage() {
  const t = I18N[currentLang];
  const lines = [t.greeting + t.topics[topic.value][0]];
  if (car.value.trim()) lines.push(t.carPrefix + car.value.trim() + ".");
  if (comment.value.trim()) lines.push(comment.value.trim());
  if (time.value.trim()) lines.push(t.timePrefix + time.value.trim() + ".");
  if (topic.value !== "other") lines.push(t.askTime);
  return lines.join("\n");
}

function updateLinks() {
  const text = message.value.trim();
  message.setCustomValidity(text ? "" : I18N[currentLang].emptyErr);
  for (const [link, base] of [[telegram, telegramBase], [whatsapp, whatsappBase]]) {
    const url = new URL(base);
    if (text) url.searchParams.set("text", text);
    link.href = url.href;
  }
}

function setLang(lang) {
  if (!I18N[lang]) return;
  currentLang = lang;
  document.documentElement.lang = lang;
  document.title = I18N[lang].title;
  if (metaDesc) metaDesc.setAttribute("content", I18N[lang].description);
  for (const el of ruTextEls) el.textContent = lang === "ru" ? el.dataset.ru : el.dataset.uz;
  for (const el of ruHtmlEls) el.innerHTML = lang === "ru" ? el.dataset.ruHtml : el.dataset.uzHtml;
  for (const el of ruPlaceholderEls) el.setAttribute("placeholder", lang === "ru" ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  for (const el of ruAriaEls) el.setAttribute("aria-label", lang === "ru" ? el.dataset.ruAria : el.dataset.uzAria);
  for (const el of ruAltEls) el.setAttribute("alt", lang === "ru" ? el.dataset.ruAlt : el.dataset.uzAlt);
  for (const btn of langBtns) btn.setAttribute("aria-pressed", String(btn.dataset.setLang === lang));
  updatePrompt();
  if (!review.hidden && !messageEdited) {
    message.value = composeMessage();
  }
  updateLinks();
  fitHeadline();
}

for (const btn of langBtns) {
  btn.addEventListener("click", () => setLang(btn.dataset.setLang));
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

details.addEventListener("submit", event => {
  event.preventDefault();
  messageEdited = false;
  message.value = composeMessage();
  updateLinks();
  details.hidden = true;
  review.hidden = false;
  booking.scrollTop = 0;
  message.focus({ preventScroll: true });
});
message.addEventListener("input", () => {
  messageEdited = true;
  updateLinks();
});

for (const link of [telegram, whatsapp]) {
  link.addEventListener("click", event => {
    if (!message.reportValidity()) event.preventDefault();
  });
}

setLang("uz");
