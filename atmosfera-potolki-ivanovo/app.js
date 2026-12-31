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

function copyText(text) {
  if (!text) return;
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    return;
  }
  fallbackCopy(text);
}

function fallbackCopy(text) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  try {
    document.execCommand("copy");
  } catch {
    // Ignore clipboard restrictions; the channel link still opens normally.
  }
  area.remove();
}

function updateLinks() {
  const text = message.value.trim();
  chats.forEach(chat => {
    if (chat.hasAttribute("data-copy-only")) return;
    const url = new URL(chat.href);
    if (url.hostname === "t.me" || url.hostname.endsWith("vk.com") || url.pathname.startsWith("/message/")) return;
    url.search = text ? "?text=" + encodeURIComponent(text) : "";
    chat.href = url.href;
  });
}

document.querySelectorAll("a[data-copy-only]").forEach(chat => {
  chat.addEventListener("click", () => {
    const text = message.value.trim() ||
      "Здравствуйте! Хочу рассчитать стоимость натяжного потолка и договориться о замере в Иваново.";
    const where = chat.dataset.channelName || "чате";
    copyText(text);
    if (copyStatus) {
      copyStatus.textContent = "Текст заявки скопирован. Вставьте его в " + where + ".";
      copyStatus.hidden = false;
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
  message.value = drafts.has(choice)
    ? drafts.get(choice)
    : "Здравствуйте! Хочу рассчитать стоимость натяжного потолка и договориться о замере в Иваново. " +
      "Мне понравился вариант «" + choice + "».";
  if (copyStatus) copyStatus.hidden = true;
  updateLinks();
  request.showModal();
}

document.querySelectorAll("[data-request]").forEach(link => {
  link.addEventListener("click", showRequest);
});
message.addEventListener("input", () => {
  drafts.set(currentChoice, message.value);
  if (copyStatus) copyStatus.hidden = true;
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
