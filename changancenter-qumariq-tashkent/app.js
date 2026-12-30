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
const metaDesc = document.querySelector('meta[name="description"]');

const META = {
  uz: {
    title: "Toshkentdagi Changancenter Qumariq avtoservisi — servisga yozilish",
    desc: "Toshkentdagi Changancenter Qumariq avtoservisi. Avtomobilda nima bo'layotganini yozing, servisga qo'ng'iroq qiling yoki Telegram-kanalga kiring."
  },
  ru: {
    title: "Автосервис Changancenter Qumariq в Ташкенте — запись в сервис",
    desc: "Автосервис Changancenter Qumariq в Ташкенте. Опишите, что происходит с машиной, позвоните в сервис или загляните в Telegram-канал."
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
    askTime: "Manzilni va qachon kelish mumkinligini ayta olasizmi?",
    emptyErr: "Xabar matnini kiriting.",
    copied: "Matn nusxalandi. Uni Telegram xabariga joylang.",
    copyFail: "Avtomatik nusxalab bo'lmadi. Belgilangan matnni nusxalab, Telegramga joylang.",
    channelDraft: "Assalomu alaykum! Ko'rikka yozilmoqchiman. Manzilni va qachon kelish mumkinligini ayta olasizmi?",
    channelCopied: "Yozilish matni nusxalandi.",
    channelFail: "Nusxalab bo'lmadi. O'zingiz yozing yoki qo'ng'iroq qiling."
  },
  ru: {
    greeting: "Здравствуйте! ",
    car: "Автомобиль — ",
    time: "Удобно приехать — ",
    askTime: "Подскажите адрес и когда можно подъехать?",
    emptyErr: "Введите текст сообщения.",
    copied: "Текст скопирован. Вставьте его в сообщение в Telegram.",
    copyFail: "Не удалось скопировать автоматически. Скопируйте выделенный текст и вставьте его в Telegram.",
    channelDraft: "Здравствуйте! Хочу записаться на осмотр. Подскажите адрес и когда можно подъехать?",
    channelCopied: "Текст записи скопирован.",
    channelFail: "Не удалось скопировать. Напишите или позвоните сами."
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

// Local display fonts vary in width. Keep all lines clear of the photo controls.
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

function validateMessage() {
  statusLine.textContent = "";
  message.setCustomValidity(message.value.trim() ? "" : copyText[currentLang].emptyErr);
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
  validateMessage();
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
  validateMessage();
  details.hidden = true;
  review.hidden = false;
  booking.scrollTop = 0;
  message.focus({ preventScroll: true });
});
message.addEventListener("input", validateMessage);

function copyManually() {
  message.focus();
  message.select();
  statusLine.textContent = copyText[currentLang].copyFail;
}

telegram.addEventListener("click", event => {
  if (!message.reportValidity()) {
    event.preventDefault();
    return;
  }
  // Start copying during the click. The unmodified link opens in its own tab.
  const copied = () => {
    statusLine.textContent = copyText[currentLang].copied;
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(message.value.trim()).then(copied, copyManually);
  } else {
    message.select();
    if (document.execCommand && document.execCommand("copy")) copied();
    else copyManually();
  }
});

// Канал не принимает готовый текст по ссылке, поэтому кладём его в буфер.
document.querySelector("#channel").addEventListener("click", () => {
  const status = document.querySelector("#channel-status");
  const c = copyText[currentLang];
  const failed = () => { status.textContent = c.channelFail; };
  if (!navigator.clipboard || !navigator.clipboard.writeText) return failed();
  navigator.clipboard.writeText(c.channelDraft).then(() => { status.textContent = c.channelCopied; }, failed);
});

setLang("uz");
