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
const metaDesc = document.querySelector('meta[name="description"]');

const TITLE_UZ = document.title;
const TITLE_RU = "Установка ГБО в Ташкенте | Metan777Servis";
const DESC_UZ = metaDesc ? metaDesc.content : "";
const DESC_RU = "Метан или пропан для вашего автомобиля. Посмотрите схему ГБО и задайте вопрос об установке в Metan777Servis в Ташкенте.";

let currentLang = "uz";
let statusKey = "instruction";

const statusMap = {
  uz: {
    instruction: "Bosganda matn nusxalanadi. Uni Instagram'dagi servis bilan yozishmaga joylashtiring.",
    copied: "Matn nusxalandi. Uni @metan777servis uchun xabarga joylashtiring.",
    manual: "Belgilangan matnni qo'lda nusxalang va @metan777servis bilan yozishmaga joylashtiring."
  },
  ru: {
    instruction: "По нажатию текст скопируется. Вставьте его в переписку с сервисом в Instagram.",
    copied: "Текст скопирован. Вставьте его в сообщение для @metan777servis.",
    manual: "Скопируйте выделенный текст вручную и вставьте в переписку с @metan777servis."
  }
};

const unitsByLang = {
  uz: {
    tank: {
      label: "Ballon haqida so'rash",
      text: "Ballonda gaz saqlanadi. Tanlashda yukxonada qancha bo'sh joy qoldirmoqchi ekaningizni hisobga olish muhim.",
      question: "Ballonni qayerga joylashtirish mumkin va yukxonada qancha joy qoladi?"
    },
    reducer: {
      label: "Reduktor haqida so'rash",
      text: "Reduktor gazni forsunkalarga uzatishdan oldin bosimni pasaytiradi. Agar mashina tortishni yo'qotsa, bu qaysi yoqilg'ida bo'layotganini aniqlashtiring.",
      question: "Sizlarda reduktor ishlashini tekshirtirish mumkinmi?"
    },
    injectors: {
      label: "Forsunkalar haqida so'rash",
      text: "Forsunkalar har bir silindrga gazni me'yorlab beradi. Agar motor notekis ishlasa, bu qachon ko'proq sezilishini ayting — bo'sh yurishda yoki tezlanishda.",
      question: "Sizlarda gaz forsunkalarini tekshirtirish mumkinmi?"
    },
    selector: {
      label: "Almashtirgich haqida so'rash",
      text: "Salondagi tugma gaz yoki benzinni tanlash imkonini beradi. Agar almashishda savollar bo'lsa, qaysi indikatorlar yonib yoki miltillab turishini yozing.",
      question: "Benzindan gazga o'tishni qanday tekshirish mumkinligini ayta olasizmi?"
    }
  },
  ru: {
    tank: {
      label: "Спросить о баллоне",
      text: "В баллоне хранится газ. При подборе важно учесть, сколько места в багажнике вы хотите оставить свободным.",
      question: "Где можно разместить баллон и сколько места останется в багажнике?"
    },
    reducer: {
      label: "Спросить о редукторе",
      text: "Редуктор снижает давление газа перед подачей к форсункам. Если машина теряет тягу, уточните, на каком топливе это происходит.",
      question: "Можно ли у вас проверить работу редуктора?"
    },
    injectors: {
      label: "Спросить о форсунках",
      text: "Форсунки дозируют газ для каждого цилиндра. Если мотор работает неровно, расскажите, когда это заметнее — на холостом ходу или при разгоне.",
      question: "Можно ли у вас проверить газовые форсунки?"
    },
    selector: {
      label: "Спросить о переключателе",
      text: "Кнопка в салоне позволяет выбирать газ или бензин. Если переключение вызывает вопросы, опишите, какие индикаторы горят или мигают.",
      question: "Можете подсказать, как проверить переключение с бензина на газ?"
    }
  }
};

