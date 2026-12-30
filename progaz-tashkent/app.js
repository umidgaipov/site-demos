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
const metaDesc = document.querySelector('meta[name="description"]');
const uzTitle = document.title;
const ruTitle = "Установка ГБО в Ташкенте | Прогаз";
const uzDesc = metaDesc ? metaDesc.content : "";
const ruDesc = "Метан или пропан для вашего автомобиля. Посмотрите схему ГБО и задайте вопрос об установке в Прогаз в Ташкенте.";
let currentLang = "uz";

const i18nData = {
  uz: {
    instruction: "Kerakli kanalni bosing: matn chatga joylanadi yoki qo'lda joylashtirish uchun nusxalanadi.",
    copied: "Matn nusxalandi. Agar chatga joylanmagan bo'lsa, qo'lda joylashtiring.",
    manual: "Ajratilgan matnni qo'lda nusxalang va Telegram yoki WhatsApp chatiga joylashtiring.",
    greeting: "Assalomu alaykum!",
    carPrefix: "Avtomobil — ",
    gasHelp: "Gaz turini aniqlashtirmoqchiman.",
    gasPrefix: "Gaz turi — ",
    gasNames: { cng: "metan", lpg: "propan" },
    questions: {
      install: "Mashinamga qaysi to'plam mos keladi va o'rnatish qanchaga tushadi?",
      fuel: "Mashinam uchun metan yoki propan tanlashda yordam bering.",
      consult: "Mashinamga GBO o'rnatish tafsilotlarini aniqlashtirmoqchiman. Qachon bog'lansak bo'ladi?"
    },
    units: {
      tank: {
        label: "Ballon haqida so'rash",
        text: "Gaz ballonda saqlanadi. Tanlashda yukxonada qancha bo'sh joy qoldirishni xohlashingizni hisobga olish muhim.",
        question: "Ballonni qayerga joylashtirish mumkin va yukxonada qancha joy qoladi?"
      },
      reducer: {
        label: "Reduktor haqida so'rash",
        text: "Reduktor gazni forsunkalarga uzatishdan oldin bosimni pasaytiradi. Agar mashina tortish quvvatini yo'qotsa, bu qaysi yoqilg'ida bo'layotganini aniqlashtiring.",
        question: "GBO o'rnatishda mashinam uchun reduktor bo'yicha nimalarni hisobga olish kerak?"
      },
      injectors: {
        label: "Forsunkalar haqida so'rash",
        text: "Forsunkalar gazni har bir silindrga me'yorlab beradi. Agar motor notekis ishlasa, bu qachon ko'proq sezilishini ayting — salt yurishdami yoki tezlanishdami.",
        question: "Dvigatelim uchun qaysi gaz forsunkalari mos keladi?"
      },
      selector: {
        label: "O'zgartirgich haqida so'rash",
        text: "Salondagi tugma gaz yoki benzinni tanlash imkonini beradi. O'tishda savollar bo'lsa, qaysi indikatorlar yonayotgani yoki miltillayotganini yozing.",
        question: "Salonda benzindan gazga o'tish qanday ishlaydi?"
      }
    }
  },
  ru: {
    instruction: "Нажмите на нужный канал: текст подставится в чат или скопируется для вставки вручную.",
    copied: "Текст скопирован. Если он не подставился в чат, вставьте его вручную.",
    manual: "Скопируйте выделенный текст вручную и вставьте в чат Telegram или WhatsApp.",
    greeting: "Здравствуйте!",
    carPrefix: "Автомобиль — ",
    gasHelp: "Вид газа хочу уточнить.",
    gasPrefix: "Вид газа — ",
    gasNames: { cng: "метан", lpg: "пропан" },
    questions: {
      install: "Какой комплект подойдёт для моей машины и сколько будет стоить установка?",
      fuel: "Помогите выбрать между метаном и пропаном для моей машины.",
      consult: "Хочу уточнить детали установки ГБО на мою машину. Когда можно связаться?"
    },
    units: {
      tank: {
        label: "Спросить о баллоне",
        text: "В баллоне хранится газ. При подборе важно учесть, сколько места в багажнике вы хотите оставить свободным.",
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
  const encoded = encodeURIComponent(text);
  message.textContent = text;
  telegramLink.href = "https://t.me/+998908267322?text=" + encoded;
  whatsappLink.href = "https://wa.me/998908267322?text=" + encoded;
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
// Обычные ссылки открывают Telegram или WhatsApp в том же пользовательском действии.
telegramLink.addEventListener("click", copyDraft);
whatsappLink.addEventListener("click", copyDraft);
setFuel(document.querySelector('input[name="gas"]:checked').value);
setLang("uz");
