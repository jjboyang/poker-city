function shopSettle(z, now = Date.now()) {
  if (now < z.shopAt) return;
  const accrue = (to) => {
    const interval = to - z.shopAt,
      extra = Math.max(0, Math.min(to, z.boostEnd) - z.shopAt);
    z.takings += (z.shopLevel * (interval + extra)) / MIN;
    z.shopAt = to;
  };
  if (z.buildEnd && z.buildEnd <= now) {
    accrue(Math.max(z.shopAt, z.buildEnd));
    z.buildEnd = 0;
    z.shopLevel++;
  }
  accrue(now);
}
function accelerate(z, mins) {
  const now = Date.now();
  shopSettle(z, now);
  if (!z.buildEnd) return false;
  z.buildEnd = Math.max(now, z.buildEnd - mins * MIN);
  shopSettle(z, now);
  return true;
}
// 点击和展示都按剩余毫秒向上取整，每张抵 5 秒。
function cost10(z, now) {
  return Math.ceil(Math.max(0, z.buildEnd - now) / SPEED_MS);
}
function workshop(message = '', finished = false) {
  const z = state;
  shopSettle(z);
  if (previewing && z.sampleConstruction) {
    delete z.sampleConstruction;
    z.buildEnd = Date.now() + 1081000;
  }
  save();
  const cost = 10 + 10 * z.shopLevel;
  const wallet = '<div class="stocks10"><b>' + pic(0) + num(z.coins) + '</b><b>' + pic(3) + num(z.cards) + '</b></div>';
  const work = z.buildEnd
    ? btn('lcAllCards', '<span>立即完成</span><b>' + pic(3) + '<strong id="need10"></strong></b>', 'skip10', true)
    : btn(
        'lcConstruct',
        '<span>升级大厅</span><b>' + pic(0) + '<strong>' + num(cost) + '</strong></b>',
        'skip10 build10',
        z.coins < cost,
      );
  const guest = z.visitors ? pill('lcVisit', '接待来客 ' + z.visitors, true) : '';
  const construction =
    '<div class="task10"><div class="stage10">' +
    prop(3) +
    (finished ? '<span>✦</span><span>✦</span><span>✦</span>' : '') +
    '</div><div class="info10"><h3>大厅 Lv.' +
    z.shopLevel +
    (z.buildEnd ? ' <span>→ ' + (z.shopLevel + 1) + '</span>' : '') +
    '</h3><div id="time7"></div><div class="meter10"><i id="progress7"></i></div></div>' +
    work +
    '</div>';
  const cash =
    '<div class="collect10">' +
    pic(0) +
    '<strong id="take10"></strong><span id="cash7"></span>' +
    guest +
    pill('lcCollect', '收取收益') +
    '</div>';
  box(
    'shop',
    previewing ? '试玩牌馆' : '星桥牌馆',
    wallet + construction + '<div id="tips10" role="status">' + message + '</div>' + cash,
    'shop7 shop10' + (finished ? ' finished10' : ''),
  );
  shopTick();
}
function shopTick() {
  const z = state,
    b = z.buildEnd,
    now = Date.now();
  shopSettle(z, now);
  if (b && !z.buildEnd) {
    refresh();
    workshop('升级完成！每分钟赚 ' + z.shopLevel + ' 金', true);
    return;
  }
  const need = cost10(z, now),
    seconds = Math.max(0, Math.ceil((b - now) / 1000));
  const format = (n) => String(n).padStart(2, '0');
  $('time7').textContent = b
    ? '剩余 ' + format(Math.floor(seconds / 60)) + ':' + format(seconds % 60)
    : '施工时间 30:00';
  $('progress7').style.width = (b ? Math.max(0, 100 * (1 - (b - now) / buildTime)) : 100) + '%';
  if (b) {
    const k = $('need10'),
      button = k.closest('button');
    if (k.textContent !== String(need)) {
      if (k.textContent) k.animate([{ transform: 'scale(1.19)' }, { transform: 'scale(1)' }], { duration: 240 });
      k.textContent = need;
      button.disabled = z.cards < need;
      button.setAttribute('aria-label', '消耗 ' + need + ' 张加速卡立即完成');
      $('tips10').textContent = button.disabled ? '还差 ' + (need - z.cards) + ' 张加速卡' : '每张加速 5 秒';
    }
  }
  $('take10').textContent = num(Math.floor(z.takings));
  $('cash7').textContent = z.boostEnd > now ? '双倍营业 ' + fmtTime(z.boostEnd) : z.shopLevel + ' 金 / 分钟';
  pane.querySelector('[data-a="lcCollect"]').disabled = z.takings < 1;
}
function manageShop(a) {
  const z = state,
    now = Date.now(),
    was = z.buildEnd;
  shopSettle(z, now);
  let msg = '',
    finished = !!was && !z.buildEnd;
  if (a === 'lcConstruct' && !z.buildEnd) {
    const cost = 10 + 10 * z.shopLevel;
    if (z.coins < cost) return;
    z.coins -= cost;
    z.buildEnd = now + buildTime;
  } else if (a === 'lcAllCards') {
    const used = cost10(z, now);
    if (!used) {
      if (!finished) return;
      msg = '升级完成！';
    } else {
      if (z.cards < used) {
        shopTick();
        return;
      }
      z.cards -= used;
      z.buildEnd = now;
      shopSettle(z, now);
      finished = true;
      msg = '升级完成！　加速卡 −' + num(used);
    }
  } else if (a === 'lcVisit' && z.visitors) {
    z.album++;
    z.visitors--;
    z.coins += 30;
    msg = '牌友入册　·　见面礼 +30 金';
  } else if (a === 'lcCollect') {
    const sum = Math.floor(z.takings);
    z.takings -= sum;
    z.coins += sum;
    msg = '营业收入 +' + sum + ' 金';
  } else return;
  save();
  refresh();
  workshop(msg, finished);
}
const adventures = ['意外补给', '天降横财', '生意兴隆', '建造狂热', '神秘宝箱', '神秘来客', '小蓝奇遇', '秘密金库'];
const emblems = [7, 0, 9, 3, 8, 10, 5, 2];
function rollEvent(tier) {
  const p = rand(100),
    basic = [75, 55, 35][tier],
    top = [0, 10, 25][tier];
  return p < basic
    ? choose(state.ticket ? [0, 1, 4] : [0, 0, 1, 4])
    : p < 100 - top
      ? choose([2, 3, 6])
      : choose([5, 7]);
}
function shuffleGifts() {
  const a = [0, 1, 3];
  for (let i = 2; i > 0; i--) {
    let k = rand(i + 1);
    [a[k], a[i]] = [a[i], a[k]];
  }
  return a;
}
// 同档对比固定同一对手。普通场从有未领收益的馆主中随机抽取。
function startBoard(r, vault) {
  const tier = lastScore.result.tier,
    ab = lastScore.ab,
    kind = ab?.kind || pk8.kind,
    skill = ab?.skill ?? -1;
  const initial = [240, 480, 800][tier] * (vault ? 2 : 1),
    now = Date.now();
  const groupStart = vault ? 10 + tier * 2 : 1 + tier * 3;
  const profiles = Array.from({ length: vault ? 2 : 3 }, (_, i) => i + groupStart);
  const balances = profiles.map((id) => {
    const pay = state.reserves[id];
    return pay ? Math.min(initial, pay.coins + Math.floor((now - pay.at) / MIN) * (tier + 1)) : initial;
  });
  const full = profiles.filter((_, i) => balances[i] >= initial);
  const owner = ab ? profiles[0] : choose(full.length ? full : profiles);
  const idle = ab ? initial : Math.max(16, balances[profiles.indexOf(owner)]);
  const guard = rand(5),
    empty = (guard + 1 + rand(4)) % 5;
  const unit = Math.floor(idle / 16);
  const board = {
    kind,
    owner,
    idle,
    opened: [],
    total: 0,
    guard,
    empty,
    done: false,
    unit,
    tier,
    vault,
    skill,
    script: ab?.script || 0,
  };
  if (kind === 'hold') {
    planLook8(board);
    board.escape = skill === 2 && Math.random() < 0.3;
  }
  state.raidSession = { r, rev, score: lastScore, board };
}
// 开局前单独倒数，开局后的计分、抓捕与按键使用同一时钟。
const holdClock8 = { duration: 3500, watch: 400 };

