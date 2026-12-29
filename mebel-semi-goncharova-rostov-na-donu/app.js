const depth = document.getElementById("depth");
const cushion = document.getElementById("cushion");
const measure = document.getElementById("measure");
const mode = document.getElementById("seat-mode");
const tip = document.getElementById("seat-tip");
const toast = document.getElementById("copy-toast");

const positions = [
  {
    title: "Сидеть прямо",
    text: "Прислонитесь к спинке и поставьте стопы на пол. Между краем сиденья и сгибом колена должно оставаться немного места."
  },
  { title: mode.textContent, text: tip.textContent },
  {
    title: "Забраться с ногами",
    text: "Подберите ноги под себя. Если так удобно, а сидя прямо вы не достаёте до спинки, попробуйте подложить подушку под поясницу."
  }
];

function showDepth() {
  const value = Number(depth.value);
  const extension = 90 * (1 - value / 100);
  const edge = 138 + extension;
  // The back stays fixed while the front of the cushion moves along the seat.
  cushion.setAttribute("transform", `translate(64 0) scale(${1 + extension / 74} 1) translate(-64 0)`);
  measure.setAttribute("d", `M${edge} 49V69M${edge} 59H365M365 49V69`);
  depth.style.setProperty("--position", `${value}%`);

  const position = positions[value < 34 ? 0 : value < 67 ? 1 : 2];
  depth.setAttribute("aria-valuetext", `${value} из 100. ${position.title}`);
  if (mode.textContent !== position.title) {
    mode.textContent = position.title;
    tip.textContent = position.text;
  }
}

let toastTimer;
function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3500);
}

function fallbackCopy(text) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.top = "0";
  field.style.left = "0";
  field.style.opacity = "0";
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

function handleChannelClick() {
  const seatLabel = mode.textContent.toLowerCase();
  const message = `Здравствуйте! Интересует мягкая мебель на заказ. Ориентир по посадке: ${seatLabel}.`;

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(message).then(
      () => showToast("Текст обращения скопирован — вставьте его в Telegram-канал."),
      () => {
        if (fallbackCopy(message)) {
          showToast("Текст обращения скопирован — вставьте его в Telegram-канал.");
        }
      }
    );
  } else if (fallbackCopy(message)) {
    showToast("Текст обращения скопирован — вставьте его в Telegram-канал.");
  }
}

depth.addEventListener("input", showDepth);
showDepth();

document.querySelectorAll("[data-tg-channel]").forEach((link) => {
  link.addEventListener("click", handleChannelClick);
});
