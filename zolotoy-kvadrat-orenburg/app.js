'use strict';

// The landscape is drawn once, in layers from the sky to the near bank.
function paintRiver(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;
  const w = 1000;
  const h = 700;
  let seed = 5997;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const between = (lo, hi) => lo + (hi - lo) * random();
  const pick = list => list[Math.floor(random() * list.length)];
  ctx.scale(canvas.width / w, canvas.height / h);

  function wash(y, end, colors) {
    const grad = ctx.createLinearGradient(0, y, 0, end);
    colors.forEach((color, i) => grad.addColorStop(i / (colors.length - 1), color));
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, w, end - y);
  }

  function dab(x, y, rx, ry, color, angle = 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fill();
  }

  function shape(path, color) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(path));
  }

  wash(0, 400, ['#315775', '#6795ae', '#c9c3bd', '#ffce87', '#f99552']);
  const light = ctx.createRadialGradient(577, 301, 15, 577, 301, 336);
  light.addColorStop(0, '#fff4af');
  light.addColorStop(.36, '#ffcc75a8');
  light.addColorStop(1, '#ffad4800');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, w, 410);

  // Broken bands of light along the lower edges of the clouds.
  function cloud(x, y, size, depth, palette) {
    for (let i = 0; i < 240; i++) {
      const t = between(-1, 1);
      const contour = (1 - t * t) * (.73 + .2 * Math.sin(9 * t) + .1 * Math.cos(17 * t));
      const v = random();
      const px = x + t * size;
      const py = y - v * contour * depth + 6 * Math.sin(t * 4);
      dab(px, py, between(7, 54), between(2, 6) + depth * .09, palette[Math.floor(v * palette.length)], -.065);
    }
    for (let i = 0; i < 38; i++) {
      const t = between(-1, 1);
      dab(x + size * t, y + 7 * Math.sin(t * 4) + between(-4, 10), between(8, 52), between(1, 3), '#ffe0a785', -.07);
    }
  }
  const shade = ['#f9bc83', '#dd9280', '#ac7779', '#846479', '#625d76'];
  cloud(90, 128, 357, 150, shade);
  cloud(855, 77, 250, 81, ['#f3b393', '#c98d8a', '#8a6882']);
  cloud(950, 191, 335, 98, shade);
  cloud(169, 244, 294, 62, ['#f8ae68', '#db7961', '#b96758']);
  cloud(520, 209, 114, 19, ['#ffe49b', '#ffc06d']);
  for (let i = 0; i < 210; i++) {
    dab(random() * w, between(254, 341), between(3, 68), between(.6, 3.5), pick(['#e3815540', '#ffe5a672', '#f6935352']), -.02);
  }
  dab(577, 299, 37, 37, '#fff1a5');
  dab(577, 299, 34, 34, '#fffddd');
  shape('M0 296 Q100 297 154 326 T300 313 Q367 301 444 333 L516 327 610 350 Q720 294 854 302 L1000 245V405H0Z', '#be7360');
  shape('M0 270 Q112 273 238 338 Q330 316 455 358 L578 369 Q677 340 706 343 Q812 293 1000 291 V403H0Z', '#8c6671');
  shape('M0 315 Q135 312 231 342 T415 365 L533 371 Q701 363 858 324 L1000 342V402H0Z', '#58516a');

  function thicket(x, y, radius, palette, count) {
    dab(x, y, radius, radius * .73, palette[0]);
    for (let i = 0; i < count; i++) {
      const a = random() * Math.PI * 2;
      const d = Math.sqrt(random()) * radius;
      const dx = Math.cos(a) * d;
      const dy = Math.sin(a) * d * .8;
      const index = Math.floor(Math.min(.99, Math.max(0, .39 - .28 * (dy + dx) / radius + between(-.32, .32))) * palette.length);
      dab(x + dx, y + dy, between(.06, .33) * radius, between(.04, .22) * radius, palette[index], between(-1, 1));
    }
  }
  const amber = ['#3a2a32', '#672e25', '#9d4124', '#cd6327', '#f89934', '#ffcc58'];
  const moss = ['#1b2730', '#2d3430', '#554526', '#756028', '#c49031', '#e4b745'];
  for (let x = 0; x < w; x += 6) {
    thicket(x, 380 - Math.pow(Math.abs(x - 550) / 122, 2) * 2, between(6, 14), ['#51404c', '#61404a', '#a45735', '#cf8642'], 12);
  }

  wash(382, h, ['#f8bf73', '#89a3af', '#457b88', '#28485d', '#172f40']);
  for (let i = 0; i < 2500; i++) {
    const y = between(382, h);
    const t = (y - 380) / 320;
    dab(random() * w, y, between(2, 25) * (1 + t), between(.35, 1.6), pick(['#112d4455', '#92c6cd55', '#ffe5bd61', '#4c657455']), -.01);
  }
  for (let i = 0; i < 800; i++) {
    const t = random();
    const x = 577 + (random() + random() - 1) * (52 + 206 * t);
    dab(x, 382 + t * 230, between(1, 17 + t * 10), between(.4, 2.3), pick(['#ffa7439e', '#fff1b5ce', '#ffdd7085', '#ffa345a6']));
  }

  shape('M0 359 Q175 360 407 394 L547 401 472 407 0 444Z', '#4e3031');
  shape('M1000 343 Q810 375 685 393 Q539 410 376 433 L601 437 1000 520Z', '#593b27');
  for (let x = 400; x < 1010; x += 7) {
    const t = (x - 400) / 610;
    thicket(x, 431 - 69 * t, 3 + between(8, 39) * t, pick([amber, moss]), 35);
  }
  shape('M1000 435 L809 404 605 423 403 436 685 451 Q846 458 684 490 L532 509 729 479 1000 492Z', '#ca782d');
  shape('M0 375 Q135 398 447 438 Q653 469 512 480 Q390 491 267 550 L0 619Z', '#413729');
  shape('M0 402 Q256 427 500 459 L335 457 522 477 Q248 500 209 540 L0 580Z', '#b67428');
  for (let i = 0; i < 130; i++) {
    const t = random();
    thicket(493 * t, 397 + t * 65 + between(-6, 6), (1 - t) * between(12, 50) + 5, pick([amber, moss]), 40);
  }
  for (let i = 0; i < 100; i++) {
    dab(400 + random() * 220, 478 + random() * 10, between(3, 23), .85, '#f3c1798c', -.046);
  }

  // Narrow sunlit crowns and overlapping masses of foliage on the near shore.
  function poplar(x, y, height, breadth, palette, lean) {
    ctx.fillStyle = '#2e2220';
    ctx.fillRect(x - 3, y - height * .78, 6, height * .78);
    for (let i = 0; i < 75; i++) {
      const t = 1 - i / 83;
      const r = breadth * (Math.sin(Math.PI * t) ** .55);
      thicket(x + lean * t + between(-.56, .56) * r, y - t * height, r * between(.32, .83), palette, 22);
    }
    dab(x, y - height * .29, height * .29, 2, '#2b2020a1', 1.57);
  }
  poplar(899, 510, 333, 44, moss, 12);
  poplar(807, 510, 292, 33, amber, -7);
  poplar(857, 500, 366, 38, moss, -11);
  poplar(754, 504, 188, 21, moss, -12);
  shape('M1010 421 Q731 497 674 552 Q537 599 228 710H1010Z', '#392c21');
  for (let x = 465; x < 1060; x += 9) {
    const t = (x - 465) / 595;
    thicket(x, 652 - 187 * t, between(13, 83) * (.5 + t), pick([amber, moss]), 85);
  }
  shape('M0 461 Q164 538 258 586 L554 700H0Z', '#242927');
  for (let i = 0; i < 58; i++) {
    const x = between(-20, 503);
    thicket(x, 522 + .46 * x, between(21, 76), pick([amber, moss]), 55);
  }
  for (let i = 0; i < 2100; i++) {
    const x = random() * w;
    const y = 653 + random() * 145 - Math.abs(x - 440) * .22;
    dab(x, y, between(1, 3.6), between(2, 20), pick(['#121b22', '#272317', '#453323', '#6e4b22', '#a96123']), between(-.65, .8));
    if (random() < .19) dab(x, y - 12, between(1, 5), between(1, 4), pick(['#fdb54b', '#d96022', '#ffdb85']));
  }

  // Displace the edges slightly and add the tooth of a painted surface.
  const { width, height } = canvas;
  const pixels = ctx.getImageData(0, 0, width, height);
  const src = pixels.data.slice();
  for (let y = 0; y < height; y++) {
    const ripple = Math.sin(y * .47) + Math.sin(y * .19);
    for (let x = 0; x < width; x++) {
      const sx = Math.min(width - 1, Math.max(0, Math.round(x + ripple + between(-1, 1))));
      const sy = Math.min(height - 1, Math.max(0, Math.round(y + Math.sin(x * .26) + between(-1, 1))));
      const grain = between(-12, 12) + ((x + y) % 3 - 1) * 4;
      for (let c = 0; c < 3; c++) {
        pixels.data[4 * (y * width + x) + c] = src[4 * (sy * width + sx) + c] + grain;
      }
    }
  }
  ctx.putImageData(pixels, 0, 0);
}

