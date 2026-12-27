(() => {
  'use strict';

  const menuBtn = document.querySelector('.menu');
  const nav = document.getElementById('navigation');
  if (menuBtn && nav) {
    const closeMenu = () => {
      menuBtn.setAttribute('aria-expanded', 'false');
      nav.classList.remove('open');
    };
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
    });
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  // Hero carousel
  const slides = Array.from(document.querySelectorAll('.hero .slide'));
  const slideIndexEl = document.getElementById('slide-index');
  let activeSlide = 0;
  const setSlide = (idx) => {
    if (!slides.length) return;
    activeSlide = (idx + slides.length) % slides.length;
    slides.forEach((s, i) => { s.hidden = i !== activeSlide; });
    if (slideIndexEl) slideIndexEl.textContent = String(activeSlide + 1).padStart(2, '0');
  };
  document.querySelectorAll('.controls [data-step]').forEach((btn) => {
    btn.addEventListener('click', () => setSlide(activeSlide + Number(btn.dataset.step || 1)));
  });
  const hero = document.querySelector('.hero');
  if (hero) {
    let startX = null;
    hero.addEventListener('pointerdown', (e) => { startX = e.clientX; });
    hero.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) setSlide(activeSlide + (dx < 0 ? 1 : -1));
    });
  }

  // Interactive moodboard samples
  const spots = Array.from(document.querySelectorAll('.spot[data-sample]'));
  const articles = Array.from(document.querySelectorAll('.notes article[id]'));
  const sampleOrder = spots.map((s) => s.dataset.sample);
  let activeSample = sampleOrder[0] || 'stone';
  const setSample = (key) => {
    activeSample = key;
    spots.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.sample === key)));
    articles.forEach((art) => { art.hidden = art.id !== key; });
  };
  spots.forEach((btn) => {
    btn.addEventListener('click', () => setSample(btn.dataset.sample));
  });
  const advanceBtn = document.querySelector('.advance');
  if (advanceBtn && sampleOrder.length) {
    advanceBtn.addEventListener('click', () => {
      const next = (sampleOrder.indexOf(activeSample) + 1) % sampleOrder.length;
      setSample(sampleOrder[next]);
    });
  }

  // Inquiry builder
  const goalTexts = {
    start: 'Хочу освоить дизайн интерьера с нуля.',
    career: 'Хочу обучиться дизайну интерьера для перехода в профессию.',
    home: 'Хочу пройти обучение дизайну интерьера для своего ремонта.',
    skills: 'Хочу повысить навыки в дизайне интерьера.',
  };
  const formatTexts = {
    local: 'Мне удобнее заниматься очно — подскажите, доступна ли такая группа и какая программа подойдёт?',
    online: 'Мне удобнее заниматься онлайн — подскажите, доступен ли такой формат и какая программа подойдёт?',
    discuss: 'Подскажите, какая программа мне подойдёт и какие есть форматы обучения?',
  };

  const previewEl = document.getElementById('preview');
  const statusEl = document.querySelector('.status');
  const messengerLinks = Array.from(document.querySelectorAll('.send a[data-messenger]'));
  const baseUrls = new Map(messengerLinks.map((a) => [a, a.getAttribute('href').split('?')[0]]));

  const buildMessage = () => {
    const goal = document.querySelector('input[name="goal"]:checked')?.value || 'start';
    const format = document.querySelector('input[name="format"]:checked')?.value || 'discuss';
    return `Здравствуйте! ${goalTexts[goal] || goalTexts.start} ${formatTexts[format] || formatTexts.discuss}`;
  };

  const updateInquiry = () => {
    const text = buildMessage();
    if (previewEl) previewEl.textContent = text;
    const encoded = encodeURIComponent(text);
    messengerLinks.forEach((a) => {
      const base = baseUrls.get(a);
      if (base && (base.startsWith('https://t.me/') || base.startsWith('https://wa.me/'))) {
        a.setAttribute('href', `${base}?text=${encoded}`);
      }
    });
  };

  document.querySelectorAll('input[name="goal"], input[name="format"]').forEach((inp) => {
    inp.addEventListener('change', updateInquiry);
  });
  updateInquiry();

  const copyBtn = document.querySelector('.copy');
  if (copyBtn && previewEl) {
    copyBtn.addEventListener('click', async () => {
      const text = previewEl.textContent.trim();
      const setStatus = (msg) => { if (statusEl) statusEl.textContent = msg; };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          setStatus('Текст заявки скопирован — вставьте его в чат.');
          return;
        }
      } catch (_) {}
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setStatus('Текст заявки скопирован — вставьте его в чат.');
      } catch (_) {
        setStatus('Выделите текст выше и скопируйте вручную.');
      }
    });
  }
})();
