"use strict";

const request = document.querySelector(".request");
const message = document.querySelector("#message");
const telegram = document.querySelector(".telegram");
const whatsapp = document.querySelector(".whatsapp");
const whatsappBase = whatsapp.href;
const statusLine = document.querySelector(".status");

let currentLang = "uz";
let copyState = ""; // "" | "copied" | "failed"

const PAGE_META = {
  uz: {
    title: "Tozagul shifo — Toshkentda tibbiy reabilitatsiya",
    description: "Toshkentdagi Tozagul shifo tibbiy reabilitatsiya markazi bilan bog'lanish. O'zingiz yoki yaqin insoningiz uchun tiklanish bo'yicha savol tayyorlang."
  },
  ru: {
    title: "Tozagul shifo — медицинская реабилитация в Ташкенте",
    description: "Связаться с центром медицинской реабилитации Tozagul shifo в Ташкенте. Подготовьте вопрос о восстановлении для себя или близкого человека."
  }
};

const GOALS = {
  uz: {
    walk: "yana piyoda sayrga chiqish",
    stairs: "yana zinadan ko'tarilish",
    arm: "qo'limni yana erkin harakatlantirish",
    other: ""
  },
  ru: {
    walk: "снова выходить на прогулки",
    stairs: "снова подниматься по лестнице",
    arm: "снова свободно двигать рукой",
    other: ""
  }
};

const COPY_STATUS = {
  uz: {
    copied: "Matn nusxalandi. Uni Telegram chatiga joylang.",
    failed: "Belgilangan matnni qo'lda nusxalab, Telegramga joylang."
  },
  ru: {
    copied: "Текст скопирован. Вставьте его в чат Telegram.",
    failed: "Скопируйте выделенный текст вручную и вставьте его в Telegram."
  }
};

function cacheUzTexts() {
  document.querySelectorAll("[data-ru]").forEach(el => {
    el.dataset.uz = el.textContent;
  });
  document.querySelectorAll("[data-ru-html]").forEach(el => {
    el.dataset.uzHtml = el.innerHTML;
  });
  document.querySelectorAll("[data-ru-aria]").forEach(el => {
    el.dataset.uzAria = el.getAttribute("aria-label") || "";
  });
}

function updateMessage(keepStatus) {
  const person = request.querySelector('[name="person"]:checked').value;
  const goalKey = request.querySelector('[name="goal"]:checked').value;
  const goal = GOALS[currentLang][goalKey];
  let text;
  if (currentLang === "ru") {
    const who = person === "me" ? "для себя" : "для близкого человека";
    const aim = goal ? " Цель — " + goal + "." : "";
    text = "Здравствуйте! Ищу центр медицинской реабилитации " + who + "." + aim +
      " Подскажите, с чего начать и как записаться?";
  } else {
    const who = person === "me" ? "O'zim uchun" : "Yaqin insonim uchun";
    const aim = goal ? " Maqsad — " + goal + "." : "";
    text = "Assalomu alaykum! " + who + " tibbiy reabilitatsiya markazini izlayapman." + aim +
      " Nimadan boshlash va qanday yozilish mumkin?";
  }
  message.textContent = text;
  whatsapp.href = whatsappBase + "?text=" + encodeURIComponent(text);
  if (!keepStatus) copyState = "";
  statusLine.textContent = copyState ? COPY_STATUS[currentLang][copyState] : "";
}

function updatePlayLabel() {
  if (!play) return;
  if (frame !== null) {
    play.setAttribute("aria-label", currentLang === "ru" ? "Приостановить движение руки" : "Qo'l harakatini to'xtatish");
  } else {
    play.setAttribute("aria-label", currentLang === "ru" ? "Показать движение руки" : "Qo'l harakatini ko'rsatish");
  }
}

function setLang(lang) {
  currentLang = lang === "ru" ? "ru" : "uz";
  document.documentElement.lang = currentLang;
  const meta = PAGE_META[currentLang];
  document.title = meta.title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute("content", meta.description);

  document.querySelectorAll("[data-set-lang]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.setLang === currentLang));
  });
  document.querySelectorAll("[data-ru]").forEach(el => {
    el.textContent = currentLang === "ru" ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll("[data-ru-html]").forEach(el => {
    el.innerHTML = currentLang === "ru" ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll("[data-ru-aria]").forEach(el => {
    el.setAttribute("aria-label", currentLang === "ru" ? el.dataset.ruAria : el.dataset.uzAria);
  });

  updatePlayLabel();
  updateMessage(true);
}

request.addEventListener("change", () => updateMessage(false));
window.addEventListener("pageshow", () => updateMessage(false));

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
    copyState = copied ? "copied" : "failed";
    statusLine.textContent = COPY_STATUS[currentLang][copyState];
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
  updatePlayLabel();
  icon.setAttribute("d", "M7 4v16l13-8Z");
}

play.addEventListener("click", () => {
  if (frame !== null) {
    pause();
    return;
  }
  const start = performance.now() - elapsed;
  frame = requestAnimationFrame(move);
  updatePlayLabel();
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
});

slider.addEventListener("input", () => {
  pause();
  elapsed = Math.acos(2 * Number(slider.value) / extent - 1) / (2 * Math.PI) * cycleMs;
  pose(Number(slider.value));
});
pose(Number(slider.value));
document.querySelector(".motion").hidden = false;

cacheUzTexts();
document.querySelectorAll("[data-set-lang]").forEach(btn => {
  btn.addEventListener("click", () => setLang(btn.dataset.setLang));
});
updatePlayLabel();
updateMessage(false);
