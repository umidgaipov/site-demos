"use strict";

const WHATSAPP_URL = "https://wa.me/message/XVWQVJ45LGSYP1";
const TELEGRAM_URL = "https://t.me/domstroy_realty";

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
const { kind, floor, rooms } = form.elements;
const building = byId("building");
const apartments = byId("apartments");
const area = byId("area");
const aptArea = byId("apt-area");
const notes = byId("notes");
const preview = byId("message");
const copyStatus = byId("copy-status");
const comments = { building: "", apartments: "" };
let mode = "building";

function setDirection() {
  const isApt = kind.value === "apartments";
  const nextMode = isApt ? "apartments" : "building";
  if (mode !== nextMode) {
    comments[mode] = notes.value;
    mode = nextMode;
    notes.value = comments[mode];
  }
  notes.placeholder = isApt
    ? "Например, желаемый этаж, планировка или вопросы по комплексу"
    : "Например, пожелания по планировке или проекту";
  building.disabled = building.hidden = isApt;
  apartments.disabled = apartments.hidden = !isApt;
}

function validateArea(input) {
  const value = input.value.trim();
  const valid = !value || (/^\d+([.,]\d+)?$/.test(value) && Number(value.replace(",", ".")) > 0);
  input.setCustomValidity(valid ? "" : "Укажите площадь числом больше нуля, без единиц измерения.");
  return valid ? value : "";
}

function compose() {
  const lines = ["Здравствуйте!"];
  if (mode === "apartments") {
    lines.push("Интересуют апартаменты в комплексе «Домстрой».");
    const size = validateArea(aptArea);
    if (rooms.value) lines.push("Планировка — " + rooms.value + ".");
    if (size) lines.push("Примерная площадь — " + size.replace(".", ",") + " м².");
  } else {
    lines.push("Хочу уточнить стоимость строительства дома.");
    const size = validateArea(area);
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

function fallbackCopy(text) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;";
  document.body.appendChild(field);
  field.select();
  field.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  field.remove();
  return ok;
}

async function copyBrief(targetLabel) {
  refresh();
  const text = preview.textContent;
  let copied = fallbackCopy(text);
  if (!copied && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      copied = false;
    }
  }
  copyStatus.textContent = copied
    ? "Текст заявки скопирован — вставьте его в " + targetLabel + "."
    : "Не удалось скопировать автоматически — выделите текст выше и вставьте в " + targetLabel + ".";
}

function openExternal(url) {
  window.open(url, "_blank", "noopener,noreferrer");
}

nav.querySelectorAll("[data-choice]").forEach(link => {
  link.addEventListener("click", () => {
    kind.value = link.dataset.choice === "apartments" ? "apartments" : "house";
    refresh();
  });
});

document.querySelectorAll("[data-copy-brief]").forEach(link => {
  link.addEventListener("click", () => {
    const label = link.href.includes("t.me/") ? "Telegram-канале" : "WhatsApp";
    copyBrief(label);
  });
});

form.addEventListener("input", refresh);
form.addEventListener("submit", event => {
  event.preventDefault();
  refresh();
  if (!form.reportValidity()) return;
  copyBrief("WhatsApp");
  openExternal(WHATSAPP_URL);
});

const telegramBtn = document.querySelector("[data-open-telegram]");
telegramBtn.addEventListener("click", () => {
  refresh();
  if (!form.reportValidity()) return;
  copyBrief("Telegram-канале");
  openExternal(TELEGRAM_URL);
});

window.addEventListener("pageshow", refresh);
refresh();
form.hidden = false;