document.querySelectorAll("[data-ru]").forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll("[data-ru-html]").forEach(el => { el.dataset.uzHtml = el.innerHTML; });
document.querySelectorAll("[data-ru-placeholder]").forEach(el => { el.dataset.uzPlaceholder = el.getAttribute("placeholder") || ""; });
document.querySelectorAll("[data-ru-aria]").forEach(el => { el.dataset.uzAria = el.getAttribute("aria-label") || ""; });
document.querySelectorAll("[data-ru-label]").forEach(el => { el.dataset.uzLabel = el.getAttribute("label") || ""; });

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
  const units = unitsByLang[currentLang];
  let lines;
  if (currentLang === "ru") {
    const choice = gas === "cng" ? "Метан" : "Пропан";
    const fuel = gas === "help" ? "Вид газа хочу уточнить." : "Вид газа — " + choice.toLowerCase() + ".";
    const questions = {
      install: "Какой комплект подойдёт для моей машины и сколько будет стоить установка?",
      service: "Хочу обсудить обслуживание ГБО. Что входит в проверку и когда можно подъехать?",
      diagnosis: "Проводите ли вы диагностику ГБО? Подскажите, как записаться."
    };
    const question = questions[job.value] || units[job.value].question;
    lines = [
      "Здравствуйте!",
      car.value.trim() && "Автомобиль — " + car.value.trim() + ".",
      fuel, question, details.value.trim()
    ];
  } else {
    const choice = gas === "cng" ? "metan" : "propan";
    const fuel = gas === "help" ? "Gaz turini aniqlashtirmoqchiman." : "Gaz turi — " + choice + ".";
    const questions = {
      install: "Mashinamga qaysi to'plam mos keladi va o'rnatish narxi qancha bo'ladi?",
      service: "GBOga texnik xizmatni muhokama qilmoqchiman. Tekshiruvga nimalar kiradi va qachon kelsam bo'ladi?",
      diagnosis: "Sizlarda GBO diagnostikasi qilinadimi? Qanday yozilish mumkin?"
    };
    const question = questions[job.value] || units[job.value].question;
    lines = [
      "Assalomu alaykum!",
      car.value.trim() && "Avtomobil — " + car.value.trim() + ".",
      fuel, question, details.value.trim()
    ];
  }
  message.textContent = lines.filter(Boolean).join("\n");
  statusKey = "instruction";
  statusLine.textContent = statusMap[currentLang].instruction;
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
function renderPart() {
  const unit = unitsByLang[currentLang][selected];
  byId("explanation").textContent = unit.text;
  byId("ask-part").firstChild.textContent = unit.label + " ";
}

parts.forEach(button => button.addEventListener("click", () => {
  selected = button.dataset.part;
  parts.forEach(part => part.setAttribute("aria-pressed", String(part === button)));
  renderPart();
}));

byId("ask-part").addEventListener("click", () => {
  job.value = selected;
  updateDraft();
});

function copyDraft() {
  const text = message.textContent;
  const copied = () => {
    if (text === message.textContent) {
      statusKey = "copied";
      statusLine.textContent = statusMap[currentLang].copied;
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
    statusKey = "manual";
    statusLine.textContent = statusMap[currentLang].manual;
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(copied, selectDraft);
  } else {
    selectDraft();
  }
}

function setLang(lang) {
  currentLang = lang === "ru" ? "ru" : "uz";
  document.documentElement.lang = currentLang;
  document.title = currentLang === "ru" ? TITLE_RU : TITLE_UZ;
  if (metaDesc) metaDesc.content = currentLang === "ru" ? DESC_RU : DESC_UZ;
  document.querySelectorAll("[data-ru]").forEach(el => {
    el.textContent = currentLang === "ru" ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll("[data-ru-html]").forEach(el => {
    el.innerHTML = currentLang === "ru" ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll("[data-ru-placeholder]").forEach(el => {
    el.setAttribute("placeholder", currentLang === "ru" ? el.dataset.ruPlaceholder : el.dataset.uzPlaceholder);
  });
  document.querySelectorAll("[data-ru-aria]").forEach(el => {
    el.setAttribute("aria-label", currentLang === "ru" ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll("[data-ru-label]").forEach(el => {
    el.setAttribute("label", currentLang === "ru" ? el.dataset.ruLabel : el.dataset.uzLabel);
  });
  const copyBtn = byId("copy");
  copyBtn.title = copyBtn.getAttribute("aria-label") || "";
  document.querySelectorAll("[data-set-lang]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.setLang === currentLang));
  });
  renderPart();
  const prevStatus = statusKey;
  updateDraft();
  if (prevStatus && prevStatus !== "instruction") {
    statusKey = prevStatus;
    statusLine.textContent = statusMap[currentLang][statusKey];
  }
}

document.querySelectorAll("[data-set-lang]").forEach(btn => {
  btn.addEventListener("click", () => setLang(btn.dataset.setLang));
});

byId("copy").addEventListener("click", copyDraft);
// Обычная ссылка открывает профиль в том же пользовательском действии.
byId("instagram").addEventListener("click", copyDraft);
setFuel(document.querySelector('input[name="gas"]:checked').value);
renderPart();
