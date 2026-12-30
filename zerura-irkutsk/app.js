"use strict";

const room = document.querySelector(".room");
const controls = room.querySelector(".switchboard");
const lighting = {
  all: "магнитный трек вместе с подсветкой по контуру",
  track: "магнитный трек с направленными светильниками",
  edge: "скрытая подсветка по контуру"
};

function changeScene() {
  room.dataset.scene = controls.querySelector("input:checked").value;
}

controls.hidden = false;
controls.addEventListener("change", changeScene);
window.addEventListener("pageshow", changeScene);
changeScene();

// A detail stays open so the large photo always has a matching description.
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
const chats = Array.from(request.querySelectorAll(".channels a"));
const copyStatus = request.querySelector(".copy-status");
const drafts = new Map();
let currentChoice;

function canPrefillChat(link) {
  if (link.hasAttribute("data-copy-channel")) return false;
  const url = new URL(link.href);
  return url.origin === "https://wa.me" && /^\/\d+\/?$/.test(url.pathname);
}

function updateLinks() {
  const text = message.value.trim();
  chats.forEach(chat => {
    if (!canPrefillChat(chat)) return;
    const url = new URL(chat.href);
    url.search = text ? "?text=" + encodeURIComponent(text) : "";
    chat.href = url.href;
  });
}

function copyFallback(text) {
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.opacity = "0";
  document.body.appendChild(helper);
  helper.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  helper.remove();
  return ok;
}

function showCopyStatus(text) {
  if (!copyStatus) return;
  copyStatus.textContent = text;
  copyStatus.hidden = false;
}

chats.forEach(chat => {
  if (!chat.hasAttribute("data-copy-channel")) return;
  chat.addEventListener("click", () => {
    const text = message.value.trim();
    if (!text) return;
    const done = "Текст скопирован. Вставьте его в Telegram-канале.";
    const fail = "Скопируйте текст выше и вставьте его в Telegram-канале.";
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        () => showCopyStatus(done),
        () => showCopyStatus(copyFallback(text) ? done : fail)
      );
    } else {
      showCopyStatus(copyFallback(text) ? done : fail);
    }
  });
});

function showRequest(event) {
  if (typeof request.showModal !== "function") return;
  event.preventDefault();

  const feature = event.currentTarget.closest("details");
  const choice = feature
    ? feature.querySelector("summary").textContent
    : lighting[room.dataset.scene];

  currentChoice = choice;
  if (copyStatus) {
    copyStatus.hidden = true;
    copyStatus.textContent = "";
  }
  message.value = drafts.has(choice)
    ? drafts.get(choice)
    : "Здравствуйте! Хочу рассчитать стоимость потолочной системы и освещения и договориться о замере. " +
      "Мне понравился вариант «" + choice + "».";
  updateLinks();
  request.showModal();
}

document.querySelectorAll("[data-request]").forEach(link => {
  link.addEventListener("click", showRequest);
});
message.addEventListener("input", () => {
  drafts.set(currentChoice, message.value);
  updateLinks();
});
request.addEventListener("click", event => {
  if (event.target !== request) return;
  const box = request.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) {
    request.close();
  }
});
