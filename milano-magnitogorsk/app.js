const depth = document.getElementById("depth");
const cushion = document.getElementById("cushion");
const measure = document.getElementById("measure");
const mode = document.getElementById("seat-mode");
const tip = document.getElementById("seat-tip");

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

depth.addEventListener("input", showDepth);
showDepth();

// A channel link cannot carry a prefilled message, so the text goes to the clipboard.
const request = "Здравствуйте! Хочу обсудить диван или кресло. Подскажите, пожалуйста, как это сделать?";
const status = document.getElementById("copy-status");
let statusTimer;

document.querySelectorAll("[data-channel]").forEach((link) => {
  link.addEventListener("click", () => {
    navigator.clipboard?.writeText(request).then(() => {
      status.textContent = "Текст сообщения скопирован";
      clearTimeout(statusTimer);
      statusTimer = setTimeout(() => { status.textContent = ""; }, 5000);
    }, () => {}); // the link still opens when copying is refused
  });
});
