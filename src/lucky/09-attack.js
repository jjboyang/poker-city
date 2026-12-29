const strikeAtlas = new Image();
strikeAtlas.src = '{{asset:lucky/strike.webp}}';
const plaza = new Image();
plaza.src = getComputedStyle($('journey'))
  .getPropertyValue('--paint')
  .trim()
  .replace(/^url\(["']?|["']?\)$/g, '');
const plazaReady = plaza.decode().catch(() => null);
let attackStage;
const propArt = [],
  hammerArt = [];
function strikeSprite(i, x, y, size) {
  const w = strikeAtlas.naturalWidth / 3,
    h = strikeAtlas.naturalHeight / 2;
  c.drawImage(strikeAtlas, (i % 3) * w, Math.floor(i / 3) * h, w, h, x - size / 2, y - size / 2, size, size);
}
function bakeAttack() {
  if (attackStage) return;
  attackStage = paint(canvas(), () => {
    rr(0, 0, W, H, 0, '#071a3a');
    c.save();
    if (plaza.naturalWidth) {
      c.filter = 'blur(3px)';
      c.drawImage(plaza, 0, 0, plaza.naturalWidth, Math.floor(plaza.naturalHeight / 2) - 2, -12, -92, W + 24, H + 108);
    } else c.drawImage($('cloth'), 0, 0, W, H);
    c.restore();
    rr(0, 0, W, H, 0, ly(0, H, '#020c25c9', '#0d285484', '#10336a6b', '#071d48a1', '#030e28f5'));
    halo(836, 380, 627, 358, '#5baafb', 0.27);
    const vignette = c.createRadialGradient(836, 420, 376, 836, 420, 955);
    vignette.addColorStop(0, '#00123500');
    vignette.addColorStop(1, '#030d2ab3');
    rr(0, 0, W, H, 0, vignette);
  });
  for (let i = 0; i < 3; i++)
    propArt.push(
      paint(canvas(500, 500), () => {
        c.shadowColor = '#020c2ebd';
        c.shadowBlur = 12;
        c.shadowOffsetY = 10;
        strikeSprite(i, 250, [248, 223, 243][i], [406, 456, 412][i]);
      }),
    );
  for (let i = 0; i < 2; i++) hammerArt.push(paint(canvas(512, 512), () => strikeSprite(3 + i, 256, 256, 512)));
}
// 双侧斜切打开。入口和出口都在不透明场景上合成。
function strikeCurtain(progress) {
  if (progress >= 1) return;
  const reveal = at(progress, 0, 0.98);
  if (reduced) {
    rr(0, 0, W, H, 0, 'rgba(5,18,43,' + (1 - reveal) + ')');
    return;
  }
  group(836, 470, 1, -0.34, 1, () => {
    for (const sign of [-1, 1])
      group(0, 0, 1, sign === 1 ? 0 : P, 1, () => {
        c.translate(1010 * reveal - 4, 0);
        rr(0, -890, 1310, 1780, 0, lx(0, 950, '#194989', '#0a2551', '#030f28'));
        rr(0, -880, 125, 1760, 0, lx(0, 125, '#5edaff99', '#4079e533', '#4079e500'));
        for (let x of [6, 24, 164, 680]) rr(x, -880, x === 6 ? 5 : 2, 1760, 0, x < 24 ? '#fff2b6' : '#92dfff55');
        for (let i = 0; i < 9; i++) {
          const h = -1060 + ((i * 269 + reveal * 1290) % 2170);
          rr(45 + ((i * 113) % 650), h, 3, 267, 0, ly(h, 267, '#88ceff00', '#b9eeff77'));
        }
      });
  });
  group(836, 470, 1 + 0.35 * reveal, 0, 1 - at(progress, 0.03, 0.46), () => {
    halo(0, 0, 413, 255, '#58c6ff', 0.7);
    path(spadePath, ly(-64, 124, ...metals[2]), 4, '#fff4bd');
  });
}
function platform(i, base, hot, broken) {
  const w = [213, 237, 197][i];
  const col = hot ? '#ffe9a0' : '#8acfff';
  halo(0, base, w * 1.28, 64, '#040e23', 0.94);
  el(0, base + 8, w, 36, '#041334bf', 2, '#326ab5');
  el(0, base, w, 36, ly(base - 36, 72, '#12325d', '#225185', '#0a1834'), 2, broken ? '#698dbe' : col);
  el(0, base, w - 10, 30, '#091d3b', 1, '#74bcfb');
  if (hot) halo(0, base, 240, 60, '#ffc948', 0.55);
}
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
const hall = new Image();
hall.src = '{{asset:lucky/hall.jpg}}';
const artReady = hall.decode();
let battle = null;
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
    if (r) {
      const source=r.vault?'秘密金库':users8[r.owner][0];
      lines.push([r.note==='完美偷袭' ? '完美偷袭 · '+source : r.vault ? source : '偷袭'+source, r.total]);
    }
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
// 瞄准、金锤预览与入账使用同一公式。回放只播放已经入账的那一次。
function strikeGold(bounty, multi, blocked, remaining) {
  return blocked ? 5 : Math.floor(bounty * (remaining ? 1 : 1.5) * multi);
}
function priceStrike(b, a) {
  const h = spoils;
  if (b.record) {
    h.blocked = !!a.block;
    h.cap = a.gold;
    h.capLabel = a.block ? '护盾保底' : a.after ? '命中可得' : '击破可得';
    return;
  }
  const dragging = b.drag?.up && b.drag.ok;
  const gold = dragging ? b.drag.gold : a.multi === HAMMER_RATE;
  const rate = gold && state.hammers > 0 ? HAMMER_RATE : 1;
  const aimed = b.hover >= 0 && state.hp[b.hover] > 0;
  const hp = aimed ? state.hp[b.hover] : Math.min(...state.hp.filter(Boolean));
  h.blocked = state.ward > 0;
  h.cap = strikeGold(a.bounty, rate, h.blocked, hp - 1);
  h.capLabel = h.blocked ? '护盾保底' : !aimed ? '最高可得' : hp === 1 ? '击破可得' : '命中可得';
}
function strikeWinnings(b, a, q, x, y, age, now) {
  const h = spoils;
  priceStrike(b, a);
  const hit = age >= 0;
  const blocked = h.blocked;
  const summary = !hit
    ? ''
    : blocked
      ? h.person[0] + '的护盾挡住了攻击'
      : a.outcome + h.person[0] + '的' + sites[a.i];
  if (hit && !h.volleys.length) {
    const count = blocked ? 4 : a.spent ? 13 : a.after ? 7 : 10;
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1);
      const start = (blocked ? 0.24 : 0.115) + f * 0.202;
      const land = start + 0.36 + 0.103 * f;
      const portion = Math.floor((a.gold * (i + 1)) / count) - Math.floor((a.gold * i) / count);
      h.volleys.push({ x, y: y - 19, start, land, portion, index: i });
    }
  }
  let amount = 0;
  for (const coin of h.volleys) {
    const u = s(age, coin.start, coin.land);
    if (!reduced && u > 0 && u < 1) flyLoot(coin, lootTarget, u, coin.index, 'box');
    if (age >= coin.land) {
      h.flash = Math.max(h.flash, now - (age - coin.land));
      amount += coin.portion * at(age, coin.land, coin.land + 0.066);
    }
  }
  const finish = hit ? age - b.collect : -1;
  const value = hit && (reduced || finish >= 0) ? a.gold : Math.round(amount);
  const face = !hit ? 'calm' : blocked ? 'guard' : !a.after ? 'shock' : a.spent ? 'angry' : 'sweat';
  drawSpoils({
    intro: q,
    now,
    value,
    finish,
    summary,
    face,
    age,
    message: hit && blocked && a.multi > 1 ? '金锤已保留' : '',
  });
}
function strikeShield(age) {
  const p = reduced || age < 0 ? 0 : Math.sin(Math.PI * s(age, 0, 0.45));
  group(49, 39, 1 + 0.27 * p, 0, 1, () => {
    halo(0, 0, 49, 49, '#2fcdff', 0.58 + 0.3 * p);
    c.drawImage(token[1], -30, -30, 60, 60);
  });
}

function commitHit(i, agent = false) {
  const p = state.pending;
  if (!p || p.record || !state.hp[i]) return;
  battle.delegate?.stop();
  const block = state.ward > 0,
    hp = state.hp.slice(),
    after = hp[i] - Number(!block);
  const autoUse = !p.manual && p.lv >= 5 && state.autoGold && p.bounty >= state.autoGold && !block;
  const multi = state.hammers > 0 && (p.manual ? p.multi === HAMMER_RATE : autoUse) ? HAMMER_RATE : 1;
  const spent = !block && multi > 1,
    bounty = p.bounty;
  const gold = strikeGold(bounty, multi, block, after);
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
  // 从最后一帧溶入已更新的结算页，不插入纯色闪屏。
  if (b.last) {
    const cover = canvas();
    cover.getContext('2d').drawImage(v,0,0);
    cover.className='strikeOut';
    cover.setAttribute('aria-hidden','true');
    $('lc').appendChild(cover);
    const fade=cover.animate([{opacity:1},{opacity:0}],{duration:payout8.fade,easing:'ease-in-out'});
    fade.onfinish=fade.oncancel=()=>cover.remove();
  }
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
  if (!p.legacy) present();
}
// 偷袭使用室内场景，攻击使用广场。
let scenery, skyEdge;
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
}
function mallet(x, y, r, z, gold, op = 1) {
  group(x, y, z, r, op, () => {
    c.drawImage(hammerArt[+gold], -256, -124);
    spark(gold ? -134 : -112, -78, 19 + 10 * Math.cos(clockTime * 6));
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
  group(x, y, r * (hot ? 1.1 : 1), 0, 1, () => {
    const k = 46 + 2 * Math.sin(5 * t);
    halo(0, 0, 94, 94, '#ff2344', 0.65);
    el(0, 0, k, k, '#a6002259', 8, '#c20830');
    el(0, 0, k, k, null, 4, '#fff5e0');
    for (let j = 0; j < 4; j++)
      group(0, 0, 1, (j * P) / 2, 1, () => {
        path('M-8 -67H8L5 -45 0 -30 -5 -45Z', '#fff9ef', 3, '#d81435');
      });
    el(0, 0, 7, 7, '#ff183c', 3, '#fff');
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
  show('strike');
  initSpoils({kind:'strike',owner:lastScore.enemy || 0, action:review ? '攻击回放' : rev ? '复仇' : '攻击'});
  let id = runId;
  v.hidden = false;
  // 清除曾经绘制在同一画布的底牌、战报或室内场景。
  ctx.clearRect(0, 0, W, H);
  mask.style.backdropFilter = 'none';
  battle = {
    review: !!review,
    record: review || p.record,
    start: null,
    manual: p.manual,
    hover: -1,
    elapsed: 0,
    last: 0,
  };
  Promise.all([boot, plazaReady]).then(() => {
    if (id !== runId) return;
    bakeAttack();
    if (!battle.record && !p.manual) commitHit(pickBuilding(), true);
    if (!battle.record && p.manual) {
      battle.delegate = createDelegate8('攻击', () => {
        if (id === runId && mode === 'strike' && state.pending === p && !p.record)
          commitHit(pickBuilding(), true);
      });
    }
    const frame = (ts) => {
      if (id !== runId || mode !== 'strike') return;
      const b = battle,
        dt = b.last ? Math.min(0.09, Math.max(0, (ts - b.last) / 1000)) : 0;
      b.last = ts;
      b.elapsed += dt * (rate === 0.5 ? 0.65 : Math.min(1.45, rate));
      const now = Date.now();
      const intro = reduced ? 0.12 : b.manual ? 0.74 : 0.39;
      if (!b.record && b.delegate && b.elapsed >= intro) {
        if (!b.waiting) {
          b.waiting = true;
          // 恢复未完成的对局时保留原截止时间，旧版剩余时间最多按五秒计。
          const deadline = now + delegateDelay8;
          if (!Number.isFinite(p.due) || p.due <= 0 || p.due > deadline) {
            p.due = deadline;
            save();
          }
          b.delegate.start(p.due);
        } else b.delegate.update();
      }
      const a = b.record;
      if (a && b.start === null) b.start = Math.max(intro, b.elapsed);
      let u = a ? (b.elapsed - b.start) * (b.manual ? 1 : 1.52) : 0;
      clockTime = ts / 1000;
  
      // 命中帧短暂停顿，慢放恢复时保持原有力度。
      if (u > 0.72) u = 0.72 + Math.max(0, u - 0.72 - (b.manual ? 0.075 : 0.056));
      // 代打可加快挥锤。命中后的金币、头像和读数时间不受代打或演示倍速影响。
      if(a && u>=.72 && b.hitAt==null){
        b.hitAt=ts;
        b.collect=reduced ? .32 : a.block ? 1.125 : 1;
      }
      const age=b.hitAt==null ? -1 : (ts-b.hitAt)/1000;
      if(age>=0 && age>=b.collect+rest8()/1000){
        endStrike();
        return;
      }
      c.clearRect(0,0,W,H);
      drawEncounter(a || p,b.elapsed/intro,u,age);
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
  if (!p.manual || (p.due && Date.now() >= p.due) || x < 0) {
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
  rr(0, 703, W, 238, 0, ly(703, 238, '#04143300', '#051a4077', '#05142dec'));
  for (let j = 0; j < 2; j++) {
    const x = j ? 978 : 694,
      on = !!j === gold,
      usable = !j || count > 0;
    const col = j ? '#ffb321' : '#39caff',
      rim = j ? '#fff0a3' : '#c2faff';
    const f = drag ? +on : on ? sw : 1 - sw;
    group(x, 841, 1, 0, usable ? 1 : 0.58, () => {
      halo(0, -38, 151, 109, col, 0.15 + 0.59 * f);
      // 选中的锤子沿用结算按钮的高光和底边，未选中时保留深色槽位。
      const top = -62, h = 92;
      let face = '#0c1d39';
      if (on) {
        const grad = c.createLinearGradient(0, top, 0, top + h);
        const stops = j ? [[0, '#fffed4'], [.31, '#ffdb54'], [.56, '#ffad16'], [1, '#f4730e']]
          : [[0, '#cffcff'], [.36, '#52c0fe'], [.58, '#2183eb'], [1, '#125dbd']];
        for (const [at, color] of stops) grad.addColorStop(at, color);
        face = grad;
      }
      rr(-122, top + 5, 244, h, h/2, on ? (j ? '#bd5506' : '#0c4889') : '#04132a');
      rr(-122, top, 244, h, h/2, face, 2.5, on ? rim : '#9ab8e9');
      if (on) {
        halo(0, -68, 118, 91, col, 0.48);
        glints(0, -93, 91, 35, clockTime, 6);
      }
      if (!(drag && on)) {
        const jump = Math.sin(P * sw) * 14;
        const angle = (j ? 1 : -1) * (0.28 + 0.08 * f + 0.04 * bob * f + 0.16 * Math.sin(P * sw));
        const z = (j ? 0.237 : 0.257) + 0.073 * f;
        group(0, 0, 1, 0, 1, () => {
          if (!usable) c.filter = 'grayscale(.6)';
          mallet((j ? 1 : -1) * (74 + f * 9), -60 - 32 * f + 4 * f * bob - jump, angle, z, !!j);
        });
      }
      const shadow = on ? (j ? '#c86305' : '#10518c') : '#051b42';
      if (j) {
        label('金锤', -37, -33, 29, on ? '#fff' : '#ffec99', shadow, 900, 3);
        label(count + '/' + LIMIT, -37, 0, 27, '#fff', shadow, 900, 3);
      } else label('普通锤', 32, -15, 29, '#fff', shadow, 900, 3);
    });
  }
  group(836, 823, 1, -P * sw, 1, () => {
    el(0, 0, 35, 35, '#09204ae6', 2, '#9bccffbb');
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
    label(msg, 836, 904, 29, gold || boost ? '#ffeb9b' : '#fff8df', '#031831', 900, 5);
  } else {
    const i = b.hover,
      x = d.hx,
      y = d.hy - 26;
    halo(x, y, 146, 144, gold ? '#ffb818' : '#64eaff', 0.6);
    if (i >= 0) el(centers[i], groundY[i], 80 + 6 * bob, 80 + 6 * bob, null, 5, '#fff7aa');
    mallet(x, y, 0.62 + 0.09 * bob, 0.55, gold);
  }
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
    (i === 1 ? 0.91 : 1) * (hot ? 1.052 : 1) * (0.86 + 0.14 * bo(s(intro, 0.18 + 0.045 * i, 0.81 + 0.045 * i)));
  group(x, y, scale, 0, 1, () => {
    let base = i === 1 ? 135 : 174;
    platform(i, base, hot, broken);
    if (hot) halo(0, 0, 290, 296, '#ffcf6e', 0.68);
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
      group(0, base + 52, f, 0, 1, () => {
        rr(-70, -13, 140, 26, 13, '#031939ee', '#92c6f5', 2);
        for (let k = 0; k < 3; k++)
          rr(-55 + k * 38, -6, 34, 12, 3, k < hp ? ly(-6, 12, '#abfff3', '#39e3c2', '#159884') : '#304972');
        if (hot) label(sites[i], 0, 47, 30, '#fff', '#0a1f48', 900, 5);
      });
    }
  });
}
function hammerFlight(a, u, t, x, y) {
  const gold = a.multi > 1,
    col = gold ? '#ffd64c' : '#3aeaff';
  const dir = a.i===0 ? 1 : a.i===2 ? -1 : gold ? -1 : 1;
  const up=out(s(u,0,.44)),punch=s(u,.44,.72)**2;
  const curl=out(s(t,.07,.38)),follow=at(t,.06,.64);
  const reach=a.i===1 ? 506 : 210;
  const lift=a.i===1 ? 180 : 208;
  const ax=mix5(battle.origin?.[0] ?? (gold ? 1061 : 611),x-dir*reach,up)+dir*reach*punch-dir*87*curl;
  const ay=mix5(battle.origin?.[1] ?? 749,y-lift,up)+punch*lift-92*curl+330*follow;
  const theta = mix5(gold ? 0.49 : -0.49, -dir * 0.7, up) + dir * (1.42 * punch - 0.32 * curl);
  const z = 0.34 + 0.59 * up + 0.16 * Math.sin(punch * P);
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
      mallet(x - dir * reach * (1 - f), y - lift + lift * f, dir * (-0.7 + 1.42 * f), 1.11, gold, 0.14 * (1 - k / 8));
    }
  }
  if (a.agent && u < 1.2) {
    group(
      mix5(630, x + (a.i===0?205:-205), up),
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
function drawEncounter(a, q, u, age) {
  const b = battle,
    aim = !b.record || u < 0,
    hot = a.multi > 1;

  const t = u - 0.72,
    idx = b.record ? a.i : 1,
    x = centers[idx],
    y = groundY[idx];
  const cam = at(u, 0.02, 0.5) * (1 - at(t, 0.54, 1.23));
  const kick = t >= 0 && !reduced ? .34 * Math.sin(42 * t) * Math.exp(-t * 12) : 0;
  const push = reduced ? 0 : 0.19 * cam + 0.14 * (1 - out(s(q, 0, 0.98))) + 0.045 * kick;
  const dx = reduced ? 0 : -(x - 836) * cam * 0.55;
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
  c.drawImage(attackStage, -12, -12, W + 24, H + 24);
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
    if (!reduced) hammerFlight(a, u, t, X, Y);
    if (a.block && t > -0.24 && t < 0.8) defense5(X, Y, reduced ? 0 : t - 0.052);
    if (t >= 0 && !reduced) {
      impact5(X, Y, t, a.block, !a.after);
      if (!a.after && !a.block) glints(X,Y,237,206,t*2,31);
    }
  }
  strikeWinnings(b,a,q,X,Y,age,clockTime);
  if (q < 0.72) strikeCurtain(q / 0.72);
}
let picks = null;
// 建筑攻击、选宝箱和木头人共用同一个只读收益面板。
// 头像取自同一张对局图集，避免记录、牌桌和结算出现三个不同的玩家。
let spoils=null;
const lootTarget={x:861,y:173};
function initSpoils(z){
  const strike=z.kind==='strike',hold=z.kind==='hold',person=users8[z.owner],cap=strike?0:hold?limit8(z):z.unit*4;
  const readout=document.createElement('output');
  readout.id='owner8';
  readout.style.cssText='position:absolute;inset:0 auto auto 0;overflow:hidden;clip-path:inset(50%);width:1px;height:1px;padding:0;border:none;pointer-events:none;white-space:nowrap;animation:none';
  readout.setAttribute('aria-live','off');
  mask.appendChild(readout);
  if(strike) v.setAttribute('aria-label',z.action+person[1]+'牌馆 · '+person[0]+' ID '+person[2]);
  else v.setAttribute('aria-label',person[0]+'的牌馆，ID '+person[2]+'。最高可偷 '+cap+' 金币。'+(hold?'按住偷取，松手躲避。':'选三个宝箱，遇守卫立即结束。'));
  const house=person[0]+'的牌馆';
  const h=spoils={strike,hold,person,house,cap,readout,capLabel:strike?'最高可得':'最高可偷',caption:strike?'已获赏金':hold?'袋中金币':'已偷取',base:z.total||0,
    volleys:[],flight:[],lastGain:0,numberAt:-3,before:0, mood:'',moodAt:0, flash:-10,
    portrait:paint(canvas(228,228),()=>{
      rr(0,0,228,228,0,ly(0,228,'hsl('+person[3]+' 62% 54%)','#142456'));
      const crop=[[1668,0,499],[1098,125,478],[19,0,489],[575,116,483]][z.owner%4];
      c.drawImage(faces,...crop,crop[2],0,0,228,228);
    })};
  h.bar=paint(canvas(720,142),()=>{
    c.lineJoin='round'; c.lineCap='round';
    // 上层固定显示馆主和开局金额，不随取走的金币变化。
    rr(73,17,607,110,35,'#020e28c9');
    rr(71,11,607,110,34,ly(11,112,'#fff8bf','#ffce65','#cf8435','#ffeeb5'),2,'#8e5727');
    rr(75,15,599,102,30,ly(15,102,'#326498','#17386b','#102349','#122951'),2,'#fffff5');
    rr(82,21,585,90,25,ly(21,88,'#143567','#0d214b','#112c54'),1.5,'#3774bc');
    path('M123 18H637Q672 19 670 46Q475 62 135 54Z',ly(17,39,'#85cdff40','#96f6ff00'));
    path('M374 33V99',null,2,ly(33,66,'#ffc44d00','#ddd8ae','#ffc44d00'));
    path('M374 60l5 6 -5 6 -5 -6Z','#ffe8ad');
    label(house,258,46,34,'#fff3ce','#06142c',950,4);
    label('ID '+person[2],258,86,25,'#c5e5ff',null,700);

    c.drawImage(token[0],534,42,48,48);

  });
  h.tray=paint(canvas(480,120),()=>{
    const band='M16 11L464 11Q449 11 436 41L419 76Q412 91 385 91H95Q68 91 61 76L44 41Q31 11 16 11Z';
    path(band,ly(16,77,'#70e6ff','#1578e6','#1251a8','#123471'),8,'#061b49');
    path(band,ly(19,73,'#1677dc','#1885ef','#145cc6','#0e3c99'),3,'#82ddff');
    path('M43 22H437L427 45Q242 69 53 45Z',ly(21,36,'#c8ffff4a','#afe9ff00'));
    path('M94 85H385',null,2,lx(94,291,'#60f4ff00','#a4ffff','#60f4ff00'));
    for (const j of [-1,1])group(240+j*157,55,1,0,1,()=>path('M0 -6L5 0 0 6 -5 0Z','#80ddff'));
    label(h.caption,h.strike?161:168,54,32,'#f2fcff','#083375',900,5);
  });
}
function markAnger(x,y,size,ts){
  group(x,y,size,.22*Math.sin(15*ts),1,()=>{
    halo(0,0,64,64,'#ff2306',.83);
    c.lineCap='round';
    for(const w of [14,9])for(let j=0;j<4;j++) group(0,0,1,j*P/2,1,()=>{
      path('M-24 -6 Q-7 -6 -6 -24',null,w,w===14?'#fff7cc':'#fc2645');
    });
  });
}
function sweatMark(x,y,k){
  group(x,y+20*k,1-.21*k,.3,1-.62*k,()=>{
    path('M0 -21C-4 -12 -15 -3 -14 6C-12 26 13 25 14 6 Q13 -4 0 -21Z',ly(-23,40,'#dbfdff','#47d7ff','#1d79ff'),3,'#e8fdff');
    el(-6,5,3.2,5,'#fff');
  });
}
function raidPortrait(h,x,y,scale,time){
  const age=time-h.moodAt, on=!reduced;
  const mood=h.mood, angry=mood==='angry', hot=mood==='shock', sweat=mood==='sweat';
  const j=on?Math.exp(-6*age):0;
  const wobble=(angry?7*Math.sin(36*age):sweat?3*Math.sin(31*age):0)*j;
  const pop=on?Math.sin(P*s(age,0,.205))*(hot?.21:angry?.14:sweat?.08:0):0;
  const rim=h.blocked?'#72dcff':angry?'#ff4330':hot?'#ffd047':sweat?'#49cbff':'#ffbc52';
  group(x+wobble,y,scale*(1+pop),angry?.123*j*Math.sin(53*age):hot?-.10*j:0,1,()=>{
    halo(0,0,107,103,rim,h.mood==='calm'?.21:.72);
    rr(-60,-56,120,120,32,'#060b27cc');
    rr(-60,-60,120,120,31,ly(-60,120,'#ffffce',rim,angry?'#ee4530':'#be7430','#fff1a0'),2,'#fff2c4');
    rr(-54,-54,108,108,25,'#09163a',1.5,'#6f330a');
    c.save();
    rr(-51,-51,102,102,23,'#10183b'); c.clip();
    const mag=1+(hot?.12:angry?.1:0);
    c.drawImage(h.portrait,-51*mag,-51*mag,102*mag,102*mag);
    if(angry)rr(-52,-52,104,104,0,ly(-52,104,'#ff28187a','#ff531300'));
    c.restore();
    path('M-51 -38Q-48 -54 -29 -55H11',null,3,'#ffffeb');
    if(sweat){
      const k=on?(age*1.66)%1:.35;
      sweatMark(-50,-23,k);
      group(-36,-1,.67,0,1,()=>sweatMark(-44,-16,(k+.49)%1));
    } else if(angry) {
      markAnger(-44,-33,.93,on?age:0);
      if(on)markAnger(42,-34,.57,age+.4);
    } else if(hot) {
      group(-61,-27,1,-.19,1,()=>{
        label('!!',0,0,52,'#f46a09','#632108',1000,10);
        label('!!',0,-4,52,'#ffdb19','#fffabc',1000,4);
      });
      spark(48,-37,21+13*(on?Math.sin(20*age):0));
      spark(-42,48,17);
    }
  });
}
function lootCoin(x,y,d,p,i,alpha){
  group(x,y,1,.15*Math.sin(p*9+i),alpha,()=>{
    const face=.18+.82*Math.abs(Math.cos(2.5*P*p+i*.95));
    c.scale(face,1);
    c.drawImage(token[0],-d/2,-d/2,d,d);
    if(face>.9)spark(-.28*d,-.24*d,d*.24);
  });
}
// 金币在起点弹起，随后沿弧线收束到计数器的金币槽。返还时沿反方向落进箱子。
function flyLoot(a,b,p,i,kind){
  if(p<=0||p>=1||reduced)return;
  const box=kind==='box',back=kind==='back';
  const dx=b.x-a.x,dy=b.y-a.y;
  const spread=Math.sin(i*2.377+.32),sway=Math.cos(i*4.7);
  function point(u){
    const pull=box?s(u,.14,1)**1.68:back?u**1.63:u**1.16;
    const lift=Math.sin(P*u);
    const x=a.x+dx*pull+(box?182*spread:back?106*spread:-44+36*spread)*lift;
    const y=a.y+dy*pull - (box?103+49*sway:back?20+23*sway:64+19*sway)*lift;
    return [x,y];
  }
  const [x,y]=point(p),[px,py]=point(Math.max(0,p-.096));
  const size=(box?53:back?39:36)*(1+.33*Math.sin(P*p)-.45*p);
  const opacity=at(p,0,.08)*(1-at(p,.92,1));
  group(x,y,1,Math.atan2(y-py,x-px),opacity,()=>{
    const w=Math.max(5,Math.hypot(x-px,y-py)*1.25);
    path('M0 -9L-'+w+' 0L0 9Z',lx(-w,w,'#ffd74900','#fff4a2cf'));
    halo(-7,0,size*.91,size*.74,'#ffae02',.34);
  });
  lootCoin(x,y,size,p,i,opacity);
  if(!(i%2))spark(px,py,13*opacity);
}
function lootPop(x,y,age,power){
  if(reduced||age<0||age>.27)return;
  const k=age/.27;
  halo(x,y,76,62,'#ffed5c',power*(1-k));
  el(x,y,21+22*k,21+22*k,null,3*(1-k)+.1,'rgba(255,246,157,'+power*(1-k)+')');
  for(let i=0;i<6;i++){
    const a=T*i/6+.4;
    spark(x+Math.cos(a)*(26+25*k),y+Math.sin(a)*(21+23*k),power*(1-k)*16);
  }
}
// 数字只翻动发生变化的位。金额在每个采样点取自当前展示值，绝不反向回写结算。
function lootDigits(value,x,y,size,h,now,fall,final,space=0){
  const a=''+value, before=''+h.before;
  const u= reduced||final||a.length!==before.length ? 1:out(s(now-h.numberAt,0,fall?.039:.056));
  const ink=fall&&!final?['#ffe7d3','#ffb49a','#ff6759']:['#ffffe7','#ffe879','#ffb624'];
  c.save();
  c.font='1000 '+size+'px Arial';
  const cell=c.measureText('8').width+space,w=cell*a.length;
  rr(x-w*.5-10,y-size*.49,w+20,size*1.07,0,null);c.clip();
  function stamp(d,cx,cy){
    label(d,cx,cy+.055*size,size,fall&&!final?'#a52127':'#aa510e','#462015',1000,size*.11);
    label(d,cx,cy,size,ly(cy-size*.4,size*.82,...ink),'#69280d',1000,size*.043);
  }
  for(let k=0;k<a.length;k++){
    const cx=x+cell*(k+.5-a.length*.5),prev=before[k+before.length-a.length];
    if(u<1&&prev&&prev!==a[k]) {
      const jump=size*(fall?-1:1);
      stamp(prev,cx,y-u*jump);
      stamp(a[k],cx,y+(1-u)*jump);
    }else stamp(a[k],cx,y);
  }
  c.restore();
}
function drawSpoils(data) {
  const h=spoils;
  const {now,value,alert,angry,finish,loss}=data;
  const full=h.strike ? data.face==='shock' : value>=h.cap;
  const mood=data.face || (angry?'angry':full?'shock':value*2>=h.cap?'sweat':'calm');
  if(h.mood!==mood){h.mood=mood;h.moodAt=now;}
  if(value!==h.lastGain){
    h.before=h.lastGain;
    h.lastGain=value;h.numberAt=now;
  }
  const perfect=data.perfect;
  const closing=finish>=0;
  const u=closing?(reduced?1:at(finish,0,payout8.glide/1000)):0;
  const appear=reduced?1:at(data.intro,.485,.685);
  const down=14*(1-u)-32*(1-appear),visible=1-at(u,0,.54);
  const pop=reduced?0:Math.sin(P*s(now-h.flash,0,.138))*(h.hold?.082:.13);
  const mid=closing&&u>.45;
  const moodLabel={calm:'平静',sweat:'冒汗',shock:'震惊',angry:'生气',guard:'防住'}[mood];
  const headline=h.strike ? data.summary : '从'+h.house+'偷得';
  const say=mid?(perfect?'完美偷袭，':'')+headline+' '+value+' 金币':h.house+' ID '+h.person[2]+' '+h.capLabel+' '+h.cap+' '+h.caption+' '+value;
  if(h.readout.textContent!==say)h.readout.textContent=say;
  if(h.readout.dataset.mood!==moodLabel)h.readout.dataset.mood=moodLabel;
  if(!appear)return;
  if(u>0) {
    rr(0,0,W,H,0,'rgba(3,8,30,'+(.69*u)+')');
    halo(836,446,449,310,'#05081e',.86*u);
    halo(836,538,285,103,loss?'#f55c34':'#ffb41d',.22*u);
  }
  if(perfect) perfectShow(perfect.open,perfect.age,finish,u);
  const x=lootTarget.x;
  group(0,down,1,0,appear,()=>{
    group(0,-20*u,1,0,visible,()=>{
      if(alert){
        const k=reduced?.55:.64+.25*Math.cos(now*29);
        halo(834,161,300,99,loss?'#ff3b15':'#ffc01a',k);
        
      }
      c.drawImage(h.tray,596,104);
      if(alert){
        path('M633 128L656 179Q663 195 695 195H977Q1009 195 1016 179L1039 128',null,5,loss?'#ff6931':'#ffc646');
      }
      c.drawImage(h.bar,476,2);
      label(h.capLabel,938,68,29,'#dbeeff','#071731',800,3);
      label(String(h.cap),1095,68,h.cap>99?41:46,ly(49,35,'#fffbd6','#ffe788','#ffbd3f'),'#351928',1000,5);
    });
    const px=perfect ? mix5(551,672,u)-167*Math.sin(u*P) : mix5(551,836,out(u));
    const py=mix5(67,perfect ? 718 : 277,u)-29*Math.sin(u*P);
    raidPortrait(h,px,py,perfect ? 1-.29*u : 1+.33*u,closing?now-Math.max(0,finish-payout8.glide/1000):now);
    if(h.blocked)group(px,py,1+.33*u,0,1,()=>strikeShield(data.age));
    const captionAlpha=at(u,.70,1);
    if(perfect && captionAlpha>0)group(881,718,1,0,captionAlpha,()=>{
      label(headline,0,0,36,'#fff6da','#0d1733',850,6);
    });
    if(!perfect && captionAlpha>0)group(836,404-170*(1-u),1,0,captionAlpha,()=>{
      label(headline,0,0,45,'#fff6da','#0d1733',950,8);
      if(data.message)label(data.message,0,237,36,'#ffca93','#0a1132',850,5);
    });
    const countScale=1+pop*(1-u);
    const ty=mix5(159,perfect?571:523,u);
    const sz=mix5(51,121,u);
    const space=perfect ? 7*u : 0;
    const textWidth=(''+value).length*(.557*121+space);
    const numX=mix5(936,931,u),coinX=mix5(x,836-textWidth/2-(perfect?49:42),u);
    const dia=mix5(50,102,u)*(1+pop);
    group(coinX,ty,1,0,1,()=>{
      halo(0,0,dia*.89,dia*.85,'#ffbb26',.26+pop*2);
      c.drawImage(token[0],-dia/2,-dia/2,dia,dia);
      if(u<.1&&!loss)lootPop(0,0,now-h.flash,h.hold||h.strike ? .72 : 1);
    });
    group(numX,ty,countScale,0,1,()=>{
      if(u>.78)group(-textWidth/2-40,2,1,0,captionAlpha,()=>{
        label('+',0,0,92,'#ffe074','#562303',1000,7);
      });
      lootDigits(value,0,0,sz,h,now,loss,mid,space);
    });
    if(u>.85) spark(925+textWidth/2,perfect?529:481,19*captionAlpha);
    if(full&&!angry&&!reduced){
      const burst=s(now-h.moodAt,0,.49);
      for(let i=0;i<12;i++){
        const a=i*T/12;
        spark(px+(82+57*burst)*Math.cos(a),py+(79+48*burst)*Math.sin(a),24*(1-burst));
      }
    }
  });
}
// 完美偷袭只检查三个不同的金币箱。收益完全沿用原来的开箱计算。
function perfectBoxes(z) {
  return z.kind==='box' && z.done && z.opened.length===3 && new Set(z.opened).size===3 &&
    z.opened.every(n=>n!==z.guard && n!==z.empty);
}
function previewPerfect() {
  const idle=[240,480,800][tier8];
  picks={kind:'box',showcase:true,tier:tier8,owner:1+3*tier8,idle,unit:idle/16,
    opened:[],guard:0,empty:2,vault:false,total:0,done:false};
  raidView();
}
function revealChest(z,n) {
  if(n<0 || n>=5 || z.done || z.opened.includes(n)) return;
  if(!z.firstAt) z.firstAt=Date.now();
  z.opened.push(n);
  const unit=z.unit || 15;
  z.gain=(n===z.guard || n===z.empty) ? 0 : z.total===2*unit ? 2*unit : unit;
  z.total+=z.gain;
  z.done=n===z.guard || z.opened.length===3;
  if(!z.showcase) {
    state.coins+=z.gain;
    if(z.done) saveRaid8(z,n===z.guard,z.total);
    save();
  }
  raidView(n);
  if(!z.showcase){refresh();line();}
}
function chestResultTime(z) {
  return perfectBoxes(picks) ? (reduced ? .50 : 1.02) : z.gain ? .86 : .68;
}
// 三颗星在箱盖内点亮，然后跟随各自箱位飞到同一块结算画面。
let victoryStarArt;
function prizeStar() {
  if(victoryStarArt) return victoryStarArt;
  victoryStarArt=paint(canvas(240,240),()=>{
    c.translate(120,119);
    c.lineJoin='round';
    const pts=Array.from({length:10},(_,i)=>{
      const a=i*P/5, scale=i%2?52:100;
      return [Math.sin(a)*scale,-Math.cos(a)*scale];
    });
    const shape='M'+pts.map(p=>p.join(' ')).join('L')+'Z';
    group(0,6,1,0,1,()=>path(shape,'#c35b0a',13,'#6b3412'));
    group(0,5,1,0,1,()=>path(shape,'#d77509',9,'#e78314'));
    path(shape,ly(-99,195,'#fffadd','#fffab4','#ffcd44','#ffef99'),10,'#ffef99');
    path(shape,ly(-97,179,'#fffde5','#ffc535','#ff9406','#ffde65'),4,'#ffffeb');
    const fills=['#ffd337','#fff5a4','#ffcc27','#f89c03','#ffbf15','#f07b00','#ffa310','#fff18d','#ffdc32','#ffffcc'];
    group(0,0,.88,0,1,()=>{
      pts.forEach(([x,y],i)=>{
        const p=pts[(i+1)%10];
        path('M0 -1L'+x+' '+y+'L'+p.join(' ')+'Z',fills[i],1.5,fills[i]);
      });
    });
    halo(0,-12,48,43,'#ffffbb',.61);
    path('M-80 -24L-37 -31L-16 -65L-32 -26Z','#ffffef');
  });
  return victoryStarArt;
}
function treasureHalo(k){
  if(!k)return;
  halo(0,-48,233,207,'#ffb018',.88*k);
  halo(0,-63,170,137,'#fff5a3',.62*k);
  group(0,-19,1,0,.73*k,()=>{
    for(let j=-2;j<=2;j++)group(0,0,1,j*.47,1,()=>{
      path('M-8 0L-31 -200L33 -200L6 0Z',ly(-202,180,'#ffe17e00','#ffdd64ac'));
    });
  });
}
function goldSprig(dir) {
  group(836+dir*287,406,1,0,1,()=>{
    c.scale(dir,1);
    path('M8 46Q85 37 106 -58',null,3,'#ffd172');
    for(let j=0;j<6;j++){
      const t=j/6;
      const x=9+151*t-54*t*t,y=46-18*t-86*t*t;
      group(x,y,1-t*.16,.01-t*1.02,1,()=>{
        path('M0 0Q11 -27 32 -27Q25 -5 0 0Z',ly(-28,30,'#fff9c2','#ffc141','#cd6810'));
        path('M6 1Q30 19 52 4Q32 -5 6 1Z',ly(-2,15,'#fffad0','#ffc73e','#c76b18'));
      });
    }
  });
}
function perfectShow(open,age,finish,u) {
  const still=reduced;
  const clock=still ? 1.85 : age;
  const glow=still?u:at(finish,.015,.37);
  const stage=still?u:bo(s(finish,.31,.61));
  const head=still?u:at(finish,.31,.52);
  if(glow>0)group(836,384,1,0,glow,()=>{
    halo(0,32,711,452,'#052365',.91);
    halo(0,-81,456,284,'#ffac17',.46);
    for(let i=0;i<22;i++)group(0,0,1,i*T/22+.076*clock,.57,()=>{
      const len=i%2 ? 476 : 610;
      path('M0 0L-45 -'+len+'L52 -'+len+'Z',ly(-len,len,'#fff1cf00','#ffcf5725','#ffd26884'));
    });
    for(let j=0;j<30;j++){
      const a=j*2.399, r=329+(j*47%279);
      const px=r*Math.sin(a), py=r*.63*Math.cos(a)-12*Math.sin(clock*2+a);
      if(Math.abs(px)<278 && py>-104)continue;
      const k=(Math.cos(j*8+clock*3)+1)/2;
      if(j%4===0)spark(px,py,8+14*k);
      else el(px,py,1+2*k,1+2*k,j%2?'#ffe789':'#aff7ff');
    }
  });
  const order=open.slice().sort((a,b)=>chests5[a][0]-chests5[b][0]);
  order.forEach((n,i)=>{
    const [x,y]=chests5[n],dir=i-1;
    const appear=still?1:s(clock,.215+.045*i,.525+.045*i);
    if(!appear)return;
    const travel=still?u:at(finish,-.13+Math.abs(dir)*.035,.35+(!dir ? .055 : 0));
    const arrive=still?0:Math.sin(P*s(finish,.30+.045*(1-Math.abs(dir)),.54+.045*(1-Math.abs(dir))));
    const radius=(dir?67:93), size=mix5(43*bo(appear),radius,travel)*(1+.115*arrive);
    const tx=836+dir*164,ty=dir?229:182;
    const sx=x,sy=y-26-65*out(appear);
    const loc=v=>[mix5(sx,tx,v)+dir*68*Math.sin(v*P),mix5(sy,ty,v)-Math.sin(v*P)*(dir?80:43)];
    const [ax,ay]=loc(travel);
    if(travel>0 && travel<1 && !still){
      for(let m=1;m<12;m++){
        const [bx,by]=loc(Math.max(0,travel-.017*m));
        halo(bx,by,49-3*m,41-2*m,'#ffcb40',.53*(1-m/12)*Math.sin(travel*P));
      }
    }
    group(ax,ay,1,dir*.18*travel+Math.sin(P*travel)*(dir||1)*.28,at(appear,0,.55),()=>{
      halo(0,0,size*1.94,size*1.84,'#ffae00',.58+.37*arrive);
      c.drawImage(prizeStar(),-size*1.2,-size*1.2,2.4*size,2.4*size);
      spark(-size*.64,-size*.29,size*(.21+.19*Math.abs(Math.sin(clock*3+i))+arrive*.24));
    });
  });
  if(head>0)group(836,401+18*(1-head),.88+.12*stage,0,head,()=>{
    c.translate(-836,-401);
    for(const dir of [-1,1])goldSprig(dir);
    const size=118;
    // 给汉字的内白和描边留出空间，各端不依赖字距属性。
    const stamp=(offset,fill,line,w)=>Array.from('完美偷袭').forEach((ch,i)=>{
      label(ch,(i-1.5)*134,offset,size,fill,line,800,w);
    });
    group(836,396,1,0,1,()=>{
      c.transform(1,0,-.112,1,0,0);
      stamp(8,'#98500d','#081939',12);
      stamp(5,'#cd7117','#8c4310',5);
      stamp(0,ly(-58,118,'#ffffff','#fff6c6','#ffdb73','#ffae25','#ffdf7d'),'#fffac6',1.35);
      if(!still && finish<1.13){
        const p=s(finish,.53,1.13),x=-348+705*p;
        stamp(0,lx(x-54,108,'#ffffff00','#ffffffe0','#ffffff00'),null);
        spark(x,Math.sin(2*P*p)*30,24*Math.sin(P*p));
      }
    });
    rr(492,481,688,3,0,lx(492,688,'#ffbd3000','#ffcf62','#fff7ac','#ffcf62','#ffbd3000'));
    spark(836,482,15);
  });
}

function chestBurst(n,now,gain){
  const [x,y]=chests5[n], count=gain>picks.unit?11:7;
  // 同时保留前一箱未落地的金币，连点下一箱也不会截断已经开出的奖励。
  for(let i=0;i<count;i++){
    const portion=Math.floor((i+1)*gain/count)-Math.floor(i*gain/count);
    const start=now+.175+.16*i/(count-1);
    spoils.volleys.push({x,y:y-48,start,land:start+.343+.084*i/(count-1),portion,index:i+n*7});
  }
}
function chestPrompt(t){
  rr(580,837,512,76,38,'#061534bd',2,'#88bdff7a');
  label(picks.showcase?'自动开箱':'选一个宝箱',730,874,35,'#fff6d5','#07112a',900,4);
  for(let i=0;i<3;i++){
    const lit=i<3-picks.opened.length;
    group(895+i*68,874,.76,0,lit?1:.29,()=>{
      el(0,0,34,34,ly(-34,68,'#f1ffff','#8adaff'),3,'#fff');
      c.drawImage(token[2],-37,-37,74,74);
    });
  }
}
function boxSpoils(t,d,guard,resultAt) {
  const h=spoils;
  let amount=h.base;
  for(const q of h.volleys){
    const u=s(t,q.start,q.land);
    if(!reduced && u>0 && u<1)flyLoot(q,lootTarget,u,q.index,'box');
    if(t>=q.land){
      h.flash=Math.max(h.flash,q.land);
      amount+=q.portion*at(t,q.land,q.land+.064);
    }
  }
  const ending=picks.done && d>=resultAt;
  const value=reduced||ending ? picks.total: Math.round(amount);
  const perfect=perfectBoxes(picks) ? {open:picks.opened,age:d} : null;
  drawSpoils({intro:t,now:t,value,perfect,alert:guard&&d>.075,angry:guard&&d>.075,loss:false,finish:ending?d-resultAt:-1});
}
function holdSpoils(h,f,ms,end,gain) {
  const hud=spoils,now=(ms+end)/1000,z=h.board;
  const loss=h.done&&h.gross>z.total;
  const value=loss&&!reduced?Math.round(mix5(h.gross,z.total,at(end,65,425))):gain;
  const start=h.done?h.pauseMs / 1000:0;
  if(!reduced && !h.done){
    // 手动接管后节奏加快。松手后数字立即冻结，只让余下的金币轻轻落袋。
    if(f.working && now>=(hud.nextCoin||0)){
      hud.flight.push({born:now,index:(hud.seq=(hud.seq||0)+1)});
      hud.nextCoin=now+(f.manual?.106:.228);
    }
    hud.flight=hud.flight.filter(q=>now-q.born<.314);
    for(const q of hud.flight) {
      const u=s(now-q.born,0,.279);
      if(u>=1){hud.flash=Math.max(hud.flash,q.born+.279); continue;}
      flyLoot({x:512,y:425},lootTarget,u,q.index,'bag');
    }
  }
  if(loss && end<485 && !reduced) {
    for(let i=0;i<7;i++) {
      const u=s(end-i*22,30,343);
      flyLoot(lootTarget,{x:836,y:402},u,i,'back');
    }
  }
  drawSpoils({intro:h.intro,now,value,alert:f.warning||f.watching||h.caught,angry:h.caught,loss,
    message:h.caught?(loss?(z.skill===3?'被发现 · 保留七成':'被发现 · 保留一半'):'逃脱成功'):'',
    finish:h.done?end/1000-start:-1});
}

// 两种偷袭共用眼罩亮相、合幕、推进和退场。转场时钟独立于按住后的收益计时。
// 两种偷袭统一结算。数字先落稳，面板再平移，完整金额停留后直接溶入对局结算页。
const payout8 = { glide: 420, read: 1650, fade: 360, normal: 200, loss: 540 };
const rest8 = () => (reduced ? 0 : payout8.glide) + payout8.read;
function fadeRaid8(time, exitAt) {
  if (time < exitAt) return false;
  const k = at(time,exitAt,exitAt+payout8.fade);
  if (k >= 1) {
    if(mode==='raid' && picks?.showcase) comparison8();
    else finishFilm();
    return true;
  }
  v.style.opacity = String(1-k);
  return false;
}
function readyHint8() {
  group(836,683,1,0,1,()=>{
    label('看到',-99,0,39,'#fff6de','#081633',900,6);
    group(-21,0,1,-.14,1,()=>{
      halo(0,0,49,48,'#ff9e22',.45);
      label('!',0,1,64,'#aa4e10','#341232',1000,9);
      label('!',0,-3,64,'#ffdb32','#fff5ba',1000,3);
    });
    label('就松手',79,0,39,'#fff6de','#081633',900,6);
  });
}

const raidInDuration = .70;
function raidStage(t, drawRoom) {
  const f = reduced ? 1 : s(t, .02, raidInDuration);
  c.clearRect(0, 0, W, H);
  if (f < .5) {
    rr(0, 0, W, H, 0, 'rgba(5,12,32,' + (.68 + .23 * out(s(t, 0, .2))) + ')');
    group(836, 433, bo(s(t, 0, .26)), 0, 1, () => {
      halo(0, 0, 534, 321, '#2dafff', .9);
      spiral(0, 0, 412, t, .35, '#79ebff');
      c.drawImage(token[2], -202, -202, 404, 404);
      glints(0, 0, 273, 158, t, 18);
    });
  } else {
    const zoom = reduced ? 0 : .15 * (1 - out(s(t, .32, .91)));
    drawRoom(zoom);

  }
  if (!reduced) {
    rollIn(f);
  }
}
function beginRaidStage(kind) {
  show(kind);
  initSpoils(picks);
  // 不让上一帧的底牌或结算控件在等待贴图时透出。
  rr(0, 0, W, H, 0, '#071937');
  v.hidden = false;
  mask.style.background = 'transparent';
  mask.style.backdropFilter = 'none';
}

// 节点时间相对于手动开局或小蓝接管。按键事件也先核算上一个时间段，避免掉帧或在回头后立刻松手绕过判定。
