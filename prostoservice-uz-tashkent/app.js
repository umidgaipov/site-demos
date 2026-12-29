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
const telegram = document.querySelector("#telegram");
const instagram = document.querySelector("#instagram");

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
  diagnostics: ["Хочу записаться на автодиагностику.", "Что нужно продиагностировать?"],
  suspension: ["Хочу проверить подвеску.", "Что заметили на ходу или на неровностях?"],
  brakes: ["Хочу проверить тормоза.", "Что происходит при торможении?"],
  noise: ["Слышу посторонний звук.", "Откуда слышен звук и когда он появляется?"],
  vibration: ["Чувствую вибрацию.", "Где ощущается вибрация и на какой скорости?"],
  warning: ["На панели загорелся индикатор.", "Как выглядит значок и какого он цвета?"],
  detailing: ["Интересует детейлинг автомобиля.", "Какие работы по уходу интересуют?"],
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

function updateValidity() {
  const text = message.value.trim();
  statusLine.textContent = "";
  message.setCustomValidity(text ? "" : "Введите текст сообщения.");
}

details.addEventListener("submit", event => {
  event.preventDefault();
  const lines = ["Здравствуйте! " + topics[topic.value][0]];
  if (car.value.trim()) lines.push("Автомобиль — " + car.value.trim() + ".");
  if (comment.value.trim()) lines.push(comment.value.trim());
  if (time.value.trim()) lines.push("Удобно приехать — " + time.value.trim() + ".");
  if (topic.value !== "other") lines.push("Подскажите, когда можно подъехать?");
  message.value = lines.join("\n");
  updateValidity();
  details.hidden = true;
  review.hidden = false;
  booking.scrollTop = 0;
  message.focus({ preventScroll: true });
});
message.addEventListener("input", updateValidity);

function attachCopyHandler(link, destination) {
  link.addEventListener("click", event => {
    if (!message.reportValidity()) {
      event.preventDefault();
      return;
    }
    const copied = () => {
      statusLine.textContent = "Текст скопирован. Вставьте его в " + destination + ".";
    };
    const copyManually = () => {
      message.focus();
      message.select();
      statusLine.textContent = "Не удалось скопировать автоматически. Скопируйте выделенный текст и вставьте его в " + destination + ".";
    };
    // Start copying during the click. The unmodified link opens in its own tab.
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(message.value.trim()).then(copied, copyManually);
    } else {
      message.select();
      if (document.execCommand && document.execCommand("copy")) copied();
      else copyManually();
    }
  });
}

attachCopyHandler(telegram, "Telegram-группу");
attachCopyHandler(instagram, "сообщение в Instagram");

document.querySelectorAll("[data-copy-contact]").forEach(link => {
  link.addEventListener("click", () => {
    const text = (message.value || "").trim() || "Здравствуйте! Хочу записаться в автотехцентр.";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  });
});
