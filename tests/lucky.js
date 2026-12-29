async () => {
  const assert = (cond, msg) => {
    if (!cond) throw Error(msg + ' ' + [view, phase, modal].join('/'));
  };
  const until = async (f) => {
    const end = performance.now() + 10000;
    while (!f()) {
      if (performance.now() > end) throw Error('timeout ' + f);
      await new Promise((r) => requestAnimationFrame(r));
    }
  };
  const run = (a) => doAction(a),
    read = () => JSON.parse(localStorage.getItem('dp-lucky-arena-1228-v1') || '{}');
  const step = () => {
    const f = callback;
    callback = null;
    assert(f, 'no next action');
    f();
  };
  const key = (a) => document.querySelector('#lc [data-a="' + a + '"]');
  const canvasReady = () => !$('lcCanvas').hidden && !$('lcMask').hidden;
  const closed = () => !modal;
  const nextDraw = async () => {
    await until(canvasReady);
    run('close');
  };
  await until(() => $('lcEntry').firstChild);
  assert($('dock').scrollWidth <= $('dock').clientWidth + 1, 'dock overflow');
  // 用实际叫分与出牌逻辑跑完首局。通过 callback 推进，保留正式存档。
  run('match');
  step();
  step();
  step();
  run('bid3');
  for (let k = 0; k < 25 && phase !== 'double'; k++) step();
  assert(phase === 'double', 'missing double');
  run('no');
  for (let k = 0; k < 270 && view !== 'outcome'; k++) step();
  assert(view === 'outcome' && !practice, 'not a live match');
  step();
  const first = historyList[0];
  if (first.won) {
    await until(canvasReady);
    run('close');
    run('close');
  }
  await until(closed);
  assert(read().pts === 1 && read().plays === 1, 'first result not saved');
  lucky.settle(first);
  assert(read().plays === 1, 'duplicate result');
  // 令后续对局的底牌稳定命中金币三连，不依赖随机首抽。
  const loss = () => {
    run('match');
    const r = saveRound([3, 1, 0], [3, 1, 0], 3, true, 2, 2);
    r.fame = -10;
    r.outcome = '地主方胜利';
    const random = Math.random;
    const seq = [0.001, 0, 0, 0.995];
    try {
      Math.random = () => seq.shift() ?? 0.49;
      lucky.settle(r);
    } finally {
      Math.random = random;
    }
    resultPage(r);
    return r;
  };
  for (let n = 2; n <= 11; n++) {
    const r = loss(),
      prize = [2, 5, 8, 11].includes(n);
    if (prize) await nextDraw();
    await until(closed);
    const st = read();
    assert(st.plays === n && st.tier === (n < 5 ? 1 : 2) && st.pts === (n - 2) % 3, 'tier ' + n);
    if (prize) {
      assert(st.last.kind === 2 && st.last.item === 0, 'wrong prize');
      // 完局与入账可能相差数毫秒，保档期从实际入账起算。
      assert(st.last.now === r.finishedAt && st.last.claimedAt >= r.finishedAt &&
        st.end === st.last.claimedAt + 7200000, 'wrong expiry');
      run('lcSum');
      run('lcDetail');
      run('lcReplay');
      await nextDraw();
      assert(read().coins === st.coins, 'replay awarded twice');
    }
  }
  const balance = read().coins;
  run('lcLab');
  run('lcCase4');
  await nextDraw();
  run('lcShop');
  assert(+$('need10').textContent > 0, 'missing card price');
  run('lcAllCards');
  assert($('lcPane').textContent.includes('Lv.2'), 'construction failed');
  run('lcClose');
  run('lcEvents');
  run('lcShow4');
  await nextDraw();
  assert(key('lcGift2'), 'no gift');
  run('lcGift2');
  run('close');
  run('lcEvents');
  run('lcShow6');
  await nextDraw();
  assert(key('lcGift0'), 'no agent');
  run('lcGift0');
  run('close');
  assert(read().coins === balance && read().shopLevel === 1 && read().plays === 11, 'demo polluted live save');
  run('home');
  run('lcHistory');
  run('lcMockRaid');
  const id = read().history[0].id;
  run('lcDuel' + id);
  assert(view === 'classic' && nm[3] !== '凌锋', 'revenge did not target owner');
  const r = saveRound([0, 2, 3], [0, 2, 3], 0, true, 3, 1);
  r.outcome = '地主方胜利';
  r.fame = 10;
  auto = true; // 牌桌托管与胜局后的攻击偏好独立。
  lucky.settle(r);
  resultPage(r);
  await until(canvasReady);
  assert(read().history[0].consumed && read().pending.rev && read().plays === 11, 'pending revenge');
  await until(() => $('delegate8') && !$('delegate8').hidden);
  assert(read().pending.manual && !read().pending.record, 'table autoplay triggered automatic attack');
  $('delegate8').click();
  assert(read().pending.record.agent, 'handoff ignored');
  run('close');
  await until(closed);
  assert(read().plays === 12 && read().pts === 1 && !read().pending, 'revenge must count once');
  run('home');
  assert(nm[3] === '凌锋', 'match target not reset');
  return 'real play, award 2/5/8/11, replay, speed, events, isolated save, revenge';
};
