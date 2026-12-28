'use strict';

function buildRequest({ level, goal, skill, time }) {
  const speaking = goal.startsWith('подтянуть');
  const beginner = level === 'с нуля' || level === 'базовый';
  const course = speaking ? 'изучать английский' : 'готовиться к IELTS';
  const start = level === 'с нуля' ? 'Начинаю с нуля.' : `Мой уровень — ${level}.`;
  const when = time === 'обсудим' ? 'Время занятий хочу обсудить.' : `Мне удобно заниматься ${time}.`;
  const message = [
    `Здравствуйте! Хочу ${course} в группе.`,
    `${start} Моя цель — ${goal}. В приоритете — ${skill}. ${when}`,
    'Как пройти диагностику уровня и узнать расписание подходящих групп?'
  ].join('\n\n');

  const focus = {
    Speaking: 'Запишите короткий ответ на вопрос о себе и отметьте, где не хватило слов.',
    Writing: 'Напишите небольшой текст и проверьте, есть ли пример к каждой мысли.',
    Reading: 'Прочитайте короткую статью и выпишите главную мысль каждого абзаца.',
    Listening: 'Прослушайте диалог, перескажите его и сверьтесь с расшифровкой.'
  };
  const path = beginner
    ? 'Начните с основ общего английского.'
    : speaking ? 'Начните с разговорной практики в группе.' : 'Начните с пробных заданий IELTS.';
  const exercise = focus[skill] || 'На диагностике уточните, как распределить время между четырьмя навыками.';
  const encoded = encodeURIComponent(message);
  return {
    message,
    tip: `${path} ${exercise}`,
    telegram: `https://t.me/diyorbeksielts?text=${encoded}`,
    whatsapp: `https://wa.me/998770308828?text=${encoded}`
  };
}

async function copyRequest(element) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(element.textContent);
      return true;
    }
  } catch {
    // Clipboard access can be denied by the browser or embedding page.
  }

  const selection = window.getSelection();
  if (!selection) return false;
  const range = document.createRange();
  range.selectNodeContents(element);
  selection.removeAllRanges();
  selection.addRange(range);
  try {
    if (document.execCommand('copy')) {
      selection.removeAllRanges();
      return true;
    }
  } catch {
    // Keep the selection for manual copying.
  }
  element.scrollIntoView({ block: 'center' });
  return false;
}

function setupRoute() {
  const form = document.querySelector('#options');
  const message = document.querySelector('#message');
  const notice = document.querySelector('.notice');
  let timer;

  function showNotice(text) {
    clearTimeout(timer);
    notice.textContent = text;
    notice.classList.add('visible');
    timer = setTimeout(() => notice.classList.remove('visible'), 5000);
  }

  function refresh() {
    const request = buildRequest(Object.fromEntries(new FormData(form)));
    message.textContent = request.message;
    document.querySelector('#tip').textContent = request.tip;
    document.querySelector('#tg').href = request.telegram;
    document.querySelector('#wa').href = request.whatsapp;
  }

  form.addEventListener('change', refresh);
  document.querySelectorAll('[data-goal]').forEach(link => {
    link.addEventListener('click', () => {
      const { goal, skill } = form.elements;
      if (link.dataset.goal === 'talk') {
        goal.value = 'подтянуть разговорный английский';
        skill.value = 'Speaking';
      } else if (!goal.value.startsWith('IELTS')) {
        goal.value = 'IELTS 7.0+';
        skill.value = 'все четыре навыка';
      }
      refresh();
    });
  });

  async function copy(instagram) {
    const ok = await copyRequest(message);
    const text = ok
      ? instagram ? 'Заявка скопирована. Вставьте её в директ @diyorbeksielts.' : 'Текст заявки скопирован.'
      : 'Скопируйте текст заявки вручную' + (instagram ? ' и вставьте в директ @diyorbeksielts.' : '.');
    showNotice(text);
    if (instagram) {
      window.addEventListener('focus', () => showNotice(text), { once: true });
    }
  }

  document.querySelector('#copy-btn').addEventListener('click', () => copy(false));
  document.querySelectorAll('a[href="https://www.instagram.com/diyorbeksielts/"]').forEach(link => {
    // Leave navigation on the original click so popup blockers do not intercept it.
    link.addEventListener('click', () => copy(true));
  });
  refresh();
}

function setupGallery() {
  const scenes = [...document.querySelectorAll('.scene')];
  const viewer = document.querySelector('#viewer');
  const full = viewer.querySelector('img');
  let current = 0;

  function show(index) {
    current = (index + scenes.length) % scenes.length;
    const scene = scenes[current];
    scenes.forEach(item => item.classList.toggle('current', item === scene));
    document.querySelectorAll('[data-photo]').forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.photo) === current));
    });
    document.querySelectorAll('.photo-name').forEach(label => {
      label.textContent = scene.dataset.name;
    });
    document.querySelector('#number').textContent = String(current + 1).padStart(2, '0');
    document.querySelector('.counter').classList.toggle('second', current === 1);
    full.src = scene.src;
    full.alt = scene.alt;
  }

  document.querySelectorAll('[data-photo]').forEach(button => {
    button.addEventListener('click', () => show(Number(button.dataset.photo)));
  });
  document.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => show(current + Number(button.dataset.step)));
  });
  document.querySelectorAll('[data-open]').forEach(button => {
    button.addEventListener('click', () => {
      show(button.dataset.open ? Number(button.dataset.open) : current);
      viewer.showModal();
    });
  });
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });

  for (const surface of [document.querySelector('.hero'), viewer]) {
    let start;
    surface.addEventListener('touchstart', event => {
      start = event.touches.length === 1 && !event.target.closest('button, a')
        ? event.touches[0] : null;
    }, { passive: true });
    surface.addEventListener('touchcancel', () => { start = null; });
    surface.addEventListener('touchend', event => {
      if (!start) return;
      const end = event.changedTouches[0];
      const x = end.clientX - start.clientX;
      const y = end.clientY - start.clientY;
      start = null;
      if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) show(current + (x < 0 ? 1 : -1));
    }, { passive: true });
    surface.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') show(current - 1);
      if (event.key === 'ArrowRight') show(current + 1);
    });
  }
}

function setupMenu() {
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#navigation');
  function toggle(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggle(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggle(false);
      menu.focus();
    }
  });
}

setupMenu();
setupGallery();
setupRoute();
