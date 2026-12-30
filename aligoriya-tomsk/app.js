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
const whatsappChats = Array.from(request.querySelectorAll('a[data-chat="whatsapp"]'));
const copyChannels = Array.from(request.querySelectorAll("a[data-copy-channel]"));
const copyStatus = request.querySelector(".copy-status");
const drafts = new Map();
let currentChoice;

function updateLinks() {
  const text = message.value.trim();
  whatsappChats.forEach(chat => {
    const url = new URL(chat.href);
    url.search = text ? "?text=" + encodeURIComponent(text) : "";
    chat.href = url.href;
  });
}

function showCopyStatus(text) {
  if (!copyStatus) return;
  copyStatus.textContent = text;
  copyStatus.hidden = !text;
}

function copyText(text) {
  if (!text) return;
  const fallback = () => {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand("copy");
      showCopyStatus("Текст скопирован. Вставьте его при обращении в канале.");
    } catch {
      showCopyStatus("Не удалось скопировать текст. Выделите и скопируйте его вручную.");
    }
    temp.remove();
  };

  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    navigator.clipboard.writeText(text).then(
      () => showCopyStatus("Текст скопирован. Вставьте его при обращении в канале."),
      fallback
    );
    return;
  }
  fallback();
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
      "Мне понравился вариант «" + choice + "».";
  showCopyStatus("");
  updateLinks();
  request.showModal();
}

document.querySelectorAll("[data-request]").forEach(link => {
  link.addEventListener("click", showRequest);
});
message.addEventListener("input", () => {
  drafts.set(currentChoice, message.value);
  showCopyStatus("");
  updateLinks();
});
copyChannels.forEach(link => {
  link.addEventListener("click", () => {
    copyText(message.value.trim());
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
