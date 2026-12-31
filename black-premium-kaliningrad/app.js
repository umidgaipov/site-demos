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
const copyBtn = document.getElementById("copy-msg");
const copyStatus = request.querySelector(".copy-status");
const drafts = new Map();
let currentChoice;

function copyDraft(onSuccessText) {
  const text = message.value.trim();
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      copyStatus.textContent = onSuccessText;
    }, () => {
      message.focus();
      message.select();
      copyStatus.textContent = "Текст выделен. Скопируйте его вручную.";
    });
    return;
  }
  message.focus();
  message.select();
  copyStatus.textContent = "Текст выделен. Скопируйте его вручную.";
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
    : "Здравствуйте! Хочу рассчитать стоимость потолочных систем и договориться о замере. " +
      "Мне понравился вариант «" + choice + "».";
  copyStatus.textContent = "";
  request.showModal();
}

document.querySelectorAll("[data-request]").forEach(link => {
  link.addEventListener("click", showRequest);
});
message.addEventListener("input", () => {
  drafts.set(currentChoice, message.value);
  copyStatus.textContent = "";
});
copyBtn.addEventListener("click", () => {
  copyDraft("Текст скопирован. Вставьте его в сообщение.");
});
request.querySelectorAll("[data-copy-link]").forEach(link => {
  link.addEventListener("click", () => {
    copyDraft("Текст скопирован в буфер обмена.");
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
