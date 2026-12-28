const $ = (n) => document.getElementById(n),
  v = $('lcCanvas'),
  ctx = v.getContext('2d'),
  W = 1672,
  H = 941,
  P = Math.PI,
  T = P * 2;
let c = ctx;
const s = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))),
  out = (x) => 1 - (1 - x) ** 3,
  smooth = (x) => x * x * (3 - 2 * x),
  bo = (x) => 1 + 2.45 * (x - 1) ** 3 + 1.45 * (x - 1) ** 2,
  at = (t, a, b) => smooth(s(t, a, b));
function canvas(w = W, h = H) {
  let a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  return a;
}
function paint(a, f) {
  let save = c;
  c = a.getContext('2d');
  f();
  c = save;
  return a;
}
function group(x, y, z, r, op, f) {
  if (op <= 0 || z <= 0) return;
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.scale(z, z);
  c.globalAlpha *= Math.min(1, op);
  f();
  c.restore();
}
function grad(g, st) {
  st.forEach((e, i) => (Array.isArray(e) ? g.addColorStop(...e) : g.addColorStop(i / (st.length - 1), e)));
  return g;
}
const ly = (y, h, ...st) => grad(c.createLinearGradient(0, y, 0, y + h), st),
  lx = (x, w, ...st) => grad(c.createLinearGradient(x, 0, x + w, 0), st);
