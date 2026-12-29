(() => {
  'use strict';

  const cover = document.querySelector('.cover');
  const ribs = document.getElementById('ribs');
  const rafters = document.getElementById('rafters');
  const weather = document.querySelector('.weather');
  const buttons = weather.querySelectorAll('button');

  // Interpolate between the ridge and eaves in the poster's coordinate system.
  function point(t, down, lift = 0) {
    const scale = 0.665 + 0.335 * t;
    const x = 415 + 695 * t - down * (230 + 116 * t);
    const y = 588 - 327 * t + down * (296 + 149 * t) - lift * scale;
    return [x.toFixed(2), y.toFixed(2)];
  }

  function shape(parent, tag, attributes) {
    const element = document.createElementNS(parent.namespaceURI, tag);
    for (const key of Object.keys(attributes)) {
      element.setAttribute(key, attributes[key]);
    }
    parent.appendChild(element);
  }

  function fold(start, end, left, right, fill) {
    shape(ribs, 'polygon', {
      points: [point(start, 0, left), point(end, 0, right),
        point(end, 1, right), point(start, 1, left)].join(' '),
      fill
    });
  }

  const count = 21;
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const step = 1 / count;
    const height = i % 4 === 0 ? 10 : 8;
    fold(t, t + step * 0.12, 0, height, '#ff7637');
    fold(t + step * 0.12, t + step * 0.16, height, height, '#ffb76a');
    fold(t + step * 0.16, t + step * 0.36, height, 0, '#a61c13');
    fold(t + step * 0.36, t + step * 0.55, 0, 0, '#7b141242');
    fold(t + step * 0.74, t + step * 0.78, 0, 1.4, '#ff6b34');
    fold(t + step * 0.78, t + step * 0.82, 1.4, 0, '#be2314');

    for (const down of [0.36, 0.67, 0.967]) {
      const [cx, cy] = point(t + step * 0.6, down);
      shape(ribs, 'circle', { cx, cy, r: 1.1 + t, fill: '#8e2019' });
      shape(ribs, 'circle', { cx, cy: cy - 1, r: 0.7 + t * 0.5, fill: '#ffae65' });
    }

    if (i % 2 === 0) {
      const [x, y] = point(t, 1);
      shape(rafters, 'path', {
        transform: `translate(${x} ${y})`,
        d: 'M0 23l18-5 85 23v23L87 70 0 46Z',
        fill: '#4d2220'
      });
      shape(rafters, 'path', {
        transform: `translate(${x} ${y})`,
        d: 'M0 36l87 23v11L0 46Z',
        fill: '#ba592f'
      });
    }
  }

  weather.hidden = false;
  buttons.forEach(button => {
    button.addEventListener('click', () => {
      cover.classList.toggle('rain', button.dataset.sky === 'rain');
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    });
  });
})();
