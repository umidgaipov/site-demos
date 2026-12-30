'use strict';

const metaDesc = document.querySelector('meta[name="description"]');
const scenes = Array.from(document.querySelectorAll('.scene'));
const score = document.querySelector('#score');
const again = document.querySelector('#again');
const feedback = document.querySelector('.feedback');

const I18N = {
  uz: {
    title: "ChilDent — Toshkentdagi bolalar stomatologiyasi",
    desc: "Toshkentdagi ChilDent bolalar stomatologiyasi qabuliga yozilish. Telefon, Telegram, Instagram va tashrifdan oldin bola uchun o'yin.",
    scoreText: (c, total) => `Topildi ${c} / ${total}`,
    won: "Urra! Barcha buyumlar topildi.",
    hintLabel: "Yordam",
    revealHint: "Aylanadagi buyum ustiga bosing",
    foundHint: "Topildi!",
    instruction: "Messenjerni bosing. Matn nusxalanadi, uni chatga joylash qoladi.",
    copied: "Matn nusxalandi. Uni chatga joylang va tayyor bo'lganingizda yuboring.",
    manualCopy: "Yuqoridagi xabarni qo'lda nusxalang va chatga joylang."
  },
  ru: {
    title: "ChilDent — детская стоматология в Ташкенте",
    desc: "Запись на приём в детскую стоматологию ChilDent в Ташкенте. Телефон, Telegram, Instagram и игра для ребёнка перед визитом.",
    scoreText: (c, total) => `Найдено ${c} из ${total}`,
    won: "Ура! Все предметы нашлись.",
    hintLabel: "Подсказка",
    revealHint: "Нажми на предмет в кружке",
    foundHint: "Нашли!",
    instruction: "Нажмите на мессенджер. Текст скопируется, останется вставить его в чат.",
    copied: "Текст скопирован. Вставьте его в чат и отправьте, когда будете готовы.",
    manualCopy: "Скопируйте сообщение выше вручную и вставьте его в чат."
  }
};

document.querySelectorAll('[data-ru]').forEach(el => { el.dataset.uz = el.textContent; });
document.querySelectorAll('[data-ru-html]').forEach(el => { el.dataset.uzHtml = el.innerHTML; });
document.querySelectorAll('[data-ru-aria]').forEach(el => { el.dataset.uzAria = el.getAttribute('aria-label') || ''; });
document.querySelectorAll('[data-ru-alt]').forEach(el => { el.dataset.uzAlt = el.getAttribute('alt') || ''; });

let currentLang = 'uz';
let noticeState = 'instruction';

function updateScore() {
  const t = I18N[currentLang];
  const count = scenes.filter(scene => scene.classList.contains('found')).length;
  score.textContent = t.scoreText(count, scenes.length);
  again.hidden = count !== scenes.length;
  feedback.textContent = again.hidden ? '' : t.won;
}

function updateSceneHint(scene) {
  const t = I18N[currentLang];
  const hint = scene.querySelector('.hint');
  if (scene.classList.contains('found')) {
    hint.textContent = t.foundHint;
  } else if (scene.classList.contains('revealed')) {
    hint.textContent = t.revealHint;
  } else if (scene.classList.contains('hinted')) {
    hint.textContent = currentLang === 'ru' ? hint.dataset.ruClue : hint.dataset.clue;
  } else {
    hint.textContent = t.hintLabel;
  }
}

document.querySelector('.progress').hidden = false;
scenes.forEach(scene => {
  const picture = scene.querySelector('.picture');
  const object = scene.querySelector('.object');
  const hint = scene.querySelector('.hint');
  object.hidden = hint.hidden = false;

  function showHint() {
    if (object.disabled) return;
    if (scene.classList.contains('hinted')) {
      scene.classList.add('revealed');
    } else {
      scene.classList.add('hinted');
    }
    updateSceneHint(scene);
  }

  hint.addEventListener('click', showHint);
  picture.addEventListener('click', event => {
    if (object.disabled) return;
    if (event.target !== object) {
      showHint();
      return;
    }
    scene.classList.add('found');
    object.disabled = hint.disabled = true;
    updateSceneHint(scene);
    updateScore();
  });
});

again.addEventListener('click', () => {
  scenes.forEach(scene => {
    scene.classList.remove('found', 'hinted', 'revealed');
    scene.querySelector('.object').disabled = false;
    const hint = scene.querySelector('.hint');
    hint.disabled = false;
    updateSceneHint(scene);
  });
  updateScore();
  scenes[0].querySelector('.hint').focus();
});

const message = document.querySelector('.message');
const initialUz = message.textContent;
const initialRu = message.dataset.ru;
const notice = document.querySelector('.notice');
const topics = document.querySelectorAll('.topics button');

function getActiveMessage() {
  const active = Array.from(topics).find(b => b.getAttribute('aria-pressed') === 'true') || topics[0];
  if (!active) return currentLang === 'ru' ? initialRu : initialUz;
  if (currentLang === 'ru') return active.dataset.ruMessage || initialRu;
  return active.dataset.message || initialUz;
}

document.querySelector('.topics').hidden = false;
notice.textContent = I18N[currentLang].instruction;
topics.forEach(topic => {
  topic.addEventListener('click', () => {
    topics.forEach(button => button.setAttribute('aria-pressed', String(button === topic)));
    message.textContent = getActiveMessage();
    noticeState = 'instruction';
    notice.textContent = I18N[currentLang].instruction;
  });
});

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  const t = I18N[currentLang];
  document.title = t.title;
  if (metaDesc) metaDesc.content = t.desc;
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  document.querySelectorAll('[data-ru]').forEach(el => {
    el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });
  scenes.forEach(updateSceneHint);
  updateScore();
  message.textContent = getActiveMessage();
  notice.textContent = t[noticeState] || t.instruction;
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

function copySelection() {
  const selection = window.getSelection();
  if (!selection) return false;
  selection.selectAllChildren(message);
  try {
    if (document.execCommand && document.execCommand('copy')) {
      selection.removeAllRanges();
      return true;
    }
  } catch {
    // Keep the text selected for manual copying.
  }
  return false;
}

async function copyMessage() {
  const text = message.textContent;
  let copied = false;
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      copied = true;
    }
  } catch {
    // Some browsers restrict clipboard access when a new tab opens.
  }
  if (message.textContent !== text) return;
  if (!copied) copied = copySelection();
  noticeState = copied ? 'copied' : 'manualCopy';
  notice.textContent = I18N[currentLang][noticeState];
}

// Native links open even if clipboard access is unavailable.
document.querySelectorAll('.channels a').forEach(link => {
  link.addEventListener('click', copyMessage);
});
