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
const copyLinks = Array.from(request.querySelectorAll("[data-copy-chat]"));
const copyStatus = request.querySelector(".copy-status");
const drafts = new Map();
let currentChoice;

function setCopyStatus(text) {
  copyStatus.textContent = text;
}

function fallbackCopy(text) {
  const host = request.open ? request : document.body;
  const temp = document.createElement("textarea");
  temp.value = text;
  temp.setAttribute("readonly", "");
  temp.style.position = "fixed";
  temp.style.top = "-9999px";
  temp.style.left = "-9999px";
  host.appendChild(temp);
  temp.focus({ preventScroll: true });
  temp.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  temp.remove();
  return copied;
}

function copyMessageText() {
  const text = message.value.trim();
  if (!text) return;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function" && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      setCopyStatus("Текст скопирован. Вставьте его в чат WhatsApp.");
    }).catch(() => {
      const ok = fallbackCopy(text);
      setCopyStatus(ok
        ? "Текст скопирован. Вставьте его в чат WhatsApp."
        : "Не удалось скопировать автоматически. Выделите текст выше вручную.");
    });
    return;
  }
  const ok = fallbackCopy(text);
  setCopyStatus(ok
    ? "Текст скопирован. Вставьте его в чат WhatsApp."
    : "Не удалось скопировать автоматически. Выделите текст выше вручную.");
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
  setCopyStatus("");
  request.showModal();
}

document.querySelectorAll("[data-request]").forEach(link => {
  link.addEventListener("click", showRequest);
});
copyLinks.forEach(link => {
  link.addEventListener("click", copyMessageText);
});
message.addEventListener("input", () => {
  drafts.set(currentChoice, message.value);
  setCopyStatus("");
});
request.addEventListener("click", event => {
  if (event.target !== request) return;
  const box = request.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) {
    request.close();
  }
});
