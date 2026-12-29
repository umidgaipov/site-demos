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
const comments = { house: "", bath: "", prefab: "" };
const placeholders = {
  house: "Например, нужна терраса с выходом из кухни",
  bath: "Например, нужна парная, комната отдыха и терраса",
  prefab: "Например, укажите назначение постройки и участок"
};
const objects = {
  house: "дома или коттеджа",
  bath: "бани или сауны",
  prefab: "быстровозводимого здания"
};
let mode = "house";

function setDirection() {
  const next = kind.value;
  if (mode !== next) {
    comments[mode] = notes.value;
    mode = next;
    notes.value = comments[mode];
  }
  notes.placeholder = placeholders[mode];
}

function compose() {
  const lines = ["Здравствуйте!"];
  lines.push("Хочу узнать стоимость строительства " + objects[mode] + ".");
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

function openChannel(baseUrl) {
  refresh();
  if (!form.reportValidity()) return;
  const destination = new URL(baseUrl);
  destination.searchParams.set("text", preview.textContent);
  window.location.assign(destination.href);
}

nav.querySelectorAll("[data-choice]").forEach(link => {
  link.addEventListener("click", () => {
    kind.value = link.dataset.choice;
    refresh();
  });
});

form.addEventListener("input", refresh);
form.addEventListener("submit", event => {
  event.preventDefault();
  openChannel(form.action);
});
form.querySelectorAll("[data-send]").forEach(button => {
  button.addEventListener("click", () => openChannel(button.dataset.send));
});
window.addEventListener("pageshow", refresh);
refresh();
form.hidden = false;
