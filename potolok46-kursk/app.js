"use strict";

const controls = document.querySelector(".switchboard");
controls.hidden = false;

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
const telegram = request.querySelector('.channels a[href*="t.me/"]');
const whatsapp = request.querySelector('.channels a[href*="wa.me/"]');
const drafts = new Map();
let currentChoice;

// Only WhatsApp accepts prefilled text; Telegram gets it through the clipboard.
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

function report(copied) {
  status.textContent = copied
    ? "Текст скопирован, вставьте его в чат."
    : "Не получилось скопировать. Выделите текст и скопируйте вручную.";
}

function copyMessage() {
  if (!message.value.trim()) return;
  if (!navigator.clipboard) {
    report(copyBySelection());
    return;
  }
  navigator.clipboard.writeText(message.value).then(
    () => report(true),
    () => report(copyBySelection())
  );
}

function showRequest(event) {
  if (typeof request.showModal !== "function") return;
  event.preventDefault();

  const feature = event.currentTarget.closest("details");
  const choice = feature
    ? feature.querySelector("summary").textContent
    : controls.querySelector("input:checked").value;

  currentChoice = choice;
  message.value = drafts.has(choice)
    ? drafts.get(choice)
    : "Здравствуйте! Пишу по поводу потолочной системы. Интересует направление «" + choice + "».";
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
telegram.addEventListener("click", copyMessage);
request.addEventListener("click", event => {
  if (event.target !== request) return;
  const box = request.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) {
    request.close();
  }
});
