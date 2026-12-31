'use strict';

const selection = document.querySelector('.selection');
const requestWa = document.querySelector('#request-wa');
const requestTg = document.querySelector('#request-tg');
const whatsappBase = requestWa.getAttribute('href');
const draft = document.querySelector('#draft');
const copy = document.querySelector('#copy');
const tgStatus = document.querySelector('#tg-status');
const defaultNote = tgStatus.textContent;
const interior = document.querySelector('#interior');
const vista = document.querySelector('.vista');

const scenes = {
  room: {
    src: interior.getAttribute('src'),
    alt: interior.alt
  },
  panoramic: {
    src: vista.getAttribute('src'),
    alt: vista.alt
  },
  door: {
    src: vista.getAttribute('src'),
    alt: 'Высокая остеклённая дверь в тёмной раме рядом с панорамными окнами'
  },
  loggia: {
    src: 'assets/windows-loggia.webp',
    alt: 'Светлая остеклённая лоджия с белыми рамами'
  }
};

const subjects = {
  pvc: 'ПВХ-окна',
  aluminum: 'Алюминий Татпроф',
  doors: 'Двери из ПВХ и алюминия',
  balcony: 'Остекление балкона и лоджии',
  object: 'Остекление дома, коттеджа, офиса'
};

function selected(name) {
  const input = selection.querySelector('input[name="' + name + '"]:checked');
  return input ? input.value : '';
}

function messageFor(topic, details) {
  const lines = ['Здравствуйте!'];

  if (topic === 'pvc') {
    const profile = selected('profile');
    lines.push(profile ? 'Интересуют пластиковые окна ' + profile + '.' : 'Интересуют пластиковые окна (Rehau или Melke), нужен совет по выбору.');
  } else if (topic === 'aluminum') {
    const aluKind = selected('aluKind') || 'окна и двери';
    lines.push('Интересуют алюминиевые конструкции Татпроф: ' + aluKind + '.');
  } else if (topic === 'doors') {
    const material = selected('material');
    lines.push(material ? 'Интересуют двери, материал: ' + material + '.' : 'Нужны двери из ПВХ или алюминия, подскажите подходящий вариант.');
  } else if (topic === 'balcony') {
    const zone = selected('zone');
    const material = selected('material');
    lines.push(zone ? 'Хочу остеклить ' + zone + '.' : 'Хочу остеклить балкон или лоджию.');
    if (material) lines.push('Рассматриваю материал: ' + material + '.');
  } else {
    const place = selected('place') || 'дом или коттедж';
    const material = selected('material');
    lines.push('Нужно остеклить ' + place + '.');
    if (material) lines.push('Рассматриваю материал: ' + material + '.');
  }

  if (details.length) {
    lines.push('Дополнительно: ' + details.join(', ') + '.');
  }

  lines.push('Можно записаться на бесплатный замер по Астрахани?');
  return lines.join(' ');
}

function updateSelection() {
  const topic = selected('topic') || 'pvc';
  const details = Array.from(selection.querySelectorAll('[name="detail"]:checked'), input => input.value);

  document.querySelector('#subject').textContent = subjects[topic];
  document.querySelector('#pvc-options').hidden = topic !== 'pvc';
  document.querySelector('#alu-options').hidden = topic !== 'aluminum';
  document.querySelector('#zone-options').hidden = topic !== 'balcony';
  document.querySelector('#place-options').hidden = topic !== 'object';
  document.querySelector('#material-options').hidden = topic !== 'doors' && topic !== 'balcony' && topic !== 'object';

  let scene = 'room';
  if (topic === 'aluminum' || topic === 'object') scene = 'panoramic';
  if (topic === 'doors') scene = 'door';
  if (topic === 'balcony') scene = 'loggia';

  interior.parentElement.dataset.scene = scene;
  if (interior.getAttribute('src') !== scenes[scene].src || interior.alt !== scenes[scene].alt) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  draft.textContent = messageFor(topic, details);
  copy.textContent = 'Скопировать';
  tgStatus.textContent = defaultNote;
  requestWa.href = whatsappBase + '?text=' + encodeURIComponent(draft.textContent);
}

selection.addEventListener('change', updateSelection);
document.querySelectorAll('[data-pick]').forEach(link => {
  link.addEventListener('click', () => {
    const radio = selection.querySelector('input[name="topic"][value="' + link.dataset.pick + '"]');
    if (radio) {
      radio.checked = true;
      updateSelection();
    }
  });
});

updateSelection();
selection.hidden = false;
window.addEventListener('pageshow', updateSelection);

if (navigator.clipboard && navigator.clipboard.writeText) {
  copy.hidden = false;
  copy.addEventListener('click', () => {
    const message = draft.textContent;
    navigator.clipboard.writeText(message).then(() => {
      if (draft.textContent === message) copy.textContent = 'Скопировано';
    }).catch(() => {
      copy.textContent = 'Выделите и скопируйте текст вручную';
    });
  });

  requestTg.addEventListener('click', () => {
    const message = draft.textContent;
    navigator.clipboard.writeText(message).then(() => {
      if (draft.textContent === message) {
        tgStatus.textContent = 'Текст скопирован — вставьте его в открывшийся чат Telegram.';
      }
    }).catch(() => {
      tgStatus.textContent = 'Не удалось скопировать автоматически — выделите текст выше вручную.';
    });
  });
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
