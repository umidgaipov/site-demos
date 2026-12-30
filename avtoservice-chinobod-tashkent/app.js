"use strict";

const paints = document.querySelector(".paints");
const finish = document.getElementById("finish");
const samples = document.querySelector(".samples");
const message = document.getElementById("message");
const hint = document.getElementById("hint");
const whatsapp = document.getElementById("whatsapp");
const whatsappURL = whatsapp.href;
const metaDesc = document.querySelector('meta[name="description"]');

const metaText = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.getAttribute("content") : ""
  },
  ru: {
    title: "Кузовной ремонт и покраска авто в Ташкенте · Avtoservice chinobod",
    desc: "Кузовной ремонт и покраска автомобилей в Ташкенте — Avtoservice chinobod. Отметьте повреждение и подготовьте сообщение мастеру."
  }
};

const i18n = {
  uz: {
    initialText: message.textContent,
    instructions: hint.textContent,
    copied: "Matn nusxalandi. Uni chatga joylab, detal surati va avtomobil modelini qo'shing.",
    manual: "Belgilangan matnni qo'lda nusxalab, chatga joylang.",
    conj: " va ",
    issues: { scratch: "tirnalish", dent: "botiqlik", chip: "qirindi" },
    buildMessage: desc =>
      "Assalomu alaykum! Kuzovda " + desc +
      " bor. Ta'mirni muhokama qilmoqchiman. Ko'rikka qachon kelsam bo'ladi?"
  },
  ru: {
    initialText: "Здравствуйте! Хочу обсудить кузовной ремонт и покраску авто. Когда можно подъехать на осмотр?",
    instructions: "В Telegram и Instagram вставьте скопированный текст. В чате добавьте фото детали и модель авто.",
    copied: "Текст скопирован. Вставьте его в чат и добавьте фото детали и модель авто.",
    manual: "Скопируйте выделенный текст вручную и вставьте его в чат.",
    conj: " и ",
    issues: { scratch: "царапина", dent: "вмятина", chip: "скол" },
    buildMessage: desc =>
      "Здравствуйте! На кузове " + desc +
      ". Хочу обсудить ремонт. Когда можно подъехать на осмотр?"
  }
};

let currentLang = "uz";

document.querySelectorAll("[data-ru]").forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll("[data-ru-aria]").forEach(el => { el.dataset.uzAria = el.getAttribute("aria-label") || ""; });
document.querySelectorAll("[data-ru-title]").forEach(el => { el.dataset.uzTitle = el.getAttribute("title") || ""; });
document.querySelectorAll("[data-ru-value]").forEach(el => { el.dataset.uzValue = el.value; });

function changePaint() {
  const selected = paints.querySelector("input:checked");
  document.documentElement.dataset.tone = selected.parentElement.dataset.tone;
  finish.textContent = currentLang === "ru" ? selected.dataset.ruValue : selected.dataset.uzValue;
}

function prepareMessage() {
  const t = i18n[currentLang];
  const issues = Array.from(samples.querySelectorAll("input:checked"), item => t.issues[item.value]);
  if (issues.length) {
    const last = issues.pop();
    const description = issues.length ? issues.join(", ") + t.conj + last : last;
    message.textContent = t.buildMessage(description);
  } else {
    message.textContent = t.initialText;
  }
  whatsapp.href = whatsappURL + "?text=" + encodeURIComponent(message.textContent);
  hint.textContent = t.instructions;
}

function setLang(lang) {
  currentLang = lang === "ru" ? "ru" : "uz";
  document.documentElement.lang = currentLang;
  document.title = metaText[currentLang].title;
  if (metaDesc) metaDesc.setAttribute("content", metaText[currentLang].desc);
  document.querySelectorAll("[data-set-lang]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.setLang === currentLang));
  });
  document.querySelectorAll("[data-ru]").forEach(el => {
    el.textContent = currentLang === "ru" ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll("[data-ru-aria]").forEach(el => {
    el.setAttribute("aria-label", currentLang === "ru" ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll("[data-ru-title]").forEach(el => {
    el.setAttribute("title", currentLang === "ru" ? el.dataset.ruTitle : el.dataset.uzTitle);
  });
  changePaint();
  prepareMessage();
}

function selectMessage() {
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(message);
  selection.removeAllRanges();
  selection.addRange(range);
  return selection;
}

function copyManually() {
  const selection = selectMessage();
  try {
    if (document.execCommand("copy")) {
      selection.removeAllRanges();
      return true;
    }
  } catch {
    // Keep the text selected if the platform disallows clipboard access.
  }
  return false;
}

async function copyMessage() {
  let copied;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(message.textContent);
      copied = true;
    } catch {
      copied = copyManually();
    }
  } else {
    copied = copyManually();
  }
  hint.textContent = copied ? i18n[currentLang].copied : i18n[currentLang].manual;
}

document.querySelectorAll("[data-set-lang]").forEach(btn => {
  btn.addEventListener("click", () => setLang(btn.dataset.setLang));
});
paints.addEventListener("change", changePaint);
samples.addEventListener("change", prepareMessage);
document.getElementById("copy").addEventListener("click", copyMessage);
// Let the original link open on the same gesture, even if copying is blocked.
document.querySelectorAll("a[data-copy]").forEach(link => link.addEventListener("click", copyMessage));
window.addEventListener("pageshow", () => {
  changePaint();
  prepareMessage();
});
