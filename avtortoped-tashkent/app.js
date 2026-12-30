"use strict";

const I18N = {
  uz: {
    title: "Toshkentda Avtortoped — razval-sxojdeniye, balansirovka va shinomontaj",
    description: "Toshkentdagi Ko'kcha Darvoza ko'chasi, 556G-uydagi Avtortoped avtoservisi: razval-sxojdeniye, balansirovka va shinomontaj. Muammoni yozing va telefon, Instagram yoki Telegram-kanal orqali bog'laning.",
    topics: {
      visit: ["Servisga yozilmoqchiman.", "Nima qilish kerak?"],
      alignment: ["Razval-sxojdeniye qildirmoqchiman.", "Mashina yo'lda o'zini qanday tutmoqda?"],
      balancing: ["G'ildiraklarni balansirovka qildirmoqchiman.", "Nechta g'ildirak va o'lchami qanday?"],
      pull: ["Mashina bir tomonga tortyapti.", "Qaysi tomonga tortyapti va qachon seziladi?"],
      vibration: ["Tebranish (vibratsiya) sezilmoqda.", "Tebranish qayerda va qaysi tezlikda seziladi?"],
      tires: ["Shinomontaj kerak.", "Shina o'lchami va nima qilish kerak?"],
      other: ["Maslahat olmoqchiman.", "Servisga savol bering"]
    },
    greeting: "Assalomu alaykum! ",
    carLine: v => `Avtomobil — ${v}.`,
    timeLine: v => `Kelish qulay vaqt — ${v}.`,
    tail: "Qachon borishim mumkin?",
    emptyMsg: "Xabar matnini kiriting.",
    copied: dest => `Matn nusxalandi. Uni ${dest}ga joylashtiring.`,
    manual: dest => `Avtomatik nusxalab bo'lmadi. Belgilangan matnni nusxalab ${dest}ga joylashtiring.`,
    destIg: "Instagram xabar",
    destTg: "Telegram'dagi servis xabar",
    defaultContactMsg: "Assalomu alaykum! Servisga yozilmoqchiman.",
  },
  ru: {
    title: "Автортопед в Ташкенте — развал-схождение, балансировка и шиномонтаж",
    description: "Автосервис Автортопед в Ташкенте, улица Кукча Дарвоза, 556Г: развал-схождение, балансировка и шиномонтаж. Опишите задачу и свяжитесь по телефону, в Instagram или через Telegram-канал.",
    topics: {
      visit: ["Хочу записаться в сервис.", "Что нужно сделать?"],
      alignment: ["Хочу сделать развал-схождение.", "Как машина ведёт себя на дороге?"],
      balancing: ["Хочу сделать балансировку колёс.", "Сколько колёс и какой у них размер?"],
      pull: ["Машину уводит в сторону.", "В какую сторону уводит и когда это заметно?"],
      vibration: ["Чувствую вибрацию.", "Где ощущается вибрация и на какой скорости?"],
      tires: ["Нужен шиномонтаж.", "Размер шин и что нужно сделать?"],
      other: ["Хочу проконсультироваться.", "Задайте вопрос сервису"]
    },
    greeting: "Здравствуйте! ",
    carLine: v => `Автомобиль — ${v}.`,
    timeLine: v => `Удобно приехать — ${v}.`,
    tail: "Подскажите, когда можно подъехать?",
    emptyMsg: "Введите текст сообщения.",
    copied: dest => `Текст скопирован. Вставьте его в ${dest}.`,
    manual: dest => `Не удалось скопировать автоматически. Скопируйте выделенный текст и вставьте его в ${dest}.`,
    destIg: "сообщение в Instagram",
    destTg: "сообщение сервису в Telegram",
    defaultContactMsg: "Здравствуйте! Хочу записаться в сервис.",
  }
};

let currentLang = "uz";
document.querySelectorAll("[data-ru]").forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll("[data-ru-html]").forEach(el => { el.dataset.uzHtml = el.innerHTML; });
document.querySelectorAll("[data-ru-placeholder]").forEach(el => { el.dataset.uzPlaceholder = el.getAttribute("placeholder") || ""; });
document.querySelectorAll("[data-ru-aria]").forEach(el => { el.dataset.uzAria = el.getAttribute("aria-label") || ""; });
document.querySelectorAll("[data-ru-alt]").forEach(el => { el.dataset.uzAlt = el.getAttribute("alt") || ""; });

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
    line.style.setProperty("--fit", headline.clientWidth / (line.offsetWidth || 1));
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
  message.setCustomValidity(text ? "" : I18N[currentLang].emptyMsg);
}

function buildMessage() {
  const t = I18N[currentLang];
  const lines = [t.greeting + t.topics[topic.value][0]];
  if (car.value.trim()) lines.push(t.carLine(car.value.trim()));
  if (comment.value.trim()) lines.push(comment.value.trim());
  if (time.value.trim()) lines.push(t.timeLine(time.value.trim()));
  if (topic.value !== "other") lines.push(t.tail);
  message.value = lines.join("\n");
  updateValidity();
}

function setLang(lang) {
  currentLang = lang === "ru" ? "ru" : "uz";
  const t = I18N[currentLang];
  document.documentElement.lang = currentLang;
  document.title = t.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", t.description);

  document.querySelectorAll("[data-ru]").forEach(el => {
    el.textContent = currentLang === "ru" ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll("[data-ru-html]").forEach(el => {
    el.innerHTML = currentLang === "ru" ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll("[data-ru-placeholder]").forEach(el => {
    el.setAttribute("placeholder", currentLang === "ru" ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  document.querySelectorAll("[data-ru-aria]").forEach(el => {
    el.setAttribute("aria-label", currentLang === "ru" ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll("[data-ru-alt]").forEach(el => {
    el.setAttribute("alt", currentLang === "ru" ? el.dataset.ruAlt : el.dataset.uzAlt);
  });
  document.querySelectorAll("[data-set-lang]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.setLang === currentLang));
  });

  fitHeadline();
  updatePrompt();
  if (!review.hidden) buildMessage();
}

document.querySelectorAll("[data-set-lang]").forEach(btn => {
  btn.addEventListener("click", () => setLang(btn.dataset.setLang));
});

details.addEventListener("submit", event => {
  event.preventDefault();
  buildMessage();
  details.hidden = true;
  review.hidden = false;
  booking.scrollTop = 0;
  message.focus({ preventScroll: true });
});
message.addEventListener("input", updateValidity);

function attachCopyHandler(link, destKey) {
  link.addEventListener("click", event => {
    if (!message.reportValidity()) {
      event.preventDefault();
      return;
    }
    const t = I18N[currentLang];
    const dest = t[destKey];
    const copied = () => {
      statusLine.textContent = t.copied(dest);
    };
    const copyManually = () => {
      message.focus();
      message.select();
      statusLine.textContent = t.manual(dest);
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

attachCopyHandler(instagram, "destIg");
attachCopyHandler(telegram, "destTg");

document.querySelectorAll("[data-copy-contact]").forEach(link => {
  link.addEventListener("click", () => {
    const text = (message.value || "").trim() || I18N[currentLang].defaultContactMsg;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  });
});

setLang("uz");