// 攻击和木头人共用同一枚按钮。等待时间与演示倍速、偷取时间相互独立。
const delegateDelay8 = 5000;
let activeDelegate8 = null;
function createDelegate8(action, onDelegate) {
  activeDelegate8?.remove();
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'delegate8';
  button.className = 'arenaButton';
  button.hidden = true;
  button.setAttribute('aria-label', '交给小蓝' + action);
  button.innerHTML = '<span aria-hidden="true"><b></b></span>交给小蓝';
  const ring = button.firstChild, digit = ring.firstChild;
  let deadline = null, alarm, lastSecond;
  const serial = runId;
  function stop() {
    clearTimeout(alarm);
    deadline = null;
    button.disabled = button.hidden = true;
  }
  function handOver() {
    if (deadline === null || serial !== runId) return;
    // 同时收到点击、定时器、动画帧时只允许提交一次。
    const start = Math.min(Date.now(), deadline);
    stop();
    onDelegate(start);
  }
  function paintDial() {
    if (deadline === null || serial !== runId) return;
    const left = Math.min(delegateDelay8, deadline - Date.now());
    if (left <= 0) return handOver();
    const seconds = Math.ceil(left / 1000);
    if (lastSecond !== seconds) {
      digit.textContent = seconds;
      ring.style.setProperty('--ink', seconds <= 2 ? '#ffb36b' : '#74ffce');
      lastSecond = seconds;
    } else if (reduced) return;
    ring.style.setProperty('--left', (100 * (reduced ? seconds * 1000 : left) / delegateDelay8).toFixed(1) + '%');
  }
  function schedule() {
    if (deadline === null || serial !== runId) return;
    const left = deadline - Date.now();
    if (left <= 0) return handOver();
    alarm = setTimeout(schedule, left);
  }
  function start(due) {
    clearTimeout(alarm);
    deadline = due;
    button.disabled = button.hidden = false;
    paintDial();
    schedule();
  }
  function remove() {
    stop();
    button.remove();
    if (activeDelegate8 === controller) activeDelegate8 = null;
  }
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    handOver();
  });
  mask.appendChild(button);
  const controller = { button, start, update: paintDial, stop, remove };
  activeDelegate8 = controller;
  return controller;
}

