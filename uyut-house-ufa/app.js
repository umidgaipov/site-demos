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
const copyStatus = byId("copy-status");
const defaultHint = copyStatus.textContent;
const houseHint = notes.placeholder;
const objects = {
  house: "дачного дома",
  cottage: "коттеджа",
  prefab: "быстровозводимого здания"
};
let lastHouse = "house";

function compose() {
  const prefab = kind.value === "prefab";
  if (!prefab) lastHouse = kind.value;
  notes.placeholder = prefab ? "Например, для чего нужно здание" : houseHint;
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
  preview.textContent = compose();
  copyStatus.textContent = defaultHint;
}

function fallbackCopy(text) {
  const focused = document.activeElement;
  const box = document.createElement("textarea");
  box.value = text;
  box.setAttribute("readonly", "");
  box.style.position = "fixed";
  box.style.opacity = "0";
  document.body.appendChild(box);
  box.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch (error) {
    copied = false;
  }
  document.body.removeChild(box);
  if (focused) focused.focus({ preventScroll: true });
  return copied ? Promise.resolve() : Promise.reject(new Error("copy"));
}

function copyText(text) {
  if (!navigator.clipboard) return fallbackCopy(text);
  return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
}

nav.querySelectorAll("[data-choice]").forEach(link => {
  link.addEventListener("click", () => {
    kind.value = link.dataset.choice === "prefab" ? "prefab" : lastHouse;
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
