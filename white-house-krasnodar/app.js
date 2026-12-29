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
const openTg = byId("open-tg");
const defaultConfirm = confirmNote.textContent;
const comments = { building: "", project: "" };
let mode = "building";
let lastHouse = "house";

function setDirection() {
  const isProject = kind.value === "project";
  const nextMode = isProject ? "project" : "building";
  if (mode !== nextMode) {
    comments[mode] = notes.value;
    mode = nextMode;
    notes.value = comments[mode];
  }
  if (!isProject) lastHouse = kind.value;
  notes.placeholder = isProject
    ? "Например, нужен проект одноэтажного дома с террасой"
    : "Например, нужна терраса с выходом из кухни";
}

function compose() {
  const lines = ["Здравствуйте!"];
  if (mode === "project") {
    lines.push("Хочу обсудить проектирование дома.");
  } else {
    const object = kind.value === "cottage" ? "коттеджа" : "дачного дома";
    lines.push("Хочу узнать стоимость строительства " + object + ".");
  }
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
  confirmNote.textContent = defaultConfirm;
}

function fallbackCopy(text) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { ok = false; }
  document.body.removeChild(field);
  return ok;
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

nav.querySelectorAll("[data-choice]").forEach(link => {
  link.addEventListener("click", () => {
    kind.value = link.dataset.choice === "project" ? "project" : lastHouse;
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

function copyChannelClick(event) {
  refresh();
  const fromForm = event.currentTarget === openTg;
  if (fromForm && !form.reportValidity()) {
    event.preventDefault();
    return;
  }
  const text = preview.textContent || "Здравствуйте! Хочу узнать стоимость строительства дома.";
  copyText(text).then(ok => {
    if (fromForm) {
      confirmNote.textContent = ok
        ? "Текст скопирован — вставьте его после перехода в Telegram-канал."
        : "Скопируйте текст заявки вручную перед переходом в Telegram-канал.";
    }
  });
}

document.querySelectorAll("[data-copy-channel]").forEach(link => {
  link.addEventListener("click", copyChannelClick);
});

window.addEventListener("pageshow", refresh);
refresh();
form.hidden = false;
