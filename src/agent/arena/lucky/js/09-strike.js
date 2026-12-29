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
hall.src = '{{asset:lucky/hall.jpeg}}';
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
      '</div><div class="lcSub">击掌出击，点选建筑后查看结算　·　试玩不计收益</div>',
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
  if (l.hallExample && l.won) lines.push(['建筑攻击 · 预览',20]);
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
  if(reportRound && lastScore.result){openDraw();return}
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
// 同一舞台的三个空间：牌桌、掠过的屋顶和可交互的广场。画布不换，镜头一直向上。
const Lift={clap:.46,catch:.92,jerk:1.18,pan:1.29,roof:1.47,end:2.48};
const highReady=$('highfive').decode().catch(()=>null);
let rig;
function prepareLaunch(){
  if(rig)return;
  const strip=$('highfive');
  function frame(i,clip,falloff=false) {
    return paint(canvas(627,627),()=>{
      if(clip)c.clip(new Path2D(clip));
      const side=strip.naturalWidth/2;
      c.drawImage(strip,side*(i%2),side*Math.floor(i/2),side,side,0,0,627,627);
      if(falloff){
        c.globalCompositeOperation='destination-in';
        c.fillStyle=ly(451,148,'#fff','#ffffffed','#ffffff00');
        c.fillRect(0,0,627,627);
      }
    });
  }
  // 原击掌图集最后一格拆成可单独运动的肩、手套、头盔及披风。
  const head=frame(0,'M358 150 H574 V317 L502 320 466 323 421 323 406 317 355 296Z');
  const suit=frame(3,'M402 245 L423 257 487 276 509 309 526 286 607 310 606 420 335 420 335 302 381 291Z');
  const hero=frame(3,'M0 0 H326 L337 285 332 367 405 510 387 627 H0Z',true);
  const glove=frame(3,'M328 159 H383 V202 L377 207 Q360 228 340 215 H321Z');
  const second=frame(3,'M489 271 Q489 263 502 257 Q517 249 527 266 Q534 278 521 290 L513 294 Q487 287 489 271Z');
  const stage=[0,1,2].map(i=>frame(i,null,true));
  const gate=paint(canvas(1840,780),()=>{
    // 掠过与目标建筑同款的金色屋脊，屋檐近景比后排楼宇移动更快。
    c.drawImage(strikeAtlas,0,0,512,205,0,0,1840,737);
    rr(0,0,1840,780,0,ly(0,780,'#030f3100','#08163308','#021637cb','#04163dfc'));
    c.globalCompositeOperation='destination-in';
    rr(0,0,1840,780,0,ly(452,284,'#fff','#ffffffeb','#ffffff00'));
  });
  const skyline=paint(canvas(1700,1050),()=>{
    c.drawImage(attackStage,0,0,1700,1050);
    c.globalCompositeOperation='destination-in';
    rr(0,0,1700,1050,0,ly(737,309,'#fff','#ffffffbb','#ffffff00'));
  });
  rig={glove,second,suit,head,hero,stage,gate,skyline};
}
function jetArm(x,y,X,Y,near){
  const len=Math.hypot(X-x,Y-y), angle=Math.atan2(Y-y,X-x);
  group(x,y,1,angle,1,()=>{
    const u=len*.36;
    rr(-9,-14,len+6,28,13,ly(-14,28,'#639dff','#1746a8','#051a5a'),2,'#061338');
    rr(u,-13,len-u-5,26,11,ly(-13,26,'#fffefd','#dfebff','#b1b3df','#6963a9'),1.8,'#242359');
    rr(len-26,-14,18,28,6,ly(-13,28,'#56639a','#192045','#090f2f'),2,'#050e20');
    rr(len-23,-14,5,28,2,ly(-14,28,'#fff8be','#ffc94c','#ab580b'));
    if(near)c.drawImage(rig.second,482,248,57,51,len-28,-25,57,51);
  });
}
// 护目镜保留高光与金边，惊讶时张圆眼睛，停住后左右扫视并眨眼。
function visorFlight(surprise,look,blink){
  if(surprise+look<.01)return;
  group(0,0,1,0,Math.min(1,2.6*(surprise+look)),()=>{
    const glass='M379 272 Q382 231 407 223 Q427 231 447 222 Q465 227 480 249 L474 291 Q411 317 380 278Z';
    c.clip(new Path2D(glass));
    path(glass,ly(224,81,'#182745','#0a162e','#040b22'));
    path('M385 247Q410 215 469 230Q426 219 382 271Z','#8498cb22');
    c.lineWidth=4;c.lineJoin='round';c.lineCap='round';
    for(const side of [-1,1]) {
      group(422+side*24+look*7-3*surprise,256+side*1-6*surprise+look*2,1,.0,1,()=>{
        c.scale(1,1-blink*.92);
        c.shadowBlur=10;c.shadowColor='#32ebff';
        if(surprise>.25) {
          el(0,0,7.5,10.5,'#74faff',1.6,'white');
          el(-2,-4,2,3,'#fff');
        } else {
          path('M-12 2 Q0 -17 12 2',null,5,'#45efff');
          path('M-12 2 Q0 -16 12 2',null,2.4,'#fff');
        }
      });
    }
    if(surprise>.3)el(418,273,5,6,'#8dfaff');
    else path('M416 269Q427 279 440 268',null,3.6,'#abffff');
    for(let i=0;i<3;i++)path('M'+(389+5*i)+' 274l-2 3 M'+(455+5*i)+' 278l-2 3',null,1.8,'#62eeff');
  });
}
function exhaust(power,time) {
  if(power<=0)return;
  group(0,81,1,0,power,()=>{
    const h=56+87*power+8*Math.sin(45*time);
    halo(0,40,52,118,'#0daaff',.75);
    path('M-26 0Q-27 32 0 '+h+' Q26 37 26 0Z',ly(0,h,'#ecffff','#4cf0ff','#2063ff00'));
    path('M-14 0L0 '+(h*.72)+' 14 0Z',ly(0,h*.72,'#fff','#eafeff','#7deeff00'));
  });
}
// 位置是胸前黑桃。锤头、柄和手套共享握点，追踪时先算手，再根据手的位置转动小臂。
function aviator(x,y,z,angle,pose) {
  const {gx,gy,tilt,grip=1,gold=false,startled=0,look=0,blink=0,wind=0,nod=0,clock=0,alpha=1,armT=0}=pose;
  group(x,y,z,angle,alpha,()=>{
    exhaust(wind,clock);
    // 披风末端随着身体的加速度滞后。胸口固定在衣领上。
    group(0,0,1,.16*wind+Math.sin(clock*19)*.045*wind,1,()=>{
      c.drawImage(rig.suit,329,239,280,181,-105,-46,280,181);
    });
    const headNod=.065+.08*startled-.12*look+nod;
    group(6,-23,1,headNod,1,()=>{
      c.translate(-435,-307);
      c.drawImage(rig.head,360,158,206,170,360,158,206,170);
      visorFlight(startled,look,blink);
    });
    const X=76+22*wind+14*armT,Y=-10+59*wind-24*armT;
    jetArm(60,20,X,Y,true);
    jetArm(-29,-9,gx,gy,false);
    if(grip>0){
      group(gx,gy,1,tilt,1,()=>{
        const scale=(gold?.52:.56)*grip;
        mallet(0,-scale*228,0,scale,gold);
      });
    }
    group(gx,gy,1.06,tilt,1,()=>c.drawImage(rig.glove,330,162,57,63,-29,-31,57,63));
  });
}
function airMarks(x,y,d,opacity){
  group(x,y,d,0,opacity,()=>{
    for(const i of [-1,0,1])group(i*24,Math.abs(i)*5,1,i*.63,1,()=>{
      path('M-6 -16L-10 -48L10 -48L6 -16Z',ly(-48,32,'#fffda1','#ffad18'),2,'#fffde2');
    });
  });
}
function clapSparks(t,x,y) {
  const u=s(t,Lift.clap,.99);
  if(!u||u===1)return;
  const k=out(u);
  group(x,y,1,0,1-u,()=>{
    halo(0,0,203,196,'#ffba1f',.95);
    halo(0,0,93,93,'#fff9bd');
    el(0,0,115*k+4,115*k+4,null,7*(1-u),'#fff3a7');
    for(let i=0;i<22;i++){
      const a=i*2.4,r=(94+126*Math.sin(i*73)**2)*k;
      group(Math.cos(a)*r,Math.sin(a)*r+87*u*u,1,a,1,()=>{
        if(i%3===0)spark(0,0,26*(1-u*.6));
        else rr(0,-2,38*(1-u),4,2,i%2?'#ffcf4f':'#fffed3');
      });
    }
    spark(0,0,121*(1-u)**2);
  });
}
function airTrail(t,power) {
  if(power<=0)return;
  const drag=s(t,1.26,1.92);
  group(0,0,1,0,power,()=>{
    for(let i=0;i<24;i++){
      const x=(i*283+42)%1672,y=(i*172+drag*1640)%1350-308,len=60+87*(1+Math.cos(49*i));
      rr(x,y,1+i%4,len,2,ly(y,len,'#d3faff00',i%6?'#bbecff63':'#fff0bca8','#e6f7ff00'));
    }
  });
}
function ribbon(t,opacity){
  if(opacity<=0)return;
  const a=liftPose(t);
  const ray=(k,color,width)=>{
    c.beginPath();
    for(let j=0;j<=24;j++) {
      const b=liftPose(Math.max(1.23,t-j*.014));
      const p=b.x+k*b.z+(a.x-b.x)*.09;
      const y=b.y+b.z*73+j*j*1.17;
      if(j===0)c.moveTo(p,y);else c.lineTo(p,y);
    }
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  };
  group(0,0,1,0,opacity,()=>{
    c.lineCap='round';
    ray(0,'#0b97ff38',52);ray(0,'#31dfff8d',15);
    ray(-3,'#ceffff',4);ray(-29,'#ffcc55b8',4);ray(24,'#fff4b9d9',3);
    for(let i=0;i<18;i++){
      let b=liftPose(Math.max(1.22,t-i*.017));
      spark(b.x+Math.sin(i*83)*77,b.y+b.z*92+i*i*2.34,5+8*Math.sin(i*22.6)**2);
    }
  });
}
function liftPose(t) {
  const get=at(t,.68,.98),anticipate=at(t,.97,1.17), release=at(t,1.21,1.48);
  const bend=anticipate-release;
  const spring=at(t,1.15,1.315)-at(t,1.34,1.74);
  const drive=at(t,1.29,1.64),pan=at(t,1.36,1.8),coast=at(t,1.66,2.30);
  const turn=at(t,1.81,2.19), bob=Math.sin((t-2.48)*3.1);
  const x=966+126*get+10*bend-213*drive+87*pan+430*coast+25*Math.sin(P*coast);
  const y=469-4*get+48*bend-139*drive+89*pan-225*coast+32*Math.sin(P*pan)+coast*bob*6;
  const z=1.21+.14*get+.13*pan-.76*coast;
  const angle=-.12*bend-.15*spring+.11*Math.sin(P*pan)+.03*turn;
  const gx=-74-19*get+17*spring-18*turn;
  const gy=-92+31*get+19*bend-60*spring+23*turn;
  const tilt=-.18-.16*get+.13*bend+.24*spring-.30*turn;
  return {x,y,z,angle,gx,gy,tilt};
}
function drawScout(t,gold){
  const l=liftPose(t),b=battle,blink=Math.sin(P*s((t-2.56)%2.91,.05,.18));
  const sw=at(t-(b.switched??-5),0,.27);
  const scale=sw<1 ? .88+.12*Math.cos(sw*T):1;
  aviator(l.x,l.y,l.z,l.angle,{...l,grip:b.drag?.up&&b.drag.ok?0:scale,gold,look:1,blink,nod:.035*Math.sin(t*5),clock:t});
}
// 击掌、拔锤、冲刺、过檐、悬停共享逻辑时钟。触摸跳过时，直接落在可选择建筑的场景。
function drawLaunch(b,p,t){
  const stage=t<.46?'greet':t<.69?'clap':t<1.18?'catch':t<1.5?'lift':t<1.96?'pan':'hover';
  if(v.dataset.flight!==stage)v.dataset.flight=stage;
  const pan=at(t,1.27,1.90), approach=at(t,1.59,2.21), lift=at(t,1.26,1.64);
  const wind=at(t,1.22,1.39)*(1-at(t,1.79,2.10));
  const lit=at(t,.45,.57)-at(t,.57,.86);
  const fade=at(t,0,.26);
  // 真实牌桌的末张牌从底下淡去。试玩没有牌桌，使用同一张桌布。
  if(practice)c.drawImage($('cloth'),0,0,W,H);
  rr(0,0,W,H,0,ly(0,H,'rgba(3,12,45,'+fade*.88+')','rgba(8,34,91,'+fade*.79+')','rgba(4,15,47,'+fade*.96+')'));
  halo(877,431,810,618,'#166ccc',.59*fade);
  for(let i=0;i<32;i++){
    const q=(i*.618+t*.20)%1;
    spark(79+(i*193)%1514,853-q*822+pan*1010,fade*(Math.sin(P*q)**2)*(4+12*(i%3===0?1:.3)));
  }
  const r=1.06+.15*out(s(t,0,.42)),beat=Math.sin(P*s(t,.46,.68));
  const x=824-313*r-103*lift,y=468-284*r+58*(1-fade)-12*beat+pan*1139;
  if(t<.682) {
    const k=t<.252?0:t<.46?1:2;
    group(x,y,r,0,fade,()=>{
      c.shadowBlur=18;c.shadowColor='#011b47';
      c.drawImage(rig.stage[k],0,0);
    });
  }else if(pan<.84){
    group(x-124*at(t,.67,1.0),y+6*at(t,.67,1.1),r,0,1-at(t,1.31,1.62),()=>c.drawImage(rig.hero,0,0));
  }
  if(t>1.30 && t<2.08) {
    // 同一建筑的屋顶在前层快速向下划过，后面的城市先到位，目标和UI最后出现。
    const y=-726+1810*at(t,1.32,1.97);
    const city=at(t,1.33,1.77);
    group(836,-568*(1-city),1+.22*(1-city),0,at(t,1.34,1.54),()=>{
      c.drawImage(rig.skyline,-850,-11);
    });
    group(828,y,.93+.18*pan,0,at(t,1.32,1.56)*(1-at(t,1.85,2.01)),()=>{
      c.drawImage(rig.gate,-920,0);
    });
  }
  if(t>1.83) {
    const q=s(t,1.82,2.42)*1.18;
    group(0,-42*(1-approach),1,0,at(t,1.83,2.07),()=>drawEncounter(p,q,-1,-1));
  }
  airTrail(t,wind);
  const kx=x+365*r,ky=y+185*r;
  clapSparks(t,kx,ky);
  if(t>=.46 && !b.chime){b.chime=true;ping(1060,.17);ping(1570,.12,.04)}
  if(t>=1.2 && !b.fire){b.fire=true;ping(345,.14);ping(870,.18,.1)}
  if(t>=.54 && t<.682){
    const z=s(t,.54,.865);
    halo(kx,ky-z*136,116,119,'#ffd83a',lit);
    mallet(kx+7*z,ky-143*bo(z),-.69+.50*s(t,.54,.68),.66*bo(z),false);
  }
  if(t>=.682) {
    const l=liftPose(t);
    const catchUp=out(s(t,.682,.92));
    const startled=at(t,1.14,1.245)*(1-at(t,1.79,1.95));
    const touch=bo(s(t,.54,.865));
    ribbon(t,at(t,1.30,1.49)*(1-at(t,1.89,2.18)));
    halo(l.x,l.y-47,280*l.z,303*l.z,'#43c9ff',.15+.18*wind);
    aviator(l.x,l.y,l.z,l.angle,{...l,grip:touch,startled,wind,look:at(t,1.92,2.23),clock:t,
      gx:l.gx+20*(1-catchUp),gy:l.gy-12*(1-catchUp),nod:.065*Math.sin(P*at(t,1.95,2.32)),
      blink:Math.sin(P*s(t,2.05,2.17))});
    const flash=Math.sin(P*s(t,.7,.99));
    spark(l.x+(-l.gx*.1+l.gx)*l.z,l.y+l.gy*l.z,flash*36);
    const mark=at(t,1.16,1.31)*(1-at(t,1.46,1.66));
    airMarks(l.x+158*l.z,l.y-122*l.z,mark*l.z,mark);
  }
  const a=out(s(t,.43,.72))*(1-at(t,1.18,1.46));
  group(836,779+(1-a)*41+285*pan,.92+.08*a,0,a,()=>{
    halo(0,-7,503,114,'#081c50',.94);
    for(const j of [-1,1])group(236*j,0,1,j<0?P:0,1,()=>{
      path('M0 0 L14 -10 L24 0 L14 10Z',ly(-10,20,'#fffddb','#ffb128'));
      path('M33 0 L52 -4 L252 0 L52 4Z',lx(32,220,'#ffea95','#ffe29200'));
    });
    arenaTitle('攻擂成功',0,0,93);
    spark(-157,-37,22+6*Math.sin(t*8));
  });
}
// 从悬停处冲向目标，持锤的手与锤柄始终同轴。拖动放手的锤子先从指尖飞入手中。
function flyToStrike(a,u,t,x,y) {
  const b=battle,base=liftPose(b.start),gold=a.multi>1;
  const sweep=out(s(u,0,.52)),snap=s(u,.44,.72)**2, recoil=out(s(t,.04,.33)),away=at(t,.21,.73);
  const r=.72+(a.i===2?.54:.75)*sweep+.1*Math.sin(snap*P);
  const gx=-99,gy=-50-40*sweep+54*snap-24*recoil;
  const tilt=-.64+.66*sweep-1.12*snap+.43*recoil;
  // 由锤头击中准心的位置反解身体，避免锤子落空或手脱离。
  const shaft=228*(gold?.52:.56);
  const hx=gx+Math.sin(tilt)*shaft,hy=gy-Math.cos(tilt)*shaft;
  const destX=x+(99+Math.sin(1.10)*shaft)*r, destY=y+(36+Math.cos(1.10)*shaft)*r;
  const X=mix5(base.x,destX,sweep)+(1-snap)*sweep*54+recoil*57;
  const Y=mix5(base.y,destY,sweep)-(1-snap)*sweep*40-35*Math.sin(sweep*P)-97*recoil-101*away;
  const opacity=1-at(t,.14,.5);
  if(u<.72) {
    const ax=X+hx*r,ay=Y+hy*r;
    halo(ax,ay,175,183,gold?'#ffb91f':'#48cdff',.58*sweep);
    if(u>.40)for(let j=6;j>0;j--){
      const k=Math.max(0,snap-.079*j),ang=.02-1.12*k;
      const px=X+(snap-k)*38;
      group(px+(gx+Math.sin(ang)*shaft)*r,Y+(gy-78*(snap-k)-Math.cos(ang)*shaft)*r,1,0,.12*snap*(1-j/8),()=>{
        mallet(0,0,ang,.56*r,gold);
      });
    }
  }
  if(b.origin&&u<.27){
    const f=at(u,0,.27);
    mallet(mix5(b.origin[0],X+hx*r,f),mix5(b.origin[1]-26,Y+hy*r,f),.62*(1-f)+tilt*f,.55,gold,1-at(u,.15,.27));
  }
  group(X,Y,r,0,opacity,()=>{
    aviator(0,0,1,0,{gx,gy,tilt,grip:b.origin?at(u,.15,.27):1,gold,look:1,wind:.65*(1-recoil),clock:b.elapsed,armT:snap});
  });
}

