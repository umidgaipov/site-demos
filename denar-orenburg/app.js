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
const chats = Array.from(request.querySelectorAll('.channels a[href^="https://wa.me/"]'));
const channel = request.querySelector('.channels a[href^="https://t.me/"]');
const hint = request.querySelector(".hint");
const hintText = hint.textContent;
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
    : lighting[room.dataset.scene];

  currentChoice = choice;
  message.value = drafts.has(choice)
    ? drafts.get(choice)
    : "Здравствуйте! Хочу рассчитать стоимость натяжного потолка и договориться о замере. " +
      "Интересует вариант «" + choice + "», возможен ли он у вас?";
  updateLinks();
  hint.textContent = hintText;
  request.showModal();
}

function copyByCommand() {
  message.focus();
  message.select();
  return document.execCommand("copy");
}

function reportCopy(copied) {
  hint.textContent = copied
    ? "Текст скопирован. Вставьте его в Telegram."
    : "Не получилось скопировать. Выделите текст и скопируйте вручную.";
}

// A channel link cannot carry a draft, so the text goes to the clipboard while the link opens.
channel.addEventListener("click", () => {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(message.value.trim())
      .then(() => reportCopy(true), () => reportCopy(copyByCommand()));
  } else {
    reportCopy(copyByCommand());
  }
});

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
