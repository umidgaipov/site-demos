"use strict";

const byId = id => document.getElementById(id);

const I18N = {
  uz: {
    title: "Farobiy IT Academy — Toshkentdagi kompyuter kurslari",
    description: "Farobiy IT Academy — Toshkentdagi kompyuter kurslari. Mini-o'yinni o'ynab ko'ring va akademiyadan qaysi kursdan boshlashni so'rang.",
    startHint: "3 ta tanga to'pla",
    progressHints: ["", "Yana ikkita qoldi!", "Yana bitta!", "Bosqich o'tildi!"],
    tryJump: "Sakrashni sina",
    tryStep: "Qadamni sina",
    allCoinsAria: "Barcha tangalar to'plandi",
    nextCoinAria: (hint, high) => `${hint}. Keyingi tanga ${high ? "yuqorida" : "pastda"}`,
    resetTitle: "Boshidan boshlash",
    ageChild: "Farzandingiz yoshi",
    ageSelf: "Yoshingiz",
    ideas: { game: "o'yin yaratish", web: "sayt yaratish", robot: "robot yasash" },
    times: { morning: "ertalab", day: "kunduzi", evening: "kechqurun", weekend: "dam olish kunlari" },
    andWord: "va",
    greeting: "Assalomu alaykum, Farobiy IT Academy!",
    helpChild: "Farzandim uchun kurs tanlashda yordam bering.",
    helpSelf: "O'zim uchun kurs tanlamoqchiman.",
    ageChildText: n => `Farzandim ${n} yoshda.`,
    ageSelfText: n => `Yoshim ${n} da.`,
    ideasChildText: s => `Farzandim ${s}ni xohlaydi.`,
    ideasSelfText: s => `Men ${s}ni xohlayman.`,
    beginner: "Dasturlashda tajribasiz boshlash mumkinmi?",
    timeText: t => `Mashg'ulotlar ${t} qulay.`,
    askTail: "Mashg'ulotlar narxi va jadvali qanday?",
    noticeIdle: "Telegram'da tayyor qoralama ochiladi. Instagram uchun matn nusxalanadi, uni chatga joylashtiring.",
    noticeCopied: "Nusxalandi. Matnni Instagram chatiga joylashtiring.",
    noticeManual: "Nusxalash imkoni bo'lmadi. Belgilangan matnni qo'lda nusxalang. ",
    openIg: "Instagram'ni ochish ↗",
  },
  ru: {
    title: "Farobiy IT Academy — компьютерные курсы в Ташкенте",
    description: "Farobiy IT Academy — компьютерные курсы в Ташкенте. Сыграйте в мини-игру и узнайте у академии, с какого курса начать.",
    startHint: "Собери 3 монеты",
    progressHints: ["", "Осталось две!", "Ещё одна!", "Уровень пройден!"],
    tryJump: "Попробуй прыжок",
    tryStep: "Попробуй шаг",
    allCoinsAria: "Все монеты собраны",
    nextCoinAria: (hint, high) => `${hint}. Следующая монета ${high ? "высоко" : "низко"}`,
    resetTitle: "Начать заново",
    ageChild: "Возраст ребёнка",
    ageSelf: "Ваш возраст",
    ideas: { game: "придумать игру", web: "сделать сайт", robot: "собрать робота" },
    times: { morning: "утром", day: "днём", evening: "вечером", weekend: "в выходные" },
    andWord: "и",
    greeting: "Здравствуйте, Farobiy IT Academy!",
    helpChild: "Помогите выбрать курс для ребёнка.",
    helpSelf: "Хочу выбрать курс для себя.",
    ageChildText: n => `Ребёнку ${n} ${years(n)}.`,
    ageSelfText: n => `Мне ${n} ${years(n)}.`,
    ideasChildText: s => `Ребёнок хочет ${s}.`,
    ideasSelfText: s => `Хочу ${s}.`,
    beginner: "Можно ли начать без опыта в программировании?",
    timeText: t => `Удобно заниматься ${t}.`,
    askTail: "Сколько стоят занятия и какое есть расписание?",
    noticeIdle: "В Telegram откроется черновик. Для Instagram текст скопируется, вставьте его в чат.",
    noticeCopied: "Скопировано. Вставьте текст в чат Instagram.",
    noticeManual: "Буфер обмена недоступен. Скопируйте выделенный текст вручную. ",
    openIg: "Открыть Instagram ↗",
  }
};

let currentLang = "uz";
let gameState = { collected: 0, mode: "start", high: false };
let refreshGameText = () => {};
let refreshDraft = () => {};

