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
const copyChannels = Array.from(request.querySelectorAll("[data-copy-channel]"));
const drafts = new Map();
let currentChoice;

function fallbackCopy(text) {
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.opacity = "0";
  helper.style.pointerEvents = "none";
  request.appendChild(helper);
  helper.focus({ preventScroll: true });
  helper.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  helper.remove();
  return copied;
}

function copyText(text) {
  if (!text) return Promise.resolve(false);
  if (window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(
      () => true,
      () => fallbackCopy(text)
    );
  }
  return Promise.resolve(fallbackCopy(text));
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
  copyStatus.hidden = true;
  copyStatus.textContent = "";
});
copyChannels.forEach(link => {
  link.addEventListener("click", () => {
    const text = message.value.trim();
    if (!text) return;
    copyText(text).then(copied => {
      copyStatus.textContent = copied
        ? "Текст скопирован — вставьте его после перехода в канал."
        : "Не удалось скопировать автоматически — выделите текст выше.";
      copyStatus.hidden = false;
    });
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
