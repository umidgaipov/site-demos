(() => {
  'use strict';

  const JOBS = [
    { key: 'protect', num: '01', label: 'Защитная оклейка', x: '24%', y: '62%' },
    { key: 'accessories', num: '02', label: 'Автоаксессуары и дооснащение', x: '75%', y: '56%' },
    { key: 'trim', num: '03', label: 'Антихром', x: '56%', y: '37%' },
    { key: 'finish', num: '04', label: 'Полировка и защитные покрытия', x: '45%', y: '31%' },
    { key: 'quiet', num: '05', label: 'Шумоизоляция', x: '51%', y: '57%' },
    { key: 'style', num: '06', label: 'Тюнинг и стайлинг', x: '33%', y: '73%' },
  ];

  // Mobile menu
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
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  }

  // Hero gallery
  const shots = Array.from(document.querySelectorAll('#gallery .shot'));
  const frameEl = document.getElementById('frame');
  const frameTextEl = document.getElementById('frame-text');
  const counterEl = document.querySelector('.counter');
  let activeShot = 0;

  const setShot = (idx) => {
    if (!shots.length) return;
    activeShot = (idx + shots.length) % shots.length;
    shots.forEach((img, i) => {
      const current = i === activeShot;
      img.classList.toggle('current', current);
      img.setAttribute('aria-hidden', String(!current));
    });
    if (frameEl) frameEl.textContent = String(activeShot + 1).padStart(2, '0');
    if (counterEl) counterEl.classList.toggle('end', activeShot === shots.length - 1);
    if (frameTextEl) frameTextEl.textContent = `Кадр ${activeShot + 1} из ${shots.length}`;
  };

  document.querySelectorAll('.controls [data-step]').forEach((btn) => {
    btn.addEventListener('click', () => setShot(activeShot + Number(btn.dataset.step || 1)));
  });

  const gallery = document.getElementById('gallery');
  if (gallery) {
    let sx = null;
    gallery.addEventListener('pointerdown', (e) => { sx = e.clientX; });
    gallery.addEventListener('pointerup', (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx;
      sx = null;
      if (Math.abs(dx) > 40) setShot(activeShot + (dx < 0 ? 1 : -1));
    });
  }

  // Configurator points & options
  const pointsHost = document.getElementById('points');
  const optionButtons = Array.from(document.querySelectorAll('.options button[data-job]'));
  const countEl = document.getElementById('count');
  const clearBtn = document.getElementById('clear');
  const modelEl = document.getElementById('model');
  const noteEl = document.getElementById('note');
  const previewEl = document.getElementById('preview');
  const noticeEl = document.querySelector('.notice');
  const tgLinks = Array.from(document.querySelectorAll('a[data-messenger="telegram"]'));
  const waLinks = Array.from(document.querySelectorAll('a[data-messenger="whatsapp"]'));
  const igLinks = Array.from(document.querySelectorAll('a[data-messenger="instagram"]'));
  const tgBase = new Map(tgLinks.map((a) => [a, a.getAttribute('href').split('?')[0]]));
  const waBase = new Map(waLinks.map((a) => [a, a.getAttribute('href').split('?')[0]]));

  const selected = new Set();
  const pointButtons = new Map();

  if (pointsHost) {
    JOBS.forEach((job) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'point';
      btn.dataset.job = job.key;
      btn.dataset.number = job.num;
      btn.style.setProperty('--x', job.x);
      btn.style.setProperty('--y', job.y);
      btn.setAttribute('aria-label', job.label);
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => toggleJob(job.key));
      pointsHost.appendChild(btn);
      pointButtons.set(job.key, btn);
    });
  }

  let noticeTimer = null;
  const showNotice = (msg) => {
    if (!noticeEl) return;
    noticeEl.textContent = msg;
    noticeEl.classList.add('visible');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => noticeEl.classList.remove('visible'), 3600);
  };

  const buildRequestText = () => {
    const chosen = JOBS.filter((j) => selected.has(j.key)).map((j) => j.label.toLowerCase());
    const model = modelEl ? modelEl.value.trim() : '';
    const note = noteEl ? noteEl.value.trim() : '';
    const lines = ['Здравствуйте! Интересует расчёт проекта в Autobotworkshop (Ташкент).'];
    if (chosen.length) {
      lines.push(`Работы: ${chosen.join(', ')}.`);
    } else {
      lines.push('Работы: нужна консультация по тюнингу и автоаксессуарам.');
    }
    if (model) lines.push(`Автомобиль: ${model}.`);
    if (note) lines.push(`Пожелания: ${note}`);
    return lines.join('\n');
  };

  const renderState = () => {
    optionButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(selected.has(btn.dataset.job)));
    });
    pointButtons.forEach((btn, key) => {
      btn.setAttribute('aria-pressed', String(selected.has(key)));
    });
    if (countEl) countEl.textContent = `Выбрано работ — ${selected.size}`;
    if (clearBtn) clearBtn.disabled = selected.size === 0;

    const text = buildRequestText();
    if (previewEl) previewEl.value = text;
    const encoded = encodeURIComponent(text);
    tgLinks.forEach((a) => {
      const base = tgBase.get(a);
      if (base && base.startsWith('https://t.me/')) {
        a.setAttribute('href', `${base}?text=${encoded}`);
      }
    });
    waLinks.forEach((a) => {
      const base = waBase.get(a);
      if (base && base.startsWith('https://wa.me/')) {
        a.setAttribute('href', `${base}?text=${encoded}`);
      }
    });
  };

  const toggleJob = (key, forceAdd = false) => {
    if (forceAdd) {
      selected.add(key);
    } else if (selected.has(key)) {
      selected.delete(key);
    } else {
      selected.add(key);
    }
    renderState();
  };

  optionButtons.forEach((btn) => {
    btn.addEventListener('click', () => toggleJob(btn.dataset.job));
  });

  document.querySelectorAll('[data-add]').forEach((link) => {
    link.addEventListener('click', () => {
      toggleJob(link.dataset.add, true);
      showNotice('Добавлено в проект');
    });
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      selected.clear();
      renderState();
    });
  }

  if (modelEl) modelEl.addEventListener('input', renderState);
  if (noteEl) noteEl.addEventListener('input', renderState);

  const copyText = async (text) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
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
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  };

  const copyBtn = document.getElementById('copy-request');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const ok = await copyText(previewEl ? previewEl.value : buildRequestText());
      showNotice(ok ? 'Заявка скопирована в буфер обмена' : 'Выделите текст заявки выше и скопируйте вручную');
    });
  }

  igLinks.forEach((a) => {
    a.addEventListener('click', async () => {
      const ok = await copyText(previewEl ? previewEl.value : buildRequestText());
      showNotice(ok ? 'Заявка скопирована. Вставьте её в директ @autobotworkshop' : 'Скопируйте заявку и отправьте в директ @autobotworkshop');
    });
  });

  renderState();
})();
