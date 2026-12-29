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
