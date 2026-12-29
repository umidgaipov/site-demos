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
const { kind, floor, roofTask, workType } = form.elements;
const groups = {
  house: byId("building"),
  roof: byId("roofing"),
  works: byId("works"),
};
const areas = {
  house: byId("area"),
  roof: byId("roof-area"),
  works: byId("work-area"),
};
const placeholders = {
  house: "Например, дачный дом или коттедж, нужна терраса",
  roof: "Например, дом уже построен, нужно обновить скаты и водосток",
  works: "Например, черновая отделка в коттедже или фасадные работы",
};
const notes = byId("notes");
const preview = byId("message");
const comments = { house: "", roof: "", works: "" };
let mode = "house";

function setDirection() {
  const nextMode = groups[kind.value] ? kind.value : "house";
  if (mode !== nextMode) {
    comments[mode] = notes.value;
    mode = nextMode;
    notes.value = comments[mode];
  }
  notes.placeholder = placeholders[mode];
  Object.entries(groups).forEach(([key, fieldset]) => {
    const inactive = key !== mode;
    fieldset.disabled = fieldset.hidden = inactive;
    if (inactive) areas[key].setCustomValidity("");
  });
}

function validateArea(input) {
  const size = input.value.trim();
  const valid = !size || (/^\d+([.,]\d+)?$/.test(size) && Number(size.replace(",", ".")) > 0);
  input.setCustomValidity(valid ? "" : "Укажите площадь числом больше нуля, без единиц измерения.");
  return valid ? size : "";
}

function compose() {
  const lines = ["Здравствуйте!"];
  const size = validateArea(areas[mode]);

  if (mode === "roof") {
    lines.push("Хочу узнать стоимость кровельных работ.");
    if (roofTask.value) lines.push("Задача — " + roofTask.value.toLowerCase() + ".");
    if (size) lines.push("Примерная площадь кровли — " + size.replace(".", ",") + " м².");
  } else if (mode === "works") {
    lines.push("Хочу узнать стоимость строительных и отделочных работ.");
    if (workType.value) lines.push("Направление — " + workType.value.toLowerCase() + ".");
    if (size) lines.push("Примерная площадь — " + size.replace(".", ",") + " м².");
  } else {
    lines.push("Хочу узнать стоимость строительства дачного дома или коттеджа.");
    if (floor.value) lines.push("Этажность — " + floor.value + ".");
    if (size) lines.push("Примерная площадь — " + size.replace(".", ",") + " м².");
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
    kind.value = link.dataset.choice;
    refresh();
  });
});

form.addEventListener("input", refresh);
form.addEventListener("submit", event => {
  event.preventDefault();
  refresh();
  if (!form.reportValidity()) return;
  const target = (event.submitter && event.submitter.dataset.target) || form.action;
  const destination = new URL(target);
  destination.searchParams.set("text", preview.textContent);
  window.location.assign(destination.href);
});
window.addEventListener("pageshow", refresh);
refresh();
form.hidden = false;
