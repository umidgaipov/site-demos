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
const { kind, floor, projectType } = form.elements;
const sections = {
  house: byId("building"),
  finishing: byId("finishing-fields"),
  design: byId("design-fields")
};
const areaInputs = {
  house: byId("area"),
  finishing: byId("finishing-area"),
  design: byId("design-area")
};
const workType = byId("work-type");
const notes = byId("notes");
const preview = byId("message");
const statusNote = byId("copy-status");
const defaultStatus = statusNote.textContent;
const placeholders = {
  house: "Например, нужна терраса с выходом из кухни",
  finishing: "Например, какие помещения нужно отделать и текущее состояние",
  design: "Например, пожелания по планировке и особенностям участка"
};
const comments = { house: "", finishing: "", design: "" };
let mode = "house";

function setDirection() {
  const nextMode = sections[kind.value] ? kind.value : "house";
  if (mode !== nextMode) {
    comments[mode] = notes.value;
    mode = nextMode;
    notes.value = comments[mode];
    statusNote.textContent = defaultStatus;
  }
  notes.placeholder = placeholders[mode];
  Object.entries(sections).forEach(([key, fieldset]) => {
    const inactive = key !== mode;
    fieldset.disabled = fieldset.hidden = inactive;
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
  Object.values(areaInputs).forEach(input => input.setCustomValidity(""));

  if (mode === "finishing") {
    lines.push("Хочу уточнить стоимость строительных и отделочных работ.");
    const work = workType.value.trim();
    const size = validateArea(areaInputs.finishing);
    if (work) lines.push("Работы: " + work + ".");
    if (size) lines.push("Примерная площадь: " + size.replace(".", ",") + " м².");
  } else if (mode === "design") {
    lines.push("Интересует разработка архитектурного проекта.");
    if (projectType.value) lines.push("Объект: " + projectType.value + ".");
    const size = validateArea(areaInputs.design);
    if (size) lines.push("Примерная площадь: " + size.replace(".", ",") + " м².");
  } else {
    lines.push("Хочу узнать стоимость строительства дачного дома или коттеджа.");
    if (floor.value) lines.push("Этажность: " + floor.value + ".");
    const size = validateArea(areaInputs.house);
    if (size) lines.push("Примерная площадь: " + size.replace(".", ",") + " м².");
  }

  if (notes.value.trim()) lines.push("", notes.value.trim());
  return lines.join("\n");
}

function fallbackCopy(text) {
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.opacity = "0";
  document.body.appendChild(helper);
  helper.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  helper.remove();
  return ok;
}

function copyDraft(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function refresh() {
  setDirection();
  preview.textContent = compose();
}

nav.querySelectorAll("[data-choice]").forEach(link => {
  link.addEventListener("click", () => {
    kind.value = sections[link.dataset.choice] ? link.dataset.choice : "house";
    refresh();
  });
});

document.querySelectorAll("[data-copy-draft]").forEach(link => {
  link.addEventListener("click", () => {
    refresh();
    copyDraft(preview.textContent);
  });
});

form.addEventListener("input", refresh);
form.addEventListener("submit", event => {
  event.preventDefault();
  refresh();
  if (!form.reportValidity()) return;
  const text = preview.textContent;
  copyDraft(text).then(copied => {
    statusNote.textContent = copied
      ? "Текст заявки скопирован. Вставьте его в Telegram-канале или обсудите по телефону."
      : "Не удалось скопировать автоматически — выделите текст выше и вставьте в Telegram-канале.";
  });
  window.open(form.action, "_blank", "noopener,noreferrer");
});
window.addEventListener("pageshow", refresh);
refresh();
form.hidden = false;
