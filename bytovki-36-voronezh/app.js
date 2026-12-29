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
const building = byId("building");
const moduleFields = byId("module");
const area = byId("area");
const notes = byId("notes");
const preview = byId("message");
const confirmNote = byId("confirm-note");
const defaultConfirm = confirmNote.textContent;
const comments = { building: "", module: "" };
let mode = "building";
let lastHouse = "house";

function setDirection() {
  const isContainer = kind.value === "container";
  const nextMode = isContainer ? "module" : "building";
  if (mode !== nextMode) {
    comments[mode] = notes.value;
    mode = nextMode;
    notes.value = comments[mode];
  }
  if (!isContainer) lastHouse = kind.value;
  notes.placeholder = isContainer
    ? "Например, для чего нужен контейнер или конструкция"
    : "Например, нужна терраса с выходом из кухни";
  building.disabled = building.hidden = isContainer;
  moduleFields.disabled = moduleFields.hidden = !isContainer;
}

function compose() {
  const lines = ["Здравствуйте!"];
  if (mode === "module") {
    lines.push("Хочу узнать стоимость контейнера или быстровозводимой конструкции.");
    const spec = byId("spec").value.trim();
    const amount = byId("amount").value.trim();
    if (spec) lines.push("Тип и размеры — " + spec);
    if (amount) lines.push("Количество — " + amount);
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
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  fallbackCopy(text);
  return Promise.resolve();
}

function fallbackCopy(text) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  try {
    document.execCommand("copy");
  } finally {
    document.body.removeChild(field);
  }
}

document.querySelectorAll("[data-copy-tg]").forEach(link => {
  link.addEventListener("click", () => {
    refresh();
    copyText(preview.textContent).then(() => {
      confirmNote.textContent = "Текст заявки скопирован. Вставьте его в сообщение после перехода в Telegram-канал.";
      window.setTimeout(() => {
        confirmNote.textContent = defaultConfirm;
      }, 5000);
    });
  });
});

nav.querySelectorAll("[data-choice]").forEach(link => {
  link.addEventListener("click", () => {
    kind.value = link.dataset.choice === "container" ? "container" : lastHouse;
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
