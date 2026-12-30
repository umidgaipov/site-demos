"use strict";

const paints = document.querySelector(".paints");
const finish = document.getElementById("finish");
const samples = document.querySelector(".samples");
const message = document.getElementById("message");
const hint = document.getElementById("hint");
const titleEl = document.querySelector("title");
const metaDesc = document.querySelector('meta[name="description"]');

const COPY = {
  uz: {
    initialText: "Assalomu alaykum! Avto kuzov ta'miri va bo'yash bo'yicha maslahatlashmoqchiman. Ko'rikka qachon kelishim mumkin?",
    hintDefault: "Telegram-kanal yoki Instagramda nusxalangan matnni joylashtiring. Xabarga detal surati va avtomobil modelini ham qo'shing.",
    hintCopied: "Matn nusxalandi. Uni xabarga joylashtiring va detal surati hamda avtomobil modelini qo'shing.",
    hintManual: "Ajratilgan matnni qo'lda nusxalang va xabarga joylashtiring.",
    msgPrefix: "Assalomu alaykum! Kuzovda ",
    msgSuffix: " bor. Ta'mirni muhokama qilmoqchiman. Ko'rikka qachon kelishim mumkin?",
    joinLast: " va "
  },
  ru: {
    initialText: "Здравствуйте! Хочу обсудить кузовной ремонт и покраску авто. Когда можно подъехать на осмотр?",
    hintDefault: "В Telegram-канале или Instagram вставьте скопированный текст. В сообщении добавьте фото детали и модель авто.",
    hintCopied: "Текст скопирован. Вставьте его в сообщение и добавьте фото детали и модель авто.",
    hintManual: "Скопируйте выделенный текст вручную и вставьте его в сообщение.",
    msgPrefix: "Здравствуйте! На кузове ",
    msgSuffix: ". Хочу обсудить ремонт. Когда можно подъехать на осмотр?",
    joinLast: " и "
  }
};

let currentLang = "uz";
let copyState = "default";

function snapshotUz() {
  if (titleEl) titleEl.dataset.uz = titleEl.textContent;
  if (metaDesc) metaDesc.dataset.uzContent = metaDesc.getAttribute("content") || "";
  document.querySelectorAll("[data-ru]").forEach(el => {
    if (el.tagName !== "INPUT" && el.tagName !== "TITLE" && el.dataset.uz === undefined) {
      el.dataset.uz = el.textContent;
    }
  });
  document.querySelectorAll("[data-ru-html]").forEach(el => {
    if (el.dataset.uzHtml === undefined) el.dataset.uzHtml = el.innerHTML;
  });
  document.querySelectorAll("[data-ru-aria]").forEach(el => {
    if (el.dataset.uzAria === undefined) el.dataset.uzAria = el.getAttribute("aria-label") || "";
  });
  document.querySelectorAll("[data-ru-title]").forEach(el => {
    if (el.dataset.uzTitle === undefined) el.dataset.uzTitle = el.getAttribute("title") || "";
  });
  document.querySelectorAll("[data-ru-val]").forEach(el => {
    if (el.dataset.uzVal === undefined) el.dataset.uzVal = el.value;
  });
}

function updateHint() {
  const t = COPY[currentLang];
  if (copyState === "copied") hint.textContent = t.hintCopied;
  else if (copyState === "manual") hint.textContent = t.hintManual;
  else hint.textContent = t.hintDefault;
}

function changePaint() {
  const selected = paints.querySelector("input:checked");
  document.documentElement.dataset.tone = selected.parentElement.dataset.tone;
  finish.textContent = currentLang === "ru" ? (selected.dataset.ru || selected.value) : selected.value;
}

function prepareMessage(resetHint = true) {
  const t = COPY[currentLang];
  const issues = Array.from(samples.querySelectorAll("input:checked"), item =>
    currentLang === "ru" ? (item.dataset.ruVal || item.value) : (item.dataset.uzVal || item.value)
  );
  if (issues.length) {
    const last = issues.pop();
    const description = issues.length ? issues.join(", ") + t.joinLast + last : last;
    message.textContent = t.msgPrefix + description + t.msgSuffix;
  } else {
    message.textContent = t.initialText;
  }
  if (resetHint) copyState = "default";
  updateHint();
}

function setLang(lang) {
  currentLang = lang === "ru" ? "ru" : "uz";
  document.documentElement.lang = currentLang;
  if (titleEl && titleEl.dataset.ru) {
    document.title = currentLang === "ru" ? titleEl.dataset.ru : titleEl.dataset.uz;
  }
  if (metaDesc && metaDesc.dataset.ruContent) {
    metaDesc.setAttribute("content", currentLang === "ru" ? metaDesc.dataset.ruContent : metaDesc.dataset.uzContent);
  }
  document.querySelectorAll("[data-ru]").forEach(el => {
    if (el.tagName !== "INPUT" && el.tagName !== "TITLE") {
      el.textContent = currentLang === "ru" ? el.dataset.ru : el.dataset.uz;
    }
  });
  document.querySelectorAll("[data-ru-html]").forEach(el => {
    el.innerHTML = currentLang === "ru" ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll("[data-ru-aria]").forEach(el => {
    el.setAttribute("aria-label", currentLang === "ru" ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll("[data-ru-title]").forEach(el => {
    el.setAttribute("title", currentLang === "ru" ? el.dataset.ruTitle : el.dataset.uzTitle);
  });
  document.querySelectorAll("[data-set-lang]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.setLang === currentLang));
  });
  changePaint();
  prepareMessage(false);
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
  copyState = copied ? "copied" : "manual";
  updateHint();
}

snapshotUz();
document.querySelectorAll("[data-set-lang]").forEach(btn => {
  btn.addEventListener("click", () => setLang(btn.dataset.setLang));
});
paints.addEventListener("change", changePaint);
samples.addEventListener("change", () => prepareMessage(true));
document.getElementById("copy").addEventListener("click", copyMessage);
document.querySelectorAll("a[data-copy]").forEach(link => link.addEventListener("click", copyMessage));
window.addEventListener("pageshow", () => {
  changePaint();
  prepareMessage(true);
});
setLang("uz");
