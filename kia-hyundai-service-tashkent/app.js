"use strict";

const booking = document.querySelector("#booking");
const details = document.querySelector("#details");
const review = document.querySelector("#review");
const topic = document.querySelector("#topic");
const car = document.querySelector("#car");
const comment = document.querySelector("#comment");
const time = document.querySelector("#time");
const message = document.querySelector("#message");
const statusLine = document.querySelector("#status");
const whatsapp = document.querySelector("#whatsapp");
const instagram = document.querySelector("#instagram");
const whatsappBase = whatsapp.href;

// Local display fonts vary in width. Keep both lines clear of the photo controls.
const headline = document.querySelector("#headline");
function fitHeadline() {
  for (const line of headline.children) {
    line.style.setProperty("--fit", headline.clientWidth / line.offsetWidth);
  }
}
fitHeadline();
if ("ResizeObserver" in window) {
  new ResizeObserver(fitHeadline).observe(headline);
} else {
  window.addEventListener("resize", fitHeadline);
}

const topics = {
  visit: ["Хочу записаться на осмотр.", "Что хотите проверить?"],
  suspension: ["Хочу проверить подвеску.", "Что заметили на ходу или на неровностях?"],
  brakes: ["Хочу проверить тормоза.", "Что происходит при торможении?"],
  noise: ["Слышу посторонний звук.", "Откуда слышен звук и когда он появляется?"],
  vibration: ["Чувствую вибрацию.", "Где ощущается вибрация и на какой скорости?"],
  warning: ["На панели загорелся индикатор.", "Как выглядит значок и какого он цвета?"],
  other: ["Хочу проконсультироваться.", "Задайте вопрос сервису"]
};

function updatePrompt() {
  comment.placeholder = topics[topic.value][1];
}

function showDetails() {
  review.hidden = true;
  details.hidden = false;
  booking.scrollTop = 0;
  topic.focus({ preventScroll: true });
}

for (const button of document.querySelectorAll("[data-topic]")) {
  button.addEventListener("click", () => {
    topic.value = button.dataset.topic;
    updatePrompt();
    showDetails();
    booking.showModal();
  });
}
topic.addEventListener("change", updatePrompt);
booking.querySelector(".close").addEventListener("click", () => booking.close());
booking.addEventListener("click", event => {
  if (event.target === booking) booking.close();
});
booking.querySelector(".back").addEventListener("click", showDetails);

function updateLinks() {
  const text = message.value.trim();
  statusLine.textContent = "";
  message.setCustomValidity(text ? "" : "Введите текст сообщения.");
  const url = new URL(whatsappBase);
  if (text) url.searchParams.set("text", text);
  whatsapp.href = url.href;
}

details.addEventListener("submit", event => {
  event.preventDefault();
  const lines = ["Здравствуйте! " + topics[topic.value][0]];
  if (car.value.trim()) lines.push("Автомобиль — " + car.value.trim() + ".");
  if (comment.value.trim()) lines.push(comment.value.trim());
  if (time.value.trim()) lines.push("Удобно приехать — " + time.value.trim() + ".");
  if (topic.value !== "other") lines.push("Подскажите, когда можно подъехать?");
  message.value = lines.join("\n");
  updateLinks();
  details.hidden = true;
  review.hidden = false;
  booking.scrollTop = 0;
  message.focus({ preventScroll: true });
});
message.addEventListener("input", updateLinks);

function copyManually() {
  message.focus();
  message.select();
  statusLine.textContent = "Не удалось скопировать автоматически. Скопируйте выделенный текст и вставьте его в чат Instagram.";
}

whatsapp.addEventListener("click", event => {
  if (!message.reportValidity()) event.preventDefault();
});

instagram.addEventListener("click", event => {
  if (!message.reportValidity()) {
    event.preventDefault();
    return;
  }
  // Start copying during the click. The unmodified link opens in its own tab.
  const copied = () => {
    statusLine.textContent = "Текст скопирован. Вставьте его в сообщение в Instagram.";
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(message.value.trim()).then(copied, copyManually);
  } else {
    message.select();
    if (document.execCommand && document.execCommand("copy")) copied();
    else copyManually();
  }
});

document.querySelectorAll("[data-copy-contact]").forEach(link => {
  link.addEventListener("click", () => {
    const box = document.querySelector("#message");
    const text = ((box && box.value) || "").trim() || "Здравствуйте! Хочу записаться в сервис.";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  });
});