function joinItems(items, andWord) {
  if (items.length <= 1) return items[0] || "";
  if (items.length === 2) return `${items[0]} ${andWord} ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} ${andWord} ${items[items.length - 1]}`;
}

function snapshotUz() {
  document.querySelectorAll("[data-ru]").forEach(el => { el.dataset.uz = el.textContent; });
  document.querySelectorAll("[data-ru-html]").forEach(el => { el.dataset.uzHtml = el.innerHTML; });
  document.querySelectorAll("[data-ru-placeholder]").forEach(el => { el.dataset.uzPlaceholder = el.getAttribute("placeholder") || ""; });
  document.querySelectorAll("[data-ru-aria]").forEach(el => { el.dataset.uzAria = el.getAttribute("aria-label") || ""; });
  document.querySelectorAll("[data-ru-alt]").forEach(el => { el.dataset.uzAlt = el.getAttribute("alt") || ""; });
}

function setLang(lang) {
  currentLang = lang === "ru" ? "ru" : "uz";
  const t = I18N[currentLang];
  document.documentElement.lang = currentLang;
  document.title = t.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", t.description);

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
  document.querySelectorAll("[data-ru-alt]").forEach(el => {
    el.setAttribute("alt", currentLang === "ru" ? el.dataset.ruAlt : el.dataset.uzAlt);
  });
  byId("reset").setAttribute("title", t.resetTitle);
  document.querySelectorAll("[data-set-lang]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(btn.dataset.setLang === currentLang));
  });

  refreshGameText();
  refreshDraft();
}

function setupMenu() {
  const button = document.querySelector(".menu");
  const opened = () => button.getAttribute("aria-expanded") === "true";
  const close = () => button.setAttribute("aria-expanded", "false");
  button.addEventListener("click", () => {
    button.setAttribute("aria-expanded", String(!opened()));
    if (opened()) byId("nav").querySelector("a").focus();
  });
  document.addEventListener("click", event => {
    if (!button.contains(event.target)) close();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && opened()) {
      close();
      button.focus();
    }
  });
  document.addEventListener("focusin", event => {
    if (!event.target.closest(".masthead")) close();
  });
}

/* One SVG unit is one pixel in the game world. */
function landscape() {
  const cloud = (x, y, scale) => `
    <g transform="translate(${x} ${y}) scale(${scale})">
      <path fill="#fff" d="M0 15h3v-4h5V8h4V4h4V1h12v3h4v4h6v3h4v4h5v5H0Z"/>
      <path fill="#d2f3ff" d="M0 18h10v-2h6v2h12v-3h4v-4h6v2h-3v3h7v-1h5v5H0Z"/>
      <path fill="#fff" d="M-6 19h4v1h-4zm56-3h7v2h-7z"/>
    </g>`;
  const bush = (x,y,s) => `
    <g transform="translate(${x} ${y}) scale(${s})">
      <path fill="#209b83" d="M0 0v-6h3v-3h4v-4h4v-2h8v3h4v4h6v4h3v4Z"/>
      <path fill="#59d678" d="M0-3v-3h3v-3h4v-4h4v-2h8v3h2v5h5v3h-6v2h-5v-3H9v2Z"/>
      <path fill="#aff668" d="M4-8h4v2H4zm5-4h7v2H9zm8 3h2v2h-2Z"/>
    </g>`;
  const flower = (x,y,color) => `
    <g transform="translate(${x} ${y})">
      <path fill="#157c5e" d="M0 0v-6h1v2h3v2H1v2Z"/>
      <path fill="${color}" d="M-1-5v-1h-1v-3h1v-1h3v1h1v3H2v1Z"/>
      <path fill="#ffbe18" d="M0-9h2v2H0Z"/>
    </g>`;
  const soil = Array.from({length: 12}, (_, i) => `
    <g transform="translate(${i * 16} 86)">
      <path fill="#ad5a43" d="M0 4h16v18H0z"/>
      <path fill="#d8814c" d="M0 8h16v5h-3v4h-3v-2H7v4H3v-2H0ZM10 20h4v2h-4z"/>
      <path fill="#f3a85c" d="M2 10h4v3H2zm8 2h2v2h-2z"/>
      <path fill="#79433d" d="M0 6h16v3h-4v2H8V8H5v2H0zm3 9h2v2H3zm12 3h1v2h-1z"/>
      <path fill="#22964c" d="M0 0h16v7h-5v2H8V6H4v2H0Z"/>
      <path fill="#75da37" d="M0 0h16v4h-3v2H9V4H5v2H2V4H0Z"/>
      <path fill="#c6fa56" d="M0 0h16v2H0zm3 2h3v1H3z"/>
    </g>`).join("");
  return `
    <path fill="#75ceff" d="M0 0h192v86H0Z"/>
    <path fill="#8edcff" d="M0 22h192v64H0Z"/>
    <path fill="#afeaff" d="M0 38h192v48H0Z"/>
    ${cloud(-14,10,1)}${cloud(44,24,.65)}${cloud(83,4,.8)}${cloud(148,13,1.12)}
    <path fill="#85bff7" d="M0 50h7v-4h6v-5h6v-5h8v5h5v5h6v5h5v6h13v-4h7v-5h5v-5h6v-5h8v4h5v5h6v6h7v6h35v-5h6v-6h6v-5h5v-6h8v5h5v6h5v5h6v5h16v28H0Z"/>
    <path fill="#d6f5ff" d="M13 41h6v-5h8v5h5v5h-7v-3h-5v4h-7zm55 2h6v-5h8v4h5v6h-5v-2h-5v3h-9zm79 0h5v-6h8v5h5v5h-7v-3h-4v3h-7z"/>
    <path fill="#599be2" d="M0 54h13v5h10v5h12v-5h9v-6h12v5h9v5h15v-6h8v-4h5v-5h8v-4h8v5h7v6h6v5h6v6h14v-6h9v-5h10v6h12v-7h8v-6h11v38H0Z"/>
    <path fill="#48beb8" d="M0 68h11v-6h11v-4h11v4h8v4h7v6h14v-4h10v-4h9v-4h15v3h8v4h10v4h9v-5h10v-6h9v-3h12v5h10v5h9v-7h12v-4h7v30H0Z"/>
    <path fill="#69db93" d="M0 72h12v5h24v-4h7v-5h6v-3h9v3h7v4h7v6h35v-4h7v-4h6v-4h9v4h7v4h7v4h30v-6h19v14H0Z"/>
    ${bush(-22,86,1.65)}${bush(3,86,.72)}${bush(43,86,.55)}${bush(80,86,.74)}
    ${bush(117,86,.55)}${bush(173,86,1.5)}${bush(158,86,.52)}
    ${flower(6,86,"white")}${flower(48,86,"#ff6486")}${flower(52,87,"white")}
    ${flower(98,86,"white")}${flower(141,87,"#ff6486")}${flower(182,86,"white")}
    ${soil}`;
}

