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
const copyStatus = request.querySelector(".copy-status");
const copyLinks = Array.from(document.querySelectorAll("[data-copy-channel]"));
const drafts = new Map();
let currentChoice;

function showCopyStatus(text) {
  copyStatus.textContent = text;
  copyStatus.hidden = false;
}

function fallbackCopy(text) {
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.opacity = "0";
  document.body.appendChild(helper);
  helper.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  helper.remove();
  return ok;
}

function copyRequestText() {
  const text = message.value.trim() || "Здравствуйте! Хочу рассчитать стоимость натяжного потолка и договориться о замере.";
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    navigator.clipboard.writeText(text).then(
      () => showCopyStatus("Текст заявки скопирован — вставьте его в Telegram-канале."),
      () => {
        showCopyStatus(
          fallbackCopy(text)
            ? "Текст заявки скопирован — вставьте его в Telegram-канале."
            : "Не удалось скопировать автоматически — скопируйте текст выше."
        );
      }
    );
    return;
  }
  showCopyStatus(
    fallbackCopy(text)
      ? "Текст заявки скопирован — вставьте его в Telegram-канале."
      : "Не удалось скопировать автоматически — скопируйте текст выше."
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
    : "Здравствуйте! Хочу рассчитать стоимость натяжного потолка и договориться о замере. " +
      "Мне понравился вариант «" + choice + "».";
  copyStatus.hidden = true;
  copyStatus.textContent = "";
  request.showModal();
}

document.querySelectorAll("[data-request]").forEach(link => {
  link.addEventListener("click", showRequest);
});
message.addEventListener("input", () => {
  drafts.set(currentChoice, message.value);
});
copyLinks.forEach(link => {
  link.addEventListener("click", copyRequestText);
});
request.addEventListener("click", event => {
  if (event.target !== request) return;
  const box = request.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) {
    request.close();
  }
});
