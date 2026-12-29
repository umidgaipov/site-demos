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
const workGroup = byId("work-group");
const workType = byId("work-type");
const area = byId("area");
const notes = byId("notes");
const preview = byId("message");
const comments = { house: "", finish: "", project: "" };
let mode = "house";

function setDirection() {
  const nextMode = kind.value;
  if (mode !== nextMode) {
    comments[mode] = notes.value;
    mode = nextMode;
    notes.value = comments[mode];
  }
  const isFinish = mode === "finish";
  notes.placeholder = isFinish
    ? "Например, черновая или чистовая отделка"
    : mode === "project"
      ? "Например, какие помещения важно предусмотреть"
      : "Например, нужна терраса с выходом из кухни";
  floorsGroup.disabled = floorsGroup.hidden = isFinish;
  workGroup.disabled = workGroup.hidden = !isFinish;
}

function compose() {
  const lines = ["Здравствуйте!"];
  if (mode === "finish") {
    lines.push("Хочу узнать стоимость строительных и отделочных работ.");
    const work = workType.value.trim();
    if (work) lines.push("Работы — " + work + ".");
  } else if (mode === "project") {
    lines.push("Хочу обсудить архитектурный проект.");
    if (floor.value) lines.push("Этажность — " + floor.value + ".");
  } else {
    lines.push("Хочу узнать стоимость строительства дома.");
    if (floor.value) lines.push("Этажность — " + floor.value + ".");
  }
  const size = area.value.trim();
  const valid = !size || (/^\d+([.,]\d+)?$/.test(size) && Number(size.replace(",", ".")) > 0);
  area.setCustomValidity(valid ? "" : "Укажите площадь числом больше нуля, без единиц измерения.");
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
    kind.value = link.dataset.choice;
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
window.addEventListener("pageshow", refresh);
refresh();
form.hidden = false;
