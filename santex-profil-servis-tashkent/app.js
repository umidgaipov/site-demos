"use strict";

const COPY = {
  uz: {
    title: "Santex profil servis • Toshkentda santexnika va isitish",
    description: "Toshkentda santexnika ishlari, suv ta'minoti, kanalizatsiya, isitish va qozonxona montaji hamda xizmat ko'rsatish. Kerakli ishlarni belgilang va so'rov yig'ing.",
    navAria: "Navigatsiya",
    navWork: "Ish turlari",
    navRequest: "Ariza",
    navContacts: "Aloqa",
    callAria: "Qo'ng'iroq qilish: +998 90 188 96 60",
    city: "Toshkent",
    heroTitle: "Santexnika<br>va isitish<span>.</span>",
    heroLead: "Suv ta'minoti, kanalizatsiya va isitish tizimlarini montaj qilamiz hamda xizmat ko'rsatamiz. Radiator va qozonxona uskunalarini ulaymiz.",
    heroCta: "Ariza yig'ish",
    drawingTitle: "Ventillar va tarmoqlari bo'lgan issiq va sovuq suv kollektorlari",
    hotLabel: "ISSIQ",
    coldLabel: "SOVUQ",
    servicesAria: "Ish turlari",
    servicesPrompt: "Kerakli ishlarni belgilang",
    chosen: (n) => `Arizada: ${n} ↓`,
    works: {
      water: "Suv ta'minoti",
      heating: "Isitish tizimlari",
      drain: "Kanalizatsiya",
      boiler: "Qozonxona montaji",
    },
    reqTitle: "Nimani ulash kerak?",
    reqLead: "Agar bilsangiz, sonini ko'rsating. Bu qadamni o'tkazib yuborib, vazifani qisqacha yozishingiz ham mumkin.",
    points: {
      sink: "Rakovina",
      bath: "Vanna yoki dush",
      toilet: "Unitaz",
      washer: "Kir yuvish mashinasi",
      radiator: "Radiator",
    },
    decAria: (label) => `Sonini kamaytirish, ${label}`,
    incAria: (label) => `Sonini oshirish, ${label}`,
    noteLabel: "Yana nima muhim?",
    notePlaceholder: "Masalan, Toshkentdagi kvartira yoki uy. Kollektor va radiatorlarni o'rnatish kerak.",
    msgTitle: "Sizning arizangiz",
    copyLabel: "Arizani nusxalash",
    editWorks: "Ish turlarini o'zgartirish ↑",
    tgLabel: "Telegram-kanal",
    igLabel: "Instagram",
    msgHint: "Havola orqali o'tganda ariza matni nusxalanadi. Telegram-kanal yoki Instagram orqali yuborish uchun matnni xabarga joylang.",
    copiedOk: "Ariza matni nusxalandi.",
    copiedFail: "Avtomatik nusxalab bo'lmadi. Ajratilgan ariza matnini qo'lda nusxalang.",
    mapsLink: "Yandex Xaritalarda ochish ↗",
    fineprint: "Santex profil servis uchun demo-konsept",
    toTop: "Yuqoriga",
    msgGreeting: "Assalomu alaykum! Toshkentdagi santexnika va isitish ishlarini muhokama qilmoqchiman.",
    msgWorks: (list) => `Ishlar: ${list}.`,
    msgFixtures: "Ulash kerak:\n",
    msgClosing: "Taxminiy hisob-kitob uchun nimalar kerakligini ayta olasizmi?",
  },
  ru: {
    title: "Santex profil servis • Сантехника и отопление в Ташкенте",
    description: "Сантехнические работы, монтаж и обслуживание отопления, водоснабжения и котельных в Ташкенте. Выберите работы и соберите заявку.",
    navAria: "Навигация",
    navWork: "Виды работ",
    navRequest: "Заявка",
    navContacts: "Контакты",
    callAria: "Позвонить: +998 90 188 96 60",
    city: "Ташкент",
    heroTitle: "Сантехника<br>и отопление<span>.</span>",
    heroLead: "Монтируем и обслуживаем системы водоснабжения, канализации и отопления. Подключаем радиаторы и оборудование котельных.",
    heroCta: "Собрать заявку",
    drawingTitle: "Коллекторы горячей и холодной воды с вентилями и отводами",
    hotLabel: "ГВС",
    coldLabel: "ХВС",
    servicesAria: "Виды работ",
    servicesPrompt: "Отметьте нужные работы",
    chosen: (n) => `В заявке: ${n} ↓`,
    works: {
      water: "Водоснабжение",
      heating: "Отопление",
      drain: "Канализация",
      boiler: "Монтаж котельных",
    },
    reqTitle: "Что подключить?",
    reqLead: "Укажите количество, если уже знаете. Можно пропустить этот шаг и просто описать задачу.",
    points: {
      sink: "Раковина",
      bath: "Ванна или душ",
      toilet: "Унитаз",
      washer: "Стиральная машина",
      radiator: "Радиатор",
    },
    decAria: (label) => `Уменьшить количество, ${label}`,
    incAria: (label) => `Увеличить количество, ${label}`,
    noteLabel: "Что ещё важно?",
    notePlaceholder: "Например, квартира или дом в Ташкенте. Нужно смонтировать коллектор и радиаторы.",
    msgTitle: "Ваша заявка",
    copyLabel: "Скопировать заявку",
    editWorks: "Изменить виды работ ↑",
    tgLabel: "Telegram-канал",
    igLabel: "Instagram",
    msgHint: "При переходе текст заявки копируется. Вставьте его в сообщение для Telegram-канала или Instagram.",
    copiedOk: "Текст заявки скопирован.",
    copiedFail: "Не удалось скопировать автоматически. Скопируйте выделенный текст заявки вручную.",
    mapsLink: "Карточка на Яндекс Картах ↗",
    fineprint: "Демо-концепт сайта для Santex profil servis",
    toTop: "Наверх",
    msgGreeting: "Здравствуйте! Хочу обсудить сантехнические и отопительные работы в Ташкенте.",
    msgWorks: (list) => `Работы: ${list}.`,
    msgFixtures: "Нужно подключить:\n",
    msgClosing: "Подскажите, что нужно для оценки стоимости?",
  },
};

