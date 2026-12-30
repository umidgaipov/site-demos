'use strict';

const selection = document.querySelector('.selection');
const request = document.querySelector('#request');
const instagram = request.getAttribute('href');
const draft = document.querySelector('#draft');
const copy = document.querySelector('#copy');
const interior = document.querySelector('#interior');
const vista = document.querySelector('.vista');
const metaDesc = document.querySelector('meta[name="description"]');
const uzTitle = document.title;
const ruTitle = 'WinLand — окна и остекление в Ташкенте';
const uzDesc = metaDesc ? metaDesc.content : '';
const ruDesc = 'Выберите окна для комнаты, остекление балкона или лоджии. Подготовьте сообщение для WinLand в Ташкенте.';
let currentLang = 'uz';

const i18nData = {
  uz: {
    scenes: {
      room: { src: interior.getAttribute('src'), alt: 'Xonadagi oq uch tabaqali deraza' },
      panoramic: { src: vista.getAttribute('src'), alt: "Mehmonxonaning butun devori bo'ylab to'q romli panoramali derazalar" },
      loggia: { src: 'assets/windows-loggia.webp', alt: "Oq deraza romlari o'rnatilgan yorug' lodjiya" }
    },
    subjects: {
      room: 'Xona uchun derazalar',
      balcony: 'Balkonni oynalash',
      loggia: 'Lodjiyani oynalash'
    },
    copy: 'Nusxalash',
    copied: 'Nusxalandi',
    copyManual: "Matnni ajratib qo'lda nusxalang",
    messageFor(topic, windowType, glass, scope) {
      const lines = ['Assalomu alaykum!'];
      if (topic === 'room') {
        const wMap = { standard: 'oddiy deraza', panoramic: 'panoramali deraza' };
        lines.push(windowType ? "Xonaga " + wMap[windowType] + " o'rnatmoqchiman." : 'Xona uchun deraza tanlashda yordam kerak.');
      } else {
        const place = topic === 'balcony' ? 'balkonni' : 'lodjiyani';
        lines.push(place + ' oynalamoqchiman.');
        const gMap = { warm: 'issiq', cold: 'sovuq' };
        lines.push(glass ? gMap[glass] + " oynalashni ko'rib chiqyapman." : "Qaysi turdagi oynalashni tanlash bo'yicha maslahat bering.");
      }
      if (scope) {
        const sMap = { one: 'bitta joy', several: 'bir nechta joy' };
        lines.push('Hajm: ' + sMap[scope] + '.');
      }
      lines.push("Variantlarni aniqlashtirib, o'lchov bo'yicha kelishsak bo'ladimi?");
      return lines.join(' ');
    }
  },
  ru: {
    scenes: {
      room: { src: interior.getAttribute('src'), alt: 'Белое трёхстворчатое окно в комнате' },
      panoramic: { src: vista.getAttribute('src'), alt: 'Панорамные окна с тёмными рамами во всю стену гостиной' },
      loggia: { src: 'assets/windows-loggia.webp', alt: 'Светлая лоджия с белыми оконными рамами' }
    },
    subjects: {
      room: 'Окна в комнату',
      balcony: 'Остекление балкона',
      loggia: 'Остекление лоджии'
    },
    copy: 'Скопировать',
    copied: 'Скопировано',
    copyManual: 'Выделите и скопируйте текст вручную',
    messageFor(topic, windowType, glass, scope) {
      const lines = ['Здравствуйте!'];
      if (topic === 'room') {
        const wMap = { standard: 'обычные окна', panoramic: 'панорамные окна' };
        lines.push(windowType ? 'Планирую поставить ' + wMap[windowType] + ' в комнате.' : 'Нужна помощь с выбором окон для комнаты.');
      } else {
        const place = topic === 'balcony' ? 'балкон' : 'лоджию';
        lines.push('Хочу остеклить ' + place + '.');
        const gMap = { warm: 'тёплое', cold: 'холодное' };
        lines.push(glass ? 'Рассматриваю ' + gMap[glass] + ' остекление.' : 'Подскажите, какой тип остекления выбрать.');
      }
      if (scope) {
        const sMap = { one: 'один проём', several: 'несколько проёмов' };
        lines.push('Объём: ' + sMap[scope] + '.');
      }
      lines.push('Можно уточнить варианты и договориться о замере?');
      return lines.join(' ');
    }
  }
};

