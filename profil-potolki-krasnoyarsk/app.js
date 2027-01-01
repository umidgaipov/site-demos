"use strict";

const room = document.querySelector(".room");
const controls = room.querySelector(".switchboard");
const lighting = {
  all: "общий свет и подсветка по периметру",
  track: "направленный акцентный свет",
  edge: "мягкая подсветка вдоль стены"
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
const status = request.querySelector(".copy-status");
const chats = Array.from(request.querySelectorAll(".channels a"));
const copyBtn = request.querySelector("[data-copy-btn]");
const drafts = new Map();
let currentChoice;

function showStatus(text) {
  status.textContent = text;
  status.hidden = false;
}

function updateLinks() {
  const text = message.value.trim();
  chats.forEach(chat => {
    if (chat.hasAttribute("data-copy-only")) return;
    const url = new URL(chat.href);
    url.search = text ? "?text=" + encodeURIComponent(text) : "";
    chat.href = url.href;
  });
}

function copyDraft(text) {
  if (!text) return Promise.resolve(false);
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    return navigator.clipboard.writeText(text).then(
      () => true,
      () => fallbackCopy(text)
    );
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text) {
  try {
    message.focus();
    message.select();
    message.setSelectionRange(0, text.length);
    return document.execCommand("copy");
  } catch {
    return false;
  }
}

function showRequest(event) {
  if (typeof request.showModal !== "function") return;
  event.preventDefault();

  const feature = event.currentTarget.closest("details");
  const choice = feature
    ? feature.querySelector("summary").textContent
    : lighting[room.dataset.scene];

  currentChoice = choice;
  status.hidden = true;
  status.textContent = "";
  message.value = drafts.has(choice)
    ? drafts.get(choice)
    : "Здравствуйте! Интересует «" + choice + "» в Красноярске. " +
      "Подскажите, пожалуйста, как можно договориться о замере и уточнить детали?";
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
document.querySelectorAll("a[data-copy-only]").forEach(chat => {
  chat.addEventListener("click", () => {
    const text = message.value.trim();
    if (!text) return;
    const ch = chat.dataset.channelName || "выбранный канал";
    copyDraft(text).then(ok => {
      showStatus(
        ok
          ? "Текст заявки скопирован — вставьте его в сообщение в " + ch + "."
          : "Не удалось скопировать автоматически — выделите текст выше вручную."
      );
    });
  });
});
copyBtn.addEventListener("click", () => {
  const text = message.value.trim();
  if (!text) return;
  copyDraft(text).then(ok => {
    showStatus(
      ok
        ? "Текст скопирован — можно вставить его в сообщение."
        : "Не удалось скопировать автоматически — выделите текст выше вручную."
    );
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
