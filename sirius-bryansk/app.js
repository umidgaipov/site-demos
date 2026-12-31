"use strict";

const room = document.querySelector(".room");
const controls = room.querySelector(".switchboard");
const lighting = {
  all: "общий свет в комнате",
  center: "свет в центре комнаты",
  edge: "мягкий свет по периметру"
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
const whatsapp = request.querySelector('.channels a[href*="wa.me/"]');
const vk = request.querySelector('.channels a[href*="vk.com/"]');
const drafts = new Map();
let currentChoice;

// Only WhatsApp receives ?text=; VK keeps a clean URL and copies the draft to the clipboard.
function updateLinks() {
  const text = message.value.trim();
  const url = new URL(whatsapp.href);
  url.search = text ? "?text=" + encodeURIComponent(text) : "";
  whatsapp.href = url.href;
  status.textContent = "";
}

function copyBySelection() {
  message.select();
  return document.execCommand("copy");
}

function reportCopy(copied) {
  status.textContent = copied
    ? "Текст скопирован — вставьте его в сообщение ВКонтакте."
    : "Не получилось скопировать. Выделите текст и скопируйте вручную.";
}

function copyMessage() {
  if (!message.value.trim()) return;
  if (!navigator.clipboard) {
    reportCopy(copyBySelection());
    return;
  }
  navigator.clipboard.writeText(message.value).then(
    () => reportCopy(true),
    () => reportCopy(copyBySelection())
  );
}

function showRequest(event) {
  if (typeof request.showModal !== "function") return;
  event.preventDefault();

  const feature = event.currentTarget.closest("details");
  const choice = feature
    ? feature.querySelector("summary").textContent
    : lighting[room.dataset.scene];

  currentChoice = choice;
  message.value = drafts.has(choice)
    ? drafts.get(choice)
    : "Здравствуйте! Хочу записаться на замер натяжного потолка в Брянске. " +
      "Интересует «" + choice + "».";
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
vk.addEventListener("click", copyMessage);
request.addEventListener("click", event => {
  if (event.target !== request) return;
  const box = request.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) {
    request.close();
  }
});