function planLook8(z) {
  z.lead = z.skill === 1 ? 950 : z.skill === 4 ? 350 : 450;
  const latest = Math.min(2200, holdClock8.duration - z.lead - holdClock8.watch);
  z.warn = z.script === 1 ? 670 : z.script === 2 ? 1780 : Math.floor(Math.random() * (latest + 1));
  z.look = z.warn + z.lead;
  z.safe = z.look + holdClock8.watch;
  z.held = 0;
  z.pressed = null;
  z.touched = false;
  z.seedGold = 0;
  z.full = false;
}
function limit8(z) {
  return Math.floor((z.idle / 4) * (z.skill === 0 ? 1.1 : 1) + 1e-8);
}
// 小蓝在观察前自动停手。玩家第一次按下接管，已入袋的金币仍然保留。
function auto8(z, ms) {
  const pause = z.look - 110;
  const work = Math.min(ms, pause) + Math.max(0, ms - z.safe);
  return Math.floor((limit8(z) * 0.4 * work) / (holdClock8.duration - (z.safe - pause)) + 1e-8);
}
const steps8 = [0, 0.15, 0.3, 0.5, 0.75, 1];
function value8(z, ms) {
  if (!z.touched) return auto8(z, ms);
  const dt = z.held + (z.pressed === null ? 0 : Math.max(0, ms - z.pressed));
  const i = Math.min(4, Math.floor(dt / 500));
  const ratio = steps8[i] + (steps8[i + 1] - steps8[i]) * s(dt, i * 500, i * 500 + 500);
  const cap = limit8(z);
  return Math.min(cap, z.seedGold + Math.floor(cap * ratio + 1e-8));
}
function fullAt8(z) {
  const cap = limit8(z),
    want = (cap - z.seedGold) / cap;
  let i = 0;
  while (i < 4 && steps8[i + 1] < want) i++;
  return z.pressed - z.held + Math.ceil(500 * (i + (want - steps8[i]) / (steps8[i + 1] - steps8[i])) - 1e-7);
}
function saveRaid8(z, guard, gross, seconds = null) {
  if (!state.raidSession) return;
  const now = Date.now(),
    kind = z.kind || 'box',
    owner = z.owner || 0;
  const note =
    kind === 'hold'
      ? guard
        ? z.escape
          ? '逃脱成功'
          : z.skill === 3
            ? '被发现 · 保留七成'
            : '被发现 · 保留一半'
        : !z.touched ? '小蓝代偷' : z.full
          ? '满载而归'
          : '安全撤离'
      : guard
        ? '惊动守卫'
        : perfectBoxes(z)
          ? '完美偷袭'
          : '撤离成功';
  const row = {
    at: now,
    kind,
    total: z.total,
    gross,
    guard,
    note,
    owner,
    tier: z.tier,
    seconds: seconds ?? Math.max(0, (now - (z.firstAt || now)) / 1000),
    ...(kind === 'hold' ? { version:'freeze', auto:!z.touched, held:z.held / 1000, pickup:z.seedGold, full:z.full } : {}),
    vault: z.vault,
  };
  lastScore.raidResult = row;
  if (previewing) {
    pk8.samples.unshift(row);
    pk8.samples.length = Math.min(40, pk8.samples.length);
    if (lastScore.ab && !z.script && z.skill === -1) {
      pk8.runs.unshift(row);
      pk8.runs.length = Math.min(600, pk8.runs.length);
    }
    savePK8();
  } else {
    state.reserves[owner] = { coins: Math.max(0, z.idle - z.total), at: now };
    state.history.unshift(row);
  }
  state.raidSession = null;
  save();
}

