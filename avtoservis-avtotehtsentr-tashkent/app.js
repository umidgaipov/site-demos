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
const telegramBase = telegram.href;
const whatsappBase = whatsapp.href;
const metaDesc = document.querySelector('meta[name="description"]');

const META = {
  uz: {
    title: "Toshkentda avtoservis va avtotexmarkaz — ko'rikka yozilish",
    desc: "Toshkentdagi avtoservis va avtotexmarkaz. Avtomobilda nima bo'layotganini yozing va telefon, Telegram yoki WhatsApp orqali tashrif vaqtini kelishib oling."
  },
  ru: {
    title: "Автосервис, автотехцентр в Ташкенте — запись на осмотр",
    desc: "Автосервис, автотехцентр в Ташкенте. Опишите, что происходит с машиной, и договоритесь о визите по телефону, в Telegram или WhatsApp."
  }
};

const topics = {
  uz: {
    visit: ["Ko'rikka yozilmoqchiman.", "Nimani tekshirtirmoqchisiz?"],
    suspension: ["Avtomobilning osma qismini tekshirtirmoqchiman.", "Yurishda yoki notekis yo'lda nima sezdingiz?"],
    brakes: ["Tormoz tizimini tekshirtirmoqchiman.", "Tormozlaganda nima kuzatilyapti?"],
    noise: ["Avtomobildan begona tovush eshitilyapti.", "Tovush qayerdan va qachon chiqyapti?"],
    vibration: ["Tebranish (vibratsiya) sezilyapti.", "Tebranish qayerda va qanday tezlikda sezilyapti?"],
    warning: ["Panelda ogohlantiruvchi belgi yondi.", "Belgi qanday ko'rinishda va qaysi rangda?"],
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

const copyText = {
  uz: {
    greeting: "Assalomu alaykum! ",
    car: "Avtomobil — ",
    time: "Kelish qulay vaqt — ",
    askTime: "Qachon va qayerga kelish mumkinligini ayta olasizmi?",
    emptyErr: "Xabar matnini kiriting."
  },
  ru: {
    greeting: "Здравствуйте! ",
    car: "Автомобиль — ",
    time: "Удобно приехать — ",
    askTime: "Подскажите, когда и куда можно подъехать?",
    emptyErr: "Введите текст сообщения."
  }
};

let currentLang = "uz";

for (const el of document.querySelectorAll("[data-ru]")) {
  el.dataset.uz = el.textContent;
}
for (const el of document.querySelectorAll("[data-ru-html]")) {
  el.dataset.uzHtml = el.innerHTML;
}
for (const el of document.querySelectorAll("[data-ru-placeholder]")) {
  el.dataset.uzPlaceholder = el.getAttribute("placeholder") || "";
}
for (const el of document.querySelectorAll("[data-ru-aria]")) {
  el.dataset.uzAria = el.getAttribute("aria-label") || "";
}
for (const el of document.querySelectorAll("[data-ru-alt]")) {
  el.dataset.uzAlt = el.getAttribute("alt") || "";
}

// Local display fonts vary in width. Keep both lines clear of the photo controls.
const headline = document.querySelector("#headline");
function fitHeadline() {
  for (const line of headline.children) {
    if (line.offsetWidth) {
      line.style.setProperty("--fit", headline.clientWidth / line.offsetWidth);
    }
  }
}
fitHeadline();
if ("ResizeObserver" in window) {
  new ResizeObserver(fitHeadline).observe(headline);
} else {
  window.addEventListener("resize", fitHeadline);
}

function updatePrompt() {
  comment.placeholder = topics[currentLang][topic.value][1];
}

function composeMessage() {
  const c = copyText[currentLang];
  const lines = [c.greeting + topics[currentLang][topic.value][0]];
  if (car.value.trim()) lines.push(c.car + car.value.trim() + ".");
  if (comment.value.trim()) lines.push(comment.value.trim());
  if (time.value.trim()) lines.push(c.time + time.value.trim() + ".");
  if (topic.value !== "other") lines.push(c.askTime);
  return lines.join("\n");
}

function updateLinks() {
  const text = message.value.trim();
  message.setCustomValidity(text ? "" : copyText[currentLang].emptyErr);
  const tgUrl = new URL(telegramBase);
  const waUrl = new URL(whatsappBase);
  if (text) {
    tgUrl.searchParams.set("text", text);
    waUrl.searchParams.set("text", text);
  }
  telegram.href = tgUrl.href;
  whatsapp.href = waUrl.href;
}

function setLang(lang) {
  currentLang = lang === "ru" ? "ru" : "uz";
  document.documentElement.lang = currentLang;
  document.title = META[currentLang].title;
  if (metaDesc) metaDesc.setAttribute("content", META[currentLang].desc);

  for (const btn of document.querySelectorAll("[data-set-lang]")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.setLang === currentLang));
  }
  for (const el of document.querySelectorAll("[data-ru]")) {
    el.textContent = currentLang === "ru" ? el.dataset.ru : el.dataset.uz;
  }
  for (const el of document.querySelectorAll("[data-ru-html]")) {
    el.innerHTML = currentLang === "ru" ? el.dataset.ruHtml : el.dataset.uzHtml;
  }
  for (const el of document.querySelectorAll("[data-ru-placeholder]")) {
    el.setAttribute("placeholder", currentLang === "ru" ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  }
  for (const el of document.querySelectorAll("[data-ru-aria]")) {
    el.setAttribute("aria-label", currentLang === "ru" ? el.dataset.ruAria : el.dataset.uzAria);
  }
  for (const el of document.querySelectorAll("[data-ru-alt]")) {
    el.setAttribute("alt", currentLang === "ru" ? el.dataset.ruAlt : el.dataset.uzAlt);
  }

  updatePrompt();
  if (!review.hidden) {
    message.value = composeMessage();
  }
  updateLinks();
  requestAnimationFrame(fitHeadline);
}

for (const btn of document.querySelectorAll("[data-set-lang]")) {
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
  message.value = composeMessage();
  updateLinks();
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
