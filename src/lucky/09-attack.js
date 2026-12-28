const sites = ['招牌', '贵宾桌', '奖杯柜'],
  centers = [346, 836, 1326];
const samples = [
  ['选楼攻击', '普通锤 · 赏金 20', 'first', null, false, [3, 3, 3], 0, 0, 20, 1],
  ['小蓝代打', '优先击破 · 赏金 40', 'auto', null, false, [3, 1, 2], 0, 1, 40, 2],
  ['复仇反击', '可切换金锤', 'rev', null, false, [2, 1, 3], 0, 1, 40, 2],
  ['青铜入库', '先攻击 · 获得 1 把', 'normal', 0, false, [3, 3, 3], 0, 0, 20, 1],
  ['白银入库', '先攻击 · 获得 1 把', 'normal', 1, false, [3, 2, 1], 0, 1, 40, 2],
  ['黄金满仓', '已有 3 把 · 可折金', 'normal', 2, false, [2, 3, 1], 0, 3, 60, 4],
  ['高额赏金', '小蓝推荐 · 可得 270 金', 'normal', null, false, [3, 1, 2], 0, 2, 60, 4],
  ['护盾抵挡', '金锤不消耗', 'rev', null, false, [1, 2, 3], 1, 1, 60, 3],
  ['托管金锤', '已开自动金锤 ≥60', 'auto', null, false, [1, 3, 3], 0, 1, 100, 5, 60],
];
const hall = new Image(),
  furniture = new Image();
hall.src = '{{asset:lucky/hall.jpg}}';
const probe = document.createElement('i');
probe.className = 'lcProp';
probe.style.display = 'none';
document.body.append(probe);
furniture.src = getComputedStyle(probe).backgroundImage.slice(5, -2);
probe.remove();
const artReady = Promise.all([hall.decode(), furniture.decode()]);
let battle = null,
  steel = null;
function strikeLab() {
  box(
    'attackLab',
    '建筑攻击试玩',
    '<div class="lcGrid">' +
      samples
        .map(([title, hint, tag, tier], i) =>
          btn(
            'lcTry' + i,
            (i === 7 ? pic(1) : tier == null ? pic([6, 5, 2, 6, 6, 6, 5, 1, 6][i]) : tierPic(tier, 58)) +
              title +
              '<span>' +
              hint +
              '</span>',
            'lcTile',
          ),
        )
        .join('') +
      '</div><div class="lcFlex">' +
      pill('lcLab', '底牌试玩') +
      pill('lcChain', '偷袭联动') +
      pill('lcClose', '返回', true) +
      '</div><div class="lcSub">点选场景直接进入胜局结算　·　试玩与正式存档独立</div>',
    'lcLabBox strikeGrid',
  );
}
// 仅合计本局即时到账的金币。道具折金已计入底牌，经营与名望独立。
function earnings9(pending = false) {
  const l = lastScore,
    a = l.strike,
    x = pending ? null : l.result,
    r = l.raidResult;
  const lines = [];
  if (a)
    lines.push([
      a.block
        ? '护盾抵挡' + (a.multi > 1 ? ' · 金锤保留' : '')
        : sites[a.i] + ' · ' + a.outcome + (a.spent ? ' · 金锤3倍' : ''),
      a.gold,
    ]);
  if (x) {
    lines.push([names[x.tier] + '底牌', x.coins]);
    if (l.eventCoins) lines.push([l.eventName || '奇遇', l.eventCoins]);
    if (r) lines.push([r.vault ? '秘密金库' : '偷袭' + users8[r.owner][0], r.total]);
  }
  const total = lines.reduce((sum, r) => sum + r[1], 0);
  const loot =
    x && [1, 3, 6].includes(x.item) && x.credited !== 0
      ? pic(x.item) + '<small>+' + (x.credited ?? x.qty) + '</small>'
      : '';
  return { total, lines, loot };
}
function total9(pending = false) {
  const box = $('earned9');
  if (!box || !lastScore) return;
  const { total, lines, loot } = earnings9(pending);
  box.innerHTML = lines.length
    ? btn(
        'lcSum',
        '<span>额外获得</span>' + pic(0) + '<strong>+' + num(total) + '</strong>' + loot + '<em>明细 ›</em>',
        'sum9',
      )
    : '';
  box.hidden = !lines.length;
}
function bill9() {
  if (!lastScore) return;
  const { total, lines } = earnings9(),
    l = lastScore,
    x = l.result;
  let body = lines
    .map(([name, g]) => '<div class="lcBillRow"><span>' + name + '</span><strong>+' + num(g) + '</strong></div>')
    .join('');
  if (x?.item && ![2, 4].includes(x.item) && x.credited !== 0)
    body += '<div class="lcBillRow"><span>道具</span><strong>' + x.prize + '</strong></div>';
  if (l.eventText && !l.eventCoins && !l.raidResult)
    body += '<div class="lcBillRow"><span>奇遇</span><strong>' + l.eventText + '</strong></div>';
  box(
    'summary',
    '本局额外金币　+' + num(total),
    body +
      '<div class="lcFlex" style="margin-top:28px">' +
      (l.strike ? pill('lcReview', '回放攻击') : '') +
      (x ? pill('lcDetail', '底牌详情') : '') +
      pill('lcClose', '返回', true) +
      '</div>',
    'lcBill',
  );
}
function pickBuilding() {
  const n = Math.min(...state.hp.filter(Boolean));
  return choose([0, 1, 2].filter((i) => state.hp[i] === n));
}
function commitHit(i, agent = false) {
  const p = state.pending;
  if (!p || p.record || !state.hp[i]) return;
  const block = state.ward > 0,
    hp = state.hp.slice(),
    after = hp[i] - Number(!block);
  const autoUse = !p.manual && p.lv >= 5 && state.autoGold && p.bounty >= state.autoGold && !block;
  const multi = state.hammers > 0 && (p.manual ? p.multi === HAMMER_RATE : autoUse) ? HAMMER_RATE : 1;
  const spent = !block && multi > 1,
    bounty = p.bounty;
  const gold = block ? 5 : Math.floor(bounty * (after ? 1 : 1.5) * multi);
  const a = {
    i,
    hp,
    block,
    after,
    bounty,
    gold,
    multi,
    spent,
    manual: p.manual,
    agent,
    outcome: block ? '被抵挡' : after ? '命中' : '击破',
  };
  if (block) state.ward--;
  else state.hp[i] = after;
  if (spent) state.hammers--;
  state.coins += gold;
  p.record = a;
  if (!previewing) storeOpponent();
  save();
  battle.record = a;
  battle.start = null;
}
function endStrike() {
  if (!battle?.record) return;
  const b = battle;
  battle = null;
  if (b.review) {
    close();
    return;
  }
  const p = state.pending;
  lastScore.strike = b.record;
  state.pending = null;
  if (!p.legacy) {
    lastScore.before.coins = state.coins;
    lastScore.before.hammers = state.hammers;
    advanceLucky(p.r, p.plan, p.now);
  } else save();
  close();
  bank.animate([{ filter: 'brightness(2)' }, { filter: 'brightness(1)' }], { duration: 330 });
  if (!p.legacy) present();
}
function assetAt(i, size) {
  const w = furniture.width / 3,
    h = furniture.height / 3;
  c.drawImage(furniture, (i % 3) * w, Math.floor(i / 3) * h, w, h, -size / 2, -size / 2, size, size);
}
// 公用舞台。静态景深预烘焙，交互层仍使用原牌馆坐标。
let scenery,
  skyEdge,
  hammerArt = [],
  propArt = [];
