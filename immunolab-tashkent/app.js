'use strict';

const channels = document.querySelector('.channels');
document.addEventListener('click', event => {
  if (!channels.contains(event.target) || event.target.closest('a')) channels.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && channels.open) {
    channels.open = false;
    channels.querySelector('summary').focus();
  }
});
channels.addEventListener('focusout', event => {
  if (event.relatedTarget && !channels.contains(event.relatedTarget)) channels.open = false;
});

const options = document.querySelector('#options');
const form = document.querySelector('#custom');
const input = form.querySelector('input');
const hint = document.querySelector('#hint');
const topics = document.querySelector('fieldset');
const message = document.querySelector('#message');
const feedback = document.querySelector('#feedback');
const initialHint = hint.textContent;
const initialFeedback = feedback.textContent;
const questions = {
  visit: ['Один визит', 'Можно ли сдать всё за один визит и нужна ли запись?'],
  prep: ['Еда и время сдачи', 'Нужно ли приходить натощак и в какое время лучше приехать?'],
  results: ['Получение результатов', 'Когда и как можно получить результаты?']
};
const list = new Intl.ListFormat('ru', { type: 'conjunction' });
let manual = false;
let copying = false;
let revision = 0;

function render() {
  const names = Array.from(options.querySelectorAll('[aria-pressed="true"]'), item => item.textContent);
  const interests = Array.from(topics.querySelectorAll('input:checked:not([data-extra])'), item => item.value);
  const extra = Array.from(topics.querySelectorAll('[data-extra]:checked'), item => questions[item.value][1]);
  const request = names.length
    ? 'Подскажите, пожалуйста, можно ли сдать у вас ' + (names.length === 1 ? 'этот анализ?' : 'эти анализы?') +
      '\n' + names.map(name => '• ' + name).join('\n')
    : 'Подскажите, пожалуйста, можно ли прислать вам список анализов?';
  const details = interests.length ? 'Хочу уточнить ' + list.format(interests) + '.' : '';
  message.textContent = ['Здравствуйте!', request, [details, ...extra].filter(Boolean).join(' ')].filter(Boolean).join('\n\n');
  message.scrollTop = 0;
  feedback.textContent = initialFeedback;
  hint.textContent = initialHint;
  manual = false;
  revision++;
}

options.addEventListener('click', event => {
  const item = event.target.closest('button');
  if (!item) return;
  if (item.hasAttribute('data-custom')) {
    item.remove();
    input.focus({ preventScroll: true });
  } else {
    item.setAttribute('aria-pressed', String(item.getAttribute('aria-pressed') !== 'true'));
  }
  render();
});

function addName() {
  const name = input.value.trim().replace(/\s+/g, ' ');
  if (!name) {
    input.value = '';
    hint.textContent = 'Введите название анализа.';
    input.focus();
    return false;
  }
  let item = Array.from(options.children).find(button =>
    button.textContent.localeCompare(name, 'ru', { sensitivity: 'accent' }) === 0
  );
  if (!item) {
    item = document.createElement('button');
    item.type = 'button';
    item.dataset.custom = '';
    item.textContent = name;
    item.setAttribute('aria-label', 'Убрать из списка — ' + name);
    options.append(item);
  }
  item.setAttribute('aria-pressed', 'true');
  input.value = '';
  render();
  return true;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (addName()) input.focus({ preventScroll: true });
});
topics.addEventListener('change', render);

document.querySelectorAll('[data-question]').forEach(link => {
  link.addEventListener('click', () => {
    const key = link.dataset.question;
    let checkbox = topics.querySelector('[value="' + key + '"]');
    if (!checkbox) {
      const label = document.createElement('label');
      checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.value = key;
      checkbox.dataset.extra = '';
      label.append(checkbox, questions[key][0]);
      topics.append(label);
    }
    checkbox.checked = true;
    render();
    hint.textContent = 'Вопрос добавлен. Чтобы убрать его, снимите отметку «' + questions[key][0] + '».';
  });
});

