'use strict';

const selection = document.querySelector('.selection');
const request = document.querySelector('#request');
const vkRequest = document.querySelector('#vk-request');
const whatsappBase = request.getAttribute('href');
const draft = document.querySelector('#draft');
const copy = document.querySelector('#copy');
const channelNote = document.querySelector('#channel-note');
const defaultNote = channelNote.textContent;
const melkeSummary = document.querySelector('#melke-summary');
const spec = document.querySelector('#spec');
const interior = document.querySelector('#interior');
const vista = document.querySelector('.vista');

const scenes = {
  room: { src: interior.getAttribute('src'), alt: interior.alt },
  panoramic: { src: vista.getAttribute('src'), alt: vista.alt },
  doors: { src: 'assets/windows-loggia.webp', alt: 'Светлое остекление с белыми оконными рамами' }
};

const subjects = {
  windows: 'Пластиковые окна',
  doors: 'Балконные двери',
  entrance: 'Входные группы',
  melke: 'Линейки MELKE'
};

const profileNotes = {
  'MELKE SMART ULTRA 65': 'Профильная система MELKE SMART ULTRA 65 — уточним детали и расчёт по вашим проёмам.',
  'MELKE EVOLUTION': 'MELKE EVOLUTION: монтажная глубина 70 мм, стеклопакет 40 мм.',
  'MELKE CENTUM': 'Профильная система MELKE CENTUM — уточним детали по вашим проёмам.',
  'MELKE WIDE': 'Профильная система MELKE WIDE — уточним детали по вашим проёмам.',
  '': 'Официальный дилер MELKE — поможем выбрать профиль под ваши окна, балконные двери или входную группу.'
};

function messageFor(topic, profile, extras) {
  const lines = ['Здравствуйте!'];
  if (topic === 'windows') {
    lines.push('Интересуют пластиковые окна.');
  } else if (topic === 'doors') {
    lines.push('Интересуют балконные двери.');
  } else if (topic === 'entrance') {
    lines.push('Интересуют входные группы.');
  } else {
    lines.push('Хочу сравнить и подобрать профильную систему MELKE.');
  }

  if (profile) {
    lines.push('Рассматриваю ' + profile + '.');
  } else {
    lines.push('Нужен совет по выбору линейки MELKE.');
  }

  if (extras.length) {
    lines.push('Дополнительно интересует: ' + extras.join(', ') + '.');
  }
  lines.push('Подскажите, пожалуйста, по вариантам и расчёту в Ульяновске.');
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function updateSelection() {
  const topic = selected('topic');
  const profile = selected('profile');
  const extras = Array.from(selection.querySelectorAll('[name="extra"]:checked'), input => input.value);

  document.querySelector('#subject').textContent = subjects[topic];
  melkeSummary.hidden = topic !== 'melke';
  spec.textContent = profileNotes[profile] || profileNotes[''];

  let scene = 'room';
  if (topic === 'doors') scene = 'doors';
  if (topic === 'entrance' || profile === 'MELKE WIDE') scene = 'panoramic';
  interior.parentElement.dataset.scene = topic === 'melke' ? 'detail' : scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  draft.textContent = messageFor(topic, profile, extras);
  copy.textContent = 'Скопировать';
  channelNote.textContent = defaultNote;
  request.href = whatsappBase + '?text=' + encodeURIComponent(draft.textContent);

  if (topic === 'melke') {
    request.querySelector('span').textContent = 'Уточнить профиль в WhatsApp';
  } else if (topic === 'doors') {
    request.querySelector('span').textContent = 'Запросить расчёт в WhatsApp';
  } else if (topic === 'entrance') {
    request.querySelector('span').textContent = 'Запросить расчёт в WhatsApp';
  } else {
    request.querySelector('span').textContent = 'Оставить заявку в WhatsApp';
  }
}

selection.addEventListener('change', updateSelection);
document.querySelectorAll('[data-pick]').forEach(link => {
  link.addEventListener('click', () => {
    selection.querySelector('input[value="' + link.dataset.pick + '"]').checked = true;
    updateSelection();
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

  vkRequest.addEventListener('click', () => {
    const message = draft.textContent;
    navigator.clipboard.writeText(message).then(() => {
      channelNote.textContent = 'Текст заявки скопирован — вставьте его в сообщение сообщества ВКонтакте.';
    }).catch(() => {
      channelNote.textContent = 'Скопируйте текст из поля выше и отправьте его в сообщество ВКонтакте.';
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
