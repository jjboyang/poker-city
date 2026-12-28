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
    board.wake = board.script === 1 ? 3.5 : board.script === 2 ? 6 : drawWake8(skill);
    board.escape = skill === 2 && Math.random() < 0.3;
  }
  state.raidSession = { r, rev, score: lastScore, board };
}
function drawWake8(skill) {
  for (let k = 0; k < 3; k++) {
    if (Math.random() < [0.1, 0.25, 0.5][k] + (skill === 4 ? 0.1 : 0)) {
      return 2 + k + (skill === 1 ? 0.5 : 0) + Math.random();
    }
  }
  return 6;
}
function rate8(t) {
  const knots = [0, 0.05, 0.08, 0.12, 0.18, 0.25],
    k = Math.min(4, Math.max(0, Math.floor(t)));
  return knots[k] + (knots[k + 1] - knots[k]) * Math.min(1, Math.max(0, t - k));
}
function gold8(z, t) {
  return Math.floor(z.idle * rate8(t) * (z.skill === 0 ? 1.1 : 1) + 1e-8);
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
            ? '惊醒 · 留下七成'
            : '惊醒 · 保留一半'
        : seconds >= 5
          ? '满载而归'
          : '安全撤离'
      : guard
        ? '惊动守卫'
        : z.total === z.unit * 4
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
