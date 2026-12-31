"use strict";

const booking = document.querySelector("#booking");
const details = document.querySelector("#details");
const review = document.querySelector("#review");
const topic = document.querySelector("#topic");
const car = document.querySelector("#car");
const comment = document.querySelector("#comment");
const time = document.querySelector("#time");
const message = document.querySelector("#message");
const telegramLink = document.querySelector("#telegram");
const copyBtn = document.querySelector("#copy-btn");
const copyStatus = document.querySelector("#copy-status");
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
    askWhen: "Qachon ko‘rikka kelsam bo‘ladi va ustalar bandligi qanday?",
    emptyMsg: "Xabar matnini kiriting.",
    copied: "Matn nusxalandi — Telegramga joylab yuboring.",
    copyFail: "Matnni belgilab qo‘lda nusxalang."
  },
  ru: {
    title: "Автосервис на Бешёгоч в Ташкенте — кузовной ремонт и покраска",
    description: "Автосервис в Ташкенте, Чиланзарский район, ул. Бешёгоч, 71. Кузовной ремонт, геометрия, покраска, удаление вмятин, полировка и сварка.",
    greeting: "Здравствуйте! ",
    carPrefix: "Автомобиль — ",
    timePrefix: "Удобно приехать — ",
    askWhen: "Подскажите, когда можно подъехать на осмотр и какая сейчас загрузка мастеров?",
    emptyMsg: "Введите текст сообщения.",
    copied: "Текст скопирован — вставьте его в Telegram.",
    copyFail: "Выделите текст и скопируйте вручную."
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
    visit: ["Avtomobilni ko‘rikka olib kelmoqchiman.", "Qaysi detalga yordam kerak?"],
    body: ["Kuzov ta’miri va geometriya (robot-kostoprav) bo‘yicha yozilmoqchiman.", "Qaysi qism shikastlangan?"],
    geometry: ["Kuzov geometriyasini tekshirtirib, tiklatmoqchiman.", "Zarba qaysi tomondan bo‘lgan?"],
    paint: ["Avtomalyar ishlari (rang tanlash va bo‘yash) kerak.", "Qaysi detallarni bo‘yash kerak?"],
    dent: ["Bo‘yashsiz chuqurchalarni vakuum usulida olib tashlamoqchiman.", "Chuqurcha qaysi qismda va o‘lchami qanday?"],
    polish: ["Polirovka va himoya qoplamasi (keramika) qildirmoqchiman.", "Butun kuzovmi yoki alohida qismlarmi?"],
    scratch: ["Tirnalishlarni bartaraf etish va kosmetik ta’mir kerak.", "Tirnalishlar qaysi detalda joylashgan?"],
    welding: ["Payvandlash ishlari bo‘yicha murojaat qilmoqchiman.", "Qayerda payvandlash ishi kerak?"],
    other: ["Maslahat olmoqchiman.", "Savolingizni yozing"]
  },
  ru: {
    visit: ["Хочу записаться на осмотр автомобиля.", "Какой детали нужна работа?"],
    body: ["Нужен кузовной ремонт и восстановление геометрии (робот-костоправ).", "Какая часть автомобиля повреждена?"],
    geometry: ["Хочу проверить и восстановить геометрию кузова.", "С какой стороны было повреждение?"],
    paint: ["Нужны автомалярные работы (подбор цвета и покраска).", "Какие детали нужно покрасить?"],
    dent: ["Хочу убрать вмятины без покраски (вакуумным методом).", "Где находится вмятина и какого она размера?"],
    polish: ["Интересует полировка кузова и защитное покрытие (керамика).", "Весь кузов или отдельные детали?"],
    scratch: ["Нужно устранение царапин и косметический ремонт.", "На каких деталях есть царапины?"],
    welding: ["Нужны сварочные работы.", "Где требуется сварка?"],
    other: ["Хочу проконсультироваться.", "Задайте вопрос мастерам"]
  }
};

function updatePrompt() {
  comment.placeholder = topicsByLang[currentLang][topic.value][1];
}

function clearCopyStatus() {
  copyStatus.textContent = "";
}

function showDetails() {
  review.hidden = true;
  details.hidden = false;
  clearCopyStatus();
  booking.scrollTop = 0;
  topic.focus({ preventScroll: true });
}

function validateMessage() {
  const text = message.value.trim();
  message.setCustomValidity(text ? "" : i18n[currentLang].emptyMsg);
  return text;
}

function composeMessage() {
  const t = i18n[currentLang];
  const lines = [t.greeting + topicsByLang[currentLang][topic.value][0]];
  if (car.value.trim()) lines.push(t.carPrefix + car.value.trim() + ".");
  if (comment.value.trim()) lines.push(comment.value.trim());
  if (time.value.trim()) lines.push(t.timePrefix + time.value.trim() + ".");
  if (topic.value !== "other") lines.push(t.askWhen);
  message.value = lines.join("\n");
  validateMessage();
}

function fallbackCopy(text) {
  const prevStart = message.selectionStart;
  const prevEnd = message.selectionEnd;
  message.focus({ preventScroll: true });
  message.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch (_) {
    ok = false;
  }
  if (typeof prevStart === "number" && typeof prevEnd === "number") {
    message.setSelectionRange(prevStart, prevEnd);
  }
  return ok && text.length > 0;
}

async function copyMessage() {
  const text = validateMessage();
  if (!text) {
    message.reportValidity();
    return false;
  }
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      copyStatus.textContent = i18n[currentLang].copied;
      return true;
    } catch (_) {
      // Fall through to execCommand fallback.
    }
  }
  const ok = fallbackCopy(text);
  copyStatus.textContent = ok ? i18n[currentLang].copied : i18n[currentLang].copyFail;
  return ok;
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
  clearCopyStatus();
  if (!review.hidden) composeMessage();
  else validateMessage();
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
  clearCopyStatus();
  details.hidden = true;
  review.hidden = false;
  booking.scrollTop = 0;
  message.focus({ preventScroll: true });
});
message.addEventListener("input", () => {
  validateMessage();
  clearCopyStatus();
});

copyBtn.addEventListener("click", () => {
  copyMessage();
});

// Telegram link stays clean (no ?text= query param); copy request text to clipboard on click.
telegramLink.addEventListener("click", event => {
  const text = validateMessage();
  if (!text) {
    event.preventDefault();
    message.reportValidity();
    return;
  }
  copyMessage();
});

setLang("uz");
