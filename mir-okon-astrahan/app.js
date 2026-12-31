'use strict';

const selection = document.querySelector('.selection');
const request = document.querySelector('#request');
const whatsapp = request.getAttribute('href');
const draft = document.querySelector('#draft');
const copy = document.querySelector('#copy');
const interior = document.querySelector('#interior');
const vista = document.querySelector('.vista');
const specNote = document.querySelector('#spec-note');

const scenes = {
  room: { src: interior.getAttribute('src'), alt: interior.alt },
  panoramic: { src: vista.getAttribute('src'), alt: vista.alt },
  loggia: { src: 'assets/windows-loggia.webp', alt: 'Светлая лоджия с белыми оконными рамами' }
};

const subjects = {
  room: 'Окна для квартиры или дома',
  balcony: 'Остекление и отделка балкона',
  doors: 'Пластиковые двери и блоки',
  service: 'Ремонт, регулировка и сетки'
};

const notes = {
  room: 'Производство и монтаж: профили Veka 58, Veka 70, Proline, Euroline и WHS Halo, фурнитура MACO и VORNE.',
  balcony: 'Комплексное остекление и отделка балконов и лоджий, включая витражное остекление.',
  doors: 'Изготовление и установка ПВХ-дверей, балконных блоков, входных и межкомнатных дверей.',
  service: 'Регулировка, сервисное обслуживание, замена стеклопакетов и фурнитуры, москитные сетки «гармошка».'
};

function messageFor(topic, place, profile, balcony, door, serviceWork, extras) {
  const lines = ['Здравствуйте!'];
  if (topic === 'room') {
    lines.push('Нужны пластиковые окна для ' + place + '.');
    lines.push(profile ? 'Рассматриваю профиль ' + profile + '.' : 'Подскажите, какой профиль лучше выбрать.');
    lines.push('Можно договориться о замере?');
  } else if (topic === 'balcony') {
    lines.push(balcony ? 'Интересует ' + balcony + ' балкона или лоджии.' : 'Нужна консультация по остеклению балкона или лоджии.');
    lines.push('Можно договориться о замере?');
  } else if (topic === 'doors') {
    lines.push('Хочу заказать ' + door + '.');
    lines.push(profile ? 'Рассматриваю профиль ' + profile + '.' : 'Подскажите по выбору профиля и фурнитуры.');
    lines.push('Можно договориться о замере?');
  } else {
    if (serviceWork.length) {
      lines.push('Нужно: ' + serviceWork.join(', ') + '.');
    } else {
      lines.push('Нужна консультация по ремонту, обслуживанию окон или москитным сеткам.');
    }
    lines.push('Подскажите, когда можно вызвать мастера?');
  }

  if (topic !== 'service' && extras.length) {
    lines.push('Дополнительно интересуют ' + extras.join(' и ') + '.');
  }
  return lines.join(' ');
}

function selected(name) {
  return selection.querySelector('input[name="' + name + '"]:checked').value;
}

function updateSelection() {
  const topic = selected('topic');
  const place = selected('place');
  const profile = selected('profile');
  const balcony = selected('balcony');
  const door = selected('door');
  const serviceWork = Array.from(selection.querySelectorAll('[name="serviceWork"]:checked'), input => input.value);
  const extras = Array.from(selection.querySelectorAll('[name="extra"]:checked'), input => input.value);
  const isService = topic === 'service';

  document.querySelector('#subject').textContent = subjects[topic];
  specNote.textContent = notes[topic];
  document.querySelector('#room-options').hidden = topic !== 'room';
  document.querySelector('#profile-options').hidden = topic !== 'room' && topic !== 'doors';
  document.querySelector('#balcony-options').hidden = topic !== 'balcony';
  document.querySelector('#door-options').hidden = topic !== 'doors';
  document.querySelector('#service-options').hidden = !isService;
  document.querySelector('#extras-options').hidden = isService;

  let scene = 'room';
  if (topic === 'room') scene = place === 'дома или коттеджа' ? 'panoramic' : 'room';
  if (topic === 'balcony') scene = 'loggia';
  if (topic === 'doors') scene = door === 'балконный блок' || door === 'балконную дверь' ? 'loggia' : 'panoramic';
  if (isService) scene = 'room';

  interior.parentElement.dataset.scene = isService ? 'detail' : scene;
  if (interior.getAttribute('src') !== scenes[scene].src) {
    interior.src = scenes[scene].src;
    interior.alt = scenes[scene].alt;
  }

  draft.textContent = messageFor(topic, place, profile, balcony, door, serviceWork, extras);
  copy.textContent = 'Скопировать';
  request.href = whatsapp + '?text=' + encodeURIComponent(draft.textContent);
  request.querySelector('span').textContent = isService ? 'Оставить заявку в WhatsApp' : 'Запросить замер в WhatsApp';
}

selection.addEventListener('change', updateSelection);
document.querySelectorAll('[data-pick]').forEach(link => {
  link.addEventListener('click', () => {
    selection.querySelector('input[value="' + link.dataset.pick + '"]').checked = true;
    updateSelection();
  });
});
document.querySelector('.intro .action').addEventListener('click', () => {
  if (selected('topic') === 'service') {
    selection.querySelector('input[value="room"]').checked = true;
    updateSelection();
  }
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
