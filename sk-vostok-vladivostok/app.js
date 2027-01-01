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
const floorsBlock = byId("floors-block");
const areaLabel = byId("area-label");
const area = byId("area");
const notes = byId("notes");
const preview = byId("message");
const copyStatus = byId("copy-status");
const defaultStatusText = copyStatus ? copyStatus.textContent : "";

const serviceConfig = {
  house: {
    phrase: "строительство дома",
    showFloors: true,
    areaLabel: "Примерная площадь дома, м²"
  },
  plot: {
    phrase: "обсуждение участка под строительство",
    showFloors: false,
    areaLabel: "Примерная площадь участка, м²"
  },
  plan: {
    phrase: "планировка и объём будущего дома",
    showFloors: true,
    areaLabel: "Примерная площадь дома, м²"
  },
  consult: {
    phrase: "консультация по строительству дома",
    showFloors: false,
    areaLabel: "Примерная площадь, м²"
  }
};

function copyTextFallback(text) {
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
  document.body.removeChild(helper);
  return ok;
}

function copyMessage(text, channelName) {
  const updateStatus = ok => {
    if (!copyStatus) return;
    copyStatus.classList.toggle("copied", ok);
    copyStatus.textContent = ok
      ? "Текст заявки скопирован — вставьте его в " + channelName + " и отправьте."
      : "Скопируйте текст заявки вручную и вставьте в " + channelName + ".";
  };

  if (copyTextFallback(text)) {
    updateStatus(true);
    return;
  }
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    navigator.clipboard.writeText(text).then(
      () => updateStatus(true),
      () => updateStatus(false)
    );
  } else {
    updateStatus(false);
  }
}

function compose() {
  const cfg = serviceConfig[kind.value] || serviceConfig.house;
  if (floorsBlock) floorsBlock.hidden = !cfg.showFloors;
  if (areaLabel) areaLabel.textContent = cfg.areaLabel;

  const lines = ["Здравствуйте!"];
  lines.push("Хочу уточнить расчёт: " + cfg.phrase + " в Приморском крае.");
  const size = area.value.trim();
  const valid = !size || (/^\d+([.,]\d+)?$/.test(size) && Number(size.replace(",", ".")) > 0);
  area.setCustomValidity(valid ? "" : "Укажите площадь числом больше нуля, без единиц измерения.");
  if (cfg.showFloors && floor.value) lines.push("Этажность — " + floor.value + ".");
  if (size && valid) lines.push("Примерная площадь — " + size.replace(".", ",") + " м².");
  if (notes.value.trim()) lines.push("", notes.value.trim());
  return lines.join("\n");
}

function refresh() {
  preview.textContent = compose();
  if (copyStatus && copyStatus.classList.contains("copied")) {
    copyStatus.classList.remove("copied");
    copyStatus.textContent = defaultStatusText;
  }
}

nav.querySelectorAll("[data-choice]").forEach(link => {
  link.addEventListener("click", () => {
    kind.value = link.dataset.choice;
    refresh();
  });
});

form.addEventListener("input", refresh);
form.addEventListener("change", refresh);
form.addEventListener("submit", event => {
  event.preventDefault();
  refresh();
  if (!form.reportValidity()) return;
  const submitter = event.submitter;
  const target = (submitter && submitter.getAttribute("formaction")) || form.action;
  const mode = (submitter && submitter.dataset.mode) || "wa";
  const destination = new URL(target);

  if (mode === "wa" && destination.hostname === "wa.me") {
    destination.searchParams.set("text", preview.textContent);
    window.location.assign(destination.href);
    return;
  }

  const channelName = destination.hostname.includes("t.me") ? "Telegram" : "ВКонтакте";
  copyMessage(preview.textContent, channelName);
  const opened = window.open(destination.href, "_blank", "noopener,noreferrer");
  if (!opened) {
    window.location.assign(destination.href);
  }
});
window.addEventListener("pageshow", refresh);
refresh();
form.hidden = false;
