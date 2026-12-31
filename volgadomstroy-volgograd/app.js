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
const { kind, material, floor } = form.elements;
const building = byId("building");
const blockType = byId("block-type");
const works = byId("works");
const area = byId("area");
const notes = byId("notes");
const preview = byId("message");
const comments = { building: "", works: "" };
let mode = "building";

function setDirection() {
  const isWorks = kind.value === "works";
  const isBlock = kind.value === "block";
  const nextMode = isWorks ? "works" : "building";
  if (mode !== nextMode) {
    comments[mode] = notes.value;
    mode = nextMode;
    notes.value = comments[mode];
  }
  notes.placeholder = isWorks
    ? "Например, указать участок или текущую стадию стройки"
    : "Например, нужна дача с террасой и подключением коммуникаций";
  building.disabled = building.hidden = isWorks;
  works.disabled = works.hidden = !isWorks;
  blockType.disabled = blockType.hidden = !isBlock;
}

function compose() {
  const lines = ["Здравствуйте!"];
  if (mode === "works") {
    area.setCustomValidity("");
    lines.push("Хочу узнать стоимость строительных работ.");
    const selected = Array.from(works.querySelectorAll('input[name="work"]:checked')).map(i => i.value);
    if (selected.length) {
      lines.push("Интересуют: " + selected.join(", ") + ".");
    }
  } else {
    const isFrame = kind.value === "frame";
    const subject = isFrame ? "каркасного дома" : "дома из блоков";
    lines.push("Хочу узнать стоимость строительства " + subject + ".");
    if (!isFrame && material.value) {
      lines.push("Материал — " + material.value + ".");
    }
    const size = area.value.trim();
    const valid = !size || (/^\d+([.,]\d+)?$/.test(size) && Number(size.replace(",", ".")) > 0);
    area.setCustomValidity(valid ? "" : "Укажите площадь числом больше нуля, без единиц измерения.");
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
  const destination = new URL(form.action);
  destination.searchParams.set("text", preview.textContent);
  window.location.assign(destination.href);
});
window.addEventListener("pageshow", refresh);
refresh();
form.hidden = false;
