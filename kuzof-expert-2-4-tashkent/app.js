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
const metaDesc = document.querySelector('meta[name="description"]');
const langButtons = document.querySelectorAll("[data-set-lang]");

const META = {
  "uz": {
    "title": "Toshkentdagi Kuzof expert 2/4 avtoservisi — avtotexmarkaz va kuzov ta'miri",
    "desc": "Toshkentdagi Kuzof expert 2/4 avtoservisi, avtotexmarkazi va kuzov ta'miri. Avtomobildagi holatni yozing va telefon, Telegram-kanal yoki Instagram orqali tashrif vaqtini kelishib oling."
  },
  "ru": {
    "title": "Автосервис Kuzof expert 2/4 в Ташкенте — автотехцентр и кузовной ремонт",
    "desc": "Автосервис, автотехцентр и кузовной ремонт Kuzof expert 2/4 в Ташкенте. Опишите, что происходит с машиной, и договоритесь о визите по телефону, через Telegram-канал или Instagram."
  }
};

const I18N = {
  uz: {
    greeting: "Assalomu alaykum! ",
    carPrefix: "Avtomobil: ",
    timePrefix: "Kelish uchun qulay vaqt: ",
    closing: "Qachon kelsam bo'lishini ayta olasizmi?",
    emptyMsg: "Xabar matnini kiriting.",
    fallbackCopy: "Assalomu alaykum! Servisga yozilmoqchiman.",
    igCopied: "Matn nusxalandi. Uni Instagram xabariga joylashtiring.",
    igManual: "Avtomatik nusxalab bo'lmadi. Belgilangan matnni nusxalab, Instagram chatiga joylashtiring.",
    tgGroupCopied: "Matn nusxalandi. Uni Telegram-guruh xabariga joylashtiring.",
    tgGroupManual: "Avtomatik nusxalab bo'lmadi. Belgilangan matnni nusxalab, Telegram-guruhga joylashtiring.",
    tgChCopied: "Matn nusxalandi. Uni Telegram-kanalga joylashtiring.",
    tgChManual: "Avtomatik nusxalab bo'lmadi. Belgilangan matnni nusxalab, Telegram-kanalga joylashtiring.",
    copyOkPrefix: "Matn nusxalandi. Uni ",
    copyManualPrefix: "Avtomatik nusxalab bo'lmadi. Belgilangan matnni nusxalab, ",
    copySuffix: " joylashtiring.",
    destTg: "Telegram-kanalga",
    destIg: "Instagram xabariga"
  },
  ru: {
    greeting: "Здравствуйте! ",
    carPrefix: "Автомобиль — ",
    timePrefix: "Удобно приехать — ",
    closing: "Подскажите, когда можно подъехать?",
    emptyMsg: "Введите текст сообщения.",
    fallbackCopy: "Здравствуйте! Хочу записаться в сервис.",
    igCopied: "Текст скопирован. Вставьте его в сообщение в Instagram.",
    igManual: "Не удалось скопировать автоматически. Скопируйте выделенный текст и вставьте его в чат Instagram.",
    tgGroupCopied: "Текст скопирован. Вставьте его в сообщение в Telegram-группе.",
    tgGroupManual: "Не удалось скопировать автоматически. Скопируйте выделенный текст и вставьте его в Telegram-группу.",
    tgChCopied: "Текст скопирован. Вставьте его в Telegram-канал.",
    tgChManual: "Не удалось скопировать автоматически. Скопируйте выделенный текст и вставьте его в Telegram-канал.",
    copyOkPrefix: "Текст скопирован. Вставьте его в ",
    copyManualPrefix: "Не удалось скопировать автоматически. Скопируйте выделенный текст и вставьте его в ",
    copySuffix: ".",
    destTg: "Telegram-канал",
    destIg: "сообщение в Instagram"
  }
};