const works = [...document.querySelectorAll(".switches input")];
const points = [...document.querySelectorAll(".point")];
const note = document.querySelector("textarea");
const preview = document.querySelector("#preview");
const chosen = document.querySelector("#chosen");
const statusLine = document.querySelector("#status");
const langButtons = [...document.querySelectorAll(".lang-btn")];
const descriptionMeta = document.querySelector('meta[name="description"]');
const drawingTitle = document.querySelector("#drawing-title");
const hotLabel = document.querySelector("#hot-label");
const coldLabel = document.querySelector("#cold-label");

let currentLang = "uz";
let lastCopyState = null;

function renderStatus() {
  const t = COPY[currentLang];
  if (lastCopyState === "ok") statusLine.textContent = t.copiedOk;
  else if (lastCopyState === "fail") statusLine.textContent = t.copiedFail;
  else statusLine.textContent = "";
}

function refresh(keepStatus = false) {
  const t = COPY[currentLang];
  const selected = works.filter((item) => item.checked).map((item) => item.value);
  const lines = [t.msgGreeting];
  chosen.textContent = selected.length ? t.chosen(selected.length) : "";
  if (selected.length) lines.push(t.msgWorks(selected.join(", ").toLowerCase()));

  const fixtures = [];
  for (const row of points) {
    const count = Number(row.querySelector("output").value);
    const [less, more] = row.querySelectorAll("button");
    less.disabled = count === 0;
    more.disabled = count === 99;
    if (count) fixtures.push(`• ${row.querySelector("span").textContent}: ${count}`);
  }
  if (fixtures.length) lines.push(t.msgFixtures + fixtures.join("\n"));
  if (note.value.trim()) lines.push(note.value.trim());
  lines.push(t.msgClosing);
  preview.textContent = lines.join("\n\n");
  if (!keepStatus) lastCopyState = null;
  renderStatus();
}

function setLang(lang) {
  currentLang = lang === "ru" ? "ru" : "uz";
  const t = COPY[currentLang];
  document.documentElement.lang = currentLang;
  document.title = t.title;
  if (descriptionMeta) descriptionMeta.setAttribute("content", t.description);

  for (const btn of langButtons) {
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === currentLang));
  }
  for (const el of document.querySelectorAll("[data-i18n]")) {
    el.textContent = t[el.dataset.i18n];
  }
  for (const el of document.querySelectorAll("[data-i18n-html]")) {
    el.innerHTML = t[el.dataset.i18nHtml];
  }
  for (const el of document.querySelectorAll("[data-i18n-aria]")) {
    el.setAttribute("aria-label", t[el.dataset.i18nAria]);
  }
  for (const el of document.querySelectorAll("[data-i18n-title]")) {
    el.setAttribute("title", t[el.dataset.i18nTitle]);
  }
  for (const el of document.querySelectorAll("[data-i18n-placeholder]")) {
    el.setAttribute("placeholder", t[el.dataset.i18nPlaceholder]);
  }

  if (drawingTitle) drawingTitle.textContent = t.drawingTitle;
  if (hotLabel) hotLabel.textContent = t.hotLabel;
  if (coldLabel) coldLabel.textContent = t.coldLabel;

  for (const input of works) {
    const labelText = t.works[input.dataset.key];
    input.value = labelText;
    const labelEl = input.closest("label").querySelector(".work-label");
    if (labelEl) labelEl.textContent = labelText;
  }
  for (const row of points) {
    const labelText = t.points[row.dataset.key];
    row.querySelector("span").textContent = labelText;
    row.querySelector("output").setAttribute("aria-label", labelText);
    const [less, more] = row.querySelectorAll("button");
    less.setAttribute("aria-label", t.decAria(labelText));
    more.setAttribute("aria-label", t.incAria(labelText));
  }

  refresh(true);
}

for (const btn of langButtons) {
  btn.addEventListener("click", () => setLang(btn.dataset.lang));
}
for (const input of works) input.addEventListener("change", () => refresh());
for (const row of points) {
  const counter = row.querySelector("output");
  row.querySelectorAll("button").forEach((button, i) => {
    button.addEventListener("click", () => {
      counter.value = String(Number(counter.value) + (i ? 1 : -1));
      refresh();
    });
  });
}
note.addEventListener("input", () => refresh());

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
  lastCopyState = copied ? "ok" : "fail";
  renderStatus();
}

document.querySelector("#copy-text").addEventListener("click", copyRequest);
// Ссылки открывают Telegram-канал и Instagram обычным переходом, пока браузер копирует текст.
document.querySelector("#telegram").addEventListener("click", copyRequest);
document.querySelector("#instagram").addEventListener("click", copyRequest);
window.addEventListener("pageshow", () => refresh(true));
setLang("uz");
