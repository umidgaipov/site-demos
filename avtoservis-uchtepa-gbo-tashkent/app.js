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
const copyBtn = document.querySelector("#copy-msg");
const copyStatus = document.querySelector("#copy-status");
const metaDesc = document.querySelector('meta[name="description"]');
const whatsappBase = whatsapp.href;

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
    askWhen: "Qachon va qayerga kelish mumkinligini ayta olasizmi?",
    emptyMsg: "Xabar matnini kiriting.",
    copied: "Matn nusxalandi — Telegram chatiga joylang.",
    copyFail: "Avtomatik nusxalab bo‘lmadi — matnni qo‘lda nusxalang."
  },
  ru: {
    title: "Автосервис в Учтепинском районе Ташкента — ГБО, диагностика и автоэлектрика",
    description: "Автосервис в Ташкенте, Учтепинский район, махалля Хамдуст. Установка ГБО, компьютерная диагностика, ремонт автоэлектрики, стартеров и автокондиционеров.",
    greeting: "Здравствуйте! ",
    carPrefix: "Автомобиль — ",
    timePrefix: "Удобно приехать — ",
    askWhen: "Подскажите, куда и когда можно подъехать?",
    emptyMsg: "Введите текст сообщения.",
    copied: "Текст скопирован — вставьте его в чат Telegram.",
    copyFail: "Не удалось скопировать автоматически — выделите и скопируйте текст вручную."
  }
};

// Local display fonts vary in width. Keep lines balanced without over-stretching short words.
const headline = document.querySelector("#headline");
function fitHeadline() {
  for (const line of headline.children) {
    if (line.offsetWidth) {
      const ratio = Math.min(1.22, headline.clientWidth / line.offsetWidth);
      line.style.setProperty("--fit", ratio.toFixed(4));
    }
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
    gbo: ["Gaz-ballon uskunasini (GBO) o‘rnatish bo‘yicha yozilmoqchiman.", "Qaysi avtomobilga GBO o‘rnatmoqchisiz yoki qanday savolingiz bor?"],
    diagnostics: ["Kompyuter diagnostikasiga yozilmoqchiman.", "Avtomobilda qanday belgi yoki xatolik sezilyapti?"],
    electrics: ["Avtoelektrika ta’miri bo‘yicha murojaat qilmoqchiman.", "Qaysi elektr qismida muammo bor?"],
    starter: ["Starter ta’miri kerak.", "O‘t oldirishda nima sodir bo‘lmoqda?"],
    ac: ["Avtokonditsionerni zapravka qilish yoki ta’mirlash kerak.", "Sovutish bilan qanday muammo bor?"],
    other: ["Maslahat olmoqchiman.", "Servisga savolingizni yozing"]
  },
  ru: {
    gbo: ["Хочу записаться на установку газобаллонного оборудования (ГБО).", "На какой автомобиль нужно ГБО или какой у вас вопрос?"],
    diagnostics: ["Хочу записаться на компьютерную диагностику.", "Какие симптомы или ошибки заметили в работе автомобиля?"],
    electrics: ["Нужен ремонт автоэлектрики.", "С каким узлом электрики возникла проблема?"],
    starter: ["Нужен ремонт стартера.", "Что происходит при запуске двигателя?"],
    ac: ["Нужна заправка или ремонт автокондиционера.", "Что происходит с охлаждением?"],
    other: ["Хочу проконсультироваться.", "Задайте вопрос автосервису"]
  }
};

function updatePrompt() {
  comment.placeholder = topicsByLang[currentLang][topic.value][1];
}

function hideCopyStatus() {
  copyStatus.hidden = true;
  copyStatus.textContent = "";
}

function showDetails() {
  review.hidden = true;
  details.hidden = false;
  hideCopyStatus();
  booking.scrollTop = 0;
  topic.focus({ preventScroll: true });
}

function updateLinks() {
  const text = message.value.trim();
  message.setCustomValidity(text ? "" : i18n[currentLang].emptyMsg);
  // Keep personal Telegram link strictly without ?text= (text is copied to clipboard instead).
  const waUrl = new URL(whatsappBase);
  if (text) waUrl.searchParams.set("text", text);
  whatsapp.href = waUrl.href;
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text) {
  try {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(temp);
    return ok;
  } catch {
    return false;
  }
}

function handleCopy() {
  const text = message.value.trim();
  if (!message.reportValidity()) return false;
  copyText(text).then(ok => {
    copyStatus.textContent = ok ? i18n[currentLang].copied : i18n[currentLang].copyFail;
    copyStatus.hidden = false;
  });
  return true;
}

function composeMessage() {
  const t = i18n[currentLang];
  const lines = [t.greeting + topicsByLang[currentLang][topic.value][0]];
  if (car.value.trim()) lines.push(t.carPrefix + car.value.trim() + ".");
  if (comment.value.trim()) lines.push(comment.value.trim());
  if (time.value.trim()) lines.push(t.timePrefix + time.value.trim() + ".");
  if (topic.value !== "other") lines.push(t.askWhen);
  message.value = lines.join("\n");
  hideCopyStatus();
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
message.addEventListener("input", () => {
  hideCopyStatus();
  updateLinks();
});

telegram.addEventListener("click", event => {
  if (!handleCopy()) event.preventDefault();
});

whatsapp.addEventListener("click", event => {
  if (!message.reportValidity()) event.preventDefault();
});

copyBtn.addEventListener("click", handleCopy);

setLang("uz");
