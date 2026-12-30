"use strict";

const works = [...document.querySelectorAll(".switches input")];
const points = [...document.querySelectorAll(".point")];
const note = document.querySelector("textarea");
const preview = document.querySelector("#preview");
const chosen = document.querySelector("#chosen");
const whatsapp = document.querySelector("#whatsapp");
const contact = whatsapp.href;
const statusLine = document.querySelector("#status");

function refresh() {
  const selected = works.filter(item => item.checked).map(item => item.value);
  const lines = ["Здравствуйте! Хочу обсудить работы в Томске."];
  chosen.textContent = selected.length ? `В заявке: ${selected.length} ↓` : "";
  if (selected.length) lines.push("Работы: " + selected.join(", ").toLowerCase() + ".");

  const fixtures = [];
  for (const row of points) {
    const count = Number(row.querySelector("output").value);
    const [less, more] = row.querySelectorAll("button");
    less.disabled = count === 0;
    more.disabled = count === 99;
    if (count) fixtures.push(`• ${row.querySelector("span").textContent}: ${count}`);
  }
  if (fixtures.length) lines.push("Нужно подключить:\n" + fixtures.join("\n"));
  if (note.value.trim()) lines.push(note.value.trim());
  lines.push("Подскажите, что нужно для оценки стоимости?");
  preview.textContent = lines.join("\n\n");
  whatsapp.href = contact + "?text=" + encodeURIComponent(preview.textContent);
  statusLine.textContent = "";
}

for (const input of works) input.addEventListener("change", refresh);
for (const row of points) {
  const counter = row.querySelector("output");
  row.querySelectorAll("button").forEach((button, i) => {
    button.addEventListener("click", () => {
      counter.value = String(Number(counter.value) + (i ? 1 : -1));
      refresh();
    });
  });
}
note.addEventListener("input", refresh);

function selectMessage() {
  const range = document.createRange();
  range.selectNodeContents(preview);
  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}

async function copyRequest() {
  const message = preview.textContent;
  let copied = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(message);
      copied = true;
    } else {
      selectMessage();
      copied = document.execCommand("copy");
    }
  } catch {
    copied = false;
  }
  if (message !== preview.textContent) return;
  if (!copied) selectMessage();
  statusLine.textContent = copied
    ? "Текст заявки скопирован."
    : "Не удалось скопировать автоматически. Скопируйте выделенный текст заявки вручную.";
}

document.querySelector("#copy-text").addEventListener("click", copyRequest);
// Ссылка открывает канал обычным переходом, пока браузер копирует текст.
document.querySelector("#telegram").addEventListener("click", copyRequest);
window.addEventListener("pageshow", refresh);
refresh();
