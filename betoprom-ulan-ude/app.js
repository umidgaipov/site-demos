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
const floorsGroup = byId("floors-group");
const areaLabel = byId("area-label");
const area = byId("area");
const notes = byId("notes");
const preview = byId("message");
const confirmNote = byId("confirm-note");
const defaultConfirm = confirmNote.textContent;

function compose() {
  const lines = ["Здравствуйте!"];
  const isHouse = kind.value === "house";
  const isBlocks = kind.value === "blocks";
  floorsGroup.hidden = !isHouse;
  floorsGroup.disabled = !isHouse;
  areaLabel.textContent = isBlocks ? "Примерный объём, м³" : "Примерная площадь, м²";

  const label =
    kind.value === "house"
      ? "строительства дома из полистиролбетонных блоков"
      : kind.value === "bath"
        ? "строительства бани"
        : kind.value === "garage"
          ? "строительства гаража"
          : "полистиролбетонных блоков";
  lines.push("Хочу обсудить расчёт " + label + ".");

  const size = area.value.trim();
  const valid = !size || (/^\d+([.,]\d+)?$/.test(size) && Number(size.replace(",", ".")) > 0);
  area.setCustomValidity(valid ? "" : "Укажите значение числом больше нуля, без единиц измерения.");
  if (isHouse && floor.value) lines.push("Этажность — " + floor.value + ".");
  if (size && valid) {
    lines.push((isBlocks ? "Примерный объём — " : "Примерная площадь — ") + size.replace(".", ",") + (isBlocks ? " м³." : " м²."));
  }

  if (notes.value.trim()) lines.push("", notes.value.trim());
  return lines.join("\n");
}

function refresh() {
  preview.textContent = compose();
}

function copyMessage() {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(preview.textContent).then(() => {
      confirmNote.textContent = "Текст заявки скопирован — вставьте его в сообщение.";
      setTimeout(() => { confirmNote.textContent = defaultConfirm; }, 5000);
    }).catch(() => {});
  }
}

nav.querySelectorAll("[data-choice]").forEach(link => {
  link.addEventListener("click", () => {
    kind.value = link.dataset.choice;
    refresh();
  });
});

form.addEventListener("input", refresh);
form.addEventListener("change", refresh);
form.addEventListener("submit", event => {
  event.preventDefault();
  refresh();
  if (!form.reportValidity()) return;
  copyMessage();
});

document.querySelectorAll("[data-copy-link]").forEach(link => {
  link.addEventListener("click", () => {
    refresh();
    copyMessage();
  });
});

window.addEventListener("pageshow", refresh);
refresh();
form.hidden = false;