const menu = document.querySelector('#menu');
const toggle = document.querySelector('.menu-button');
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('visible', open);
}

toggle.addEventListener('click', () => setMenu(!menu.classList.contains('visible')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('visible')) {
    setMenu(false);
    toggle.focus();
  }
});

const rim = document.querySelector('.rim');
const samples = document.querySelectorAll('.choices button');
samples.forEach(sample => {
  sample.addEventListener('click', () => {
    rim.dataset.tone = sample.dataset.tone;
    samples.forEach(item => item.setAttribute('aria-pressed', String(item === sample)));
  });
});

const landscape = document.querySelector('#river');
const proof = document.querySelector('#proof');
const file = document.querySelector('#file');
const photo = document.querySelector('#photo');
const picture = document.querySelector('.picture');
const upload = document.querySelector('.upload');
const label = upload.querySelector('span');
const statusLine = document.querySelector('#status');

function fitFrame(aspect) {
  const vertical = aspect < 1;
  const aperture = vertical ? .74 / .82 : .82 / .74;
  const ratio = aspect / (aperture * 1000 / 780);
  picture.classList.toggle('vertical', vertical);
  rim.querySelector('use').setAttribute('href', vertical ? '#vertical' : '#frame');
  picture.style.width = Math.min(1, ratio) * 100 + '%';
  picture.style.height = Math.min(1, 1 / ratio) * 100 + '%';
}

