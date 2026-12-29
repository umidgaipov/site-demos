const depth = document.getElementById("depth");
const cushion = document.getElementById("cushion");
const measure = document.getElementById("measure");
const mode = document.getElementById("seat-mode");
const tip = document.getElementById("seat-tip");
const toast = document.getElementById("toast");
const waLinks = document.querySelectorAll("[data-wa]");
const tgLinks = document.querySelectorAll("[data-copy-tg]");

const WHATSAPP_URL = "https://wa.me/79520308444";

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

let toastTimer;

function buildMessage() {
  return `Здравствуйте! Хочу обсудить диван или кресло на заказ в «Уют». Интересует посадка: «${mode.textContent}».`;
}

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

  const encoded = encodeURIComponent(buildMessage());
  waLinks.forEach((link) => {
    link.href = `${WHATSAPP_URL}?text=${encoded}`;
  });
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 3600);
}

function copyFallback(text) {
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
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

function handleTelegramChannelClick() {
  const text = buildMessage();
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    navigator.clipboard.writeText(text).then(
      () => showToast("Текст обращения скопирован — откроется Telegram-канал"),
      () => {
        if (copyFallback(text)) {
          showToast("Текст обращения скопирован — откроется Telegram-канал");
        }
      }
    );
    return;
  }
  if (copyFallback(text)) {
    showToast("Текст обращения скопирован — откроется Telegram-канал");
  }
}

depth.addEventListener("input", showDepth);
tgLinks.forEach((link) => {
  link.addEventListener("click", handleTelegramChannelClick);
});
showDepth();
