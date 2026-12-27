"use strict";

const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const menu = one(".menu");
const nav = one("#nav");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}

menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
  if (!event.target.closest(".point")) closePoints();
});

// Подстройка ширины заголовка под системный шрифт устройства.
const title = one("h1");
function fitTitle() {
  title.style.removeProperty("font-size");
  const available = title.clientWidth;
  if (available && title.scrollWidth > available) {
    const size = parseFloat(getComputedStyle(title).fontSize);
    title.style.fontSize = (size * (available - 3) / title.scrollWidth) + "px";
  }
}
fitTitle();
window.addEventListener("resize", fitTitle);

const gallery = one(".gallery");
const scenes = all(".scene");
const thumbs = all(".thumbnails button");
const points = all(".point");
const viewer = one("dialog");
const fullImage = viewer.querySelector("img");
const captions = all(".caption");
let current = 0;

function closePoints() {
  points.forEach(point => point.setAttribute("aria-expanded", "false"));
}

points.forEach(point => {
  point.addEventListener("click", () => {
    const open = point.getAttribute("aria-expanded") !== "true";
    closePoints();
    point.setAttribute("aria-expanded", String(open));
  });
});

function showScene(index) {
  current = (index + scenes.length) % scenes.length;
  closePoints();
  scenes.forEach((scene, i) => {
    const selected = i === current;
    scene.toggleAttribute("inert", !selected);
    scene.setAttribute("aria-hidden", String(!selected));
    thumbs[i].setAttribute("aria-pressed", String(selected));
  });
  const source = scenes[current].querySelector("img");
  fullImage.src = source.src;
  fullImage.alt = source.alt;
  const number = n => String(n).padStart(2, "0");
  captions.forEach(caption => {
    const counter = caption.querySelector("span");
    counter.textContent = number(current + 1) + " / " + number(scenes.length);
    caption.replaceChildren(counter, thumbs[current].getAttribute("aria-label"));
  });
}

thumbs.forEach((button, index) => button.addEventListener("click", () => showScene(index)));
all("[data-step]").forEach(button => {
  button.addEventListener("click", () => showScene(current + Number(button.dataset.step)));
});
one(".expand").addEventListener("click", () => viewer.showModal());
one(".dismiss").addEventListener("click", () => viewer.close());
showScene(0);

[gallery, viewer, one(".thumbnails")].forEach(region => {
  region.addEventListener("keydown", event => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    showScene(current + (event.key === "ArrowRight" ? 1 : -1));
    if (region === gallery) gallery.focus({ preventScroll: true });
    if (region === one(".thumbnails")) thumbs[current].focus({ preventScroll: true });
  });
});

document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  closePoints();
  if (nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});

[gallery, viewer].forEach(region => {
  let start;
  region.addEventListener("touchstart", event => {
    start = event.touches.length === 1 && !event.target.closest("button") ? event.touches[0] : null;
  }, { passive: true });
  region.addEventListener("touchend", event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) showScene(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
});

const form = one("#request");
const messenger = one("[data-messenger]");
const whatsapp = messenger.getAttribute("href");
const preview = one("#preview");
const feedback = one("#status");

function compose(scopes, mood, notes) {
  const topic = scopes.length
    ? new Intl.ListFormat("ru").format(scopes)
    : "проект с бюро «Вселенная интерьера»";
  const lines = ["Здравствуйте! Хочу обсудить " + topic + "."];
  if (mood) lines.push(mood);
  if (notes.trim()) lines.push(notes.trim());
  return lines.join("\n\n");
}

function refresh() {
  const data = new FormData(form);
  const message = compose(data.getAll("scope"), data.get("mood"), one("#notes").value);
  preview.textContent = message;
  messenger.href = whatsapp + "?text=" + encodeURIComponent(message);
  feedback.textContent = "";
}

form.addEventListener("input", refresh);
form.addEventListener("reset", () => queueMicrotask(refresh));
form.addEventListener("submit", event => event.preventDefault());
all("[data-choice]").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById(link.dataset.choice).checked = true;
    refresh();
  });
});
window.addEventListener("pageshow", refresh);
refresh();

one("#copy").addEventListener("click", async () => {
  const message = preview.textContent;
  try {
    await navigator.clipboard.writeText(message);
    if (message === preview.textContent) feedback.textContent = "Заявка скопирована";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(preview);
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = "Текст выделен. Выберите «Копировать» в меню устройства.";
  }
});
