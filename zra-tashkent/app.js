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

// Local display fonts vary in width. Keep both lines clear of the photo controls.
const headline = document.querySelector("#headline");
function fitHeadline() {
  for (const line of headline.children) {
    if (!line.offsetWidth) continue;
    line.style.setProperty("--fit", Math.min(1.15, headline.clientWidth / line.offsetWidth));
  }
}
fitHeadline();
if ("ResizeObserver" in window) {
  new ResizeObserver(fitHeadline).observe(headline);
} else {
  window.addEventListener("resize", fitHeadline);
}

const i18n = {
  uz: {
    greeting: "Assalomu alaykum! ",
    carLabel: "Avtomobil — ",
    timeLabel: "Kelishga qulay vaqt — ",
    whereWhen: "Qayerga va qachon borish mumkinligini ayta olasizmi?",
    validity: "Xabar matnini kiriting.",
    manual: dest => "Avtomatik nusxalab bo'lmadi. Belgilangan matnni nusxalab, " + dest + " ga joylashtiring.",
    copied: dest => "Matn nusxalandi. Uni " + dest + " ga joylashtiring.",
    igDest: "Instagram xabariga",
    tgDest: "Telegram kanalga",
    fallbackContact: "Assalomu alaykum! Servisga yozilmoqchiman.",
    topics: {
      visit: ["Ko'rikka yozilmoqchiman.", "Nimani tekshirmoqchisiz?"],
      suspension: ["Podveskani tekshirtirmoqchiman.", "Yurishda yoki notekis yo'lda nima sezdingiz?"],
      brakes: ["Tormozlarni tekshirtirmoqchiman.", "Tormoz bosganda nima bo'lyapti?"],
      noise: ["Begona tovush eshityapman.", "Tovush qayerdan va qachon paydo bo'ladi?"],
      vibration: ["Vibratsiya sezyapman.", "Vibratsiya qayerda va qanday tezlikda seziladi?"],
      warning: ["Panelda indikator yondi.", "Belgi qanday ko'rinishda va rangi qanaqa?"],
      other: ["Maslahat olmoqchiman.", "Servisga savolingizni yozing"]
    }
  },
  ru: {
    greeting: "Здравствуйте! ",
    carLabel: "Автомобиль — ",
    timeLabel: "Удобно приехать — ",
    whereWhen: "Подскажите, куда и когда можно подъехать?",
    validity: "Введите текст сообщения.",
    manual: dest => "Не удалось скопировать автоматически. Скопируйте выделенный текст и вставьте его в " + dest + ".",
    copied: dest => "Текст скопирован. Вставьте его в " + dest + ".",
    igDest: "сообщение в Instagram",
    tgDest: "Telegram-канал",
    fallbackContact: "Здравствуйте! Хочу записаться в сервис.",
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

const titleEl = document.querySelector("title");
const metaDesc = document.querySelector('meta[name="description"]');
const langBtns = document.querySelectorAll("[data-set-lang]");
const textNodes = document.querySelectorAll("[data-ru]");
const phNodes = document.querySelectorAll("[data-ru-placeholder]");
const ariaNodes = document.querySelectorAll("[data-ru-aria]");
const altNodes = document.querySelectorAll("[data-ru-alt]");

textNodes.forEach(el => { if (el.tagName !== "TITLE") el.dataset.uz = el.textContent; });
phNodes.forEach(el => { el.dataset.uzPlaceholder = el.getAttribute("placeholder") || ""; });
ariaNodes.forEach(el => { el.dataset.uzAria = el.getAttribute("aria-label") || ""; });
altNodes.forEach(el => { el.dataset.uzAlt = el.getAttribute("alt") || ""; });
if (titleEl) titleEl.dataset.uz = titleEl.textContent;
if (metaDesc) metaDesc.dataset.uzContent = metaDesc.getAttribute("content") || "";

let currentLang = "uz";

function updatePrompt() {
  comment.placeholder = i18n[currentLang].topics[topic.value][1];
}

function setLang(lang) {
  currentLang = lang === "ru" ? "ru" : "uz";
  document.documentElement.lang = currentLang;
  if (titleEl) document.title = currentLang === "ru" ? (titleEl.dataset.ru || titleEl.dataset.uz) : titleEl.dataset.uz;
  if (metaDesc) metaDesc.setAttribute("content", currentLang === "ru" ? (metaDesc.dataset.ruContent || metaDesc.dataset.uzContent) : metaDesc.dataset.uzContent);
  textNodes.forEach(el => { if (el.tagName !== "TITLE") el.textContent = currentLang === "ru" ? el.dataset.ru : el.dataset.uz; });
  phNodes.forEach(el => { el.setAttribute("placeholder", currentLang === "ru" ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder); });
  ariaNodes.forEach(el => { el.setAttribute("aria-label", currentLang === "ru" ? el.dataset.ruAria : el.dataset.uzAria); });
  altNodes.forEach(el => { el.setAttribute("alt", currentLang === "ru" ? el.dataset.ruAlt : el.dataset.uzAlt); });
  langBtns.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.setLang === currentLang)));
  updatePrompt();
  requestAnimationFrame(fitHeadline);
}

langBtns.forEach(btn => btn.addEventListener("click", () => setLang(btn.dataset.setLang)));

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

function updateValidity() {
  const text = message.value.trim();
  statusLine.textContent = "";
  message.setCustomValidity(text ? "" : i18n[currentLang].validity);
}

details.addEventListener("submit", event => {
  event.preventDefault();
  const t = i18n[currentLang];
  const lines = [t.greeting + t.topics[topic.value][0]];
  if (car.value.trim()) lines.push(t.carLabel + car.value.trim() + ".");
  if (comment.value.trim()) lines.push(comment.value.trim());
  if (time.value.trim()) lines.push(t.timeLabel + time.value.trim() + ".");
  if (topic.value !== "other") lines.push(t.whereWhen);
  message.value = lines.join("\n");
  updateValidity();
  details.hidden = true;
  review.hidden = false;
  booking.scrollTop = 0;
  message.focus({ preventScroll: true });
});
message.addEventListener("input", updateValidity);

function attachCopyHandler(link, destKey) {
  const copyManually = () => {
    message.focus();
    message.select();
    statusLine.textContent = i18n[currentLang].manual(i18n[currentLang][destKey]);
  };
  link.addEventListener("click", event => {
    if (!message.reportValidity()) {
      event.preventDefault();
      return;
    }
    const copied = () => {
      statusLine.textContent = i18n[currentLang].copied(i18n[currentLang][destKey]);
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

attachCopyHandler(instagram, "igDest");
attachCopyHandler(telegram, "tgDest");

document.querySelectorAll("[data-copy-contact]").forEach(link => {
  link.addEventListener("click", () => {
    const box = document.querySelector("#message");
    const text = ((box && box.value) || "").trim() || i18n[currentLang].fallbackContact;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  });
});

setLang("uz");
