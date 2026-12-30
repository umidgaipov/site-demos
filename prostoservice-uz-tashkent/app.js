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

let currentLang = "uz";
let messageEdited = false;

const I18N = {
  uz: {
    title: "Toshkentdagi ProStoService_uz avtoservisi — avtotexmarkazga yozilish",
    description: "Toshkentdagi ProStoService_uz avtoservisi va avtotexmarkazi: avtodiagnostika, texnik xizmat ko'rsatish va deteyling. Avtomobil bo'yicha vazifani yozing va telefon, Telegram-guruh yoki Instagram orqali bog'laning.",
    topics: {
      visit: ["Ko'rikka yozilmoqchiman.", "Nimani tekshirmoqchisiz?"],
      diagnostics: ["Avtodiagnostikaga yozilmoqchiman.", "Nimani diagnostika qilish kerak?"],
      suspension: ["Osma qismini tekshirtirmoqchiman.", "Yurganda yoki notekis yo'lda nimani sezdingiz?"],
      brakes: ["Tormozlarni tekshirtirmoqchiman.", "Tormozlashda nima sodir bo'lyapti?"],
      noise: ["Begona ovoz eshitilyapti.", "Ovoz qayerdan eshitiladi va qachon paydo bo'ladi?"],
      vibration: ["Tebranish sezilyapti.", "Tebranish qayerda va qaysi tezlikda seziladi?"],
      warning: ["Panelda indikator yondi.", "Belgi qanday ko'rinishda va rangi qanaqa?"],
      detailing: ["Avtomobil deteylingi qiziqtiryapti.", "Qanday parvarish ishlari qiziqtiryapti?"],
      other: ["Maslahat olmoqchiman.", "Servisga savolingizni yozing"]
    },
    greeting: "Assalomu alaykum! ",
    carPrefix: "Avtomobil — ",
    timePrefix: "Kelish qulay — ",
    askTime: "Qachon kelish mumkinligini aytib bera olasizmi?",
    emptyErr: "Xabar matnini kiriting.",
    destTg: "Telegram-guruhga",
    destIg: "Instagram'dagi xabarga",
    copied: dest => "Matn nusxalandi. Uni " + dest + " joylashtiring.",
    copyManual: dest => "Avtomatik nusxa olib bo'lmadi. Belgilangan matnni nusxalab, " + dest + " joylashtiring.",
    defaultCopy: "Assalomu alaykum! Avtotexmarkazga yozilmoqchiman."
  },
  ru: {
    title: "Автосервис ProStoService_uz в Ташкенте — запись в автотехцентр",
    description: "Автосервис и автотехцентр ProStoService_uz в Ташкенте: автодиагностика, обслуживание и детейлинг. Опишите задачу по автомобилю и свяжитесь по телефону, в Telegram-группе или Instagram.",
    topics: {
      visit: ["Хочу записаться на осмотр.", "Что хотите проверить?"],
      diagnostics: ["Хочу записаться на автодиагностику.", "Что нужно продиагностировать?"],
      suspension: ["Хочу проверить подвеску.", "Что заметили на ходу или на неровностях?"],
      brakes: ["Хочу проверить тормоза.", "Что происходит при торможении?"],
      noise: ["Слышу посторонний звук.", "Откуда слышен звук и когда он появляется?"],
      vibration: ["Чувствую вибрацию.", "Где ощущается вибрация и на какой скорости?"],
      warning: ["На панели загорелся индикатор.", "Как выглядит значок и какого он цвета?"],
      detailing: ["Интересует детейлинг автомобиля.", "Какие работы по уходу интересуют?"],
      other: ["Хочу проконсультироваться.", "Задайте вопрос сервису"]
    },
    greeting: "Здравствуйте! ",
    carPrefix: "Автомобиль — ",
    timePrefix: "Удобно приехать — ",
    askTime: "Подскажите, когда можно подъехать?",
    emptyErr: "Введите текст сообщения.",
    destTg: "Telegram-группу",
    destIg: "сообщение в Instagram",
    copied: dest => "Текст скопирован. Вставьте его в " + dest + ".",
    copyManual: dest => "Не удалось скопировать автоматически. Скопируйте выделенный текст и вставьте его в " + dest + ".",
    defaultCopy: "Здравствуйте! Хочу записаться в автотехцентр."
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

function updateValidity() {
  const text = message.value.trim();
  statusLine.textContent = "";
  message.setCustomValidity(text ? "" : I18N[currentLang].emptyErr);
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
  updateValidity();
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
  updateValidity();
  details.hidden = true;
  review.hidden = false;
  booking.scrollTop = 0;
  message.focus({ preventScroll: true });
});
message.addEventListener("input", () => {
  messageEdited = true;
  updateValidity();
});

function attachCopyHandler(link, destKey) {
  link.addEventListener("click", event => {
    if (!message.reportValidity()) {
      event.preventDefault();
      return;
    }
    const t = I18N[currentLang];
    const destination = t[destKey];
    const copied = () => {
      statusLine.textContent = t.copied(destination);
    };
    const copyManually = () => {
      message.focus();
      message.select();
      statusLine.textContent = t.copyManual(destination);
    };
    // Start copying during the click. The unmodified link opens in its own tab.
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
    const text = (message.value || "").trim() || I18N[currentLang].defaultCopy;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  });
});

setLang("uz");
