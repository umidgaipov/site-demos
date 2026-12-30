"use strict";

const room = document.querySelector(".room");
const controls = room.querySelector(".switchboard");
const variants = {
  matte: "матовый потолок",
  lines: "световые линии",
  shadow: "теневой потолок"
};

function changeScene() {
  const scene = controls.querySelector("input:checked").value;
  room.dataset.scene = scene;
  room.querySelectorAll(".exposure img").forEach(photo => {
    photo.setAttribute("aria-hidden", String(!photo.classList.contains("photo-" + scene)));
  });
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
const drafts = new Map();
let currentChoice;

function updateLinks() {
  const text = message.value.trim();
  chats.forEach(chat => {
    const url = new URL(chat.href);
    url.search = text ? "?text=" + encodeURIComponent(text) : "";
    chat.href = url.href;
  });
}

function showRequest(event) {
  if (typeof request.showModal !== "function") return;
  event.preventDefault();

  const feature = event.currentTarget.closest("details");
  const choice = feature
    ? feature.querySelector("summary").textContent
    : variants[room.dataset.scene];

  currentChoice = choice;
  message.value = drafts.has(choice)
    ? drafts.get(choice)
    : "Здравствуйте! Хочу обсудить натяжной потолок. " +
      "Мне интересен вариант «" + choice + "».";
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
