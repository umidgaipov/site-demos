"use strict";

const metaDesc = document.querySelector('meta[name="description"]');
const pageMeta = {
  uz: {
    title: document.title,
    desc: metaDesc ? metaDesc.getAttribute("content") : ""
  },
  ru: {
    title: "Подвесные потолочные системы в Ташкенте — Potolok Vich",
    desc: "Сравните освещение одного помещения, познакомьтесь с подвесными потолками грильято, армстронг, реечными и дизайнерскими системами и обсудите выбор с Potolok Vich в Ташкенте."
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
    all: "asosiy yorug'lik va kontur bo'ylab yoritish",
    track: "shiftdagi asosiy yorug'lik",
    edge: "kontur bo'ylab yoritish"
  },
  ru: {
    all: "основной свет вместе с подсветкой по контуру",
    track: "основной свет на потолке",
    edge: "подсветка по контуру"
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
const hint = request.querySelector("#hint");
const tgDirectLinks = document.querySelectorAll("[data-tg-direct]");
const tgDirectBase = "https://t.me/potolokvich";
const copyLinks = document.querySelectorAll("[data-copy-contact]");
const drafts = new Map();
let currentChoice;
let currentFeature = null;

function syncTgHref() {
  const text = message.value.trim();
  const target = text ? tgDirectBase + "?text=" + encodeURIComponent(text) : tgDirectBase;
  tgDirectLinks.forEach(link => {
    link.href = request.contains(link) ? target : tgDirectBase;
  });
}

function showCopied(copied, channelName, triggerEl) {
  if (copied && triggerEl) triggerEl.focus({ preventScroll: true });
  if (currentLang === "ru") {
    hint.textContent = copied
      ? "Текст скопирован. Вставьте его в сообщение в " + channelName + "."
      : "Скопируйте выделенный текст вручную и вставьте его в " + channelName + ".";
    return;
  }
  hint.textContent = copied
    ? "Matn nusxalandi. Uni " + channelName + " xabariga joylashtiring."
    : "Belgilangan matnni qo'lda nusxalang va " + channelName + " xabariga joylashtiring.";
}

function copySelected() {
  message.focus({ preventScroll: true });
  message.select();
  try {
    return document.execCommand("copy");
  } catch (error) {
    return false;
  }
}

copyLinks.forEach(link => {
  link.addEventListener("click", () => {
    const insideDialog = request.contains(link);
    const isIg = link.href.includes("instagram.com");
    const channelName = isIg ? "Instagram" : "Telegram";
    const fallback = currentLang === "ru"
      ? "Здравствуйте! Хочу подобрать подвесной потолок."
      : "Assalomu alaykum! Osma shift tanlamoqchiman.";
    const text = insideDialog ? message.value.trim() : ((message.value || "").trim() || fallback);
    if (!text) return;
    if (insideDialog && copySelected()) {
      showCopied(true, channelName, link);
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => { if (insideDialog) showCopied(true, channelName, link); },
        () => { if (insideDialog) showCopied(false, channelName, link); }
      );
      return;
    }
    if (insideDialog) showCopied(false, channelName, link);
  });
});

function draftFor(choice, feature) {
  if (currentLang === "ru") {
    const topic = feature
      ? "Интересует вариант «" + choice + "»."
      : "Из освещения понравился вариант «" + choice + "».";
    return "Здравствуйте! Хочу подобрать подвесную потолочную систему. " + topic;
  }
  const topic = feature
    ? "«" + choice + "» varianti qiziqtiradi."
    : "Yoritishdan «" + choice + "» varianti yoqdi.";
  return "Assalomu alaykum! Osma shift tizimini tanlamoqchiman. " + topic;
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
    : draftFor(choice, feature);
  hint.textContent = currentLang === "ru" ? hint.dataset.ru : hint.dataset.uz;
  syncTgHref();
  request.showModal();
}

document.querySelectorAll("[data-request]").forEach(link => {
  link.addEventListener("click", showRequest);
});
message.addEventListener("input", () => {
  drafts.set(currentChoice, message.value);
  syncTgHref();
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
    if (!drafts.has(currentChoice) || message.value === drafts.get(currentChoice) || !message.value.trim()) {
      message.value = draftFor(nextChoice, currentFeature);
    }
    currentChoice = nextChoice;
    hint.textContent = currentLang === "ru" ? hint.dataset.ru : hint.dataset.uz;
  }
  syncTgHref();
}

langButtons.forEach(btn => {
  btn.addEventListener("click", () => setLang(btn.dataset.setLang));
});

setLang("uz");
