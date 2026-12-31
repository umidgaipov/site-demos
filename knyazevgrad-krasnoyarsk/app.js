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
const { kind, floor, settlement } = form.elements;
const building = byId("building");
const landFields = byId("land-fields");
const area = byId("area");
const plotArea = byId("plot-area");
const notes = byId("notes");
const preview = byId("message");
const confirmNote = byId("confirm-note");
const vkCopy = byId("vk-copy");
const defaultConfirm = confirmNote.textContent;
const comments = { building: "", land: "" };
let mode = "building";
let lastHouse = "house";

function setDirection() {
  const isLand = kind.value === "land";
  const nextMode = isLand ? "land" : "building";
  if (mode !== nextMode) {
    comments[mode] = notes.value;
    mode = nextMode;
    notes.value = comments[mode];
  }
  if (!isLand) lastHouse = kind.value;
  notes.placeholder = isLand
    ? "Например, интересует угловой участок или рядом с лесом"
    : "Например, материал стен из газобетона и терраса";
  building.disabled = building.hidden = isLand;
  landFields.disabled = landFields.hidden = !isLand;
}

function validateNumber(input, message) {
  const size = input.value.trim();
  const valid = !size || (/^\d+([.,]\d+)?$/.test(size) && Number(size.replace(",", ".")) > 0);
  input.setCustomValidity(valid ? "" : message);
  return { size, valid };
}

function compose() {
  const lines = ["Здравствуйте!"];
  if (mode === "land") {
    lines.push("Интересует земельный участок под ИЖС.");
    area.setCustomValidity("");
    const { size, valid } = validateNumber(
      plotArea,
      "Укажите площадь участка числом больше нуля, без единиц измерения."
    );
    if (settlement.value) lines.push("Коттеджный посёлок — " + settlement.value + ".");
    if (size && valid) lines.push("Примерная площадь — " + size.replace(".", ",") + " сот.");
  } else {
    const object = kind.value === "cottage" ? "коттеджа" : "дачного дома";
    lines.push("Хочу узнать стоимость строительства " + object + ".");
    plotArea.setCustomValidity("");
    const { size, valid } = validateNumber(
      area,
      "Укажите площадь числом больше нуля, без единиц измерения."
    );
    if (floor.value) lines.push("Этажность — " + floor.value + ".");
    if (size && valid) lines.push("Примерная площадь — " + size.replace(".", ",") + " м².");
  }
  if (notes.value.trim()) lines.push("", notes.value.trim());
  return lines.join("\n");
}

function refresh() {
  setDirection();
  preview.textContent = compose();
}

nav.querySelectorAll("[data-choice]").forEach(link => {
  link.addEventListener("click", () => {
    kind.value = link.dataset.choice === "land" ? "land" : lastHouse;
    refresh();
  });
});

form.addEventListener("input", refresh);
form.addEventListener("submit", event => {
  event.preventDefault();
  refresh();
  if (!form.reportValidity()) return;
  const destination = new URL(form.action);
  destination.searchParams.set("text", preview.textContent);
  window.location.assign(destination.href);
});

vkCopy.addEventListener("click", () => {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(preview.textContent).then(() => {
      confirmNote.textContent = "Текст заявки скопирован — вставьте его в сообщение ВКонтакте.";
      setTimeout(() => { confirmNote.textContent = defaultConfirm; }, 5000);
    }).catch(() => {});
  }
});

window.addEventListener("pageshow", refresh);
refresh();
form.hidden = false;
