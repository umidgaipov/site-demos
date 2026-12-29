"use strict";

const room = document.querySelector(".room");
const controls = room.querySelector(".switchboard");
const lighting = {
  all: "основной свет вместе с подсветкой по контуру",
  track: "основной свет на потолке",
  edge: "подсветка по контуру"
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
const chat = request.querySelector(".channels a");
const hint = request.querySelector("#hint");
const hintText = hint.textContent;
const drafts = new Map();
let currentChoice;

function showCopied(copied) {
  if (copied) chat.focus({ preventScroll: true });
  hint.textContent = copied
    ? "Текст скопирован. Вставьте его в сообщение в Instagram."
    : "Скопируйте выделенный текст вручную и вставьте его в сообщение в Instagram.";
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

// The link opens the clean profile URL; the draft travels through the clipboard.
chat.addEventListener("click", () => {
  const text = message.value.trim();
  if (!text) return;
  if (copySelected()) {
    showCopied(true);
    return;
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showCopied(true), () => showCopied(false));
    return;
  }
  showCopied(false);
});

function showRequest(event) {
  if (typeof request.showModal !== "function") return;
  event.preventDefault();

  const feature = event.currentTarget.closest("details");
  const choice = feature
    ? feature.querySelector("summary").textContent
    : lighting[room.dataset.scene];

  currentChoice = choice;
  const topic = feature
    ? "Интересует вариант «" + choice + "»."
    : "Из освещения понравился вариант «" + choice + "».";
  message.value = drafts.has(choice)
    ? drafts.get(choice)
    : "Здравствуйте! Хочу подобрать потолочную систему. " + topic;
  hint.textContent = hintText;
  request.showModal();
}

document.querySelectorAll("[data-request]").forEach(link => {
  link.addEventListener("click", showRequest);
});
message.addEventListener("input", () => {
  drafts.set(currentChoice, message.value);
});
request.addEventListener("click", event => {
  if (event.target !== request) return;
  const box = request.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) {
    request.close();
  }
});

document.querySelectorAll("[data-copy-contact]").forEach(link => {
  link.addEventListener("click", () => {
    const text = (message.value || "").trim() || "Здравствуйте! Хочу подобрать потолок.";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  });
});
