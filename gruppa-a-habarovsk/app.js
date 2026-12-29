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
const comments = { house: "", bath: "" };
let mode = "house";
let lastHouse = "house";

function setDirection() {
  const bath = kind.value === "bath";
  const nextMode = bath ? "bath" : "house";
  if (mode !== nextMode) {
    comments[mode] = notes.value;
    mode = nextMode;
    notes.value = comments[mode];
  }
  if (!bath) lastHouse = kind.value;
  notes.placeholder = bath
    ? "Например, нужна комната отдыха"
    : "Например, нужна терраса с выходом из кухни";
}

function compose() {
  const objects = { house: "дачного дома", cottage: "коттеджа", bath: "бани или сауны" };
  const lines = ["Здравствуйте!", "Хочу узнать стоимость строительства " + objects[kind.value] + "."];
  const size = area.value.trim();
  const valid = !size || (/^\d+([.,]\d+)?$/.test(size) && Number(size.replace(",", ".")) > 0);
  area.setCustomValidity(valid ? "" : "Укажите площадь числом больше нуля, без единиц измерения.");
  if (floor.value) lines.push("Этажность — " + floor.value + ".");
  if (size && valid) lines.push("Примерная площадь — " + size.replace(".", ",") + " м².");
  if (notes.value.trim()) lines.push("", notes.value.trim());
  return lines.join("\n");
}

function refresh() {
  setDirection();
  preview.textContent = compose();
}

nav.querySelectorAll("[data-choice]").forEach(link => {
  link.addEventListener("click", () => {
    kind.value = link.dataset.choice === "bath" ? "bath" : lastHouse;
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
const statuses = document.querySelectorAll(".copy-status");
function setCopyStatus(text) {
  statuses.forEach(status => { status.textContent = text; });
}
// Ссылка открывается сама; в канал текст подставить нельзя, поэтому копируем его в буфер.
document.querySelectorAll("[data-telegram]").forEach(link => {
  link.addEventListener("click", () => {
    refresh();
    const failed = () => setCopyStatus("Не удалось скопировать текст заявки. Выделите его вручную.");
    if (!navigator.clipboard) return failed();
    navigator.clipboard.writeText(preview.textContent)
      .then(() => setCopyStatus("Текст заявки скопирован."), failed);
  });
});
form.addEventListener("input", () => setCopyStatus(""));
window.addEventListener("pageshow", refresh);
refresh();
form.hidden = false;
