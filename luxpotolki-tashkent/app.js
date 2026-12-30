"use strict";

const metaDesc = document.querySelector('meta[name="description"]');
const pageMeta = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.getAttribute("content") : ""
  },
  ru: {
    title: "Натяжные потолки и свет в Ташкенте — Luxpotolki",
    desc: "Сравните освещение одной гостиной, рассмотрите детали натяжного потолка и обсудите расчёт и замер с Luxpotolki в Ташкенте."
  }
};

document.querySelectorAll("[data-ru]").forEach(el => {
  el.dataset.uz = el.textContent;
});
document.querySelectorAll("[data-ru-html]").forEach(el => {
  el.dataset.uzHtml = el.innerHTML;
});
document.querySelectorAll("[data-ru-placeholder]").forEach(el => {
  el.dataset.uzPlaceholder = el.getAttribute("placeholder") || "";
});
document.querySelectorAll("[data-ru-aria]").forEach(el => {
  el.dataset.uzAria = el.getAttribute("aria-label") || "";
});
document.querySelectorAll("[data-ru-alt]").forEach(el => {
  el.dataset.uzAlt = el.getAttribute("alt") || "";
});

const langButtons = document.querySelectorAll("[data-set-lang]");
const room = document.querySelector(".room");
const controls = room.querySelector(".switchboard");
const lighting = {
  uz: {
    all: "magnit trek va kontur bo'ylab yoritish",
    track: "yo'naltirilgan chiroqli magnit trek",
    edge: "kontur bo'ylab yashirin yoritish"
  },
  ru: {
    all: "магнитный трек вместе с подсветкой по контуру",
    track: "магнитный трек с направленными светильниками",
    edge: "скрытая подсветка по контуру"
  }
};
let currentLang = "uz";

function changeScene() {
  room.dataset.scene = controls.querySelector("input:checked").value;
}

controls.hidden = false;
controls.addEventListener("change", changeScene);
window.addEventListener("pageshow", changeScene);
changeScene();

const features = Array.from(document.querySelectorAll(".specs details"));
features.forEach(feature => {
  const summary = feature.querySelector("summary");
  summary.addEventListener("click", event => {
    event.preventDefault();
    if (feature.open) return;
    features.forEach(item => {
      item.open = item === feature;
    });
    if (summary.getBoundingClientRect().top < 0) {
      summary.scrollIntoView({ block: "start" });
    }
  });
});

const request = document.querySelector("dialog");
const message = request.querySelector("textarea");
const copyStatus = request.querySelector(".copy-status");
const channelLinks = Array.from(request.querySelectorAll("[data-copy-open]"));
const drafts = new Map();
let currentChoice;
let currentFeature = null;

function resetCopyStatus() {
  if (!copyStatus) return;
  copyStatus.textContent = "";
  copyStatus.hidden = true;
}

function setCopyStatus(text) {
  if (!copyStatus) return;
  copyStatus.textContent = text;
  copyStatus.hidden = false;
}

function copyMessageText(text) {
  if (!text) return;
  const okText = currentLang === "ru"
    ? "Текст скопирован в буфер обмена — открываем Telegram-канал."
    : "Matn buferga nusxalandi — Telegram-kanal ochilmoqda.";
  const failText = currentLang === "ru"
    ? "Не удалось скопировать автоматически — выделите текст вручную."
    : "Avtomatik nusxalab bo'lmadi — matnni qo'lda belgilang.";
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    navigator.clipboard.writeText(text).then(
      () => setCopyStatus(okText),
      () => setCopyStatus(failText)
    );
    return;
  }
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.opacity = "0";
  document.body.appendChild(helper);
  helper.select();
  try {
    const ok = document.execCommand("copy");
    setCopyStatus(ok ? okText : failText);
  } catch {
    setCopyStatus(failText);
  } finally {
    helper.remove();
  }
}

function draftFor(choice) {
  if (currentLang === "ru") {
    return "Здравствуйте! Хочу рассчитать стоимость натяжного потолка и договориться о замере. " +
      "Мне понравился вариант «" + choice + "».";
  }
  return "Assalomu alaykum! Tortma shift narxini hisoblab, o'lchovga kelishmoqchiman. " +
    "Menga «" + choice + "» varianti yoqdi.";
}

function showRequest(event) {
  if (typeof request.showModal !== "function") return;
  event.preventDefault();

  const feature = event.currentTarget.closest("details");
  const choice = feature
    ? feature.querySelector("summary").textContent
    : lighting[currentLang][room.dataset.scene];

  currentChoice = choice;
  currentFeature = feature;
  message.value = drafts.has(choice)
    ? drafts.get(choice)
    : draftFor(choice);
  resetCopyStatus();
  request.showModal();
}

document.querySelectorAll("[data-request]").forEach(link => {
  link.addEventListener("click", showRequest);
});
message.addEventListener("input", () => {
  drafts.set(currentChoice, message.value);
  resetCopyStatus();
});
channelLinks.forEach(link => {
  link.addEventListener("click", () => {
    copyMessageText(message.value.trim());
  });
});
request.addEventListener("click", event => {
  if (event.target !== request) return;
  const box = request.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) {
    request.close();
  }
});

function setLang(lang) {
  currentLang = lang === "ru" ? "ru" : "uz";
  document.documentElement.lang = currentLang;
  document.title = pageMeta[currentLang].title;
  if (metaDesc) metaDesc.setAttribute("content", pageMeta[currentLang].desc);
  langButtons.forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.setLang === currentLang));
  });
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
  if (request.open && currentChoice) {
    const nextChoice = currentFeature
      ? currentFeature.querySelector("summary").textContent
      : lighting[currentLang][room.dataset.scene];
    if (!message.value.trim() || message.value === draftFor(currentChoice) || drafts.get(currentChoice) === message.value) {
      message.value = drafts.has(nextChoice) ? drafts.get(nextChoice) : draftFor(nextChoice);
    }
    currentChoice = nextChoice;
    resetCopyStatus();
  }
}

langButtons.forEach(btn => {
  btn.addEventListener("click", () => setLang(btn.dataset.setLang));
});

setLang("uz");
