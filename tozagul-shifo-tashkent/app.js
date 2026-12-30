"use strict";

const request = document.querySelector(".request");
const message = document.querySelector("#message");
const telegram = document.querySelector(".telegram");
const whatsapp = document.querySelector(".whatsapp");
const whatsappBase = whatsapp.href;
const statusLine = document.querySelector(".status");
const goals = {
  walk: "снова выходить на прогулки",
  stairs: "снова подниматься по лестнице",
  arm: "снова свободно двигать рукой",
  other: ""
};

function updateMessage() {
  const person = request.querySelector('[name="person"]:checked').value;
  const goal = goals[request.querySelector('[name="goal"]:checked').value];
  const who = person === "me" ? "для себя" : "для близкого человека";
  const aim = goal ? " Цель — " + goal + "." : "";
  const text = "Здравствуйте! Ищу центр медицинской реабилитации " + who + "." + aim +
    " Подскажите, с чего начать и как записаться?";
  message.textContent = text;
  whatsapp.href = whatsappBase + "?text=" + encodeURIComponent(text);
  statusLine.textContent = "";
}

request.addEventListener("change", updateMessage);
window.addEventListener("pageshow", updateMessage);
updateMessage();

function selectDraft() {
  const range = document.createRange();
  range.selectNodeContents(message);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  return selection;
}

// Ссылка открывает чат сама, без ожидания разрешения или всплывающего окна.
telegram.addEventListener("click", async () => {
  const draft = message.textContent;
  let copied = false;
  try {
    await navigator.clipboard.writeText(draft);
    copied = true;
  } catch {
    if (draft !== message.textContent) return;
    const selection = selectDraft();
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    if (copied) selection.removeAllRanges();
  }
  if (draft === message.textContent) {
    statusLine.textContent = copied
      ? "Текст скопирован. Вставьте его в чат Telegram."
      : "Скопируйте выделенный текст вручную и вставьте его в Telegram.";
  }
});

// Пучки линий повторяют изгибы силуэта между двумя кривыми Безье.
function contours(id, count, from, to) {
  const group = document.getElementById(id);
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const points = from.map((n, j) => (n + (to[j] - n) * t).toFixed(1));
    const path = document.createElementNS(group.namespaceURI, "path");
    path.setAttribute("d", "M" + points.slice(0, 2).join(" ") + " C" + points.slice(2).join(" "));
    path.setAttribute("opacity", i % 5 === 0 ? ".95" : ".54");
    group.appendChild(path);
  }
}

contours("hair-lines", 21, [250,214,270,137,360,150,386,197], [268,278,315,319,300,204,345,234]);
contours("knot-lines", 13, [251,186,202,148,179,245,241,252], [249,190,227,170,196,210,239,230]);
contours("far-lines", 13,
  [217,399,193,434,166,526,145,556,102,602,100,662,58,718],
  [246,433,239,488,179,553,177,577,165,633,117,684,81,724]);
contours("back-lines", 32,
  [243,356,147,466,259,546,209,657,187,702,161,744,177,805],
  [339,365,303,495,407,535,357,623,330,672,367,720,374,805]);
contours("chest-lines", 16, [253,364,134,512,336,443,380,552], [312,342,259,432,422,439,414,507]);
contours("arm-lines", 25, [254,388,276,335,393,352,458,297], [261,424,292,487,423,365,484,336]);
contours("wrist-lines", 16, [458,297,517,245,563,239,601,184], [484,336,553,299,573,248,620,202]);

const arm = document.getElementById("arm");
const slider = document.getElementById("motion-range");
const play = document.querySelector(".play");
const icon = play.querySelector("path");
const extent = Number(slider.max);
const cycleMs = 5600;
let frame = null;
let elapsed = 0;

function pose(value) {
  arm.setAttribute("transform", "rotate(" + (extent - value) + " 294 400)");
  slider.value = Math.round(value);
}

function pause() {
  cancelAnimationFrame(frame);
  frame = null;
  play.setAttribute("aria-label", "Показать движение руки");
  icon.setAttribute("d", "M7 4v16l13-8Z");
}

play.addEventListener("click", () => {
  if (frame !== null) {
    pause();
    return;
  }
  const start = performance.now() - elapsed;
  play.setAttribute("aria-label", "Приостановить движение руки");
  icon.setAttribute("d", "M5 4h5v16H5ZM14 4h5v16h-5Z");
  function move(now) {
    elapsed = Math.max(0, now - start);
    if (elapsed >= cycleMs) {
      elapsed = 0;
      pose(extent);
      pause();
      return;
    }
    const angle = (elapsed / cycleMs) * 2 * Math.PI;
    pose(extent * (1 + Math.cos(angle)) / 2);
    frame = requestAnimationFrame(move);
  }
  frame = requestAnimationFrame(move);
});

slider.addEventListener("input", () => {
  pause();
  elapsed = Math.acos(2 * Number(slider.value) / extent - 1) / (2 * Math.PI) * cycleMs;
  pose(Number(slider.value));
});
pose(Number(slider.value));
document.querySelector(".motion").hidden = false;
