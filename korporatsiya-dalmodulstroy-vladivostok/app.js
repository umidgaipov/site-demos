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
const defaultStatus = copyStatus.textContent;

function fallbackCopy(text) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  field.style.pointerEvents = "none";
  document.body.appendChild(field);
  field.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  field.remove();
  return ok;
}

function copyText(text, onResult) {
  if (window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      () => onResult(true),
      () => onResult(fallbackCopy(text))
    );
    return;
  }
  onResult(fallbackCopy(text));
}

function compose() {
  const lines = ["Здравствуйте!"];
  const object = kind.value === "cottage" ? "коттеджа" : "дачного дома";
  lines.push("Хочу узнать стоимость строительства " + object + ".");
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
  if (copyStatus.textContent !== defaultStatus) {
    copyStatus.textContent = defaultStatus;
  }
}

nav.querySelectorAll("[data-choice]").forEach(link => {
  link.addEventListener("click", () => {
    kind.value = link.dataset.choice === "cottage" ? "cottage" : "house";
    refresh();
  });
});

document.querySelectorAll('a[href="https://wa.me/message/MNSKLBJS44MUK1"]').forEach(link => {
  link.addEventListener("click", () => {
    copyText(preview.textContent, ok => {
      copyStatus.textContent = ok
        ? "Текст скопирован. Вставьте его в чат WhatsApp."
        : "Не удалось скопировать автоматически. Скопируйте текст заявки выше и вставьте в чат WhatsApp.";
    });
  });
});

form.addEventListener("input", refresh);
form.addEventListener("submit", event => {
  event.preventDefault();
  refresh();
  if (!form.reportValidity()) return;
  const text = preview.textContent;
  copyText(text, ok => {
    copyStatus.textContent = ok
      ? "Текст скопирован. Вставьте его в чат WhatsApp."
      : "Не удалось скопировать автоматически. Выделите текст выше и вставьте его в чат WhatsApp.";
  });
  window.open(form.action, "_blank", "noopener,noreferrer");
});
window.addEventListener("pageshow", refresh);
refresh();
form.hidden = false;