function rr(x, y, w, h, r, color, line = 0, col = '') {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (color) {
    c.fillStyle = color;
    c.fill();
  }
  if (line) {
    c.lineWidth = line;
    c.strokeStyle = col;
    c.stroke();
  }
}
function el(x, y, w, h, cl, l = 0, col = '') {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, T);
  if (cl) {
    c.fillStyle = cl;
    c.fill();
  }
  if (l) {
    c.lineWidth = l;
    c.strokeStyle = col;
    c.stroke();
  }
}
function path(d, fill, line = 0, col = '') {
  let p = new Path2D(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (line) {
    c.strokeStyle = col;
    c.lineWidth = line;
    c.stroke(p);
  }
}
function halo(x, y, a, b, cl, op = 1) {
  group(x, y, 1, 0, op, () => {
    c.scale(a, b);
    let g = grad(c.createRadialGradient(0, 0, 0, 0, 0, 1), [cl, cl + '00']);
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
  });
}
function label(t, x, y, size, col = '#fff', stroke = '#112150', weight = 900, w = 5) {
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.font = weight + ' ' + size + 'px Arial,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
  if (stroke) {
    c.lineWidth = w;
    c.strokeStyle = stroke;
    c.strokeText(t, x, y + 2);
  }
  c.fillStyle = col;
  c.fillText(t, x, y);
  c.restore();
}
const gold = () => ly(-125, 260, '#fffec7', '#ffce39', '#ff9621', '#ffea6a', '#ffa40d'),
  silver = () => ly(-136, 270, '#ffffff', '#a3b5da', '#f7ffff', '#8290b4', '#eff6ff');
let noBtn,
  arena,
  art,
  items,
  backdrop,
  frame,
  bot,
  backs = [],
  faces = [],
  token = [],
  chips = [],
  light;
const coordinates = [577, 834, 1093],
  colors = ['#f28e34', '#45afff', '#f2a1ff'];
function sprite(i, x, y, w) {
  c.drawImage(items, (i % 3) * 512, Math.floor(i / 3) * 512, 512, 512, x - w / 2, y - w / 2, w, w);
}
function star(x, y, r, m) {
  let pts = Array.from({ length: 10 }, (_, i) => [
    x + r * (i % 2 ? 0.48 : 1) * Math.sin((i * P) / 5),
    y - r * (i % 2 ? 0.48 : 1) * Math.cos((i * P) / 5),
  ]);
  let d = 'M' + pts.join('L') + 'Z';
  c.lineJoin = 'round';
  group(0, 6, 1, 0, 1, () => path(d, '#11123599', 8, '#01082977'));
  path(d, m, 6, '#fafcff');
  let colors = ['#eaf1fa', '#fff', 'white', '#a9afd2', '#727891', '#e6e5f5', '#8e94a8', '#fff', '#eef1ff', '#fefbff'];
  for (let i = 0; i < 10; i++)
    path(
      'M' + x + ',' + y + 'L' + pts[i] + 'L' + pts[(i + 1) % 10] + 'Z',
      grad(
        c.createLinearGradient(x, y, ...pts[i]),
        i % 2 ? ['#f8f7ff', colors[i], '#fcffff'] : ['#737789', '#9d9bb2', '#e4ebfb'],
      ),
    );
}
function card(k, front = false) {
  return paint(canvas(226, 298), () => {
    c.translate(113, 149);
    const metal = k === 2 ? gold() : k === 0 ? ly(-140, 280, '#fff0a1', '#e27840', '#ffdfb1') : silver();
    rr(-105, -137, 210, 278, 30, '#07092f77');
    rr(-104, -139, 208, 276, 29, metal, 3, '#fffbee');
    rr(-94, -129, 188, 258, 21, '#18214a', 2, '#535981');
    rr(
      -91,
      -126,
      182,
      252,
      19,
      front
        ? ly(-125, 250, '#dbc5a0', '#fffbe9', '#fffff6', '#ffefc9', '#d1b78c')
        : ly(
            -125,
            250,
            ...[
              ['#ff9059', '#ae2c1c', '#541915'],
              ['#367aff', '#134bdf', '#0d2ab8', '#092489', '#1652d8'],
              ['#a55fff', '#562add', '#320879', '#6223d5'],
            ][k],
          ),
      2,
      front ? '#fff' : '#ffffff77',
    );
    c.save();
    rr(-91, -126, 182, 252, 19);
    c.clip();
    if (!front) {
      for (let i = -290; i <= 290; i += 37)
        path('M' + i + ',-136 l272,272 M' + i + ',-136 l-272,272', null, 1.4, '#ffffff22');
      halo(-16, -125, 100, 72, '#95d6ff', 0.45);
      halo(0, 130, 66, 48, '#66d2ff', 0.44);
      if (k === 1) star(0, -2, 65, metal);
      if (k === 2) {
        path(
          'M-58 -30 L-29 -9 L0 -50 L29 -9 L58 -30 L43 26 Q0 17 -43 26 Z',
          ly(-50, 85, '#fffc9e', '#ffcc21', '#f48100', '#fff694'),
          4,
          '#fff1a4',
        );
        path('M-43 39Q0 30 43 39', null, 10, '#ffd334');
        for (let [x, y] of [
          [-58, -30],
          [0, -50],
          [58, -30],
        ])
          el(x, y, 8, 8, '#ffe845', 2, '#fffcb8');
        path('M0 -22 l12 16 -12 14 -12 -14 Z', '#ff6819');
      }
      if (!k) path('M0 -61 L42 0 0 61 -42 0 Z', metal, 4, '#fff7e0');
    }
    c.restore();
  });
}
function layers() {
  frame = paint(canvas(), () => {
    c.save();
    c.clip(
      new Path2D(
        'M334 211 Q331 177 373 151 Q341 86 444 98 L493 96 Q486 47 530 58 L531 72 L520 75 Q544 76 602 44 Q836 -34 1071 44 Q1136 76 1152 75 L1141 71 L1144 56 Q1188 49 1180 98 L1237 97 C1275 60 1333 99 1314 155 Q1347 183 1335 237 Q1314 473 1331 747 C1345 882 1283 868 1185 866 L1055 866 Q1039 926 983 920 L689 920 Q637 922 616 868 L425 869 Q323 869 338 752 Q359 527 334 211 Z',
      ),
    );
    c.drawImage(art, 0, 0);
    const d =
      'M370 245 Q371 190 441 185 Q529 156 667 173 Q698 182 743 165 Q836 141 957 174 Q996 180 1040 170 Q1160 150 1266 189 Q1305 195 1305 247 L1305 766 C1237 772 1291 816 1236 824 L1049 826 Q1035 781 983 781 L684 781 Q633 781 622 826 L443 826 Q406 824 404 798 Q402 775 368 769 Z';
    c.save();
    c.clip(new Path2D(d));
    rr(364, 148, 944, 700, 0, ly(150, 690, '#03143c', '#06368a', '#0c3189', '#162c89'));
    halo(836, 515, 461, 355, '#1c83ff', 0.9);
    halo(836, 537, 338, 232, '#31caff', 0.85);
    for (let j = -6; j < 7; j++) {
      group(836, 575, 1, 0.29 * j, 0.56, () =>
        path('M0 0 L-72 -365 L0 -365 Z', ly(-365, 365, '#ffffff00', '#3c98ff99', '#dfffff88')),
      );
    }
    halo(836, 603, 438, 69, '#49d9ff', 0.9);
    el(836, 603, 306, 40, '#0a63d6a8', 5, '#7defff');
    el(836, 603, 280, 31, '#0e41adbb');
    halo(836, 611, 248, 22, '#3caaff', 1);
    rr(566, 234, 540, 32, 16, ly(234, 32, '#302544', '#3a4779'), 3, '#f5c05c');
    c.restore();
    c.restore();
  });
  noBtn = paint(canvas(), () => {
    c.drawImage(frame, 0, 0);
    c.clearRect(598, 776, 474, 165);
    c.drawImage(frame, 555, 776, 48, 93, 598, 776, 474, 93);
  });
  bot = paint(canvas(248, 204), () => {
    c.translate(-360, -548);
    c.clip(
      new Path2D(
        'M366 653 L372 625 Q380 588 412 572 Q471 535 513 587 Q542 585 542 631 Q541 656 521 671 L536 683 Q543 678 544 658 Q561 629 571 644 L569 652 Q600 636 602 657 Q595 679 564 684 Q534 710 514 716 L503 736 L467 735 Q422 756 401 722 Q397 712 420 697 Q355 697 366 653Z',
      ),
    );
    c.drawImage(art, 0, 0);
  });
  for (let k = 0; k < 3; k++) {
    backs.push(card(k));
    faces.push(card(k, true));
    let x = coordinates[k],
      y = [250, 245, 250][k],
      r = [67, 78, 67][k];
    chips.push(
      paint(canvas(164, 164), () => {
        el(82, 82, 80, 80);
        c.clip();
        c.drawImage(art, x - r, y - r, r * 2, r * 2, 0, 0, 164, 164);
      }),
    );
  }
  for (let i = 0; i < 6; i++) token.push(paint(canvas(186, 186), () => sprite(i, 93, 93, 186)));
  light = paint(canvas(116, 116), () => {
    halo(58, 58, 58, 58, '#ffad27', 0.85);
    path('M58 4 Q61 55 112 58 Q61 61 58 112 Q55 61 4 58 Q55 55 58 4 Z', '#ffffe2');
  });
}
function spark(x, y, r) {
  if (r > 1) c.drawImage(light, x - r, y - r, r * 2, r * 2);
}
function chip(i, x, y, r, selected, t) {
  group(x, y, r / 80, 0, 1, () => {
    if (selected) {
      halo(0, 0, 138, 138, '#ffc646', 0.8);
      el(0, 0, 79, 79, '#ffcb22', 4, '#fff6b2');
    }
    c.drawImage(chips[i], -82, -82);
    if (selected) {
      el(0, 0, 80, 80, null, 3, '#fff4b6');
      spark(78 * Math.cos(t * 1.9), 78 * Math.sin(t * 1.9), 19);
    }
  });
}
function tip(i, k) {
  if (k <= 0) return;
  let x = coordinates[i],
    dx = (1 - i) * 94;
  group(x, 321, k, 0, Math.min(1, k * 2), () => {
    let a = [
      ['#ffab3a', '#bb361e'],
      ['#349afa', '#0b3eaf'],
      ['#c061ed', '#5a1eae'],
    ][i];
    let left = dx - 228;
    c.shadowColor = '#000844aa';
    c.shadowBlur = 20;
    c.shadowOffsetY = 12;
    rr(left, 18, 456, 173, 28, ly(18, 173, ...a), 5, '#fff2c1');
    c.shadowColor = 'transparent';
    path('M-19 20 L0 -2 L19 20', a[0], 5, '#fff2c1');
    group(left + 85, 106, 0.46, -0.13, 1, () => c.drawImage(backs[i], -113, -149));
    label(['青铜', '白银', '黄金'][i] + '底牌', left + 280, 61, 39, '#fff6b0', '#6c3419', 900, 4);
    c.drawImage(token[0], left + 154, 88, 48, 48);
    label('保底  ' + [15, 30, 50][i], left + 281, 112, 33, '#fff', '#2d1849', 900, 3);
    label('金币三连  +' + [45, 90, 150][i], left + 278, 156, 27, '#fff6d6', '#24124c', 700, 3);
    rr(left, 201, 456, 68, 25, '#07183cf5', 2, '#f2ca71');
    c.drawImage(token[2], left + 14, 207, 57, 57);
    label('最高 ' + [60, 120, 200][i] + ' 金', left + 145, 235, 26);
    c.drawImage(token[3], left + 227, 207, 57, 57);
    label(cardGifts[i] + ' 张', left + 360, 235, 28);
  });
}
function meter(p, m, t) {
  group(843, 735, 1 + 0.05 * Math.sin(P * s(t, 0.15, 0.47)), 0, 1, () => {
    rr(-320, -30, 640, 60, 30, ly(-30, 60, '#ffefa2', '#ffad27', '#ffdf82'), 3, '#fff5c9');
    rr(-313, -24, 626, 48, 24, ly(-24, 48, '#061638', '#193b73'));
    if (p > 0.01) {
      c.save();
      rr(-312, -22, 624, 44, 22);
      c.clip();
      rr(-312, -22, 624 * p, 44, 22, ly(-22, 44, '#f8ff80', '#a8fb04', '#72db01', '#36ac00', '#3d9c00', '#c4ff23'));
      rr(-298, -17, Math.max(1, 592 * p), 6, 4, '#ffffff55');
      c.restore();
    }
    label(m, 0, 0, 41, 'white', '#274019', 900, 6);
  });
}
let triple = false,
  clockTime = 0,
  slot = -1,
  round,
  first = [],
  ready = false;
const hit = () => (round.help ? (triple ? 2.74 : 2.1) : 1.3);
function dial(d) {
  // 正数向下，负数向上。先逆向带动，再越过很小的距离并停进卡位。
  return (
    -0.085 * at(d, 2.04, 2.24) + 1.169 * at(d, 2.24, 2.54) - 0.105 * at(d, 2.54, 2.665) + 0.021 * at(d, 2.665, 2.74)
  );
}
function focus(d) {
  return triple && round.help ? at(d, 1.38, 1.79) * (1 - at(d, 2.74, 2.975)) : 0;
}
function px(i, d) {
  return (
    836 +
    (i - 1) * 243 +
    focus(d) *
      [
        [44, 31, 18],
        [-64, -43, 68],
        [-18, -31, -44],
      ][slot < 0 ? 0 : slot][i]
  );
}
let wealth = [];
const symbolArt = (id) => (id === 0 ? wealth[round.tier] || token[0] : token[id]);
function reel(i, d) {
  let h = focus(d),
    dir = round.dir,
    base = s(d, 0.245, [0.7, 1, 1.3][i]),
    shift = dial(d),
    cell = 214 - 101 * h,
    diam = 176 - 69 * h;
  // 一条连续的滚带，第一抽的上下邻位从开局就已确定。
  let offset = base < 1 ? -((1 - base) ** 1.62) * [3, 5, 7][i] : dir * shift;
  const glyph = (n) =>
    n === 0
      ? first[i]
      : n === -dir
        ? round.key
        : n === dir
          ? round.other
          : n === -2 * dir
            ? 3
            : [0, 2, 4, 3, round.won ? 6 : 1, 1][(n + 120 + i) % 6];
  c.save();
  rr(-90, -125, 180, 250, 18);
  c.clip();
  let a = Math.floor(-offset);
  for (let n = a - 1; n <= a + 2; n++) {
    let y = (n + offset) * cell;
    if (Math.abs(y) > 125 + diam / 2) continue;
    let sym = glyph(n),
      target = n === -dir,
      mag = 1 - 0.12 * h * Math.min(1, Math.abs(y / cell));
    group(0, y, mag, 0, 1, () => {
      if (target && d > 1.32) halo(0, 0, 102, 101, '#ffba16', h);
      let b = diam / 2;
      if (base < 0.94) {
        group(0, 0, 1, 0, 0.19, () => {
          c.drawImage(symbolArt(sym), -b, -b - 20, diam, diam);
          c.drawImage(symbolArt(sym), -b, -b + 20, diam, diam);
        });
      }
      c.drawImage(symbolArt(sym), -b, -b, diam, diam);
    });
  }
  if (h > 0) {
    let direction = -dir;
    for (let side of [-1, 1]) {
      group(0, 0, 1, 0, h * (1 - at(d, 2.24, 2.68)), () => {
        c.scale(1, side);
        rr(-91, 65, 182, 60, 0, side === direction ? ly(65, 60, '#ffa40019', '#ffa00059') : '#11295c83');
        rr(-90, 63, 180, 3, 1, side === direction ? '#ffd54a' : '#c5bca6');
        if (side === direction) {
          spark(37, 102, 18 + 9 * Math.sin(d * 14));
          spark(-42, 95, 12);
        }
      });
    }
  }
  c.restore();
}
function roll(i, d) {
  if (triple && i === slot) {
    reel(i, d);
    return;
  }
  let stop = [0.7, 1, 1.3][i],
    second = !triple && i === slot && d >= 1.56,
    sp = second ? 1.56 : 0.245,
    end = second ? 2.1 : stop;
  let u = s(d, sp, end),
    from = second ? first[i] : [0, 2, 3][i],
    to = second ? round.key : first[i],
    steps = second ? 3 : [3, 5, 7][i],
    a = (1 - (1 - u) ** 1.6) * steps;
  c.save();
  rr(-90, -125, 180, 250, 18);
  c.clip();
  for (let j = Math.floor(a) - 1; j <= Math.ceil(a) + 1; j++) {
    let n = j === steps ? to : j === 0 ? from : [0, round.won ? 6 : 1, 4, 2, 3, 1][(j + i + 3) % 6],
      y = (a - j) * 229;
    if (Math.abs(y) > 222) continue;
    let stretch = 1 + 0.16 * Math.sin(u * P);
    group(0, y, 1, 0, 1, () => {
      c.scale(1, stretch);
      if (u < 0.94 && u > 0.05) {
        for (let v of [-20, -10, 10, 20]) {
          c.globalAlpha = 0.14;
          c.drawImage(symbolArt(n), -88, -88 + v, 176, 176);
        }
        c.globalAlpha = 0.66;
      }
      c.drawImage(symbolArt(n), -88, -88, 176, 176);
    });
  }
  if (u < 1) rr(-90, -125, 180, 250, 0, ly(-125, 250, '#bd8c4c9c', '#ffe8b000', '#ffe8b000', '#bd8c4c9c'));
  c.restore();
}
function realCard(i, t, d, g) {
  let w = d - hit(),
    side = i - 1,
    fan = 1 - at(d, 0, 0.25) + at(w, 2.05, 2.45),
    f = at(d, 0.2, 0.39) - at(w, 2.04, 2.4),
    stop = [0.7, 1, 1.3][i],
    pick = i === slot,
    H = focus(d);
  let lit = triple ? d >= 1.3 && (!pick || w >= 0) : w >= 0 && round.kind > 0 && round.final[i] === round.key;
  let assist = pick && w < 0 && d > (triple ? 1.45 : 1.56),
    glow = lit && w < 2.1;
  let pop = 0.052 * Math.sin(P * s(d, stop, stop + 0.16));
  if (lit) pop += (triple ? 0.112 : 0.07) * Math.sin(P * s(w, triple ? 0.21 : 0, triple ? 0.56 : 0.32));
  let z = 1 + pop - 0.085 * fan * Math.abs(side) + (pick ? 0.09 : -0.135) * H;
  let x = px(i, d) - side * 64 * fan,
    y = 473 + fan * (16 * Math.abs(side) + 5 * Math.sin(3 * t + side * 0.6)),
    angle = side * 0.22 * fan;
  if (triple && pick) {
    y += round.dir * H * 8 * Math.sin(P * s(d, 2.25, 2.62));
    angle += 0.027 * H * Math.sin(P * s(d, 2.02, 2.49));
  }
  if (!triple && assist) y -= 10 * Math.sin(P * s(d, 1.56, 2.1));
  group(x, y, z, angle, 1, () => {
    c.save();
    let flip = Math.cos(f * P);
    c.scale(Math.max(0.018, Math.abs(flip)), 1);
    if (glow || assist) {
      c.shadowColor = assist ? '#18e9ff' : '#ffb300';
      c.shadowBlur = glow && w >= 0 ? 34 : 23;
      rr(-107, -142, 214, 284, 30, assist ? '#52fdff' : '#ffbd0d', 5, assist ? '#d4ffff' : '#fff8b3');
      c.shadowColor = 'transparent';
    } else {
      c.shadowColor = '#000b3dbd';
      c.shadowBlur = 16;
      c.shadowOffsetY = 11;
    }
    c.drawImage((flip > 0 ? backs : faces)[round.tier], -113, -149);
    c.shadowColor = 'transparent';
    if (flip < 0) roll(i, d);
    if (flip > 0) {
      let n = (t + 0.12 * i) % 3.4;
      if (n < 0.84) {
        c.save();
        rr(-101, -136, 202, 272, 29);
        c.clip();
        c.rotate(0.38);
        rr(-300 + (530 * n) / 0.84, -250, 98, 500, 0, lx(-300 + (530 * n) / 0.84, 98, '#fff0', '#ffffff52', '#fff0'));
        c.restore();
      }
    }
    if (glow && w > 0) {
      rr(-98, -132, 196, 264, 23, null, 7, ly(-130, 260, '#fff099', '#ffac00', '#fffdd7', '#ff9509'));
      let j = s(w, 0.24, 0.67);
      if (j > 0 && j < 1) {
        c.save();
        rr(-98, -131, 196, 262, 24);
        c.clip();
        c.rotate(0.38);
        let st = -245 + 425 * j;
        rr(st, -214, 79, 428, 1, lx(st, 79, '#fff0', '#ffffffcf', '#fff0'));
        c.restore();
      }
    }
    c.restore();
    if (assist && !triple) {
      path('M73 0L118 -26V26Z', gold(), 4, '#fff3af');
      spark(101, -117, 25);
    }
    if (glow) {
      spark(-95, -122, 22 + 9 * Math.sin(t * 11));
      spark(89, 130, 20);
    }
    if (assist && triple) {
      let face = slot === 0 ? -1 : 1;
      group(-face * 74, -round.dir * 75, 1, 0, H * (1 - at(d, 2.2, 2.4)), () => {
        c.scale(1, round.dir);
        for (let j = 0; j < 2; j++)
          group(0, j * 15 + 6 * Math.sin(d * 19), 1, 0, 1, () => {
            path('M-12 -5 L0 5 L12 -5', null, 11, '#994000');
            path('M-12 -6 L0 4 L12 -6', null, 7, '#ffed53');
          });
      });
    }
  });
}
function sourceBot(d) {
  group(469, 738, 1, -0.1 * Math.sin(P * s(d, 1.26, 1.73)), 1, () =>
    c.drawImage(bot, -109, -190 - 11 * Math.sin(P * s(d, 1.26, 1.73))),
  );
}
function jet(x, y, r, tilt, blink) {
  group(x, y, r, tilt, 1, () => {
    halo(-4, 95, 33, 56, '#38ecff', 0.85);
    path(
      'M-20 66 L17 66 Q16 88 0 ' + (113 + 9 * Math.sin(clockTime * 43)) + ' Q-19 81 -20 66Z',
      ly(65, 57, '#ffffff', '#27fcff', '#249bff00'),
    );
    rr(-25, 57, 50, 20, 9, ly(57, 20, '#fff9a0', '#ff9909', '#a64500'), 3, '#422654');
    el(-3, 34, 43, 39, ly(1, 70, '#8de6ff', '#104dca', '#052579'), 3, '#e2f6ff');
    el(5, 48, 12, 12, '#ffc100', 3, '#fffbc9');
    // 头部和躯干独立，倾身与反冲分开运动。
    group(-2, -23, 0.86, tilt * 0.48, 1, () => {
      c.save();
      c.clip(
        new Path2D('M-87 23 Q-83 -57 -17 -70 Q25 -82 60 -43 Q87 -36 89 1 Q88 24 67 37 Q44 69 -4 68 Q-87 77 -87 23Z'),
      );
      c.drawImage(bot, -94, -81);
      c.restore();
      if (blink > 0)
        group(19, 0, 1, -0.29, blink, () => {
          rr(-45, -25, 92, 53, 24, '#081433');
          path('M-35 -4 L-11 3 M9 3 L33 -4', null, 7, '#55fbff');
          path('M-4 11 Q0 16 7 11', null, 4, '#6ffaff');
        });
    });
  });
}
function arm(x, y, tx, ty, charge, mirror) {
  c.save();
  c.lineCap = 'round';
  let d = 'M' + x + ' ' + y + ' Q' + (x * 0.4 + tx * 0.6) + ' ' + (y + 18) + ' ' + tx + ' ' + ty;
  path(d, null, 23, '#061750');
  path(d, null, 17, '#90b3f7');
  path(d, null, 10, '#2856dd');
  group(tx, ty, 1, 0, 1, () => {
    c.scale(mirror, 1);
    if (charge) halo(0, 0, 65, 65, '#46fbff', charge);
    rr(-28, -16, 19, 34, 8, ly(-16, 34, '#ffff96', '#ffac0c', '#ad4600'), 2, '#ffeb85');
    el(-3, 0, 18, 20, ly(-18, 34, '#fff', '#abbdeb'), 2, '#172459');
    for (let j = 0; j < 3; j++)
      rr(-2, -15 + j * 10, j === 0 ? 35 : 19, 12, 6, ly(-15 + j * 10, 12, '#fff', '#cbdbff'), 1, '#8e9cc0');
    if (charge) spark(29, -10, 14 + 12 * charge);
  });
  c.restore();
}
function agent(d) {
  if (!round.help || !triple || d < 1.36 || d > 3.53) {
    sourceBot(d);
    return;
  }
  let incoming = s(d, 1.36, 1.89),
    leaving = s(d, 2.86, 3.53),
    env = smooth(incoming) * (1 - smooth(leaving)),
    face = slot === 0 ? 1 : -1,
    dir = round.dir;
  let tx = px(slot, 1.91),
    near = tx - face * (slot === 1 ? 203 : 199);
  let move = dial(d),
    bend = at(d, 2.03, 2.24) - at(d, 2.24, 2.55),
    snap = Math.sin(P * s(d, 2.4, 2.82));
  let landX = near + face * (9 * bend + 10 * snap),
    landY = 473 - dir * 42 + dir * 78 * move - 17 * snap;
  let x = 456 + (landX - 456) * env,
    y = 645 + (landY - 645) * env + Math.sin(P * env) * (slot === 0 ? -25 : 74);
  let j = at(d, 1.36, 1.5) * (1 - at(d, 3.39, 3.53));
  group(0, 0, 1, 0, 1 - j, () => sourceBot(d));
  let jetScale = 1 - 0.32 * Math.sin(P * env);
  group(x, y, jetScale, 0, j, () => {
    let hand = at(d, 1.72, 1.99) * (1 - at(d, 2.68, 2.93));
    let f = face === 1 ? 1 : d > 1.485 && d < 3.34 ? -1 : 1;
    let rot = -0.16 + 0.18 * env + 0.22 * dir * bend - 0.2 * dir * snap;
    c.save();
    c.scale(f, 1);
    jet(0, 0, 1.1 - 0.23 * env, rot, bend);
    el(-43, 37, 14, 14, ly(23, 29, '#fff', '#7f9bd5'), 2, '#244498');
    c.restore();
    let gx = (tx - face * 103 - x) * hand + face * 58 * (1 - hand),
      gy = (473 + dir * (-78 + 147 * move) - y + 8) * hand + 23 * (1 - hand);
    if (hand > 0.25) {
      let bx = tx - face * 104 - x;
      group(bx, 473 - y, 1, 0, hand, () => {
        rr(-6, -106, 12, 212, 6, '#05266e', 2, '#84edff');
        rr(-3, -103, 6, 206, 3, '#07bbf8');
        rr(-13, dir * (-78 + 147 * move) - 21, 26, 42, 13, ly(-80, 150, '#fffab2', '#ffc018'), 3, '#fff');
      });
    }
    arm(face * 24, 32, gx, gy, hand, face);
  });
}

function streak(d) {
  let u = s(d, 1.32, 1.62);
  if (u <= 0 || d > 1.95) return;
  for (let j = 14; j >= 0; j--) {
    let a = u - j * 0.024;
    if (a < 0) continue;
    let dx = 836 + (slot - 1) * 243 - 582,
      x = 582 + dx * a - 46 * Math.sin(P * a),
      y = 655 - 188 * a - 42 * Math.sin(P * a);
    group(x, y, 1, 0, 1 - at(d, 1.62, 1.86), () => {
      halo(0, 0, 38 - j * 2, 29 - j, '#ffcb22', 0.86);
      spark(0, 0, j === 0 ? 34 : 11 - j * 0.55);
    });
  }
}
function radiate(w) {
  let h = at(w, 0.12, 0.33) * (1 - at(w, 1.38, 1.98));
  if (!h) return;
  group(836, 474, 1, 0, h, () => {
    halo(0, 0, 555, 365, '#ff8800', 0.78);
    for (let i = 0; i < 24; i++)
      group(0, 0, 1, (i * T) / 24 + w * 0.39, 0.7, () => {
        path('M0 0 L-58 -455 L-9 -455Z', ly(-455, 455, '#ffb00000', '#ffdc503d', '#fff4a0'));
      });
    if (w < 0.67)
      group(0, 0, 1, 0, 0.54 * (1 - at(w, 0.22, 0.59)), () =>
        el(
          0,
          0,
          out(s(w, 0.16, 0.67)) * 550,
          out(s(w, 0.16, 0.67)) * 277,
          null,
          12 * (1 - s(w, 0.16, 0.67)) + 0.01,
          '#fffbd6',
        ),
      );
  });
}
function jackpot(w, t) {
  if (w < 0 || w > 2.06) return;
  let wave = w - 0.15,
    xx = 836 + (slot < 0 ? 0 : 243 * (slot - 1));
  if (w < 0.32) {
    let q = out(s(w, 0, 0.32));
    group(xx, 473, 1, 0, 1 - q, () => {
      halo(0, 0, 175, 180, '#fffaa9');
      el(0, 0, 25 + q * 170, 25 + q * 170, null, 9, '#ffde6c');
    });
  }
  if (wave >= 0 && wave < 0.41) {
    let reach = 740 * out(s(wave, 0, 0.27));
    let a = Math.max(448, xx - reach),
      b = Math.min(1224, xx + reach);
    group(0, 473, 1, 0, 1 - at(wave, 0.18, 0.41), () => {
      rr(a, -18, b - a, 36, 17, ly(-18, 36, '#ffb50900', '#ffea85', '#ffb50900'));
      rr(a, -4, b - a, 8, 4, '#fffddf');
      spark(a, 0, 43);
      spark(b, 0, 43);
    });
  }
  let q = s(w, 0.21, 0.56);
  if (q > 0 && q < 1) group(836, 473, 1, 0, Math.pow(1 - q, 2) * 0.9, () => halo(0, 0, 635, 350, '#fff6bd'));
  for (let j = 0; j < 32; j++) {
    let u = w - 0.24 - (j % 7) * 0.071;
    if (u <= 0 || u >= 1.21) continue;
    let side = j % 2 === 0 ? 1 : -1,
      a = ((j * 41) % 23) / 23;
    let x = 836 + side * (242 + u * (239 + 214 * a)),
      y = 588 - (525 + 550 * a) * u + 680 * u * u;
    group(x, y, 0.61 + 0.48 * a, u * (5 + a * 4), at(u, 0, 0.12) * (1 - at(u, 0.78, 1.18)), () => {
      if (j % 3 === 0) {
        c.scale(0.17 + 0.83 * Math.abs(Math.cos(u * 10 + j)), 1);
        c.drawImage(token[0], -40, -40, 80, 80);
      } else if (j % 3 === 1) spark(0, 0, 24);
      else rr(-4, -10, 8, 20, 2, ['#ffe926', '#ff9164', '#8bffff'][j % 3]);
    });
  }
}
