'use strict';

const model = document.querySelector('#model');
const viewButton = document.querySelector('#change-view');
const choices = document.querySelector('#choices');
const summary = document.querySelector('#summary');
let topView = false;

const materials = `
  <defs>
    <linearGradient id="ash" x2=".8" y2=".68">
      <stop stop-color="#ffffea"/><stop offset=".33" stop-color="#ffe4b1"/>
      <stop offset=".8" stop-color="#ecb270"/><stop offset="1" stop-color="#ffdda3"/>
    </linearGradient>
    <linearGradient id="nose" x2="1" y2="1">
      <stop stop-color="#e7a763"/><stop offset=".52" stop-color="#b56832"/><stop offset="1" stop-color="#dc8946"/>
    </linearGradient>
    <linearGradient id="endgrain">
      <stop stop-color="#89502c"/><stop offset="1" stop-color="#63301d"/>
    </linearGradient>
    <linearGradient id="metal">
      <stop stop-color="#524a41"/><stop offset=".24" stop-color="#272529"/><stop offset="1" stop-color="#111319"/>
    </linearGradient>
    <linearGradient id="glaze" x1="0" x2="1" y1=".5" y2=".8">
      <stop stop-color="#e0ffff" stop-opacity=".65"/><stop offset=".33" stop-color="#9de5f1" stop-opacity=".27"/>
      <stop offset=".72" stop-color="#edfaff" stop-opacity=".5"/><stop offset="1" stop-color="#9ac7d7" stop-opacity=".35"/>
    </linearGradient>
    <filter id="blur" x="-80%" width="260%" y="-80%" height="260%"><feGaussianBlur stdDeviation="12"/></filter>
    <filter id="soft" x="-50%" width="200%" y="-50%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
    ${[24,-21.25,90,0].map((angle,i) => `
      <pattern id="rings${i}" width="254" height="32" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})">
        <path fill="none" stroke="#86401c" stroke-width=".65" opacity=".48" d="M0 2Q46 1 95 4T188 3L254 2M0 5Q61 4 104 7T200 5H254M0 10Q58 12 90 10T167 9T254 10M0 13Q42 16 90 13T168 13L254 13M0 18C40 19 135 12 160 17S213 19 254 18M0 21Q92 18 166 21T254 21M0 28Q80 27 135 29T254 28M0 30H254"/>
        <path fill="none" stroke="#fff3d9" opacity=".67" d="M0 7Q92 10 130 8T254 7M0 25Q72 23 134 25T254 25"/>
        <ellipse cx="126" cy="17" rx="14" ry="1.1" fill="#8e502d" opacity=".4"/>
      </pattern>`).join('')}
  </defs>`;