document.querySelector('#clear').addEventListener('click', () => {
  options.querySelectorAll('[data-custom]').forEach(item => item.remove());
  options.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', 'false'));
  topics.querySelectorAll('[data-extra]').forEach(item => item.parentElement.remove());
  topics.querySelectorAll('input').forEach(item => { item.checked = item.defaultChecked; });
  input.value = '';
  render();
});
render();

function selectMessage() {
  message.focus({ preventScroll: true });
  const selection = window.getSelection();
  const range = document.createRange();
  range.selectNodeContents(message);
  selection.removeAllRanges();
  selection.addRange(range);
}

// Never include the analysis list in a URL. Only leave the page after copying.
async function copyDraft(event) {
  const link = event.currentTarget.closest('a');
  if (link && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
  if (manual && link && !input.value.trim()) return;
  event.preventDefault();
  if (copying) return;
  if (input.value.trim()) addName();
  const version = revision;
  copying = true;
  try {
    try {
      await navigator.clipboard.writeText(message.textContent);
    } catch {
      if (version !== revision) return;
      selectMessage();
      if (!document.execCommand?.('copy')) throw new Error('Clipboard unavailable');
      window.getSelection().removeAllRanges();
    }
    if (version !== revision) return;
    manual = false;
    feedback.textContent = 'Скопировано. Вставьте текст в чат и проверьте его перед отправкой.';
    if (link) {
      const tab = window.open('about:blank', '_blank');
      if (tab) {
        tab.opener = null;
        tab.location.replace(link.href);
      } else {
        manual = true;
        feedback.textContent = 'Текст скопирован. Нажмите на нужный мессенджер ещё раз, чтобы открыть его.';
      }
    }
  } catch {
    if (version !== revision) return;
    manual = true;
    selectMessage();
    feedback.textContent = 'Скопируйте выделенный текст вручную, затем нажмите Telegram или Instagram.';
  } finally {
    copying = false;
  }
}
document.querySelector('#copy-text').addEventListener('click', copyDraft);
document.querySelectorAll('.send a').forEach(link => link.addEventListener('click', copyDraft));
// Header and footer Instagram links open natively; the draft is copied on the way.
document.querySelectorAll('.menu a[href*="instagram.com"], .contact-links a[href*="instagram.com"]').forEach(link => {
  link.addEventListener('click', () => navigator.clipboard?.writeText(message.textContent).catch(() => {}));
});

// Draw once per size, with tighter rows towards the crest of the wave.
const wave = document.querySelector('#wave');
const pen = wave.getContext('2d');
function drawWave() {
  const { width, height } = wave.getBoundingClientRect();
  if (!width || !height) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  wave.width = Math.round(width * scale);
  wave.height = Math.round(height * scale);
  pen.scale(scale, scale);
  const step = width < 560 ? 5 : 7;
  const rows = Math.floor(height / 8);
  const gradient = pen.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, 'rgba(93, 66, 217, 0)');
  gradient.addColorStop(.4, 'rgba(95, 73, 220, .65)');
  gradient.addColorStop(.72, 'rgba(73, 53, 190, .87)');
  gradient.addColorStop(1, 'rgba(111, 76, 228, .65)');
  pen.fillStyle = gradient;
  for (let row = 0; row < rows; row++) {
    const t = row / rows;
    pen.globalAlpha = .95 - .55 * t;
    pen.beginPath();
    for (let x = 0; x <= width; x += step) {
      const u = x / width;
      const y = height * (.83 + .42 * t - .48 * u + .23 * Math.sin(8.3 * u - 2.9 * t - .55));
      const radius = (1.5 - .67 * t) * step / 7;
      pen.moveTo(x + radius, y);
      pen.arc(x, y, radius, 0, 2 * Math.PI);
    }
    pen.fill();
  }
}
if (pen) {
  drawWave();
  if ('ResizeObserver' in window) new ResizeObserver(drawWave).observe(wave);
  else window.addEventListener('resize', drawWave);
}
