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
const telegramBase = "https://t.me/+998981241807";
const whatsappBase = "https://wa.me/998981241807";

const metaDesc = document.querySelector('meta[name="description"]');
const uzTitle = document.title;
const ruTitle = "Установка ГБО в Ташкенте | B-Gaz Group";
const uzDesc = metaDesc ? metaDesc.content : "";
const ruDesc = "Метан или пропан для вашего автомобиля. Посмотрите схему ГБО и задайте вопрос об установке в B-Gaz Group в Ташкенте.";
let currentLang = "uz";

const i18nData = {
  uz: {
    instruction: "Telegram yoki WhatsApp'da tayyor matn bilan chat ochiladi. Uni yuqoridagi tugma bilan ham nusxalashingiz mumkin.",
    copied: "Matn nusxalandi. Uni Telegram yoki WhatsApp'da B-Gaz Group bilan yozishmaga joylashtiring.",
    manual: "Ajratilgan matnni qo'lda nusxalang va B-Gaz Group bilan yozishmaga joylashtiring.",
    greeting: "Assalomu alaykum!",
    carPrefix: "Avtomobil — ",
    gasHelp: "Gaz turini aniqlashtirmoqchiman.",
    gasPrefix: "Gaz turi — ",
    gasNames: { cng: "metan", lpg: "propan" },
    questions: {
      install: "Mashinamga qaysi to'plam mos keladi va o'rnatishga qanday yozilsa bo'ladi?",
      compare: "Mashinam uchun qaysi biri yaxshiroq — metanmi yoki propan?"
    },
    units: {
      tank: {
        label: "Ballon haqida so'rash",
        text: "Gaz ballonda saqlanadi. Tanlashda yukxonada qancha bo'sh joy qoldirishni xohlashingizni hisobga olish muhim.",
        question: "Ballonni qayerga joylashtirish mumkin va yukxonada qancha joy qoladi?"
      },
      reducer: {
        label: "Reduktor haqida so'rash",
        text: "Reduktor gazni forsunkalarga uzatishdan oldin bosimni pasaytiradi. Tanlashda u dvigatel quvvatiga qarab hisoblanadi.",
        question: "Mashinam uchun qaysi reduktor mos keladi?"
      },
      injectors: {
        label: "Forsunkalar haqida so'rash",
        text: "Forsunkalar gazni har bir silindrga me'yorlab beradi. Ular motor salt yurishda ham, tezlanishda ham tekis ishlashi uchun tanlanadi.",
        question: "Modelim uchun qaysi gaz forsunkalari mos keladi?"
      },
      selector: {
        label: "O'zgartirgich haqida so'rash",
        text: "Salondagi tugma gaz yoki benzinni tanlash imkonini beradi va ballondagi yoqilg'i darajasini ko'rsatadi.",
        question: "O'zgartirgich tugmasini salonda qayerga o'rnatish mumkin?"
      }
    }
  },
  ru: {
    instruction: "Откроется чат в Telegram или WhatsApp с готовым текстом. Также можно скопировать его кнопкой выше.",
    copied: "Текст скопирован. Вставьте его в переписку с B-Gaz Group в Telegram или WhatsApp.",
    manual: "Скопируйте выделенный текст вручную и вставьте в переписку с B-Gaz Group.",
    greeting: "Здравствуйте!",
    carPrefix: "Автомобиль — ",
    gasHelp: "Вид газа хочу уточнить.",
    gasPrefix: "Вид газа — ",
    gasNames: { cng: "метан", lpg: "пропан" },
    questions: {
      install: "Какой комплект подойдёт для моей машины и как записаться на установку?",
      compare: "Что лучше подойдёт для моей машины — метан или пропан?"
    },
    units: {
      tank: {
        label: "Спросить о баллоне",
        text: "В баллоне хранится газ. При подборе важно учесть, сколько места в багажнике вы хотите оставить свободным.",
        question: "Где можно разместить баллон и сколько места останется в багажнике?"
      },
      reducer: {
        label: "Спросить о редукторе",
        text: "Редуктор снижает давление газа перед подачей к форсункам. При подборе его рассчитывают под мощность двигателя.",
        question: "Какой редуктор подойдёт для моей машины?"
      },
      injectors: {
        label: "Спросить о форсунках",
        text: "Форсунки дозируют газ для каждого цилиндра. Их подбирают так, чтобы мотор ровно работал на холостом ходу и при разгоне.",
        question: "Какие газовые форсунки подойдут на мою модель?"
      },
      selector: {
        label: "Спросить о переключателе",
        text: "Кнопка в салоне позволяет выбирать газ или бензин и показывает уровень топлива в баллоне.",
        question: "Куда можно установить кнопку переключения в салоне?"
      }
    }
  }
};