upload.addEventListener('click', () => {
  if (photo.hidden) {
    file.click();
    return;
  }
  photo.hidden = true;
  photo.removeAttribute('src');
  landscape.hidden = false;
  fitFrame(820 / (780 * .74));
  label.textContent = 'Своё фото';
  statusLine.textContent = '';
});

file.addEventListener('change', () => {
  const source = file.files[0];
  if (!source) return;
  file.value = '';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(source.type)) {
    statusLine.textContent = 'Выберите фото в формате JPG, PNG или WebP.';
    return;
  }
  const url = URL.createObjectURL(source);
  upload.disabled = true;
  const release = () => {
    URL.revokeObjectURL(url);
    upload.disabled = false;
  };
  photo.onload = () => {
    release();
    fitFrame(photo.naturalWidth / photo.naturalHeight);
    landscape.hidden = true;
    photo.hidden = false;
    label.textContent = 'К пейзажу';
    statusLine.textContent = 'Фото видно только на вашем устройстве.';
  };
  photo.onerror = () => {
    release();
    statusLine.textContent = 'Не удалось открыть фото. Выберите другое.';
  };
  photo.src = url;
});

paintRiver(landscape);
const paper = proof.getContext('2d');
if (paper) paper.drawImage(landscape, 0, 0, proof.width, proof.height);