function beginStrike(review = null, launch=false) {
  const p = review || state.pending;
  if (!p) return;
  show('strike');
  const flying=launch && !reduced && !p.record;
  if(flying)root.classList.add('liftOff');
  initSpoils({kind:'strike',owner:lastScore.enemy || 0, action:review ? '攻击回放' : rev ? '复仇' : '攻击'});
  let id = runId;
  v.hidden = false;
  // 清除曾经绘制在同一画布的底牌、战报或室内场景。
  ctx.clearRect(0, 0, W, H);
  mask.style.backdropFilter = 'none';
  battle = {
    flying, skipFlight:false, arrived:false,
    review: !!review,
    record: review || p.record,
    start: null,
    manual: p.manual,
    hover: -1,
    elapsed: 0,
    last: 0,
  };
  Promise.all([boot, plazaReady, highReady]).then(() => {
    if (id !== runId) return;
    bakeAttack();
    if (flying) prepareLaunch();
    if (!battle.record && !p.manual && !flying) commitHit(pickBuilding(), true);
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
      if(!document.hidden)b.elapsed += dt * (rate === 0.5 ? 0.65 : Math.min(1.45,rate));
      const now = Date.now();
      const intro = flying ? Lift.end : reduced ? 0.12 : b.manual ? 0.74 : 0.39;
      if(flying&&!b.arrived){
        if(b.skipFlight)b.elapsed=intro;
        if(b.elapsed<intro) {
          c.clearRect(0,0,W,H);
          drawLaunch(b,p,b.elapsed);
          requestAnimationFrame(frame);
          return;
        }
        b.arrived=true;
        root.classList.remove('liftOff');
        delete v.dataset.flight;
        if(!b.manual&&!b.record)commitHit(pickBuilding(),true);
      }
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
      drawEncounter(a || p,flying?1.18:b.elapsed/intro,u,age);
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
  if (battle.flying && !battle.arrived) {
    // 目标已亮起时接住这次点击，较早的点击只跳过演出。
    battle.skipFlight=true;
    if(battle.manual && battle.elapsed>2.25 && x>=0){
      const i=target5(x,y),slot=slot9(x,y);
      if(i>=0)commitHit(i);
      else if(slot>=0)select9(slot);
    }
    return;
  }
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
  if (mode !== 'strike' || !battle?.manual || battle.record || (battle.flying&&!battle.arrived) || !e.isPrimary || e.button !== 0) return;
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
  if (mode !== 'strike' || !battle || battle.record || (battle.flying&&!battle.arrived)) return;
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
  const push = reduced ? 0 : 0.19 * cam + (b.flying ? 0 : 0.14 * (1 - out(s(q, 0, 0.98)))) + 0.045 * kick;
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
    if (!reduced) {if(b.flying)flyToStrike(a,u,t,X,Y);else hammerFlight(a,u,t,X,Y)}
    if (a.block && t > -0.24 && t < 0.8) defense5(X, Y, reduced ? 0 : t - 0.052);
    if (t >= 0 && !reduced) {
      impact5(X, Y, t, a.block, !a.after);
      if (!a.after && !a.block) glints(X,Y,237,206,t*2,31);
    }
  }
  strikeWinnings(b,a,q,X,Y,age,clockTime);
  if (q < 0.72 && !b.flying) strikeCurtain(q / 0.72);
  if (b.flying && aim && b.arrived)drawScout(b.elapsed,hot);
}
let picks = null;
// 建筑攻击、选宝箱和木头人共用同一个只读收益面板。
// 头像取自同一张对局图集，避免记录、牌桌和结算出现三个不同的玩家。
let spoils=null;
const lootTarget={x:861,y:173};