function robot() {
  return `<g transform="translate(-17 -42)">
    <path fill="#242043" d="M14 0h6v6h-2v3h11v3h3v5h2v10h-4v3h-5v2h4v6h-4v4h-9v-3h-2v3H5v-4h2v-2H3v-6h5v-2H4v-2H0V16h3v-4h3V9h10V6h-2Z"/>
    <path fill="#ffbc31" d="M15 1h4v4h-4z"/><path fill="#fff" d="M15 1h2v2h-2z"/>
    <path fill="#7745fa" d="M9 29h14v8H9zm-4 2h3v4H5zm20 2h3v4h-3zM2 17h4v8H2zm28 1h2v7h-2z"/>
    <path fill="#c4b3ff" d="M2 17h2v4H2zm8 13h3v6h-3zM7 39h6v2H7zm11 0h6v2h-6z"/>
    <path fill="#71ffe3" d="M16 31h5v3h-5z"/>
    <path fill="#c7bbff" d="M6 13h2v-2h20v2h2v13h-2v2H8v-2H6z"/>
    <path fill="white" d="M7 13h2v-2h19v2h2v11h-2v2H10v-2H7z"/>
    <path fill="#231e44" d="M10 16h2v-2h15v2h2v8h-2v1H12v-1h-2z"/>
    <path fill="#403968" d="M12 16h13v1H14v5h-2z"/>
    <path class="blink" fill="#67fff1" d="M15 18h3v4h-3zm8 0h3v4h-3z"/>
    <path fill="#67fff1" d="M15 21h3v1h-3zm8 0h3v1h-3z"/>
  </g>`;
}

