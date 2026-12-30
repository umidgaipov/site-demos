const sentence = document.querySelector('.sentence');
const words = Array.from(sentence.children);
const titleEl = document.querySelector('title');
const metaDesc = document.querySelector('meta[name="description"]');

const STORY = {
  uz: [
    ['Quyoncha', 'Tulkicha'],
    ['qidiryapti', 'yashiryapti', 'chizyapti', 'topdi'],
    ['ko\'k kubikni.', 'yashil sharchani.', 'oynani.', 'kubiklardan uycha.', 'xazinani.']
  ],
  ru: [
    ['Зайка', 'Лисичка'],
    ['ищет', 'прячет', 'рисует', 'находит'],
    ['синий кубик.', 'зелёный шарик.', 'зеркало.', 'домик из кубиков.', 'сокровище.']
  ]
};

let currentLang = 'uz';
const indices = [0, 0, 0];

const spoken = document.getElementById('spoken');
words.forEach((word, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = '<svg aria-hidden="true"><use href="#swap"></use></svg>';
  button.prepend(word);
  sentence.append(button);

  button.addEventListener('click', () => {
    const choices = STORY[currentLang][index];
    indices[index] = (indices[index] + 1) % choices.length;
    word.textContent = choices[indices[index]];
    spoken.textContent = words.map(part => part.textContent).join(' ');
  });
});
document.getElementById('hint').hidden = false;

const sampleEl = document.getElementById('sample-message');
const toastEl = document.getElementById('copy-toast');
let toastTimer = null;

function snapshotUz() {
  if (titleEl) titleEl.dataset.uz = titleEl.textContent;
  if (metaDesc) metaDesc.dataset.uzContent = metaDesc.getAttribute('content') || '';
  document.querySelectorAll('[data-ru]').forEach(el => {
    if (el.tagName !== 'TITLE' && el.dataset.uz === undefined) el.dataset.uz = el.textContent;
  });
  document.querySelectorAll('[data-ru-html]').forEach(el => {
    if (el.dataset.uzHtml === undefined) el.dataset.uzHtml = el.innerHTML;
  });
  document.querySelectorAll('[data-ru-aria]').forEach(el => {
    if (el.dataset.uzAria === undefined) el.dataset.uzAria = el.getAttribute('aria-label') || '';
  });
  document.querySelectorAll('[data-ru-alt]').forEach(el => {
    if (el.dataset.uzAlt === undefined) el.dataset.uzAlt = el.getAttribute('alt') || '';
  });
}

function updateSentence() {
  words.forEach((word, index) => {
    const choices = STORY[currentLang][index];
    word.textContent = choices[indices[index] % choices.length];
  });
  spoken.textContent = words.map(part => part.textContent).join(' ');
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  if (titleEl && titleEl.dataset.ru) {
    document.title = currentLang === 'ru' ? titleEl.dataset.ru : titleEl.dataset.uz;
  }
  if (metaDesc && metaDesc.dataset.ruContent) {
    metaDesc.setAttribute('content', currentLang === 'ru' ? metaDesc.dataset.ruContent : metaDesc.dataset.uzContent);
  }
  document.querySelectorAll('[data-ru]').forEach(el => {
    if (el.tagName !== 'TITLE') {
      el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    }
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
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  updateSentence();
  if (toastEl && !toastEl.hidden) toastEl.hidden = true;
}

function getSampleMessage() {
  if (!sampleEl) return '';
  return sampleEl.textContent.trim().replace(/^[«"]+|[»"]+$/g, '');
}

function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

function copyText(text) {
  if (!text) return Promise.resolve(false);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(() => true, () => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 3500);
}

snapshotUz();
document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

document.querySelectorAll('[data-copy-channel]').forEach(link => {
  link.addEventListener('click', () => {
    const channel = currentLang === 'ru'
      ? (link.dataset.copyChannelRu || link.dataset.copyChannel)
      : link.dataset.copyChannel;
    copyText(getSampleMessage()).then(copied => {
      if (copied) {
        const msg = currentLang === 'ru'
          ? `Пример сообщения скопирован — откройте ${channel}`
          : `Xabar namunasi nusxalandi — ${channel}ni oching`;
        showToast(msg);
      }
    });
  });
});

setLang('uz');
