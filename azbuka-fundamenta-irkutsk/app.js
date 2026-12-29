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
const { kind, floor, footing } = form.elements;
const building = byId("building");
const base = byId("base");
const area = byId("area");
const notes = byId("notes");
const preview = byId("message");
const status = byId("status");
const hint = status.textContent;
const comments = { building: "", base: "" };
let mode = "base";
let lastHouse = "house";

function setDirection() {
  const foundation = kind.value === "foundation";
  const nextMode = foundation ? "base" : "building";
  if (mode !== nextMode) {
    comments[mode] = notes.value;
    mode = nextMode;
    notes.value = comments[mode];
  }
  if (!foundation) lastHouse = kind.value;
  notes.placeholder = foundation
    ? "Например, что известно о грунте на участке"
    : "Например, нужна терраса с выходом из кухни";
  building.disabled = building.hidden = foundation;
  base.disabled = base.hidden = !foundation;
}

function compose() {
  const lines = ["Здравствуйте!"];
  if (mode === "base") {
    lines.push("Хочу узнать стоимость фундамента.");
    const type = footing.value;
    const footprint = byId("footprint").value.trim();
    if (type) lines.push("Тип фундамента — " + type + ".");
    if (footprint) lines.push("Размер постройки — " + footprint);
  } else {
    const object = kind.value === "cottage" ? "коттеджа" : "дачного дома";
    lines.push("Хочу узнать стоимость строительства " + object + ".");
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
  status.textContent = hint;
}

function copyText(text) {
  if (navigator.clipboard) return navigator.clipboard.writeText(text);
  const box = document.createElement("textarea");
  box.value = text;
  box.setAttribute("readonly", "");
  box.style.position = "fixed";
  box.style.opacity = "0";
  document.body.append(box);
  box.select();
  const copied = document.execCommand("copy");
  box.remove();
  return copied ? Promise.resolve() : Promise.reject(new Error("copy"));
}

nav.querySelectorAll("[data-choice]").forEach(link => {
  link.addEventListener("click", () => {
    kind.value = link.dataset.choice === "foundation" ? "foundation" : lastHouse;
    refresh();
  });
});

form.addEventListener("input", refresh);
form.addEventListener("submit", event => event.preventDefault());
document.querySelectorAll("[data-copy]").forEach(link => {
  link.addEventListener("click", event => {
    refresh();
    if (form.contains(link) && !form.reportValidity()) {
      event.preventDefault();
      return;
    }
    copyText(preview.textContent).then(() => {
      status.textContent = "Текст скопирован. Вставьте его в сообщение.";
    }, () => {
      status.textContent = "Не удалось скопировать. Выделите текст сообщения и скопируйте его вручную.";
    });
  });
});
window.addEventListener("pageshow", refresh);
refresh();
form.hidden = false;
