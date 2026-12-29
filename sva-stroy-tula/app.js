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
const finishing = byId("finishing");
const area = byId("area");
const notes = byId("notes");
const preview = byId("message");
const comments = { building: "", finishing: "" };
const toast = byId("toast");
let toastTimer;
let mode = "building";
let lastHouse = "house";

function setDirection() {
  const finish = kind.value === "finish";
  const nextMode = finish ? "finishing" : "building";
  if (mode !== nextMode) {
    comments[mode] = notes.value;
    mode = nextMode;
    notes.value = comments[mode];
  }
  if (!finish) lastHouse = kind.value;
  notes.placeholder = finish
    ? "Например, в каком состоянии помещение сейчас"
    : "Например, нужна терраса с выходом из кухни";
  building.disabled = building.hidden = finish;
  finishing.disabled = finishing.hidden = !finish;
}

function compose() {
  const lines = ["Здравствуйте!"];
  if (mode === "finishing") {
    lines.push("Хочу узнать стоимость отделочных работ.");
    const scope = byId("scope").value.trim();
    const works = byId("works").value.trim();
    if (scope) lines.push("Что отделать — " + scope);
    if (works) lines.push("Какие работы — " + works);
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

nav.querySelectorAll("[data-choice]").forEach(link => {
  link.addEventListener("click", () => {
    kind.value = link.dataset.choice === "finish" ? "finish" : lastHouse;
    refresh();
  });
});

function notify(text) {
  clearTimeout(toastTimer);
  toast.textContent = text;
  toastTimer = setTimeout(() => { toast.textContent = ""; }, 6000);
}

// Канал не принимает готовый текст в ссылке, поэтому он копируется в буфер.
async function copyDraft() {
  try {
    await navigator.clipboard.writeText(preview.textContent);
    notify("Текст заявки скопирован");
    return true;
  } catch {
    notify("Не удалось скопировать. Выделите текст заявки вручную.");
    return false;
  }
}

document.querySelectorAll("[data-copy]").forEach(link => {
  link.addEventListener("click", () => {
    refresh();
    copyDraft();
  });
});

form.addEventListener("input", refresh);
form.addEventListener("submit", async event => {
  event.preventDefault();
  refresh();
  if (!form.reportValidity()) return;
  if (await copyDraft()) window.location.assign(form.action);
});
window.addEventListener("pageshow", refresh);
refresh();
form.hidden = false;
