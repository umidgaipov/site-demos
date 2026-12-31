"use strict";

const byId = id => document.getElementById(id);
const toggle = document.querySelector(".toggle");
const nav = byId("nav");
const menuOpen = () => toggle.getAttribute("aria-expanded") === "true";

function setMenu(open) {
  toggle.setAttribute("aria-expanded", String(open));
}

toggle.addEventListener("click", () => setMenu(!menuOpen()));
function closeOutside(event) {
  if (menuOpen() && !nav.contains(event.target) && !toggle.contains(event.target)) {
    setMenu(false);
  }
}
document.addEventListener("click", closeOutside);
document.addEventListener("focusin", closeOutside);
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuOpen()) {
    setMenu(false);
    toggle.focus();
  }
});
nav.addEventListener("click", () => setMenu(false));
window.matchMedia("(max-width: 960px)").addEventListener("change", () => setMenu(false));

const switcher = document.querySelector(".switch");
const views = switcher.querySelectorAll("button");
views.forEach(button => {
  button.addEventListener("click", () => {
    views.forEach(option => {
      const active = option === button;
      const photo = byId(option.getAttribute("aria-controls"));
      photo.classList.toggle("current", active);
      photo.setAttribute("aria-hidden", String(!active));
      option.setAttribute("aria-pressed", String(active));
    });
  });
});
switcher.hidden = false;

const form = byId("brief");
const { kind, floor } = form.elements;
const area = byId("area");
const notes = byId("notes");
const preview = byId("message");
const confirmNote = byId("confirm-note");
const copyBtn = byId("copy-btn");
const defaultConfirm = confirmNote.textContent;

function validateNumber(input, message) {
  const size = input.value.trim();
  const valid = !size || (/^\d+([.,]\d+)?$/.test(size) && Number(size.replace(",", ".")) > 0);
  input.setCustomValidity(valid ? "" : message);
  return { size, valid };
}

function compose() {
  const lines = ["Здравствуйте!"];
  const object = kind.value === "cottage" ? "коттеджа под ключ" : "загородного дома";
  lines.push("Хочу узнать стоимость строительства " + object + ".");
  const { size, valid } = validateNumber(
    area,
    "Укажите площадь числом больше нуля, без единиц измерения."
  );
  if (floor.value) lines.push("Этажность — " + floor.value + ".");
  if (size && valid) lines.push("Примерная площадь — " + size.replace(".", ",") + " м².");
  if (notes.value.trim()) lines.push("", notes.value.trim());
  return lines.join("\n");
}

function refresh() {
  preview.textContent = compose();
}

function copyText(showDoneMessage) {
  const text = preview.textContent;
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => {
      if (showDoneMessage) {
        confirmNote.textContent = "Текст заявки скопирован — вставьте его в Telegram.";
        setTimeout(() => { confirmNote.textContent = defaultConfirm; }, 5000);
      }
    }).catch(() => {});
  }
  return Promise.resolve();
}

nav.querySelectorAll("[data-choice]").forEach(link => {
  link.addEventListener("click", () => {
    kind.value = link.dataset.choice === "cottage" ? "cottage" : "house";
    refresh();
  });
});

form.addEventListener("input", refresh);
form.addEventListener("submit", event => {
  event.preventDefault();
  refresh();
  if (!form.reportValidity()) return;
  copyText(true).finally(() => {
    window.open(form.action, "_blank", "noopener,noreferrer");
  });
});

copyBtn.addEventListener("click", () => {
  refresh();
  copyText(true);
});

window.addEventListener("pageshow", refresh);
refresh();
form.hidden = false;