function setupGame() {
  const player = byId("player");
  const prizes = byId("prizes");
  const hint = byId("hint");
  const victory = document.querySelector(".victory");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const levels = [[false, true, false], [true, false, true], [true, true, false]];
  const x = position => 26 + position * 47;
  let level = 0;
  let collected = 0;
  let frame = 0;
  byId("landscape").innerHTML = landscape();
  player.innerHTML = robot();

  function position(left, up) {
    player.setAttribute("transform", `translate(${Math.round(left)} ${86 - Math.round(up)})`);
  }

  refreshGameText = () => {
    const t = I18N[currentLang];
    if (gameState.mode === "start") hint.textContent = t.startHint;
    else if (gameState.mode === "hit") hint.textContent = t.progressHints[collected];
    else if (gameState.mode === "miss") hint.textContent = gameState.high ? t.tryJump : t.tryStep;
    hint.setAttribute("aria-label", collected === 3 ? t.allCoinsAria : t.nextCoinAria(hint.textContent, levels[level][collected]));
  };

  function drawCoins() {
    byId("score").textContent = `${collected}/3`;
    prizes.innerHTML = levels[level].map((high, index) => index < collected ? "" : `
      <g transform="translate(${x(index + 1)} ${high ? 30 : 65})">
        <g class="prize">
          <use href="#coin" x="-9" y="-10" width="18" height="20"/>
          <use href="#spark" x="-14" y="-10" width="6" height="6" color="white"/>
          <use href="#spark" x="9" y="4" width="5" height="5" color="#fffa9f"/>
        </g>
      </g>`).join("");
    refreshGameText();
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    collected = 0;
    gameState = { collected: 0, mode: "start", high: levels[level][0] };
    position(x(0), 0);
    victory.hidden = true;
    drawCoins();
  }

  function move(jump) {
    if (frame || collected === 3) return;
    const high = levels[level][collected];
    const hit = jump === high;
    const start = performance.now();
    function animate(now) {
      const t = reduced.matches ? 1 : Math.min(1, (now - start) / 480);
      const arc = 4 * t * (1 - t);
      position(x(collected) + 47 * (hit ? Math.min(1, 1.6 * t) : .58 * arc), arc * (jump ? 34 : 3));
      if (t < 1) {
        frame = requestAnimationFrame(animate);
        return;
      }
      frame = 0;
      if (hit) {
        collected++;
        gameState = { collected, mode: "hit", high };
      } else {
        gameState = { collected, mode: "miss", high };
      }
      drawCoins();
      if (collected === 3) {
        victory.hidden = false;
        byId("again").focus({preventScroll: true});
      }
    }
    frame = requestAnimationFrame(animate);
  }

  byId("step").addEventListener("click", () => move(false));
  byId("jump").addEventListener("click", () => move(true));
  byId("reset").addEventListener("click", reset);
  byId("again").addEventListener("click", () => {
    level = (level + 1) % levels.length;
    reset();
    byId("step").focus({preventScroll: true});
  });
  reset();
}

function years(age) {
  if (age % 100 >= 11 && age % 100 <= 14) return "лет";
  if (age % 10 === 1) return "год";
  return [2, 3, 4].includes(age % 10) ? "года" : "лет";
}

function setupDraft() {
  const form = byId("request");
  const message = byId("message");
  const age = byId("age");
  const telegram = byId("telegram");
  const contact = telegram.href;
  const notice = byId("notice");

  function update() {
    const t = I18N[currentLang];
    age.value = age.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 2);
    const n = Number(age.value);
    const parent = form.elements.who.value === "parent";
    byId("age-label").textContent = parent ? t.ageChild : t.ageSelf;
    const ideas = Array.from(form.querySelectorAll("[name=idea]:checked"), input => t.ideas[input.value]).filter(Boolean);
    const timeKey = byId("time").value;
    const parts = [t.greeting, parent ? t.helpChild : t.helpSelf];
    if (n) parts.push(parent ? t.ageChildText(n) : t.ageSelfText(n));
    if (ideas.length) {
      const joined = joinItems(ideas, t.andWord);
      parts.push(parent ? t.ideasChildText(joined) : t.ideasSelfText(joined));
    }
    if (byId("beginner").checked) parts.push(t.beginner);
    if (timeKey && t.times[timeKey]) parts.push(t.timeText(t.times[timeKey]));
    parts.push(t.askTail);
    message.textContent = parts.join(" ");
    telegram.href = contact + "?text=" + encodeURIComponent(message.textContent);
    notice.textContent = t.noticeIdle;
  }

  refreshDraft = update;

  form.addEventListener("input", update);
  form.addEventListener("submit", event => event.preventDefault());
  byId("instagram").addEventListener("click", async event => {
    event.preventDefault();
    const t = I18N[currentLang];
    const url = event.currentTarget.href;
    try {
      await navigator.clipboard.writeText(message.textContent);
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(message);
      notice.textContent = t.noticeManual;
      const link = document.createElement("a");
      link.href = url;
      link.textContent = t.openIg;
      link.target = "_blank";
      link.rel = "noopener";
      notice.append(link);
      return;
    }
    notice.textContent = t.noticeCopied;
    window.location.assign(url);
  });
  update();
}

snapshotUz();
document.querySelectorAll("[data-set-lang]").forEach(btn => {
  btn.addEventListener("click", () => setLang(btn.dataset.setLang));
});
setupMenu();
setupDraft();
setupGame();
setLang("uz");