const topics = {
  "visit": {
    "uz": [
      "Ko'rikka yozilmoqchiman.",
      "Nimani tekshirmoqchisiz?"
    ],
    "ru": [
      "Хочу записаться на осмотр.",
      "Что хотите проверить?"
    ]
  },
  "suspension": {
    "uz": [
      "Yurish qismini tekshirtirmoqchiman.",
      "Yurishda yoki notekis yo'lda nimani sezdingiz?"
    ],
    "ru": [
      "Хочу проверить подвеску.",
      "Что заметили на ходу или на неровностях?"
    ]
  },
  "brakes": {
    "uz": [
      "Tormoz tizimini tekshirtirmoqchiman.",
      "Tormoz bosganda nima sodir bo'lyapti?"
    ],
    "ru": [
      "Хочу проверить тормоза.",
      "Что происходит при торможении?"
    ]
  },
  "body": {
    "uz": [
      "Kuzov ta'miri kerak.",
      "Shikastlanishni yoki qanday ishlar kerakligini yozing"
    ],
    "ru": [
      "Нужен кузовной ремонт.",
      "Опишите повреждение или какие работы нужны"
    ]
  },
  "noise": {
    "uz": [
      "Begona tovush eshitilyapti.",
      "Tovush qayerdan va qachon paydo bo'lyapti?"
    ],
    "ru": [
      "Слышу посторонний звук.",
      "Откуда слышен звук и когда он появляется?"
    ]
  },
  "vibration": {
    "uz": [
      "Titrash sezilyapti.",
      "Titrash qayerda va qaysi tezlikda sezilyapti?"
    ],
    "ru": [
      "Чувствую вибрацию.",
      "Где ощущается вибрация и на какой скорости?"
    ]
  },
  "warning": {
    "uz": [
      "Panelda indikator yondi.",
      "Belgi qanday ko'rinishda va qaysi rangda?"
    ],
    "ru": [
      "На панели загорелся индикатор.",
      "Как выглядит значок и какого он цвета?"
    ]
  },
  "other": {
    "uz": [
      "Maslahat olmoqchiman.",
      "Servisga savolingizni yozing"
    ],
    "ru": [
      "Хочу проконсультироваться.",
      "Задайте вопрос сервису"
    ]
  }
};

let currentLang = "uz";
let messageDirty = false;

// Cache original Uzbek DOM values before any switching happens.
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
    if (line.offsetWidth > 0) {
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
  const entry = topics[topic.value];
  if (entry && entry[currentLang]) {
    comment.placeholder = entry[currentLang][1];
  }
}

function compose() {
  const dict = I18N[currentLang];
  const lines = [dict.greeting + topics[topic.value][currentLang][0]];
  if (car.value.trim()) lines.push(dict.carPrefix + car.value.trim() + ".");
  if (comment.value.trim()) lines.push(comment.value.trim());
  if (time.value.trim()) lines.push(dict.timePrefix + time.value.trim() + ".");
  if (topic.value !== "other") lines.push(dict.closing);
  return lines.join("\n");
}

function updateLinks() {
  const text = message.value.trim();
  statusLine.textContent = "";
  message.setCustomValidity(text ? "" : I18N[currentLang].emptyMsg);

}

function setLang(lang) {
  currentLang = lang === "ru" ? "ru" : "uz";
  document.documentElement.lang = currentLang;
  document.title = META[currentLang].title;
  if (metaDesc) metaDesc.setAttribute("content", META[currentLang].desc);

  for (const btn of langButtons) {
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
  if (!review.hidden && !messageDirty) {
    message.value = compose();
  }
  updateLinks();
  fitHeadline();
  if (window.requestAnimationFrame) window.requestAnimationFrame(fitHeadline);
}

for (const btn of langButtons) {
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
  messageDirty = false;
  message.value = compose();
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

function attachCopyHandler(link, destKey) {
  link.addEventListener("click", event => {
    if (!message.reportValidity()) {
      event.preventDefault();
      return;
    }
    const copyManually = () => {
      message.focus();
      message.select();
      statusLine.textContent = I18N[currentLang].copyManualPrefix + I18N[currentLang][destKey] + I18N[currentLang].copySuffix;
    };
    const copied = () => {
      statusLine.textContent = I18N[currentLang].copyOkPrefix + I18N[currentLang][destKey] + I18N[currentLang].copySuffix;
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(message.value.trim()).then(copied, copyManually);
    } else {
      message.select();
      if (document.execCommand && document.execCommand("copy")) copied();
      else copyManually();
    }
  });
}

attachCopyHandler(telegram, "destTg");
attachCopyHandler(instagram, "destIg");

document.querySelectorAll("[data-copy-contact]").forEach(link => {
  link.addEventListener("click", () => {
    const text = (message.value || "").trim() || I18N[currentLang].fallbackCopy;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});

    }
  });
});

setLang("uz");
