(() => {
  'use strict';

  const one = selector => document.querySelector(selector);
  const modes = Array.from(document.querySelectorAll('.modes button'));
  const tasks = Array.from(document.querySelectorAll('.tasks button'));
  const kelvin = one('#kelvin');
  const dimmer = one('#dimmer');
  const power = one('.power');
  const draft = one('#draft');
  const feedback = one('#feedback');
  const hint = feedback.textContent;
  const wa = one('#wa');
  const address = wa.href;
  let task = tasks[0];
  let on = true;
  let revision = 0;

  // A display palette for the illustration, independent of the store's inventory.
  const spectrum = [
    [2700, 255, 134, 65], [3000, 255, 166, 103], [4000, 255, 211, 173],
    [4800, 252, 239, 229], [5500, 200, 225, 255], [6500, 139, 188, 255]
  ];

  function tint(k) {
    const i = spectrum.findIndex(stop => k <= stop[0]);
    const b = spectrum[i];
    const a = spectrum[Math.max(0, i - 1)];
    const t = i ? (k - a[0]) / (b[0] - a[0]) : 0;
    return [1, 2, 3].map(c => Math.round(a[c] + (b[c] - a[c]) * t));
  }

  const canvas = one('canvas');
  const ctx = canvas.getContext('2d');
  const lamps = [
    { x: 139, y: 269, rx: 76, ry: 111, round: 2.9, ribs: 40, neck: 22 },
    { x: 687, y: 266, rx: 105, ry: 92, round: 2, ribs: 48, neck: 24 },
    { x: 400, y: 438, rx: 201, ry: 141, round: 2.35, ribs: 76, neck: 36 }
  ];
  const clamp = x => Math.max(0, Math.min(1, x));
  const bell = x => Math.exp(-x * x);
  // Roll off highlights gradually so the flutes stay visible at full power.
  const exposure = Uint8ClampedArray.from({ length: 1024 }, (_, value) =>
    value < 185 ? value : 255 - 70 * Math.exp((185 - value) / 70));

  // Precompute the ribbed glass in object space. Moving a slider then only
  // changes the light passing through it, without recalculating the normals.
  function buildGlass({ rx, ry, round, ribs }) {
    const layer = document.createElement('canvas');
    const w = layer.width = rx * 4;
    const h = layer.height = ry * 4;
    const surface = layer.getContext('2d');
    const pixels = surface.createImageData(w, h);
    const shine = new Uint8Array(w * h);
    const light = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) {
      const y = (2 * j + 1) / h - 1;
      const radius = Math.pow(1 - Math.pow(Math.abs(y), round), 1 / round);
      const crown = bell((y + .96) / .13);
      for (let i = 0; i < w; i++) {
        const x = (2 * i + 1) / w - 1;
        const u = x / radius;
        if (Math.abs(u) >= 1) continue;

        const p = j * w + i;
        const edge = (1 - Math.abs(u)) * radius * rx;
        const angle = Math.asin(u);
        const phase = angle * ribs;
        const ridge = .5 + .5 * Math.cos(phase);
        const glare = Math.pow(.5 + .5 * Math.sin(phase + angle), 10);
        const normal = Math.sqrt(1 - u * u) * radius;
        const rim = Math.pow(1 - normal, 2);
        const grain = 5 * Math.random();
        const reflection = bell((u + .67) / .23) * bell((y + .36) / .58)
          + .58 * bell((u - .8) / .13) * bell((y + .14) / .7);
        shine[p] = Math.min(245, 6 + grain + 13 * ridge + 48 * rim
          + 110 * bell((edge - 1.7) / 1.05) + (37 + 142 * reflection) * glare
          + 39 * reflection + 45 * bell((y - .94) / .018) * normal);

        // A diffused source behind the shade, refracted by each flute.
        const dx = (x + .026 * Math.sin(phase)) * rx / ry;
        const dy = y - .08;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const bulb = 1.55 * bell(dist / .47) + .68 * bell(dist / .98);
        const scatter = (.21 + .31 * normal + bulb) * (1 - .83 * crown);
        light[p] = Math.min(255, 86 * (scatter * (.54 + .58 * ridge + .49 * glare)
          + rim * (.17 + .5 * ridge) + .18 * bell((y - .88) / .045)));
        pixels.data[p * 4 + 3] = 255 * clamp(edge * 2) * (.88 + .12 * normal);
      }
    }
    return (rgb, strength) => {
      const data = pixels.data;
      const [r, g, b] = rgb.map(v => v * strength / 86);
      for (let p = 0, i = 0; p < light.length; p++, i += 4) {
        if (!data[i + 3]) continue;
        const s = shine[p];
        const l = light[p];
        data[i] = exposure[Math.round(s + 19 + r * l)];
        data[i + 1] = exposure[Math.round(s * .88 + 8 + g * l)];
        data[i + 2] = exposure[Math.round(s * .89 + 17 + b * l)];
      }
      surface.putImageData(pixels, 0, 0);
      return layer;
    };
  }

  function glow(x, y, radius, rgb, opacity) {
    const haze = ctx.createRadialGradient(x, y, 0, x, y, radius);
    for (const [offset, alpha] of [[0, 1], [.32, .52], [.64, .13], [1, 0]]) {
      haze.addColorStop(offset, 'rgba(' + rgb + ',' + alpha * opacity + ')');
    }
    ctx.fillStyle = haze;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function suspension({ x, y, ry, neck }) {
    const top = y - ry;
    const unit = neck / 32;
    ctx.fillStyle = '#110b14';
    ctx.fillRect(x - 1.9, -900, 3.8, top + 900);
    ctx.fillStyle = '#ffdabc66';
    ctx.fillRect(x - 1.8, -900, .85, top + 900);
    ctx.save();
    ctx.translate(x, top);
    ctx.scale(unit, unit);
    function metal(width, start, height) {
      const grad = ctx.createLinearGradient(-width, 0, width, 0);
      const brass = ['#20111c', '#875840', '#ffdbb3', '#996348', '#523024', '#27161d', '#24131a', '#885340', '#ffbd87'];
      brass.forEach((c, i) => grad.addColorStop(i / (brass.length - 1), c));
      ctx.fillStyle = grad;
      ctx.fillRect(-width, start, width * 2, height);
      ctx.fillStyle = '#ffddbf99';
      ctx.fillRect(-width, start, width * 2, 1.25);
      ctx.fillStyle = '#1309169c';
      ctx.fillRect(-width, start + height - 2, width * 2, 2);
    }
    metal(6, -62, 18);
    metal(16, -45, 39);
    metal(18, -12, 6);
    metal(32, -6, 12);
    metal(35, 4, 4);
    ctx.restore();
  }

  let frame = 0;
  let color;
  let strength;
  function paint() {
    frame = 0;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(w * ratio);
    const height = Math.round(h * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const scale = Math.min(width / (820 * 1.4), height / 650);
    ctx.setTransform(scale, 0, 0, scale, width / 2 - 410 * scale, (height - 660 * scale) * .54);
    if (on) {
      ctx.globalCompositeOperation = 'screen';
      lamps.forEach(({ x, y, rx, ry }) => {
        glow(x, y, Math.max(rx, ry) * 2.64, color, .64 * strength);
      });
      ctx.globalCompositeOperation = 'source-over';
    }
    for (const lamp of lamps) {
      const { x, y, rx, ry } = lamp;
      if (!lamp.glass) lamp.glass = buildGlass(lamp);
      ctx.drawImage(lamp.glass(color, strength), x - rx, y - ry, rx * 2, ry * 2);
      suspension(lamp);
      if (on) {
        ctx.globalCompositeOperation = 'screen';
        glow(x, y + 8, ry * 1.48, color, strength * .54);
        ctx.globalCompositeOperation = 'source-over';
      }
    }
  }

  function refresh() {
    const k = Number(kelvin.value);
    const level = Number(dimmer.value);
    color = tint(k);
    strength = on ? Math.pow(level / 100, .72) : 0;
    if (ctx && !frame) frame = requestAnimationFrame(paint);
    const root = document.documentElement.style;
    root.setProperty('--light', color.join(','));
    root.setProperty('--intensity', strength);
    dimmer.style.setProperty('--level', ((level - 5) / 95 * 100) + '%');
    one('#temperature').textContent = k + ' К';
    one('#brightness').textContent = level + ' %';
    kelvin.setAttribute('aria-valuetext', k + ' К');
    dimmer.setAttribute('aria-valuetext', level + ' %');
    power.setAttribute('aria-pressed', String(on));
    power.title = on ? 'Погасить свет' : 'Включить свет';
    modes.forEach(button => {
      const matches = button.dataset.k === kelvin.value && button.dataset.level === dimmer.value;
      button.setAttribute('aria-pressed', String(on && matches));
    });
    tasks.forEach(button => button.setAttribute('aria-pressed', String(button === task)));
    one('#summary').textContent = k + ' К · ' + level + ' %';
    const tone = k < 3500 ? 'тёплый' : k <= 4800 ? 'нейтральный' : 'прохладный';
    draft.textContent = 'Здравствуйте! Ищу ' + task.dataset.need + '. Мне понравился ' + tone +
      ' свет около ' + k + ' К, яркость в примере ' + level + ' %. Какие варианты есть в «Люкс»?';
    wa.href = address + '?text=' + encodeURIComponent(draft.textContent);
    revision++;
    feedback.textContent = hint;
  }

  modes.forEach(button => button.addEventListener('click', () => {
    kelvin.value = button.dataset.k;
    dimmer.value = button.dataset.level;
    on = true;
    refresh();
  }));
  [kelvin, dimmer].forEach(control => control.addEventListener('input', () => {
    on = true;
    refresh();
  }));
  power.addEventListener('click', () => {
    on = !on;
    refresh();
  });
  tasks.forEach(button => button.addEventListener('click', () => {
    task = button;
    refresh();
  }));

  // Keep the channel link intact, even when clipboard access is unavailable.
  one('.channel').addEventListener('click', () => {
    const atClick = revision;
    function copied() {
      if (revision === atClick) feedback.textContent = 'Текст скопирован. В Telegram откроется канал магазина.';
    }
    function selectText() {
      if (revision !== atClick) return;
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(draft);
      selection.removeAllRanges();
      selection.addRange(range);
      try {
        if (document.execCommand('copy')) {
          selection.removeAllRanges();
          copied();
          return;
        }
      } catch {
        // Leave the text selected for manual copying.
      }
      feedback.textContent = 'Скопируйте выделенный текст вручную.';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(draft.textContent).then(copied, selectText);
    } else {
      selectText();
    }
  });

  window.addEventListener('resize', () => {
    if (ctx && !frame) frame = requestAnimationFrame(paint);
  });
  refresh();
})();
