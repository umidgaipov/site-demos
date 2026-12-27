"use strict";

const byId = id => document.getElementById(id);
const menu = document.querySelector(".menu");
const nav = byId("nav");

function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}

menu.addEventListener("click", () => toggleMenu(!nav.classList.contains("open")));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});

const directions = Array.from(document.querySelectorAll("[data-view]"));
const palettes = Array.from(document.querySelectorAll('input[name="palette"]'));
const direction = byId("direction");
const object = byId("object");
const mood = byId("mood");
const area = byId("area");
const message = byId("message");
const send = byId("send");
const copy = byId("copy");
const statusLine = byId("status");
const whatsapp = send.href;
let current = 0;
let inRoom = false;
let objectChosen = false;

object.addEventListener("change", () => { objectChosen = true; });
byId("compare").addEventListener("click", () => {
  inRoom = !inRoom;
  byId("samples").style.display = inRoom ? "none" : "";
  byId("room").style.display = inRoom ? "" : "none";
  byId("compare").textContent = inRoom ? "Показать материалы" : "Показать в пространстве";
  showScene(current);
});

function compose() {
  const size = area.value.trim().replace(".", ",");
  const valid = !size || (/^\d+(,\d{1,2})?$/.test(size) && Number(size.replace(",", ".")) > 0);
  const error = valid ? "" : "Укажите площадь больше нуля, например 85,5.";
  byId("error").textContent = error;
  area.setCustomValidity(error);
  area.setAttribute("aria-invalid", String(!valid));
  const details = byId("details").value.trim();
  const lines = [
    "Здравствуйте! Хочу обсудить проект.",
    "",
    "Направление: " + direction.value,
    "Объект: " + object.value,
    "Площадь: " + (size && valid ? size + " м²" : "уточню позже"),
    "Настроение: " + mood.value,
    "Авторский надзор: " + byId("supervision").value
  ];
  if (details) lines.push("", details);
  const text = lines.join("\n");
  message.textContent = text;
  statusLine.textContent = "";
  copy.disabled = !valid;
  send.setAttribute("aria-disabled", String(!valid));
  if (valid) send.href = whatsapp + "?text=" + encodeURIComponent(text);
  else send.removeAttribute("href");
}

function showScene(index) {
  current = index;
  const selected = directions[index];
  byId("view").setAttribute("href", "#" + selected.dataset.view);
  byId("room").setAttribute("href", "#" + selected.dataset.view);
  byId("number").textContent = "0" + (index + 1);
  byId("caption").textContent = selected.dataset.label;
  directions.forEach(button => {
    const active = button === selected;
    button.setAttribute("aria-pressed", String(active));
    byId(button.getAttribute("aria-controls")).hidden = !active;
    byId("plan-" + button.dataset.view).style.display = active ? "" : "none";
  });
  byId("scene-title").textContent = selected.dataset.label + " · " + mood.value;
  byId("board").setAttribute("aria-label", (inRoom ? "Вид пространства. " : "Образцы и эскиз. ") + byId("scene-title").textContent);
}

function chooseDirection(index) {
  direction.value = directions[index].dataset.subject;
  if (!objectChosen) object.selectedIndex = index;
  showScene(index);
  compose();
}

directions.forEach((button, i) => button.addEventListener("click", () => chooseDirection(i)));
document.querySelectorAll("[data-step]").forEach(button => {
  button.addEventListener("click", () => {
    chooseDirection((current + Number(button.dataset.step) + directions.length) % directions.length);
  });
});

function choosePalette(index) {
  const palette = palettes[index];
  if (palette) {
    palette.checked = true;
    document.documentElement.dataset.palette = palette.value;
  } else {
    palettes.forEach(input => { input.checked = false; });
  }
  mood.selectedIndex = index;
  showScene(current);
  compose();
}

palettes.forEach((input, i) => input.addEventListener("change", () => choosePalette(i)));
mood.addEventListener("change", () => choosePalette(mood.selectedIndex));
direction.addEventListener("change", () => {
  if (direction.selectedIndex < directions.length) chooseDirection(direction.selectedIndex);
  else compose();
});
byId("project").addEventListener("input", compose);
byId("project").addEventListener("submit", event => {
  event.preventDefault();
  if (!copy.disabled) send.click();
});

copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(message.textContent);
    statusLine.textContent = "Сообщение скопировано.";
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(message);
    statusLine.textContent = "Текст выделен. Выберите «Копировать» в меню устройства.";
  }
});

showScene(direction.selectedIndex < directions.length ? direction.selectedIndex : 0);
choosePalette(mood.selectedIndex);