const i18nNodes = Array.from(document.querySelectorAll('[data-ru], [data-ru-html], [data-ru-aria], [data-ru-alt]'));
i18nNodes.forEach(el => {
  if (el.hasAttribute('data-ru')) el.dataset.uz = el.textContent;
  if (el.hasAttribute('data-ru-html')) el.dataset.uzHtml = el.innerHTML;
  if (el.hasAttribute('data-ru-aria')) el.dataset.uzAria = el.getAttribute('aria-label') || '';
  if (el.hasAttribute('data-ru-alt')) el.dataset.uzAlt = el.getAttribute('alt') || '';
});

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function copyDraft(silent) {
  const dict = i18nData[currentLang];
  const message = draft.textContent;
  if (!navigator.clipboard || !navigator.clipboard.writeText) {
    if (!silent) copy.textContent = dict.copyManual;
    return;
  }
  navigator.clipboard.writeText(message).then(() => {
    if (draft.textContent === message) copy.textContent = dict.copied;
  }).catch(() => {
    if (!silent) copy.textContent = dict.copyManual;
  });
}

function updateSelection() {
  const dict = i18nData[currentLang];
  const topic = selected('topic');
  const windowType = selected('window');
  const scope = selected('scope');
  document.querySelector('#subject').textContent = dict.subjects[topic];
  document.querySelector('#room-options').hidden = topic !== 'room';
  document.querySelector('#glass-options').hidden = topic !== 'balcony' && topic !== 'loggia';

  let scene = 'loggia';
  if (topic === 'room') scene = windowType === 'panoramic' ? 'panoramic' : 'room';
  interior.parentElement.dataset.scene = scene;
  if (interior.getAttribute('src') !== dict.scenes[scene].src) {
    interior.src = dict.scenes[scene].src;
  }
  interior.alt = dict.scenes[scene].alt;

  draft.textContent = dict.messageFor(topic, windowType, selected('glass'), scope);
  copy.textContent = dict.copy;
}

function setLang(lang) {
  currentLang = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = currentLang;
  document.title = currentLang === 'ru' ? ruTitle : uzTitle;
  if (metaDesc) metaDesc.setAttribute('content', currentLang === 'ru' ? ruDesc : uzDesc);
  i18nNodes.forEach(el => {
    if (el.hasAttribute('data-ru')) el.textContent = currentLang === 'ru' ? el.dataset.ru : el.dataset.uz;
    if (el.hasAttribute('data-ru-html')) el.innerHTML = currentLang === 'ru' ? el.dataset.ruHtml : el.dataset.uzHtml;
    if (el.hasAttribute('data-ru-aria')) el.setAttribute('aria-label', currentLang === 'ru' ? el.dataset.ruAria : el.dataset.uzAria);
    if (el.hasAttribute('data-ru-alt')) el.setAttribute('alt', currentLang === 'ru' ? el.dataset.ruAlt : el.dataset.uzAlt);
  });
  document.querySelectorAll('[data-set-lang]').forEach(btn => {
    btn.setAttribute('aria-pressed', String(btn.dataset.setLang === currentLang));
  });
  updateSelection();
}

document.querySelectorAll('[data-set-lang]').forEach(btn => {
  btn.addEventListener('click', () => setLang(btn.dataset.setLang));
});

selection.addEventListener('change', updateSelection);
document.querySelectorAll('[data-pick]').forEach(link => {
  link.addEventListener('click', () => {
    selection.querySelector('input[value="' + link.dataset.pick + '"]').checked = true;
    updateSelection();
  });
});
document.querySelectorAll('a[href="' + instagram + '"]').forEach(link => {
  link.addEventListener('click', () => copyDraft(link !== request));
});
setLang('uz');
selection.hidden = false;
window.addEventListener('pageshow', updateSelection);

if (navigator.clipboard && navigator.clipboard.writeText) {
  copy.hidden = false;
  copy.addEventListener('click', () => copyDraft(false));
}

const preview = document.querySelector('dialog');
if (typeof preview.showModal === 'function') {
  const photo = preview.querySelector('img');
  document.querySelectorAll('.zoom').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const source = button.parentElement.querySelector('img');
      photo.src = source.src;
      photo.alt = source.alt;
      preview.showModal();
    });
  });
  preview.addEventListener('click', event => {
    if (event.target === preview) preview.close();
  });
}