const groundY = [510, 421, 507],
  fade5 = (x) => Math.min(1, Math.max(0, x)),
  mix5 = (a, b, t) => a + (b - a) * t;
function bakeScene() {
  if (scenery) return;
  scenery = paint(canvas(), () => {
    c.drawImage(hall, 0, 0, W, H);
    c.save();
    c.filter = 'blur(6px) saturate(.79)';
    c.drawImage(hall, -9, -9, W + 18, H + 18);
    c.restore();
    c.save();
    c.globalAlpha = 0.33;
    c.drawImage(hall, 0, 0, W, H);
    c.restore();
    rr(0, 0, W, H, 0, ly(0, H, '#14132cb5', '#2f18354f', '#c3671e08', '#89240812', '#2310288b'));
    halo(846, 342, 757, 534, '#ffd066', 0.25);
    const g = c.createRadialGradient(836, 445, 355, 836, 440, 986);
    g.addColorStop(0, '#310c0a00');
    g.addColorStop(1, '#20133288');
    rr(0, 0, W, H, 0, g);
  });
  for (let id of [3, 1, 4]) {
    propArt.push(
      paint(canvas(500, 500), () => {
        c.translate(250, 250);
        c.shadowColor = '#45110480';
        c.shadowBlur = 14;
        c.shadowOffsetY = 16;
        assetAt(id, 448);
      }),
    );
  }
  skyEdge = paint(canvas(2080, 560), () => {
    for (let k of [0, 1, 2]) {
      for (let i = 0; i < 19; i++) {
        let y = 158 + k * 101 + Math.cos(i * 1.93) * 39,
          r = 126 + Math.sin(i * 41) * 19;
        el(
          10 + 117 * i,
          y,
          r * 1.19,
          r,
          ly(y - r, r * 2, '#fffdf8', k ? '#ffeacf' : '#ffe8ce', k ? '#ffcba5' : '#f9a690'),
        );
      }
    }
    rr(0, 411, 2080, 150, 0, ly(410, 149, '#ffdfba', '#fff7db'));
  });
  hammerArt = [false, true].map((gold) =>
    paint(canvas(420, 500), () => {
      c.translate(210, 137);
      c.lineJoin = 'round';
      const side = gold ? '#923108' : '#11265c',
        hi = gold ? '#fff7ba' : '#eeffff',
        mid = gold ? '#ffb715' : '#55c8ff',
        low = gold ? '#cb5201' : '#2176cd';
      rr(-32, 43, 64, 290, 21, lx(-32, 64, '#321c3a', '#884221', '#d9873b', '#843520', '#341e36'), 7, '#261532');
      for (let j = 0; j < 7; j++)
        group(0, 146 + 21 * j, 1, -0.16, 1, () =>
          rr(-34, -10, 68, 21, 10, ly(-10, 21, '#b96939', '#5c2931'), 2, '#311e33'),
        );
      for (let y of [89, 290]) rr(-42, y, 84, 34, 11, lx(-42, 84, side, mid, hi, mid, low), 5, side);
      path(
        'M-155 -98 L138 -98 L178 -69 L178 69 L145 95 L-150 95 L-178 65 L-178 -65Z',
        ly(-97, 193, hi, mid, low),
        8,
        side,
      );
      rr(-145, -76, 294, 151, 27, ly(-76, 152, hi, mid, low, side), 4, hi);
      for (let k of [-1, 1])
        group(147 * k, 0, 1, 0, 1, () => {
          rr(-41, -108, 82, 210, 23, lx(-40, 80, low, mid, hi, mid), 7, side);
          rr(-33, -97, 66, 186, 18, ly(-97, 184, '#ffffff', hi, mid, low, side), 3, hi);
          rr(-25, -81, 50, 27, 11, '#ffffffb3');
        });
      path('M0 -92 L88 -3 L0 85 L-88 -3Z', ly(-94, 180, '#fffbd2', '#ffce53', '#ed7e09'), 6, side);
      path(
        'M0 -72 L67 -3 L0 64 L-67 -3Z',
        ly(-70, 135, gold ? '#ff652e' : '#375ab7', gold ? '#a01c02' : '#101d65'),
        3,
        '#fff7b6',
      );
      label('♠', 0, -5, 75, '#fffcda', null);
      path('M-96 -64 L-24 -64 L-95 -15Z', '#ffffff45');
    }),
  );
}
function mallet(x, y, r, z, gold, op = 1) {
  group(x, y, z, r, op, () => {
    c.drawImage(hammerArt[+gold], -210, -137);
    spark(-129, -90, 22 + 17 * Math.cos(clockTime * 8));
  });
}
function rollIn(u) {
  if (u <= 0 || u >= 1) return;
  const d = 1 - Math.abs(2 * u - 1) ** 1.42;
  for (const j of [-1, 1]) {
    c.save();
    c.translate(836 + Math.sin(u * P) * 60 * j, 470 + j * (1150 - d * 785));
    c.scale(1, j);
    c.drawImage(skyEdge, -1040, -458);
    c.restore();
  }
  rr(0, 0, W, H, 0, 'rgba(255,249,228,' + d ** 4 + ')');
}
function glints(x, y, w, h, time, count = 12) {
  for (let i = 0; i < count; i++) {
    const f = (time * 0.46 + i * 0.376) % 1;
    spark(x + w * Math.sin(i * 41.7 + f * 0.62), y + h * (1 - 2 * f), Math.sin(f * P) ** 3 * (i % 3 === 0 ? 25 : 10));
  }
}
function spiral(x, y, r, k, op, col) {
  group(x, y, r * 0.01, k, op, () => {
    for (let i = 0; i < 21; i++)
      group(0, 0, 1, (i * T) / 21, 1, () => path('M-4 -18 L0 -' + (82 + 17 * Math.cos(i * 4)) + ' L4 -18Z', col));
  });
}
function glintMark(x, y, r, t, hot) {
  group(x, y, r * (hot ? 1.13 : 1), 0, 1, () => {
    halo(0, 0, 98, 98, '#ff2031', 0.55);
    let k = 43 + Math.sin(5 * t) * 3;
    el(0, 0, k, k, '#ff0d2236', 10, '#c91f32');
    el(0, 0, k, k, null, 5, '#fff');
    for (let i = 0; i < 4; i++)
      group(0, 0, 1, (i * P) / 2, 1, () => {
        rr(-6, -k - 18, 12, 38, 6, '#fff', 4, '#dc1b35');
      });
    el(0, 0, 8, 8, '#ff2033', 3, '#fff');
  });
}
function cash5(x, y, gain, progress, count = 14) {
  for (let j = 0; j < count; j++) {
    let v = s(progress, (0.27 * j) / count, 0.71 + (0.29 * j) / count);
    if (v <= 0 || v >= 1) continue;
    let a = out(s(v, 0, 0.44)),
      b = s(v, 0.19, 1) ** 1.7,
      dx = 138 * Math.sin(j * 2.41) * a,
      dy = -(106 + 135 * Math.sin(j * 7.2) ** 2) * a + v * 220;
    const fight = mode === 'strike';
    let xx = mix5(x + dx, fight ? 836 : 828, b),
      yy = mix5(y + dy, fight ? 490 : 84, b) - 135 * Math.sin(P * b);
    const weight =
      1 -
      0.75 * (1 - at(Math.abs(xx - 836), 90, 290)) * (1 - at(Math.abs(yy - 462), 78, 146)) * at(progress, 0.03, 0.19);
    group(
      xx,
      yy,
      0.64 + 0.38 * Math.sin(v * P),
      Math.sin(j + v * 6) * 0.7,
      Math.min(1, v * 17) * (1 - at(v, 0.74, 1)) * weight * (fight ? 1 - at(progress, 0.23, 0.57) : 1),
      () => {
        if (!(j % 3)) spark(5, 33, 24);
        c.scale(0.4 + 0.6 * Math.abs(Math.sin(j + v * 8)), 1);
        c.drawImage(token[0], -43, -43, 86, 86);
      },
    );
  }
}
function fadeOwner9() {
  const badge = $('owner8');
  if (badge && !badge.classList.contains('fade9')) badge.classList.add('fade9');
}
function moneyText(gold, x, y, z, tag) {
  group(x, y, z, 0, 1, () => {
    const digits = '+' + num(gold);
    halo(0, 0, 308, 135, '#fda222', 0.32);
    if (tag) label(tag, 0, -108, 44, '#fffef8', '#2a142a', 900, 6);
    c.font = '1000 125px Arial';
    const w = c.measureText(digits).width;
    c.drawImage(token[0], -w / 2 - 65, -49, 104, 104);
    label(digits, 59, 9, 125, '#bc5002', '#4d210e', 1000, 12);
    label(digits, 59, 0, 125, ly(-61, 122, '#fffcdc', '#fff083', '#ffce2b', '#ff9e04'), '#783406', 1000, 6);
    spark(51 + w / 2, -37, 27);
  });
}
function take9(gold, y, bop = 0) {
  group(836, y, 1 + bop * 0.043, 0, 1, () => {
    const digits = '+' + num(gold);
    c.font = '1000 75px Arial';
    const w = c.measureText(digits).width;
    c.drawImage(token[0], -w / 2 - 51, -36, 76, 76);
    label(digits, 42, 0, 75, ly(-34, 73, '#fffad5', '#ffe476', '#ffb628'), '#4a1c07', 1000, 7);
  });
}
// 火花沿撞击法线喷射，碎块先飞出再下坠。
function impact5(x, y, t, blue, broken) {
  if (t < 0 || t > 0.96) return;
  const tint = blue ? '#5aeaff' : '#ffd545',
    end = out(s(t, 0, 0.45)),
    alpha = 1 - at(t, 0.08, 0.47);
  group(x, y, 1, 0, alpha, () => {
    halo(0, 0, 421, 394, tint, blue ? 0.42 : 0.91);
    halo(0, 0, 230, 210, '#ffffff', blue ? 0.38 : 0.85);
    el(0, 0, 57 + end * 280, 57 + end * 241, null, 18 * (1 - end) + 1, '#fffeef');
    spiral(0, 0, 190 + 145 * end, 0.12, 0.95, blue ? '#d9ffff' : '#fff8bc');
  });
  for (let j = 0; j < (broken ? 37 : 20); j++) {
    const a = j * 2.4,
      r = 200 + 420 * Math.sin(231 * j) ** 2,
      v = s(t, 0, 0.48 + 0.33 * Math.cos(j) ** 2);
    const px = x + r * Math.cos(a) * v,
      py = y + (r * Math.sin(a) - 349) * v + 648 * v * v;
    group(px, py, (broken ? 1.4 : 1) * (1 - v * v), a + v * 7, 1 - v * v, () => {
      if (j % 3 === 0) spark(0, 0, 37);
      else
        path(
          'M-9 3 L-4 -16 L15 -9 L8 12Z',
          blue ? '#8edcff' : j % 2 ? '#ffb738' : '#853515',
          2,
          blue ? '#efffff' : '#ffeb8d',
        );
    });
  }
}
function arcs(x, y, X, Y, t, hot) {
  const col = hot ? '#ffb000' : '#4cdeff';
  const salt = Math.floor(t * 28);
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  for (let k of [1, -1]) {
    let m = 'M' + x + ' ' + y;
    for (let i = 1; i <= 17; i++) {
      let v = i / 17;
      const d =
        Math.sin(v * P) * (Math.sin(i * 127.18 + salt * 11.19 + k) + 0.56 * Math.cos(i * 39.2 + salt * 4.3)) * 31;
      m += ' L' + (mix5(x, X, v) + d) + ' ' + (mix5(y, Y, v) + d * 0.52);
    }
    path(m, null, 19, col + '55');
    path(m, null, 8, col);
    path(m, null, 3, '#fff');
  }
  c.restore();
}
function defense5(x, y, t) {
  const f = at(t, 0.05, 0.57);
  group(x, y, 0.5 + 0.63 * bo(s(t, -0.18, 0.005)), 0, 1 - at(t, 0.26, 0.64), () => {
    halo(0, 0, 295, 284, '#61eafa', 1 - f);
    for (let j of [-1, 1])
      group(j * (f * 137), 164 * f * f, 1, f * j * 0.65, 1, () => {
        const d = 'M0 -191 L-17 -94 L20 -47 L-9 14 L16 71 L-4 119 L0 190';
        c.save();
        c.clip(new Path2D(d + ' L' + 220 * j + ' 190 L' + 220 * j + ' -191Z'));
        c.drawImage(token[1], -180, -180, 360, 360);
        c.restore();
        if (t >= 0) path(d, null, 7, '#eeffff');
      });
  });
}
function beginStrike(review = null) {
  const p = review || state.pending;
  if (!p) return;
  const filmOrigin = mode === 'film' && !review;
  const image = filmOrigin ? paint(canvas(), () => c.drawImage(v, 0, 0)) : null;
  show('strike');
  showOwner8(lastScore.enemy || 0, review ? '攻击回放' : rev ? '复仇' : '攻击');
  let id = runId;
  v.hidden = false;
  mask.style.background = 'transparent';
  mask.style.backdropFilter = 'none';
  battle = {
    review: !!review,
    record: review || p.record,
    start: null,
    manual: p.manual,
    hover: -1,
    elapsed: 0,
    filmOrigin,
    image,
    last: 0,
  };
  Promise.all([boot, artReady]).then(() => {
    if (id !== runId) return;
    bakeScene();
    if (!battle.record && !p.manual) commitHit(pickBuilding(), true);
    const frame = (ts) => {
      if (id !== runId || mode !== 'strike') return;
      const b = battle,
        dt = b.last ? Math.min(0.09, Math.max(0, (ts - b.last) / 1000)) : 0;
      b.last = ts;
      b.elapsed += dt * (rate === 0.5 ? 0.65 : Math.min(1.45, rate));
      const now = Date.now(),
        gold = (b.record || p).multi > 1;
      const intro = b.manual ? 0.74 : 0.39;
      if (!b.record && b.elapsed >= intro && !p.due) {
        p.due = now + 10000;
        save();
      }
      if (!b.record && p.due && p.due <= now) commitHit(pickBuilding(), true);
      const a = b.record;
      if (a && b.start === null) b.start = Math.max(intro, b.elapsed);
      let u = a ? (b.elapsed - b.start) * (b.manual ? 1 : 1.52) : 0;
      clockTime = ts / 1000;
      const end = b.manual ? 2.46 : 2.21;
      // 命中帧短暂停顿，慢放恢复时保持原有力度。
      if (u > 0.72) u = 0.72 + Math.max(0, u - 0.72 - (b.manual ? 0.075 : 0.056));
      if (a && u > end - 0.19 && !b.settled && !b.review) {
        b.settled = true;
        lastScore.strike = a;
        total9(true);
        bankDraw(state);
      }
      if (a && u > end) {
        endStrike();
        return;
      }
      c.clearRect(0, 0, W, H);
      drawEncounter(a || p, b.elapsed / intro, u, end);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}
function slot9(x, y) {
  if (y < 729 || y > 939 || x < 544 || x > 1128) return -1;
  return x < 788 ? 0 : x > 884 ? 1 : 2;
}
function select9(j) {
  const p = state.pending,
    b = battle;
  if (!p?.manual || !b || b.record) return;
  if (j === 2) j = Number(p.multi !== HAMMER_RATE);
  if (j && !state.hammers) {
    b.empty = b.elapsed;
    return false;
  }
  const m = j ? HAMMER_RATE : 1;
  if (p.multi !== m) {
    b.oldRate = p.multi;
    p.multi = m;
    b.switched = b.elapsed;
    save();
  }
  b.empty = null;
  return true;
}
function strikeTap(x, y) {
  if (!battle) return;
  if (battle.record) {
    endStrike();
    return;
  }
  const p = state.pending;
  if (!p) return;
  if (!p.manual || (p.due && Date.now() >= p.due) || x < 0 || (y >= 768 && x > 1270)) {
    commitHit(pickBuilding(), true);
    return;
  }
  const slot = slot9(x, y);
  if (slot >= 0) {
    select9(slot);
    return;
  }
  const i = target5(x, y);
  if (i >= 0) commitHit(i);
}
const point9 = (e) => {
  const [x, y] = point(e);
  return [(x * W) / 1600, (y * H) / 900];
};
v.addEventListener('pointerdown', (e) => {
  if (mode !== 'strike' || !battle?.manual || battle.record || !e.isPrimary || e.button !== 0) return;
  const [x, y] = point9(e),
    slot = slot9(x, y);
  battle.skipClick = false;
  if (slot < 0) return;
  battle.drag = { slot, x, y, id: e.pointerId };
  battle.hover = -1;
  v.setPointerCapture(e.pointerId);
  e.preventDefault();
});
v.addEventListener('pointermove', (e) => {
  const b = battle,
    d = b?.drag;
  if (mode !== 'strike' || !d || d.id !== e.pointerId || b.record) return;
  const [x, y] = point9(e);
  d.up = d.y - y > 66;
  if (d.up) {
    d.hx = x;
    d.hy = y;
    d.gold = d.slot === 2 ? state.pending.multi > 1 : d.slot === 1;
    d.ok = !d.gold || !!state.hammers;
    if (!d.ok) b.empty = b.elapsed;
  }
});
function drop9(e) {
  const b = battle,
    d = b?.drag;
  if (mode !== 'strike' || !d || d.id !== e.pointerId) return;
  b.drag = null;
  b.skipClick = true;
  b.hover = -1;
  if (e.type !== 'pointerup' || b.record) return;
  const [x, y] = point9(e),
    dx = x - d.x;
  if (state.pending?.due && Date.now() >= state.pending.due) {
    commitHit(pickBuilding(), true);
    return;
  }
  if (d.up || d.y - y > 66) {
    const i = target5(x, y);
    if (i >= 0 && select9(d.slot === 2 ? Number(state.pending.multi > 1) : d.slot)) {
      b.origin = [x, y];
      commitHit(i);
    }
  } else if (Math.abs(dx) > 52) select9(dx > 0 ? 1 : 0);
  else if (slot9(x, y) >= 0) select9(d.slot);
}
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) v.addEventListener(event, drop9);
function rack9(b, a, hot, bob) {
  const count = state.hammers,
    boost = a.lv >= 3 && a.bounty >= 60 && !state.ward && !hot && count > 0;
  const sw = at(b.elapsed - (b.switched ?? -10), 0, 0.32);
  const d = b.drag,
    drag = d?.up && d.ok;
  const warn = b.empty != null && b.elapsed - b.empty < 1.15;
  const gold = drag ? d.gold : hot;
  rr(0, 703, W, 238, 0, ly(703, 238, '#2b0f2300', '#32152d44', '#1b0a20aa'));
  for (let j = 0; j < 2; j++) {
    const x = j ? 978 : 694,
      on = !!j === gold,
      usable = !j || count > 0;
    const col = j ? '#ffb321' : '#39caff',
      rim = j ? '#fff0a3' : '#c2faff';
    const f = drag ? +on : on ? sw : 1 - sw;
    group(x, 857, 1, 0, usable ? 1 : 0.58, () => {
      halo(0, -38, 151, 109, col, 0.15 + 0.59 * f);
      el(0, 10, 105, 22, '#1608217d');
      el(0, 6, 98, 20, j ? '#903606' : '#11256c');
      el(0, 0, 98, 19, ly(-19, 38, '#190e21', j ? '#a84b05' : '#123483', col), 4, on ? rim : col);
      if (on) {
        el(0, 0, 87 + 5 * bob, 14, 0, 3, '#fffcdc');
        glints(0, -65, 96, 72, clockTime, 8);
      }
      if (!(drag && on)) {
        const jump = Math.sin(P * sw) * 14;
        const angle = (j ? 1 : -1) * (0.34 + 0.17 * f + 0.07 * bob * f + 0.37 * Math.sin(P * sw));
        const z = 0.254 + 0.111 * f;
        group(0, 0, 1, 0, 1, () => {
          if (!usable) c.filter = 'grayscale(.6)';
          mallet(Math.sin(angle) * 265 * z, -68 - 38 * f + 5 * f * bob - jump, angle, z, !!j);
        });
      }
      if (j) {
        rr(46, -57, 88, 47, 23, '#301527', 3, '#ffdb87');
        label(count + '/' + LIMIT, 90, -33, 29, '#fff4be', null);
      }
    });
  }
  group(836, 823, 1, -P * sw, 1, () => {
    el(0, 0, 37, 37, '#26122d99', 2, '#ffe4b780');
    for (let j = 0; j < 2; j++)
      group(0, 0, 1, P * j, 1, () => {
        c.beginPath();
        c.arc(0, 0, 20, P + 0.08, 2 * P - 0.39);
        c.lineWidth = 5;
        c.strokeStyle = '#fff6db';
        c.lineCap = 'round';
        c.stroke();
        path('M8 -11 L23 -1 L27 -19Z', '#fff6db');
      });
  });
  if (!drag) {
    const msg = warn
      ? '暂无金锤'
      : state.ward
        ? '护盾保护中'
        : gold
          ? '金锤 · 赏金3倍'
          : boost
            ? '推荐金锤 · 赏金3倍'
            : '点建筑或拖锤攻击';
    label(msg, 836, 904, 29, gold || boost ? '#ffeb9b' : '#fff8df', '#3e1d2b', 900, 5);
  } else {
    const i = b.hover,
      x = d.hx,
      y = d.hy - 26;
    halo(x, y, 146, 144, gold ? '#ffb818' : '#64eaff', 0.6);
    if (i >= 0) el(centers[i], groundY[i], 80 + 6 * bob, 80 + 6 * bob, null, 5, '#fff7aa');
    mallet(x, y, 0.62 + 0.09 * bob, 0.55, gold);
  }
  const remain = Math.max(0, (a.due || Date.now() + 10000) - Date.now());
  rr(1352, 808, 254, 74, 37, '#1a112eab', 2, '#ffeac76e');
  el(1392, 845, 29, 29, '#1c1738');
  c.beginPath();
  c.arc(1392, 845, 29, -P / 2, -P / 2 + (T * remain) / 10000);
  c.lineWidth = 5;
  c.strokeStyle = remain > 3000 ? '#8affaf' : '#ff9a61';
  c.stroke();
  label(Math.ceil(remain / 1000), 1392, 845, 28, '#fff', null);
  label('交给小蓝', 1509, 845, 29, '#fff', null);
}
function target5(x, y) {
  return centers.findIndex((cx, i) => state.hp[i] > 0 && Math.abs(cx - x) < 232 && Math.abs(y - groundY[i]) < 231);
}
v.addEventListener('pointermove', (e) => {
  if (mode !== 'strike' || !battle || battle.record) return;
  const [x, y] = point(e);
  battle.hover = target5((x * W) / 1600, (y * H) / 900);
});
function building5(i, hp, current, t, intro, reticle, dim) {
  const x = centers[i],
    y = groundY[i],
    hot = battle.hover === i && reticle;
  const broken = hp === 0,
    fall = broken ? (current ? out(s(t, 0.015, 0.33)) : 1) : 0;
  const jerk = current && t > 0 ? Math.sin(43 * t) * Math.exp(-t * 9) : 0;
  const scale =
    (i === 1 ? 0.91 : 1) * (hot ? 1.052 : 1) * (0.86 + 0.14 * bo(s(intro, 0.56 + 0.045 * i, 0.96 + 0.045 * i)));
  group(x, y, scale, 0, 1, () => {
    let base = i === 1 ? 128 : 162;
    halo(1, base, 234, 48, '#4d0d0c', 0.75);
    el(0, base, 156, 26, '#45101550');
    if (hot) halo(0, 0, 290, 296, '#fff19b', 0.82);
    group(11 * jerk, fall * 112, 1, -0.11 * jerk - 0.11 * fall, 1, () => {
      c.scale(1 + 0.11 * jerk - 0.13 * fall, 1 - 0.17 * jerk - 0.66 * fall);
      if (broken && fall > 0.57) c.filter = 'brightness(.52) saturate(.5)';
      c.drawImage(propArt[i], -250, -250);
      c.filter = 'none';
      if (hp < 3) {
        const cuts = [
          'M-143 -39 L-82 -41 L-91 -15 L-23 18 L-74 -21 L-65 -52Z',
          'M87 -65 L44 -24 L71 -11 L8 61 L54 -6 L27 -20Z',
          'M-63 133 L-57 77 L-84 64 L-38 22 L-103 61 L-74 80Z',
        ];
        for (let k = 0; k < 3 - hp; k++) path(cuts[k], '#37172c', 1.5, '#ffc586');
      }
    });
    if (hp <= 1)
      for (let j = 0; j < 6; j++) {
        let p = (clockTime * 0.64 + j / 6) % 1;
        halo(
          63 + Math.sin(j * 8) * 25 - 37 * p,
          fall * 118 - 65 - 143 * p,
          28 + 52 * p,
          35 + 49 * p,
          '#322437',
          0.65 * (1 - p),
        );
      }
    if (reticle && hp) {
      let f = bo(s(intro, 0.71 + 0.043 * i, 1.02 + 0.043 * i));
      glintMark(0, 0, f * 0.96, clockTime + 0.62 * i, hot);
      group(0, base + 47, f, 0, 1, () => {
        rr(-62, -12, 124, 24, 13, '#321929bd', 2, '#ffe4a7');
        for (let k = 0; k < 3; k++) rr(-55 + k * 38, -6, 34, 12, 6, k < hp ? '#92f272' : '#161325a0');
        if (hot) label(sites[i], 0, 48, 32, '#fff', '#482031', 900, 5);
      });
    }
  });
}
function hammerFlight(a, u, t, x, y) {
  const gold = a.multi > 1,
    col = gold ? '#ffd64c' : '#3aeaff';
  const dir = x < 516 ? -1 : 1;
  const up = out(s(u, 0, 0.44)),
    punch = s(u, 0.44, 0.72) ** 2;
  const curl = out(s(t, 0.07, 0.38)),
    follow = at(t, 0.06, 0.64);
  const ax = mix5(battle.origin?.[0] ?? (gold ? 978 : 694), x - dir * 155, up) + dir * 155 * punch - dir * 87 * curl;
  const ay = mix5(battle.origin?.[1] ?? 773, y - 263, up) + punch * 264 - 136 * curl + 330 * follow;
  const theta = dir * (-0.38 - 0.32 * up + 1.42 * punch - 0.32 * curl);
  const z = 0.65 + 0.42 * up + 0.19 * Math.sin(punch * P);
  if (t < -0.06) {
    let q = at(u, 0.07, 0.31);
    halo(ax, ay, 276, 277, col, 0.56 * q);
    if (u > 0.1 && u < 0.54)
      group(0, 0, 1, 0, q * (1 - at(u, 0.415, 0.54)), () => {
        arcs(ax, ay, ax + dir * 139, -30, clockTime, gold);
        arcs(ax, ay, ax - dir * 250, ay - 302, clockTime + 0.31, gold);
      });
  }
  if (u < 0.79 && punch > 0) {
    for (let k = 7; k > 0; k--) {
      const f = Math.max(0, punch - 0.076 * k);
      mallet(x - dir * 155 * (1 - f), y - 263 + 264 * f, dir * (-0.7 + 1.42 * f), 1.11, gold, 0.14 * (1 - k / 8));
    }
  }
  if (a.agent && u < 1.2) {
    group(
      mix5(630, x - dir * 232, up),
      mix5(853, y + 57, up) - 78 * Math.sin(up * P),
      1,
      0,
      1 - at(t, 0.05, 0.46),
      () => {
        jet(0, 0, 0.97, -0.12 + 0.22 * punch, up);
        arm(33, 25, 56, 1, up, 1);
      },
    );
  }
  mallet(ax, ay, theta, z, gold, 1 - at(t, 0.045, 0.31));
}
function drawEncounter(a, q, u, end) {
  const b = battle,
    aim = !b.record || u < 0,
    hot = a.multi > 1;
  const cut = s(q, 0.22, 0.92),
    leaving = s(u, end - 0.38, end);
  const t = u - 0.72,
    idx = b.record ? a.i : 1,
    x = centers[idx],
    y = groundY[idx];
  if (cut < 0.5) {
    if (b.image) {
      rr(0, 0, W, H, 0, '#050c23da');
      const zoom = 1 + 0.13 * at(q, 0, 0.5);
      group(836, 470, zoom, 0, 1 - at(q, 0.08, 0.56), () => c.drawImage(b.image, -836, -470));
      if (hot) {
        const merge = at(q, 0, 0.33);
        for (let k of [-1, 1])
          group(
            836 + k * (1 - merge) * 256,
            472 - 60 * Math.sin(P * merge),
            1 - 0.4 * merge,
            k * merge,
            1 - merge,
            () => {
              halo(0, 0, 174, 154, '#ffd62c');
              c.drawImage(token[6], -87, -87, 174, 174);
            },
          );
      }
    }
    rr(0, 0, W, H, 0, 'rgba(11,13,38,' + 0.53 * at(q, 0, 0.28) + ')');
    group(836, 461, bo(s(q, 0, 0.35)), 0, 1, () => {
      spiral(0, 0, 458, q, 0.36, hot ? '#fff8b7' : '#9dfdff');
      halo(0, 0, 471, 458, hot ? '#ffc226' : '#36bfff', 0.89);
      glints(0, 0, 310, 250, clockTime, 26);
      mallet(0, -73, 0.46 - 0.22 * q, 1.18 + q * q * 3.2, hot);
      if (hot) label('赏金3倍', 166, 106, 59, '#fffbb7', '#983c14', 1000, 14);
    });
  } else if (leaving < 0.5) {
    const cam = at(u, 0.02, 0.5) * (1 - at(t, 0.54, 1.23));
    const kick = t >= 0 ? Math.sin(104 * t) * Math.exp(-t * 11) : 0;
    const push = 0.21 * cam + 0.15 * (1 - out(s(q, 0.55, 1.07))) + 0.055 * kick;
    const dx = -(x - 836) * cam * 0.55;
    const hold = aim ? 0 : at(u, 0.01, 0.31) * (1 - at(t, 0.16, 0.62));
    const main = () => {
      c.translate(836 + dx + 11 * kick, 470 + 16 * kick);
      c.scale(1 + push, 1 + push);
      c.translate(-836, -470);
    };
    c.save();
    c.translate(836 + dx * 0.4 + 8 * kick, 470 + 11 * kick);
    c.scale(1 + push, 1 + push);
    c.translate(-836, -470);
    c.drawImage(scenery, -6, -6, W + 12, H + 12);
    c.restore();
    c.save();
    main();
    const hp = b.record ? a.hp : state.hp;
    for (let i = 0; i < 3; i++) if (i !== idx) building5(i, hp[i], false, t, q, aim, hold);
    c.restore();
    if (hold) rr(0, 0, W, H, 0, 'rgba(17,10,35,' + 0.45 * hold + ')');
    c.save();
    main();
    building5(idx, t >= 0 ? a.after : hp[idx], true, t, q, aim, 0);
    c.restore();
    const X = 836 + dx + (x - 836) * (1 + push),
      Y = 470 + (y - 470) * (1 + push);
    if (aim) {
      const slide = out(s(q, 0.54, 1.02)),
        bob = Math.sin(clockTime * 3.6);
      group(0, (1 - slide) * 198, 1, 0, slide, () => {
        if (b.manual) rack9(b, a, hot, bob);
      });
    } else {
      hammerFlight(a, u, t, X, Y);
      if (a.block && t > -0.24 && t < 0.8) defense5(X, Y, t - 0.052);
      if (t >= 0) {
        if (t < 0.115) rr(0, 0, W, H, 0, 'rgba(255,251,226,' + 0.32 * (1 - t / 0.115) + ')');
        impact5(X, Y, t, a.block, !a.after);
        if (!a.after && !a.block) glints(X, Y, 237, 206, t * 2, 31);
        const dark = at(t, 0.27, 0.57);
        rr(0, 0, W, H, 0, 'rgba(17,10,36,' + 0.76 * dark + ')');
        cash5(X, Y, a.gold, (t - 0.21) / (b.manual ? 0.94 : 0.77), a.multi > 1 ? 15 : 10);
        if (t > 0.24) {
          const beat = bo(s(t, 0.24, 0.49));
          moneyText(a.gold, 836, 498, beat, a.block ? '护盾抵挡' : '从' + users8[lastScore.enemy || 0][0] + '处获得');
        }
      }
    }
    if (!aim && t >= 0) fadeOwner9();
    if (aim && state.ward) c.drawImage(token[1], 1290, 34, 72, 72);
  }
  rollIn(cut);
  rollIn(leaving);
}
let picks = null;
// 按下时计时，收益、惊醒与结算共用墙钟时间。惊醒点在进入牌馆前抽定。
