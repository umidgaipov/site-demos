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
const chat = request.querySelector(".channels a");
const status = request.querySelector(".copy-status");
const drafts = new Map();
let currentChoice;

// The chat link cannot carry the text, so it goes to the clipboard while the link opens.
function copyMessage() {
  const done = () => {
    status.textContent = "Текст скопирован. Вставьте его в чат.";
  };
  const fallback = () => {
    message.focus();
    message.select();
    if (document.execCommand("copy")) {
      done();
    } else {
      status.textContent = "Не получилось скопировать. Скопируйте выделенный текст вручную.";
    }
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(message.value.trim()).then(done, fallback);
  } else {
    fallback();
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
  message.value = drafts.has(choice)
    ? drafts.get(choice)
    : "Здравствуйте! Хочу обсудить потолок и освещение. " +
      "Мне понравился вариант «" + choice + "».";
  status.textContent = "";
  request.showModal();
}

document.querySelectorAll("[data-request]").forEach(link => {
  link.addEventListener("click", showRequest);
});
chat.addEventListener("click", copyMessage);
message.addEventListener("input", () => {
  drafts.set(currentChoice, message.value);
  status.textContent = "";
});
request.addEventListener("click", event => {
  if (event.target !== request) return;
  const box = request.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) {
    request.close();
  }
});