const i18nNodes = Array.from(document.querySelectorAll("[data-ru], [data-ru-html], [data-ru-placeholder], [data-ru-aria], [data-ru-title], [data-ru-label]"));
i18nNodes.forEach(el => {
  if (el.hasAttribute("data-ru")) el.dataset.uz = el.textContent;
  if (el.hasAttribute("data-ru-html")) el.dataset.uzHtml = el.innerHTML;
  if (el.hasAttribute("data-ru-placeholder")) el.dataset.uzPlaceholder = el.getAttribute("placeholder") || "";
  if (el.hasAttribute("data-ru-aria")) el.dataset.uzAria = el.getAttribute("aria-label") || "";
  if (el.hasAttribute("data-ru-title")) el.dataset.uzTitle = el.getAttribute("title") || "";
  if (el.hasAttribute("data-ru-label")) el.dataset.uzLabel = el.getAttribute("label") || "";
});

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
  const dict = i18nData[currentLang];
  const gas = document.querySelector('input[name="gas"]:checked').value;
  const fuel = gas === "help" ? dict.gasHelp : dict.gasPrefix + dict.gasNames[gas] + ".";
  const question = dict.questions[job.value] || dict.units[job.value].question;
  const text = [
    dict.greeting,
    car.value.trim() && dict.carPrefix + car.value.trim() + ".",
    fuel, question, details.value.trim()
  ].filter(Boolean).join("\n");
  message.textContent = text;
  const encoded = encodeURIComponent(text);
  telegramLink.href = telegramBase + "?text=" + encoded;
  whatsappLink.href = whatsappBase + "?text=" + encoded;
  statusLine.textContent = dict.instruction;
}

function updatePartNote() {
  const dict = i18nData[currentLang];
  byId("explanation").textContent = dict.units[selected].text;
  byId("ask-part").firstChild.textContent = dict.units[selected].label + " ";
}

function setLang(lang) {
  currentLang = lang === "ru" ? "ru" : "uz";
  document.documentElement.lang = currentLang;
  document.title = currentLang === "ru" ? ruTitle : uzTitle;
  if (metaDesc) metaDesc.setAttribute("content", currentLang === "ru" ? ruDesc : uzDesc);
  i18nNodes.forEach(el => {
    if (el.hasAttribute("data-ru")) el.textContent = currentLang === "ru" ? el.dataset.ru : el.dataset.uz;
    if (el.hasAttribute("data-ru-html")) el.innerHTML = currentLang === "ru" ? el.dataset.ruHtml : el.dataset.uzHtml;
    if (el.hasAttribute("data-ru-placeholder")) el.setAttribute("placeholder", currentLang === "ru" ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
    if (el.hasAttribute("data-ru-aria")) el.setAttribute("aria-label", currentLang === "ru" ? el.dataset.ruAria : el.dataset.uzAria);
    if (el.hasAttribute("data-ru-title")) el.setAttribute("title", currentLang === "ru" ? el.dataset.ruTitle : el.dataset.uzTitle);
    if (el.hasAttribute("data-ru-label")) el.setAttribute("label", currentLang === "ru" ? el.dataset.ruLabel : el.dataset.uzLabel);
  });
  document.querySelectorAll("[data-set-lang]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.setLang === currentLang));
  });
  updatePartNote();
  updateDraft();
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
  updatePartNote();
}));

byId("ask-part").addEventListener("click", () => {
  job.value = selected;
  updateDraft();
});

function copyDraft() {
  const text = message.textContent;
  const dict = i18nData[currentLang];
  const copied = () => {
    if (text === message.textContent) {
      statusLine.textContent = dict.copied;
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
    statusLine.textContent = dict.manual;
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(copied, selectDraft);
  } else {
    selectDraft();
  }
}

document.querySelectorAll("[data-set-lang]").forEach(btn => {
  btn.addEventListener("click", () => setLang(btn.dataset.setLang));
});
byId("copy").addEventListener("click", copyDraft);
setFuel(document.querySelector('input[name="gas"]:checked').value);
setLang("uz");
