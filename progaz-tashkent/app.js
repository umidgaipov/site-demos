"use strict";

const byId = id => document.getElementById(id);
const switches = document.querySelectorAll("[data-gas]");
const radios = document.querySelectorAll('input[name="gas"]');
const parts = document.querySelectorAll("[data-part]");
const car = byId("car");
const job = byId("job");
const details = byId("details");
const message = byId("message");
const statusLine = byId("status");
const telegramLink = byId("telegram");
const whatsappLink = byId("whatsapp");
const instruction = statusLine.textContent;

const units = {
  tank: {
    label: "Спросить о баллоне",
    text: byId("explanation").textContent,
    question: "Где можно разместить баллон и сколько места останется в багажнике?"
  },
  reducer: {
    label: "Спросить о редукторе",
    text: "Редуктор снижает давление газа перед подачей к форсункам. Если машина теряет тягу, уточните, на каком топливе это происходит.",
    question: "Что стоит учесть по редуктору для моей машины при установке ГБО?"
  },
  injectors: {
    label: "Спросить о форсунках",
    text: "Форсунки дозируют газ для каждого цилиндра. Если мотор работает неровно, расскажите, когда это заметнее — на холостом ходу или при разгоне.",
    question: "Какие газовые форсунки подойдут для моего двигателя?"
  },
  selector: {
    label: "Спросить о переключателе",
    text: "Кнопка в салоне позволяет выбирать газ или бензин. Если переключение вызывает вопросы, опишите, какие индикаторы горят или мигают.",
    question: "Как устроено переключение с бензина на газ в салоне?"
  }
};

function drawScale(gas) {
  const scale = byId("scale");
  const step = gas === "cng" ? 25 : 2.5;
  const sweep = gas === "cng" ? 180 : 64;
  const svgElement = tag => document.createElementNS(scale.namespaceURI, tag);
  scale.textContent = "";
  for (let i = 0; i <= 50; i++) {
    const major = i % 5 === 0;
    const angle = -122 + i * 4.88;
    const tick = svgElement("path");
    tick.setAttribute("d", major ? "M0 -178v20" : "M0 -178v10");
    tick.setAttribute("transform", "rotate(" + angle + ")");
    tick.setAttribute("stroke", i >= 44 ? "#ff9065" : major ? "#edfaff" : "#91adbf");
    tick.setAttribute("stroke-width", major ? 3.2 : 1.6);
    scale.appendChild(tick);
    if (!major) continue;
    const radians = angle * Math.PI / 180;
    const label = svgElement("text");
    label.setAttribute("x", 136 * Math.sin(radians));
    label.setAttribute("y", 7 - 136 * Math.cos(radians));
    label.setAttribute("text-anchor", "middle");
    label.textContent = String(i / 5 * step).replace(".", ",");
    scale.appendChild(label);
  }
  byId("fuel-code").textContent = gas.toUpperCase();
  document.querySelector(".needle").style.transform = "rotate(" + (sweep - 122) + "deg)";
  document.querySelectorAll(".sweep").forEach(arc => {
    arc.setAttribute("stroke-dasharray", sweep + " 360");
  });
}

function updateDraft() {
  const gas = document.querySelector('input[name="gas"]:checked').value;
  const choice = gas === "cng" ? "Метан" : "Пропан";
  const fuel = gas === "help" ? "Вид газа хочу уточнить." : "Вид газа — " + choice.toLowerCase() + ".";
  const questions = {
    install: "Какой комплект подойдёт для моей машины и сколько будет стоить установка?",
    fuel: "Помогите выбрать между метаном и пропаном для моей машины.",
    consult: "Хочу уточнить детали установки ГБО на мою машину. Когда можно связаться?"
  };
  const question = questions[job.value] || units[job.value].question;
  const text = [
    "Здравствуйте!",
    car.value.trim() && "Автомобиль — " + car.value.trim() + ".",
    fuel, question, details.value.trim()
  ].filter(Boolean).join("\n");
  const encoded = encodeURIComponent(text);
  message.textContent = text;
  telegramLink.href = "https://t.me/+998908267322?text=" + encoded;
  whatsappLink.href = "https://wa.me/998908267322?text=" + encoded;
  statusLine.textContent = instruction;
}

function setFuel(value) {
  radios.forEach(input => { input.checked = input.value === value; });
  switches.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.gas === value)));
  if (value !== "help") drawScale(value);
  updateDraft();
}

switches.forEach(button => button.addEventListener("click", () => setFuel(button.dataset.gas)));
radios.forEach(input => input.addEventListener("change", () => setFuel(input.value)));
[car, details].forEach(input => input.addEventListener("input", updateDraft));
job.addEventListener("change", updateDraft);

let selected = "tank";
parts.forEach(button => button.addEventListener("click", () => {
  selected = button.dataset.part;
  parts.forEach(part => part.setAttribute("aria-pressed", String(part === button)));
  byId("explanation").textContent = units[selected].text;
  byId("ask-part").firstChild.textContent = units[selected].label + " ";
}));

byId("ask-part").addEventListener("click", () => {
  job.value = selected;
  updateDraft();
});

function copyDraft() {
  const text = message.textContent;
  const copied = () => {
    if (text === message.textContent) {
      statusLine.textContent = "Текст скопирован. Если он не подставился в чат, вставьте его вручную.";
    }
  };
  const selectDraft = () => {
    if (text !== message.textContent) return;
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(message);
    selection.removeAllRanges();
    selection.addRange(range);
    try {
      if (document.execCommand("copy")) {
        selection.removeAllRanges();
        copied();
        return;
      }
    } catch (error) {
      // При запрете доступа оставляем текст выделенным для ручного копирования.
    }
    statusLine.textContent = "Скопируйте выделенный текст вручную и вставьте в чат Telegram или WhatsApp.";
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(copied, selectDraft);
  } else {
    selectDraft();
  }
}

byId("copy").addEventListener("click", copyDraft);
// Обычные ссылки открывают Telegram или WhatsApp в том же пользовательском действии.
telegramLink.addEventListener("click", copyDraft);
whatsappLink.addEventListener("click", copyDraft);
setFuel(document.querySelector('input[name="gas"]:checked').value);
