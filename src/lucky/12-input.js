function handle(a) {
  if (mode === 'holding') {
    if (hold8?.done && ['close', 'lcClose'].includes(a)) close();
    return true;
  }
  if (mode === 'event') {
    if (state.encounter && /^lcGift[0-2]$/.test(a)) finishEvent(+a.slice(-1));
    else if (!state.encounter && (a === 'close' || a === 'lcClose')) finishFilm();
    return true;
  }
  if (mode === 'shop' && ['lcConstruct', 'lcAllCards', 'lcVisit', 'lcCollect'].includes(a)) {
    manageShop(a);
    return true;
  }
  if (a === 'lcShop' && (!opened() || mode === 'bag')) {
    workshop();
    return true;
  }
  if (a === 'lcTryAll' && mode === 'lab') {
    bonusLab();
    return true;
  }
  if (mode === 'bonusLab') {
    if (/^lcTier[0-2]$/.test(a)) {
      sampleTier = +a.slice(-1);
      bonusLab();
      return true;
    }
    if (/^lcShow[0-9]+$/.test(a)) {
      let i = Number(a.slice(6)),
        key = i < 8 ? 4 : [3, 2, 4, 0][i - 8];
      close();
      preview('lose', { quick: true, tier: sampleTier, key, event: i < 8 ? i : null });
      return true;
    }
  }

  if (mode === 'raid' && !a.startsWith('lcPick')) {
    if (picks.done && ['lcClose', 'close'].includes(a)) close();
    return true;
  }
  if (mode === 'strike') {
    if (a === 'close' || a === 'lcClose') strikeTap(-1, -1);
    return true;
  }
  if (opened() && ['close', 'lcClose'].includes(a)) {
    if (mode === 'film' || mode === 'wait') {
      finishFilm();
      return true;
    }
    close();
    return true;
  }
  if (opened() && !a.startsWith('lc')) return true;
  if (!a.startsWith('lc')) return false;
  if (!ready) {
    boot.then(() => handle(a));
    return true;
  }
  if (modal && modal !== 'lucky') closeDialog();
  if (menuActions8(a)) return true;
  if (a === 'lcAuto') {
    state.autoHit = !state.autoHit;
    save();
    bag('自动攻击仅影响后续胜局。默认使用普通锤。');
  } else if (a === 'lcGold' && level() >= 5) {
    const limits = [0, 40, 60, 100];
    state.autoGold = limits[(limits.indexOf(state.autoGold) + 1) % limits.length];
    save();
    bag('仅托管或自动攻击生效，按基础赏金判断，有盾不用。');
  } else if (a === 'lcLab') lab();
  else if (a === 'lcAttackLab') strikeLab();
  else if (a === 'lcSpeedLab') {
    close();
    preview('lose', 4);
  } else if (a === 'lcChain') {
    close();
    preview('win', 7);
  } else if (/^lcTry[0-8]$/.test(a)) {
    close();
    preview('win', 'strike' + a.slice(-1));
  } else if (a === 'lcReview' && lastScore?.strike) beginStrike(lastScore.strike);
  else if (a === 'lcRules') rules();
  else if (a === 'lcInfo') info();
  else if (a === 'lcSum') bill9();
  else if (a === 'lcDetail') details();
  else if (a === 'lcBag') bag();
  else if (a === 'lcGuard' && state.shield) {
    state.shield--;
    save();
    bag('小蓝守住了牌馆！　护盾 −1');
    refresh();
  } else if (a === 'lcReplay' && lastScore?.result) play(lastScore.result);
  else if (a === 'lcRevenge') {
    records8();
  } else if (a === 'lcSimReset') {
    demo = initState();
    lab();
  } else if (a.startsWith('lcCase')) {
    let n = +a.slice(-1);
    close();
    preview(cases[n][3] ? 'win' : 'lose', n);
  } else if (a === 'lcSimWin' || a === 'lcSimLose') {
    close();
    preview(a === 'lcSimWin' ? 'win' : 'lose');
  } else if (a === 'lcTicket' && state.ticket) {
    state.ticket--;
    save();
    let sim = previewing;
    close();
    if (!sim) start(false);
    rev = false;
    match();
    practice = sim;
  } else if (a.startsWith('lcPick') && mode === 'raid') {
    let n = +a.slice(-1),
      z = picks;
    if (n >= 0 && n < 5 && !z.done && !z.opened.includes(n)) {
      if (!z.firstAt) z.firstAt = Date.now();
      z.opened.push(n);
      const unit = z.unit || 15;
      z.gain = 0;
      if (n !== z.guard && n !== z.empty) {
        z.gain = z.total === 2 * unit ? unit * 2 : unit;
        state.coins += z.gain;
        z.total += z.gain;
      }
      z.done = n === z.guard || z.opened.length === 3;
      if (z.done) {
        saveRaid8(z, n === z.guard, z.total);
      }
      save();
      raidView(n);
      refresh();
      line();
    }
  }
  return true;
}
pane.addEventListener('click', (e) => {
  if (mode === 'event' && !state.encounter && !e.target.closest('button')) finishFilm();
});
v.addEventListener('click', (e) => {
  if (mode === 'holding' && hold8?.done && Date.now() - hold8.ended > 480) {
    close();
    return;
  }
  if (mode === 'raid') {
    const [x, y] = point(e);
    raidTap((x * W) / 1600, (y * H) / 900);
    return;
  }
  if (mode === 'strike') {
    if (battle?.skipClick) {
      battle.skipClick = false;
      return;
    }
    const [x, y] = point(e);
    strikeTap((x * W) / 1600, (y * H) / 900);
    return;
  }
  if (mode === 'film') {
    finishFilm();
    return;
  }
  if (mode !== 'info') return;
  let [x, y] = point(e);
  x *= W / 1600;
  y *= H / 900;
  if (y > 778 || x < 325 || x > 1345 || (x > 1193 && y < 188)) {
    close();
    return;
  }
  if ((view === 'home' || view === 'result') && x > 1110 && x < 1280 && y > 625 && y < 701) {
    lab();
    return;
  }
  if (x > 330 && x < 583 && y > 521 && y < 750) {
    selected = selected === 3 ? -1 : 3;
    return;
  }
  const k = coordinates.findIndex((n) => Math.hypot(x - n, y - 249) < 91);
  selected = k === selected ? -1 : k;
});
