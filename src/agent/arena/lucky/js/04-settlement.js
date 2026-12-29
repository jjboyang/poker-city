function title(won) {
  return (rev ? '复仇' : '攻擂') + (won ? '胜利' : '失败');
}
function drawResult(won, plan, now) {
  const a = state.tier,
    loss = state.loss,
    lv = level(),
    rate = helpRate(loss),
    floor = floors[a];
  const pool = won ? rewardPools.win : rewardPools.loss;
  const others = [...new Set(pool)],
    target = plan?.key ?? choose(pool),
    idx = rand(3),
    different = others.filter((n) => n !== target),
    stray = choose(different);
  const r = Math.random(),
    kind = plan?.kind ?? (r < oddsSingle[a] ? 0 : r < 1 - oddsTriple[a] ? 1 : 2);
  const missBefore = state.miss,
    guarantee = kind < 2 && missBefore >= 2;
  const help = kind < 2 && (guarantee || (plan?.help ?? Math.random() < rate));
  if (kind < 2) state.miss = help ? 0 : Math.min(2, missBefore + 1);
  const initial = [target, target, target];
  if (kind < 2) initial[idx] = stray;
  if (!kind) initial[(idx + 1 + rand(2)) % 3] = choose(different.filter((n) => n !== stray));
  const final = initial.slice();
  if (help) final[idx] = target;
  const finalKind = kind + Number(help),
    item = finalKind === 2 ? target : 0;
  const base = finalKind === 0 ? floor : finalKind === 2 && !item ? floor * 3 : pairs[a];
  const bonus = loss === 0 ? Math.ceil(base / 5) : 0;
  const agentCoins = help && [0, 2, 6, 4, 3].includes(item) ? assistGold(lv) : 0;
  const doubled = item === 1 && help && doublePct(lv) > 0 && (plan?.double ?? rand(100) < doublePct(lv));
  const qty = item === 3 ? cardGifts[a] : item === 1 ? (doubled ? 2 : 1) : item === 6 ? 1 : 0;
  const account = item === 1 ? 'shield' : item === 6 ? 'hammers' : null;
  const credited = account ? Math.min(qty, LIMIT - state[account]) : qty;
  const overflow = qty - credited,
    converted = floor * overflow;
  const coins = base + bonus + agentCoins + converted;
  let prize = '';
  if (account) {
    state[account] += credited;
    prize = credited
      ? itemsName[item] + '入库 ' + credited + (item === 1 ? ' 个' : ' 把')
      : itemsName[item] + '已满 · 已折金';
  }
  if (item === 2) prize = '立即偷袭';
  if (item === 3) {
    state.cards += qty;
    prize = '加速卡 +' + qty;
  }
  if (item === 4) prize = '幸运奇遇';
  state.coins += coins;
  // 自动入账就是领取。胜局可能先攻击，计时从实际入账时刻开始。
  const next = Math.min(2, a + 1);
  const claimedAt = Date.now();
  const result = {
    version: 6,
    base,
    agentCoins,
    doubled,
    qty,
    credited,
    converted,
    guarantee,
    missBefore,
    missAfter: state.miss,
    tier: a,
    next,
    won,
    loss,
    lv,
    rate,
    goal: state.goal,
    initial,
    final,
    kind: finalKind,
    key: target,
    help,
    dir: rand(2) ? 1 : -1,
    other: choose(different.filter((n) => n !== stray)),
    position: help ? idx : -1,
    coins,
    item,
    bonus,
    prize,
    overflow,
    now,
    claimedAt,
  };
  state.pts = 0;
  state.loss = 0;
  state.tier = next;
  state.goal = 3;
  state.end = claimedAt + protectionMs;
  if (state === live) starDrop = false;
  state.last = result;
  return result;
}
const cases = [
  ['金锤助攻', '黄金 · 入库 1 把', 6, true, 2, 0, 1, true, 3, 0, false],
  ['战败偷袭', '眼罩三连 · 立即潜入', 2, false, 1, 3, 1, true, 2, 0, false],
  ['散牌补对', '青铜 · 额外金币', 0, false, 0, 2, 0, true, 3, 0, false],
  ['首抽三连', '白银 · 护盾入库', 1, false, 1, 1, 2, false, 2, 2, false],
  ['建筑加速', '黄金 · 加速卡 360 张', 3, false, 2, 2, 2, false, 4, 0, false],
  ['保底金币', '青铜 · 散牌', 0, true, 0, 1, 0, false, 1, 0, false],
  ['保底助攻', '黄金 · 两次未触发', 0, false, 2, 1, 1, null, 5, 2, false],
  ['胜局偷袭', '先攻击 · 再潜入', 2, true, 2, 1, 1, true, 5, 0, true],
  ['蓝盾溢出', '黄金 · 2 盾起步', 1, false, 2, 2, 1, true, 5, 0, true],
];
function resolve(r, scenario) {
  clearTimeout(delayed);
  lastScore = null;
  if (scenario === 'recover') {
    state = live;
    // 兼容旧存档中由牌桌托管留下的未落锤攻击。已落锤的记录只回放。
    if (live.pending && !live.pending.record && !live.autoHit && !live.pending.manual) {
      live.pending.manual = true;
      live.pending.due = 0;
      save();
    }
    const stage = live.pending || live.raidSession || live.encounter;
    rev = stage.rev;
    lastScore = stage.score;
    expire();
    setTarget(lastScore.enemy || 0);
    previewing = false;
    return;
  }
  const special = typeof scenario === 'object' && scenario?.quick ? scenario : null;
  const sample =
    typeof scenario === 'string' && scenario.startsWith('strike') ? samples[Number(scenario.slice(6))] : null;
  const now = r.finishedAt || Date.now(),
    test = sample
      ? sample[3] == null
        ? null
        : ['', '', 6, true, sample[3], 1, sample[4] ? 1 : 2, !!sample[4], 5, 0, false]
      : special
        ? ['', '', special.key, special.key === 6, special.tier, 1, 2, false, 2, 0, false]
        : Number.isInteger(scenario)
          ? cases[scenario]
          : null;
  const expiryTest = typeof scenario === 'string' && /^timer[0-2]$/.test(scenario);
  if (practice) {
    if (!demo || test || sample || expiryTest || demo.pending || demo.encounter || demo.raidSession) demo = initState();
    state = demo;
    rev = false;
    previewing = true;
    setTarget(0);
    if (test)
      Object.assign(state, {
        plays: (test[8] - 1) * 5,
        miss: test[9],
        shield: scenario === 8 ? 2 : 0,
        tier: test[4],
        goal: test[4] ? 3 : 2,
        pts: test[4] ? 2 : 1,
        loss: test[5] - Number(!r.won),
        end: now + protectionMs,
      });
    if (expiryTest) {
      const tier = Number(scenario.slice(-1));
      Object.assign(state,{tier, goal: tier ? 3 : 2, pts: tier ? 1 : 0, miss: 1, end: now + 5000});
    }
    if (special?.event === 3) state.buildEnd = now + 30 * 60000;
    if (scenario === 4) state.sampleConstruction = true;
    if (sample) {
      state.hp = sample[5].slice();
      state.ward = sample[6] || 0;
      rev = sample[2] === 'rev';
      state.hammers = sample[7];
      state.plays = (sample[9] - 1) * 5;
      state.autoGold = sample[10] || 0;
    }
  } else {
    state = live;
    state.fame = r.to;
    previewing = false;
    if (rev && revengeKey) {
      const row = live.history.find((e) => e.id === revengeKey && e.incoming);
      if (row && !row.consumed) {
        row.consumed = true;
        row.won = !!r.won;
      }
      revengeKey = null;
    }
  }
  expire(now);
  if (r.won && !state.hp.some(Boolean)) {
    state.hp = [3, 3, 3];
    state.ward = 1;
  }
  if (r.won && rev && !practice && !state.foughtRevenge && rival === 0) {
    state.ward = 1;
    state.foughtRevenge = true;
  }
  const before = { ...state, hp: state.hp.slice(), history: [], reserves: {}, rivals: {} };
  const plan = test ? { kind: test[6], key: test[2], help: test[7], double: test[10], event: special?.event } : null;
  lastScore = { before, result: null, won: r.won, enemy: rival, ab: special?.ab || null, rankDemo: !!special?.rankDemo };
  if (r.won) {
    const bounty = sample ? sample[8] : choose(BOUNTY);
    // 牌桌托管只负责打牌。只有用户明确开启自动攻击，或专门演示代打时，才跳过选楼。
    const managed = practice ? sample?.[2] === 'auto' : state.autoHit === true;
    state.pending = {
      r,
      rev,
      score: lastScore,
      bounty,
      lv: level(),
      manual: !managed,
      multi: 1,
      due: 0,
      record: null,
      now,
      plan,
    };
    state.firstWin = true;
    save();
  } else advanceLucky(r, plan, now);
}
function advanceLucky(r, plan, now) {
  state.pts++;
  if (!r.won) state.loss++;
  const result = state.pts === state.goal ? drawResult(r.won, plan, now) : null;
  state.plays++;
  lastScore.result = result;
  // 胜局在攻击期间跨过截止点，未达标的旧进度同样不能带到下轮。
  if (!result && expire()) lastScore.roundExpired = true;
  if (result?.item === 2) startBoard(r, false);
  if (result?.item === 4) {
    const event = plan?.event ?? rollEvent(result.tier);
    state.encounter = { event, r, score: lastScore, rev, boxes: shuffleGifts(), started: false };
  }
  save();
}
// 牌馆使用真实时间。分段计算施工完成和双倍营业前后的收益。
const MIN = 60000,
  buildTime = 30 * MIN;
