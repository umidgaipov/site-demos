"use strict";

const paints = document.querySelector(".paints");
const finish = document.getElementById("finish");
const samples = document.querySelector(".samples");
const message = document.getElementById("message");
const hint = document.getElementById("hint");
const instructions = hint.textContent;
const initialText = message.textContent;
const whatsapp = document.getElementById("whatsapp");
const whatsappURL = whatsapp.href;

function changePaint() {
  const selected = paints.querySelector("input:checked");
  document.documentElement.dataset.tone = selected.parentElement.dataset.tone;
  finish.textContent = selected.value;
}

function prepareMessage() {
  const issues = Array.from(samples.querySelectorAll("input:checked"), item => item.value);
  if (issues.length) {
    const last = issues.pop();
    const description = issues.length ? issues.join(", ") + " и " + last : last;
    message.textContent = "Здравствуйте! На кузове " + description +
      ". Хочу обсудить ремонт. Когда можно подъехать на осмотр?";
  } else {
    message.textContent = initialText;
  }
  whatsapp.href = whatsappURL + "?text=" + encodeURIComponent(message.textContent);
  hint.textContent = instructions;
}

function selectMessage() {
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(message);
  selection.removeAllRanges();
  selection.addRange(range);
  return selection;
}

function copyManually() {
  const selection = selectMessage();
  try {
    if (document.execCommand("copy")) {
      selection.removeAllRanges();
      return true;
    }
  } catch {
    // Keep the text selected if the platform disallows clipboard access.
  }
  return false;
}

async function copyMessage() {
  let copied;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(message.textContent);
      copied = true;
    } catch {
      copied = copyManually();
    }
  } else {
    copied = copyManually();
  }
  hint.textContent = copied
    ? "Текст скопирован. Вставьте его в чат и добавьте фото детали и модель авто."
    : "Скопируйте выделенный текст вручную и вставьте его в чат.";
}

paints.addEventListener("change", changePaint);
samples.addEventListener("change", prepareMessage);
document.getElementById("copy").addEventListener("click", copyMessage);
// Let the original link open on the same gesture, even if copying is blocked.
document.querySelectorAll("a[data-copy]").forEach(link => link.addEventListener("click", copyMessage));
window.addEventListener("pageshow", () => {
  changePaint();
  prepareMessage();
});
