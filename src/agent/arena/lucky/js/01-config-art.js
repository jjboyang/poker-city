const lucky=(()=>{
// 与 1223 对齐。下标按青铜、白银、黄金排列，时间以毫秒计。
const LIMIT = 3,
  BOUNTY = [10, 20, 40, 60, 100],
  HAMMER_RATE = 3;
const SPEED_MS = 5000,
  cardGifts = [60, 180, 360];
const floors = [15, 30, 50],
  pairs = [23, 45, 75],
  protectionMs = 7200000;
const oddsSingle = [0.5, 0.4, 0.3],
  oddsTriple = [0.1, 0.15, 0.2];
// 每项 5%   0 金币，1 蓝盾，2 偷袭，3 加速，4 奇遇，6 金锤
const rewardPools = {
  win: [0, 0, 0, 0, 0, 6, 6, 6, 6, 1, 2, 2, 2, 2, 4, 4, 4, 4, 3, 3],
  loss: [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 4, 4, 4, 4, 3, 3],
};
// 复用主牌桌的蓝色桌布和小蓝立绘。静态面板与牌背只在资源就绪时绘制一次。
const metals = [
  ['#fff6ce', '#ffbc80', '#a84f28', '#ffcc94', '#cd7441'],
  ['#ffffff', '#c7edff', '#699be3', '#eefaff', '#94caff'],
  ['#ffffce', '#ffdc76', '#df8726', '#ffef9b', '#ffb731'],
];
const tierInk = [
  ['#f6aa6f', '#bc5a35', '#6e3029'],
  ['#74deff', '#258bec', '#12439a'],
  ['#4672c6', '#213f91', '#0d2058'],
];
const spadePath =
  'M0 -61 C-14 -40 -56 -24 -56 5 C-56 37 -22 46 -6 22 Q-6 43 -24 53 L24 53 Q6 43 6 22 C22 46 56 37 56 5 C56 -24 14 -40 0 -61Z';
function tierMark(k, x, y, scale) {
  group(x, y, scale, 0, 1, () => {
    const edge = ly(-54, 106, ...metals[k]);
    c.lineJoin = 'round';
    if (k === 0) {
      path('M0 -55 L41 0 0 55 -41 0Z', edge, 4, '#fff0ba');
      path('M0 -43L29 0 0 43 -29 0Z', ly(-43, 86, '#fffbd6', '#ffa44a', '#cf571b'), 2, '#8b3821');
      path('M0 -41V0H-28Z M0 41V0H28Z', '#ffffff88');
      path('M0 40V0H-28Z', '#97421c70');
    } else if (k === 1) {
      star(0, 0, 56, edge);
      star(0, 0, 37, '#edfaff');
    } else {
      path('M-53 -29L-23 -10 0 -45 23 -10 53 -29 39 27 Q0 20 -39 27Z', edge, 4, '#fff5be');
      path('M-39 38Q0 32 39 38', null, 8, '#ffe896');
      for (const [a, b] of [
        [-53, -29],
        [0, -45],
        [53, -29],
      ])
        el(a, b, 6, 6, '#fff8c5');
      path('M0 -19 L11 -4 0 11 -11 -4Z', '#ff9721', 2, '#fff9d3');
    }
  });
}
function card(k, front = false) {
  return paint(canvas(226, 298), () => {
    c.translate(113, 149);
    const rim = ly(-139, 278, ...metals[k]),
      ink = tierInk[k];
    rr(-104, -137, 208, 278, 20, '#061435');
    rr(-103, -139, 206, 276, 19, rim, 3, '#fffef3');
    rr(-97, -133, 194, 264, 14, front ? '#a4bcda' : ink[2], 2, '#152e5866');
    rr(
      -93,
      -129,
      186,
      256,
      12,
      front ? ly(-130, 260, '#d4e7ff', '#ffffff', '#ffffff', '#edf6ff', '#bad7fa') : ly(-130, 265, ...ink),
      2,
      '#ffffffc2',
    );
    c.save();
    rr(-92, -128, 184, 254, 12);
    c.clip();
    if (!front) {
      for (let j = -245; j < 250; j += 22)
        path('M' + j + ' -130l260 260 M' + j + ' -130l-260 260', null, 1, '#ffffff23');
      halo(-8, -90, 156, 180, '#ffffff', 0.21);
      rr(-84, -119, 168, 236, 9, null, 1.6, '#ffffff89');
      for (const side of [0, P]) {
        group(0, 0, 1, side, 1, () => {
          path('M-84 -74 V-110Q-84 -119 -75 -119H-40L-53 -106H-71V-88Z', rim);
          path('M84 -74 V-110Q84 -119 75 -119H40L53 -106H71V-88Z', rim);
          path('M-39 -97H-10L0 -106 10 -97H39L0 -92Z', rim);
          path('M0 -86L71 -10V8L0 -77 -71 8V-10Z', '#ffffff45');
        });
      }
      group(0, 3, 1.13, 0, 1, () => {
        c.shadowColor = '#061d5880';
        c.shadowBlur = 8;
        c.shadowOffsetY = 5;
        path(spadePath, ly(-64, 120, ink[1], ink[2]), 7, rim);
        c.shadowColor = 'transparent';
        group(0, -2, 0.9, 0, 1, () => path(spadePath, null, 1.5, '#ffffff75'));
        tierMark(k, 0, -3, k === 2 ? 0.58 : 0.62);
      });
    } else {
      for (const a of [0, P])
        group(0, 0, 1, a, 1, () => {
          group(-72, -105, 0.175, 0, 0.6, () => path(spadePath, ink[1]));
          path('M-53 -105H56', null, 1, '#7899c34d');
        });
    }
    c.restore();
  });
}
function arenaTitle(text, x, y, size) {
  group(x, y, 1, 0, 1, () => {
    c.transform(1, 0, -0.12, 1, 0, 0);
    label(text, 0, 4, size, '#95521b', '#0a1d48', 1000, 5);
    label(text, 0, 0, size, ly(-size * 0.44, size, '#fffff7', '#fff3bf', '#ffc559', '#ffeec0'), null, 1000);
  });
}
let plainTop;
function buildStage() {
  return paint(canvas(), () => {
    c.save();
    c.shadowColor = '#000820aa';
    c.shadowBlur = 48;
    c.shadowOffsetY = 18;
    rr(302, 40, 1068, 819, 36, '#0b1c44', 3, '#4b8cd3');
    c.restore();
    rr(
      307,
      44,
      1058,
      809,
      32,
      ly(40, 822, '#285696', '#0e315e', '#081b3d'),
      3,
      ly(46, 810, '#e8faff', '#6ea3e8', '#8cbeee', '#487ab8'),
    );
    rr(316, 53, 1040, 791, 26, '#0b244c', 2, '#051a38');
    c.save();
    c.clip();
    c.globalAlpha = 0.76;
    c.drawImage($('cloth'), 237, 25, 1200, 898);
    c.globalAlpha = 1;
    rr(315, 52, 1042, 793, 0, ly(52, 793, '#0b346abb', '#0445954d', '#0d387050', '#071a3be8', '#081939'));
    halo(836, 460, 550, 370, '#3596ff', 0.86);
    halo(836, 520, 426, 202, '#53bfff', 0.52);
    for (const side of [-1, 1])
      group(836, 0, 1, 0, 1, () => {
        c.scale(side, 1);
        path('M125 46H504L250 597H-140Z', ly(53, 541, '#a4daff26', '#e9faff00'));
        path('M351 55H515L384 515H204Z', ly(53, 460, '#bfe9ff14', '#ffffff00'));
      });
    el(836, 603, 500, 42, null, 2, '#b0ebff33');
    el(836, 603, 468, 33, '#1864bf40', 1.5, '#d2f7ff33');
    rr(315, 52, 1042, 123, 0, ly(52, 123, '#205599ee', '#0a2a5aed'));
    halo(836, 56, 397, 150, '#47aaff', 0.44);
    rr(316, 173, 1040, 2, 1, lx(316, 1040, '#73afff11', '#b9e5ff', '#73afff11'));
    // 复用标题装饰绘制前的原画面，比较时替换标题，不改变牌位和窗口尺寸。
    plainTop = canvas(838,104);
    plainTop.getContext('2d').drawImage(c.canvas,417,61,838,104,0,0,838,104);
    for (let dir of [1, -1])
      group(836, 111, 1, 0, 0.95, () => {
        c.scale(dir, 1);
        path('M169 0L187 -5 355 0 187 5Z', lx(169, 194, '#ffe897', '#ffd17a00'));
        path('M148 0L156 -8 164 0 156 8Z', '#fff0b9');
      });
    arenaTitle('幸运底牌', 836, 111, 60);
    c.restore();
  });
}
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
let items,
  panelArt,
  bot,
  backs = [],
  cardFronts = [],
  token = [],
  light;
const tierGap = 270, coordinates = [836 - tierGap, 836, 836 + tierGap];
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
function layers(raidIcon) {
  panelArt = buildStage();
  // 主牌桌的四人头像图集，小蓝朝向三张底牌。
  bot = paint(canvas(484, 476), () => c.drawImage(faces, 570, 126, 484, 476, 0, 0, 484, 476));
  for (let i = 0; i < 3; i++) {
    backs.push(card(i));
    cardFronts.push(card(i, true));
  }
  for (let i = 0; i < 6; i++) {
    // 眼罩的同一张透明贴图用于滚轴、奖励、试玩入口和潜入动画。
    if (i === 2) {
      token.push(paint(canvas(448, 448), () => {
        c.imageSmoothingQuality = 'high';
        c.drawImage(raidIcon, 15, 19, 418, 418);
      }));
    } else token.push(paint(canvas(186, 186), () => sprite(i, 93, 93, 186)));
  }
  light = paint(canvas(116, 116), () => {
    halo(58, 58, 58, 58, '#ffad27', 0.85);
    path('M58 4 Q61 55 112 58 Q61 61 58 112 Q55 61 4 58 Q55 55 58 4 Z', '#ffffe2');
  });
}
function spark(x, y, r) {
  if (r > 1) c.drawImage(light, x - r, y - r, r * 2, r * 2);
}
// 激活、底牌与升档共用同一条阶段线。progress 的整数位对应已到达的档位。
function stageTrail(x, y, gap, scale, progress, t, pick = -1, arrival = 0) {
  const value = Math.max(0, Math.min(2, progress));
  const node = Math.round(value);
  const moving = value > 0 && value < 2 && !Number.isInteger(value);
  const time = reduced ? 0 : t;
  const end = (value - 1) * gap;
  group(x, y, 1, 0, 1, () => {
    // 轨道贯穿三枚徽章，只有真正升档时才改变已点亮的长度。
    group(0, 0, 1, 0, 1, () => {
      c.scale(1, scale);
      rr(-gap, -6, 2 * gap, 14, 7, '#092452', 2, '#74afeb');
      rr(-gap, -3, 2 * gap, 8, 4, ly(-3, 8, '#18386a', '#386395'));
      if (value > 0) {
        c.save();
        c.shadowColor = '#ffad27aa';
        c.shadowBlur = 9;
        rr(-gap, -5, gap * value, 12, 5, ly(-5, 12, '#fffcdc', '#ffe287', '#ffaa19', '#ffce59'));
        c.restore();
        rr(-gap, -4, gap * value, 3, 1.5, '#fff6b0');
      }
      for (const index of [0.5, 1.5]) {
        const passed = value >= index;
        group((index - 1) * gap, 1, 0.86, 0, 1, () => {
          path('M-14 0L0 -12L14 0L0 12Z', passed ? '#b8670b' : '#133d72');
          path('M-12 0L0 -10L12 0L0 10Z', passed ? '#ffdf65' : '#6a9ad0');
          path('M-12 0L0 -10L12 0L0 0Z', passed ? '#fffacd' : '#addaff');
        });
      }
      if (moving && !reduced) {
        const trail = Math.min(100, gap * value);
        rr(end - trail, -9, trail, 18, Math.min(9, trail * 0.5), lx(end - trail, trail, '#fff9bd00', '#fff99c'));
        halo(end, 0, 67, 34, '#ffb024', 0.9);
        spark(end, 0, 40);
      }
    });
    for (let i = 0; i < 3; i++) {
      const ahead = i > node,
        reached = i < node;
      const strength = smooth(Math.max(0, 1 - Math.abs(value - i)));
      const pulse = i === node && !reduced ? arrival : 0;
      const r = 31 + strength * 8 + pulse * 4;
      group((i - 1) * gap, 0, scale, 0, 1, () => {
        if (strength > 0) {
          halo(0, 0, 92, 65, '#ffb22a', strength * (0.57 + 0.07 * Math.sin(time * 3)));
          halo(0, 0, 57, 47, '#fff4ac', strength * 0.6);
        }
        if (i === pick) {
          halo(0, 0, 69, 55, '#96e9ff', 0.48);
          el(0, 0, r + 5, r + 5, null, 2, '#d5faff');
        }
        // 金属边和内圈分两层绘制。未到达的阶段保留图案颜色。
        el(0, 3, r + 1, r + 1, '#04194280');
        const ring =
          strength > 0.5
            ? ['#ffffe7', '#ffdf78', '#f8a12b', '#fff8a7']
            : reached
              ? ['#fff3c9', '#f5be5b', '#b97216', '#ffdb78']
              : ['#c3e5ff', '#829fc8', '#5075a8', '#a8c9ef'];
        el(0, 0, r, r, ly(-r, 2 * r, ...ring), 1.5, strength > 0.5 ? '#fffdd0' : '#143864');
        const inside = r - (strength > 0.5 ? 5 : 3);
        el(
          0,
          0,
          inside,
          inside,
          ly(-inside, 2 * inside, '#0a204a', '#15417a', strength > 0.5 ? '#237af1' : '#27609e'),
          1.7,
          '#082348',
        );
        el(0, 0, inside - 2, inside - 2, null, 1.3, '#83caff85');
        group(0, i === 2 ? 1 : 0, 1, 0, ahead ? 0.78 : 1, () => {
          tierMark(i, 0, 0, (inside - 2) / [64, 61, 68][i]);
        });
        if (reached) {
          group(22, 19, 1, 0, 1, () => {
            el(0, 0, 11.5, 11.5, ly(-11, 22, '#fff8a5', '#ffc537'), 1.7, '#654115');
            c.lineJoin = 'round';
            c.lineCap = 'round';
            path('M-5 0 L-1 4 L6 -4', null, 3.8, '#78400d');
          });
        }
        if (strength > 0.5) {
          spark(0.72 * r, -0.69 * r, (14 + 5 * Math.sin(time * 3.5)) * strength);
          if (pulse > 0) el(0, 0, r + 8, r + 8, null, 2, 'rgba(255,253,188,' + pulse + ')');
        }
        const tone = i === node ? '#ffeb94' : reached ? '#fff4da' : '#c4dcfa';
        label(names[i], 0, 62, 28 + 3 * strength, tone, '#0a2655', 900, 3.5);
      });
    }
  });
}
function tip(i, k) {
  if (k <= 0) return;
  let x = coordinates[i],
    dx = (1 - i) * 94;
  group(x, i === 2 ? 350 : 309, k, 0, Math.min(1, k * 2), () => {
    const a = ['#1e5395', '#0c2650'];
    let left = dx - 228;
    c.shadowColor = '#000844aa';
    c.shadowBlur = 20;
    c.shadowOffsetY = 12;
    rr(left, 18, 456, 173, 20, ly(18, 173, ...a), 3, metals[i][1]);
    c.shadowColor = 'transparent';
    path('M-19 20 L0 -2 L19 20', a[0], 3, metals[i][1]);
    group(left + 85, 106, 0.46, -0.13, 1, () => c.drawImage(backs[i], -113, -149));
    label(['青铜', '白银', '黄金'][i] + '底牌', left + 280, 61, 39, '#fff6b0', '#6c3419', 900, 4);
    c.drawImage(token[0], left + 154, 88, 48, 48);
    label('保底  ' + [15, 30, 50][i], left + 281, 112, 33, '#fff', '#2d1849', 900, 3);
    label('金币三连  +' + [45, 90, 150][i], left + 278, 156, 27, '#fff6d6', '#24124c', 700, 3);
    rr(left, 201, 456, 68, 16, '#07183cf5', 2, '#a4d3ff');
    c.drawImage(token[2], left + 14, 207, 57, 57);
    label('最高 ' + [60, 120, 200][i] + ' 金', left + 145, 235, 26);
    c.drawImage(token[3], left + 227, 207, 57, 57);
    label(cardGifts[i] + ' 张', left + 360, 235, 28);
  });
}
function meter(p, m, t) {
  group(836, 734, 1 + 0.04 * Math.sin(P * s(t, 0.15, 0.47)), 0, 1, () => {
    rr(-282, -24, 564, 48, 24, ly(-24, 48, '#03132d', '#0e3163'), 3, '#97cbfc');
    c.save();
    rr(-276, -18, 552, 36, 18);
    c.clip();
    if (p > 0) {
      rr(-276, -18, 552 * p, 36, 17, ly(-18, 36, '#a7ffe2', '#36d993', '#11a872', '#52e498'));
      for (let i = -260; i < 552 * p - 288; i += 34) path('M' + i + ' -18l-17 36h14l17 -36Z', '#ffffff1c');
    }
    c.restore();
    label(m, 0, 0, 31, '#ffffff', '#032341', 900, 4);
  });
}
let triple = false,
  clockTime = 0,
  slot = -1,
  round,
  first = [],
  ready = false;
const hit = () => (round.help ? (triple ? 2.74 : 2.1) : 1.3);
// 预拉、拨过一格、回弹锁定。手套、滑钮和滚带始终共享同一位移。
function dial(d) {
  return -0.1 * at(d, 1.97, 2.18) + 1.18 * at(d, 2.18, 2.53) - 0.1 * at(d, 2.53, 2.66) + 0.02 * at(d, 2.66, 2.74);
}
function focus(d) {
  return triple && round.help && !reduced ? at(d, 1.36, 1.78) * (1 - at(d, 2.81, 3.0)) : 0;
}
// 只在目标牌旁让出一个停靠位。中间牌的右侧净空 160px，边牌让出外侧。
const slotShift = [
  [42, 47, 50],
  [-78, -72, 67],
  [-50, -47, -42],
];
function px(i, d) {
  return 836 + (i - 1) * 243 + (slot < 0 ? 0 : slotShift[slot][i] * focus(d));
}
function triplePop(w) {
  if (!triple || reduced) return 0;
  return .082 * at(w,.17,.32) - .10 * at(w,.32,.47) + .018 * at(w,.47,.62);
}
let wealth = [];
const symbolArt = (id) => (id === 0 ? wealth[round.tier] || token[0] : token[id]);
function reel(i, d) {
  const h = focus(d),
    dir = round.dir,
    shift = dial(d),
    cell = 214 - 51 * h,
    // 抵消外框的 10% 放大，中心图案始终占 176px。相邻格只露边缘。
    diam = 176 / (1 + 0.1 * h);
  const offset = dir * shift;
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
  const a = Math.floor(-offset),
    speed = Math.sin(P * s(d, 2.18, 2.53));
  for (let n = a - 1; n <= a + 2; n++) {
    const y = (n + offset) * cell;
    if (Math.abs(y) > 125 + diam / 2) continue;
    const sym = glyph(n),
      b = diam / 2;
    group(0, y, 1, 0, 1, () => {
      if (n === -dir && h > 0) halo(0, 0, 104, 98, '#ffc445', h * 0.87);
      if (speed > .01) {
        const blur = 11 * speed;
        group(0, 0, 1, 0, 0.16, () => {
          c.drawImage(symbolArt(sym), -b, -b - blur, diam, diam);
          c.drawImage(symbolArt(sym), -b, -b + blur, diam, diam);
        });
      }
      c.drawImage(symbolArt(sym), -b, -b, diam, diam);
    });
  }
  if (h > 0) {
    for (const side of [-1, 1]) {
      const incoming = side === -dir;
      group(0, 0, 1, 0, h * (1 - at(d, 2.51, 2.75)), () => {
        c.scale(1, side);
        rr(-91, 81, 182, 44, 0, ly(81, 44, '#0e2a5500', incoming ? '#ef950e33' : '#14325d88'));
        rr(-90, 81, 180, 2, 0, incoming ? '#ffbc3b' : '#8397bd');
        if (incoming) {
          spark(-54, 82, 12 + 5 * Math.sin(d * 21));
          spark(46, 82, 10);
        }
      });
    }
  }
  c.restore();
}
// 仅存放试玩表现偏好。对比读取一次开奖的快照，不走抽奖和结算。