function openEvent() {
  const e = state.encounter;
  if (!e) return;
  clearTimeout(delayed);
  e.started = true;
  save();
  show('event');
  const id = e.event,
    tier = e.score.result.tier,
    chooseOne = id === 4 || id === 6;
  const header = '<div class="rare7">' + tierPic(tier, 47) + names[tier] + '奇遇</div><h2>' + adventures[id] + '</h2>';
  const middle =
    id === 4
      ? '<div class="boxChoices">' +
        e.boxes.map((_, i) => btn('lcGift' + i, pic(8), 'prize7')).join('') +
        '</div><h4>选一个宝箱</h4>'
      : id === 6
        ? '<div class="spark7">' +
          pic(5) +
          '</div><h4>小蓝想和你一起出门</h4><div class="lcFlex">' +
          pill('lcGift0', '去练牌 · 成长 +2', true) +
          pill('lcGift1', '去寻宝 · 金币 +' + [30, 60, 100][tier]) +
          '</div>'
        : '<div class="spark7">' + pic(emblems[id]) + '</div><h4 id="eventText7"></h4>';
  pane.innerHTML = '<section class="lcBox quest7 t' + tier + '">' + header + middle + '</section>';
  if (!chooseOne) finishEvent(-1);
}
function finishEvent(n) {
  const e = state.encounter;
  if (!e) return;
  const id = e.event,
    tier = e.score.result.tier,
    z = state,
    now = Date.now(),
    extra = [30, 60, 100][tier],
    mins = [5, 15, 30][tier];
  let msg = '',
    shown = emblems[id];
  shopSettle(z);
  const oldBalance = z.coins;
  if (id === 0) {
    z.ticket++;
    msg = '挑战次数 +1';
  }
  if (id === 1) {
    z.coins += extra;
    msg = '金币 +' + extra;
  }
  if (id === 2) {
    z.boostEnd = Math.max(now, z.boostEnd) + mins * MIN;
    msg = '双倍营业 ' + mins + ' 分钟';
  }
  if (id === 3) {
    if (accelerate(z, mins)) msg = z.buildEnd ? '施工 −' + mins + ' 分钟' : '大厅升至 Lv.' + z.shopLevel;
    else {
      z.cards += cardGifts[tier];
      msg = '加速卡 +' + cardGifts[tier] + ' 张';
    }
  }
  if (id === 4) {
    shown = e.boxes[n];
    if (shown === 0) {
      z.coins += extra;
      msg = '金币 +' + extra;
    }
    if (shown === 3) {
      z.cards += cardGifts[tier];
      msg = '加速卡 +' + cardGifts[tier] + ' 张';
    }
    if (shown === 1) {
      if (z.shield < LIMIT) {
        z.shield++;
        msg = '蓝盾入库 1 个';
      } else {
        z.coins += extra / 2;
        msg = '折金 +' + extra / 2;
      }
    }
  }
  if (id === 5) {
    z.visitors++;
    msg = '新牌友到访';
  }
  if (id === 6) {
    if (n === 0) {
      z.insight += 2;
      msg = '小蓝成长 +2';
    } else {
      z.coins += extra;
      msg = '寻宝 +' + extra + ' 金';
      shown = 0;
    }
  }
  if (id === 7) {
    startBoard(e.r, true);
    msg = '守卫出没 · 最高 ' + z.raidSession.board.unit * 4 + ' 金';
  }
  lastScore.eventCoins = z.coins - oldBalance;
  lastScore.eventName = adventures[id];
  lastScore.eventText = msg;
  z.encounter = null;
  save();
  line();
  refresh();
  if (n >= 0) {
    pane.querySelector('.quest7').innerHTML =
      '<h2>' + adventures[id] + '</h2><div class="spark7">' + pic(shown) + '</div><h4>' + msg + '</h4>';
  } else $('eventText7').textContent = msg;
  const serial = runId;
  delayed = setTimeout(() => {
    if (serial === runId) finishFilm();
  }, 1600);
}