const points = list => list.map(([x,y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
const polygon = (list, fill, attrs = '') => `<polygon points="${points(list)}" fill="${fill}" ${attrs}/>`;
const line = (list, color, size, attrs = '') => `<polyline points="${points(list)}" fill="none" stroke="${color}" stroke-width="${size}" ${attrs}/>`;
const move = ([x,y], dx, dy) => [x + dx, y + dy];
const value = name => choices.querySelector(`input[name="${name}"]:checked`).value;

// Both projections use the same flights. Units are tread depths (x, z) and riser heights (h).
function build(corner, rail) {
  const origin = corner ? [260, 407] : [61, 536];
  const w = 5.4;
  const project = (x, z, h) => {
    if (topView) return corner ? [342 + 48*x, 68 + 48*z] : [62 + 52*x, 187 + 52*z];
    const y = corner ? 14.5*z - 13*x - 19.5*h : 16*z - 14*x - 20*h;
    return move(origin, 36*(x + z), y);
  };
  // Each flight has a local ascending axis s and a transverse axis t.
  const upper = (s,t,h) => project(s, t, h + (corner ? 6 : 0));
  const lower = (s,t,h) => project(t - w, w + 5 - s, h);
  const count = corner ? 7 : 13;

  function tread(p, from, to, h, turn = false) {
    const a = p(from,0,h), b = p(from,w,h), c = p(to,w,h), d = p(to,0,h);
    const top = [a,b,c,d];
    const front = [a,b,move(b,0,8),move(a,0,8)];
    // The visible side changes from the right edge to the left after the turn.
    const [near, far] = turn ? [a,d] : [b,c];
    const end = [near,far,move(far,0,8),move(near,0,8)];
    const grain = `url(#rings${(topView ? 2 : 0) + Number(turn)})`;
    let faces = '';
    if (!topView) {
      faces = polygon(front, 'url(#nose)') + polygon(front, grain, 'opacity=".6"')
        + polygon(end, 'url(#endgrain)')
        + line((turn ? [b,a,d] : [a,b,c]).map(pt => move(pt,0,8)), '#60311f', .9);
    }
    faces += polygon(top, 'url(#ash)') + polygon(top, grain, 'opacity=".54"')
      + line(turn ? [b,a,d] : [a,b,c], '#fff4d4', 1.45) + line([d,c], '#a85c31', topView ? 2 : .75);
    if (to - from > 2) {
      for (let i = 1; i <= 5; i++) {
        faces += line([p(from+i,0,h),p(from+i,w,h)], '#8b492647', .9);
      }
    } else if (!topView && rail === 'posts') {
      for (const k of [.24,.73]) {
        faces += polygon([p(from+k,w-.2,h),p(from+k+.08,w-.2,h),
          p(from+k+.24,0,h),p(from+k+.17,0,h)], '#8e43112e');
      }
    }
    return faces;
  }

  function beam(p, n, t) {
    const edge = [p(.04,t,0)];
    for (let i = 0; i < n; i++) {
      edge.push(p(i+.13,t,i+.6), p(i+1,t,i+.6));
    }
    edge.push(p(n,t,n-1.7),p(1.48,t,0));
    const back = edge.map(pt => move(pt, p === lower ? 9 : -9, -4));
    return polygon(back, '#141518')
      + polygon([edge[0],edge[1],back[1],back[0]], '#645046')
      + polygon(edge, 'url(#metal)') + line(edge.slice(-2), '#151319', 2);
  }

  function flight(p, n, turn) {
    let parts = topView ? '' : beam(p,n,turn ? w-.62 : .62) + beam(p,n,turn ? .35 : w-.35);
    for (let i = n-1; i >= 0; i--) parts += tread(p,i,i+1,i+1,turn);
    return parts;
  }

  function railing(p, n, turn) {
    if (rail === 'none') return '';
    const t = w-.2;
    const start = p(0,t,5.8), finish = p(n,t,n+5.8);
    let parts = '';
    if (topView) {
      parts = line([start,finish], rail === 'glass' ? '#688e99' : '#3a2720', 7);
      if (rail === 'posts') {
        for (let i = .25; i < n; i += .5) {
          const [x,y] = p(i,t,0);
          parts += `<circle cx="${x}" cy="${y}" r="5" fill="#18171a"/>`;
        }
      }
      return parts;
    }
    if (rail === 'posts') {
      for (let i = 0; i < n; i++) {
        for (const pos of [.26, .74]) {
          const base = p(i+pos,t,i+1), end = p(i+pos,t,i+pos+5.8);
          parts += `<ellipse cx="${base[0]}" cy="${base[1]}" rx="4.4" ry="2.2" fill="#2c211b"/>`
            + line([base,end], '#17171a', 4.6)
            + line([move(base,-1.55,-1),move(end,-1.55,0)], '#746057', 1.25);
        }
      }
    } else {
      for (let i = 0; i < n; i+=2) {
        const l = i+.04, r = Math.min(i+2,n)-.04;
        const panel = [p(l,t,l-.1),p(l,t,l+5.8),p(r,t,r+5.8),p(r,t,r-.1)];
        parts += polygon(panel,'url(#glaze)','stroke="#ebffff" stroke-width="1.6"');
        for (const u of [l+.2,r-.2]) {
          const bolt = p(u,t,u+.46);
          parts += `<circle cx="${bolt[0]}" cy="${bolt[1]}" r="3.5" fill="#302723" stroke="#f2cfa1"/>`;
        }
      }
    }
    const offset = turn ? [-8,3] : [-8,-3.55];
    const hand = [start,finish,move(finish,...offset),move(start,...offset)];
    return parts + line([start,finish], '#482212', 9)
      + line([move(start,0,-1),move(finish,0,-1)], '#a65e31', 5.8)
      + polygon(hand.map(pt => move(pt,0,-3)), 'url(#ash)')
      + line(hand.slice(0,2).map(pt => move(pt,0,-3)), '#ffdaa4', 1.6);
  }

  function shadow(p,n,turn,from = 0) {
    const ground = (s,t) => {
      // Cast the two flights and landing onto the same floor.
      const rise = Math.max(0,s);
      const height = rise + (corner && !turn ? 6 : 0);
      const [x,y] = p(s,t,rise);
      return topView ? [x+9,y+14] : [x+1.6*height+6,y+16*height+4];
    };
    const floor = [ground(from,0),ground(from,w),ground(n,w),ground(n,0)];
    let parts = polygon(floor,'#641504','opacity=".29" filter="url(#blur)"');
    if (topView) return parts;
    parts += polygon(floor,'#681306','opacity=".22"');
    if (!corner || turn) {
      for (const t of [.62,w-.35]) {
        parts += line([p(.1,t,0),p(1.6,t,0)], '#481308', 15, 'opacity=".68" filter="url(#soft)"');
      }
      parts += line([p(0,0,0),p(0,w,0)], '#531405', 17, 'opacity=".49" filter="url(#blur)"');
    }
    return parts;
  }

  function dimension(a,b,delta) {
    const first = move(a,...delta), last = move(b,...delta);
    const tick = pt => line([move(pt,-5,6),move(pt,5,-6)], '#fff7e9', 1.7);
    return line([move(a,delta[0]*.18,delta[1]*.18),move(a,delta[0]*1.26,delta[1]*1.26)], '#fff7e9', .85)
      + line([move(b,delta[0]*.18,delta[1]*.18),move(b,delta[0]*1.26,delta[1]*1.26)], '#fff7e9', .85)
      + line([first,last], '#fff7e9', 1) + tick(first) + tick(last);
  }

  let scene = materials + shadow(upper,count,false);
  if (corner) {
    scene += shadow(upper,0,false,-w) + shadow(lower,5,true);
    if (!topView) {
      for (const x of [-w+.44,-.44]) {
        for (const z of [.44,w-.44]) {
          scene += line([upper(x,z,0),upper(x,z,-6)], '#262225', 12);
        }
      }
      scene += polygon([upper(-w,0,0),upper(-w,w,0),upper(0,w,0),upper(0,w,-1),upper(-w,w,-1),upper(-w,0,-1)], '#282223');
    }
  }
  scene += flight(upper,count,false);
  if (corner) scene += tread(upper,-w,0,0) + flight(lower,5,true);
  scene += railing(upper,count,false);
  if (corner) {
    scene += railing(lower,5,true);
    if (rail !== 'none') scene += line([upper(0,w-.2,5.8),lower(5,w-.2,10.8)], '#b67442', 8);
  }

  if (topView) {
    const path = corner ? [lower(.3,w/2,0),upper(-w/2,w/2,0)] : [upper(.32,w/2,0)];
    const tip = upper(count-.32,w/2,0);
    scene += line([...path,tip], '#3a2c22', 3)
      + line([move(tip,-17,-11),tip,move(tip,-17,11)], '#3a2c22', 3)
      + dimension(upper(corner ? -w : 0,0,0),upper(count,0,0),[0,-32]);
  } else {
    const first = corner ? lower : upper;
    scene += dimension(first(0,0,0),first(0,w,0),corner ? [15,18] : [-31,21]);
    if (!corner) scene += dimension(upper(0,0,1),upper(count,0,count+1),[-31,-13]);
  }
  return scene;
}

const rails = {
  posts: 'с ограждением на стойках',
  glass: 'со стеклянным ограждением',
  none: 'без перил'
};

function selection() {
  const shape = value('shape') === 'corner' ? 'лестница с поворотом на 90°' : 'прямая лестница';
  return `${shape} ${rails[value('rail')]}`;
}

function render() {
  const corner = value('shape') === 'corner';
  model.innerHTML = build(corner, value('rail'));
  summary.textContent = `${topView ? 'Вид сверху' : 'Объёмный эскиз'}, ${selection()}.`;
  model.setAttribute('aria-label', summary.textContent);
  viewButton.classList.toggle('on-left', corner && !topView);
  viewButton.querySelector('use').setAttribute('href', topView ? '#cube' : '#plan');
  viewButton.querySelector('span').textContent = topView ? 'В объёме' : 'Вид сверху';
}

choices.addEventListener('change', render);
viewButton.addEventListener('click', () => {
  topView = !topView;
  render();
});
render();

function cabinetSection(i) {
  const height = 39 + i*44;
  const plank = `<rect width="57" height="${height}"/>`;
  const wardrobe = i >= 5;
  let inside = `<g fill="url(#inside)">${plank}</g>
    <path d="M0 0l7 7v${height-14}l-7 7Z" fill="#401c0c" opacity=".53"/>
    <path d="M57 0l-7 7v${height-14}l7 7Z" fill="#efb370" opacity=".35"/>`;
  for (let y = height-4; y >= 35; y -= 44) {
    if (wardrobe && y !== height-4 && y > 40) continue;
    inside += `<g transform="translate(0 ${y})">
      <path d="M0 0l7-6h43l7 6Z" fill="#d59253"/>
      <rect width="57" height="4" fill="#f5c686"/>
    </g>`;
  }
  if (wardrobe) {
    inside += '<path stroke="#362d24" stroke-width="3" d="M2 62h53"/><path d="M26 66q2-8 5-2t-2 6v4l21 13H8l21-13" stroke="#efb980" stroke-width="2" fill="none"/>';
  }
  return `<g transform="translate(${147 + 60*i} ${311 - 44*i})">
    ${inside}
    <g class="doors" fill="url(#door)">${plank}<g fill="url(#grain)">${plank}</g>
      <rect x="46" y="${Math.max(9,height-103)}" width="3" height="18" fill="#201d1a"/>
    </g>
  </g>`;
}

const cabinet = document.querySelector('#cabinet');
cabinet.innerHTML = Array.from({ length: 7 }, (_,i) => cabinetSection(i)).join('');
const openStorage = document.querySelector('#open-storage');
function setStorage(open) {
  document.querySelector('.storage').classList.toggle('open', open);
  cabinet.ownerSVGElement.setAttribute('aria-label', open
    ? 'Шкаф под лестницей. Открыты полки и две секции со штангами для одежды.'
    : 'Шкаф под лестницей с семью закрытыми деревянными фасадами.');
  openStorage.setAttribute('aria-pressed', String(open));
  openStorage.textContent = open ? 'Показать фасады' : 'Показать полки';
}
setStorage(false);
openStorage.addEventListener('click', () => setStorage(openStorage.getAttribute('aria-pressed') !== 'true'));

const dialog = document.querySelector('#request');
const message = document.querySelector('#message');
const send = document.querySelector('#send');
const chat = send.href;
message.setAttribute('aria-describedby', 'hint');
const drafts = new Map();
let current;

function updateLink() {
  const text = message.value.trim();
  send.href = text ? chat + '?text=' + encodeURIComponent(text) : chat;
  drafts.set(current, message.value);
}

document.querySelectorAll('[data-topic]').forEach(button => {
  button.addEventListener('click', () => {
    const storage = button.dataset.topic === 'storage';
    current = storage ? 'storage' : selection();
    const initial = storage
      ? 'Здравствуйте! Хочу заказать шкаф под лестницу. Поможете подобрать наполнение? Подскажите, какие размеры и фотографии прислать.'
      : `Здравствуйте! Меня интересует ${current}. Подскажите, как измерить проём и что прислать для предварительного расчёта?`;
    document.querySelector('#request-title').textContent = storage ? 'Обсудить мебель' : 'Обсудить эскиз';
    message.value = drafts.get(current) || initial;
    updateLink();
    dialog.showModal();
  });
});
message.addEventListener('input', updateLink);
// The close button submits the native method="dialog" form. Its padded form
// covers the whole panel, so only a backdrop click targets the dialog itself.
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
