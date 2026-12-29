function handle(a) {
  if(trialAction(a))return true;
  if (mode === 'lab' && /^lcUpgrade[01]$/.test(a)) {
    close();
    preview('lose', {quick:true, key:0, tier:Number(a.slice(-1)), rankDemo:true});
    return true;
  }
  if(mode==='introReplay'){
    if(['close','lcClose','lcLab'].includes(a))lab();
    return true;
  }
  if(mode==='lab'&&a==='lcIntro'){replayWelcome();return true}
  if (mode === 'holding') {
    if (hold8?.done && ['close', 'lcClose'].includes(a)) finishFilm();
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
    if (picks.done && ['lcClose', 'close'].includes(a)) finishFilm();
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
    bag(state.autoHit ? '下次获胜后，小蓝会直接攻击。' : '下次获胜后手动选楼，5 秒未操作由小蓝接手。');
  } else if (a === 'lcGold' && level() >= 5) {
    const limits = [0, 40, 60, 100];
    state.autoGold = limits[(limits.indexOf(state.autoGold) + 1) % limits.length];
    save();
    bag('仅开启自动攻击时生效，按基础赏金判断，有盾不用。');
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
  else if (a === 'lcTimeLab') timerLab();
  else if (mode === 'timerLab' && /^lcTimer[0-2]$/.test(a)) {
    close();
    preview('lose', 'timer' + a.slice(-1));
  } else if (a === 'lcRules') rules();
  else if (a === 'lcInfo') info();
  else if (a === 'lcAgentHelp' && mode === 'info') selectInfo(3);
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
    trialSnapshot=null;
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
    if(hallState.gold<2400){close();allowMatch();return true}
    state.ticket--;
    save();
    let sim = previewing;
    close();
    if (!sim) start(false);
    rev = false;
    match();
    practice = sim;
  } else if (a.startsWith('lcPick') && mode === 'raid') {
    if(!picks.showcase && /^lcPick[0-4]$/.test(a)) revealChest(picks,+a.slice(-1));
  }
  return true;
}
pane.addEventListener('click', (e) => {
  if (mode === 'event' && !state.encounter && !e.target.closest('button')) finishFilm();
});
v.addEventListener('click', (e) => {
  if (mode === 'holding' && hold8?.done && Date.now() - hold8.ended >= hold8.pauseMs+520) {
    hold8.exitAt = Math.min(hold8.exitAt,Date.now());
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
  if (mode==='duel') {
    skipComparison=true;
    return;
  }
  if (mode === 'promotion') {
    close();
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
  if (y > 859 || x < 302 || x > 1370 || (x > 1193 && y < 188)) {
    close();
    return;
  }
  if (x > 312 && x < 544 && y > 520 && y < 792) {
    selectInfo(3);
    return;
  }
  const k = coordinates.findIndex((n) => Math.abs(x - n) < 119 && y >= 178 && y <= 306);
  selectInfo(k);
});
function addArt() {
  // 奖池、仓库、挥锤和护盾抵挡使用同一组图标。
  token[1] = paint(canvas(186, 186), () => strikeSprite(5, 93, 93, 184));
  token.push(paint(canvas(186, 186), () => group(94, 93, 0.32, 0.53, 1, () => strikeSprite(4, 0, 0, 512))));
  token.push(
    paint(canvas(186, 186), () =>
      group(93, 93, 1, -0.27, 1, () => {
        rr(-75, -51, 150, 102, 16, ly(-51, 102, '#fff8a3', '#ffb400', '#ec7600'), 6, '#93400b');
        rr(-64, -40, 128, 80, 11, ly(-40, 80, '#66e4ff', '#2466ed', '#143994'), 3, '#fff5b9');
        path('M-2 -35L-29 4H-8L-15 36L27 -8H6L18 -35Z', ly(-32, 65, '#ffffd4', '#ffb710'), 4, '#fff4a3');
      }),
    ),
  );
  // 原生绘制新转轴符号。与胜负池共用同一套图标。
  const icon7 = (fn) => paint(canvas(186, 186), () => group(93, 93, 1, 0, 1, fn));
  token[3] = icon7(() => {
    group(0, -3, 1, -0.045, 1, () => {
      rr(-82, -60, 164, 133, 29, ly(-60, 136, '#ce6d24', '#822333', '#903120', '#e9a044'), 6, '#792730');
      rr(-83, -69, 166, 132, 29, ly(-70, 134, '#fffbc0', '#ffce51', '#ffb035', '#ffed88'), 5, '#963521');
      rr(-74, -60, 148, 114, 21, ly(-61, 115, '#d2382b', '#ff7560', '#ff3937', '#c81232'), 5, '#a13129');
      path('M-68 -30 Q-68 -55 -47 -55 H48 Q64 -55 67 -38 Q-6 -43 -64 -4Z', '#ffffff38');
      rr(-59, 40, 118, 5, 2, '#ff999277');
      for (let x of [-56, -4])
        group(x, -3, 1, 0, 1, () => {
          const d = 'M0 -33 Q0 -44 11 -38 L51 -9 Q62 0 51 9 L11 38 Q0 44 0 33Z';
          group(0, 5, 1, 0, 1, () => path(d, '#bd5123', 5, '#a72124'));
          path(d, ly(-37, 74, '#ffffaa', '#ffe938', '#ffad0c'), 4, '#a83420');
          path('M5 7 V-30 Q5 -37 12 -32 L39 -13 Q12 -21 5 7Z', '#fffac4');
        });
      rr(-49, -65, 62, 5, 3, '#fffef3');
      spark(65, -53, 17);
    });
  });
  token[4] = icon7(() => {
    group(0, 0, 1, -0.13, 1, () => {
      rr(-68, -68, 136, 146, 36, ly(-72, 140, '#fffed1', '#ffed64', '#fa851a', '#ffc833'), 5, '#77336b');
      rr(-60, -62, 120, 126, 31, ly(-65, 130, '#ff84ff', '#a633f9', '#5720be', '#9a42ff'), 4, '#6832a9');
      path('M-50 -31 Q-49 -54 -30 -54 L33 -54 Q53 -54 53 -30 Q-24 -42 -52 -6Z', '#ffffff33');
      label('?', 0, 10, 122, '#5b157f', null, 1000);
      label('?', 0, 3, 122, ly(-39, 94, '#fff', '#fffbc0', '#ffcd45'), '#732188', 1000, 6);
    });
    spark(61, -53, 28);
    spark(-65, 42, 21);
  });
  token[5] = icon7(() => jet(1, 0, 0.82, -0.09, 1));
  token[8] = icon7(() => group(0, 2, 0.61, 0, 1, () => boxArt5(0)));
  token[9] = icon7(() => {
    rr(-56, -20, 112, 90, 10, ly(-22, 96, '#fff5a8', '#ff991b'), 5, '#5a2a2d');
    rr(-23, 6, 46, 66, 20, '#762540', 6, '#ffa32b');
    rr(-77, 64, 154, 15, 5, '#df6719', 4, '#57253b');
    path(
      'M-76 -30 Q-28 -39 0 -75 Q29 -39 76 -30 L60 -10 H-60Z',
      ly(-75, 67, '#affaff', '#0586a6', '#10366f'),
      5,
      '#0a245e',
    );
    path(
      'M-83 -39 Q-56 -9 0 -28 Q56 -9 83 -39 Q78 -3 0 -8 Q-78 -3 -83 -39Z',
      ly(-37, 38, '#fffb85', '#ff9d05'),
      4,
      '#803530',
    );
    spark(0, -69, 22);
  });
  token[10] = icon7(() => {
    el(0, 0, 74, 74, ly(-76, 150, '#f69dff', '#713bc6', '#3c0e87'), 7, '#ffdb5e');
    el(0, -18, 27, 28, '#fffad1');
    path('M-46 40 Q-37 4 0 9 Q37 4 46 40 Q0 68 -46 40Z', '#ffefaf');
    spark(56, -48, 31);
  });

  wealth = [
    token[0],
    icon7(() => {
      for (const [x, y] of [
        [-25, -22],
        [21, 22],
      ])
        c.drawImage(token[0], x - 68, y - 68, 136, 136);
      spark(53, -31, 26);
    }),
    icon7(() => {
      path(
        'M-54 -75 Q-36 -58 0 -74 Q30 -84 55 -73 L31 -37 Q115 77 0 78 Q-113 77 -31 -37Z',
        ly(-73, 150, '#fcdd78', '#d8722a', '#ac4213', '#672213'),
        5,
        '#65210f',
      );
      rr(-39, -43, 78, 15, 7, '#ffa91e', 4, '#7b3d17');
      c.drawImage(token[0], -49, -34, 98, 98);
      c.drawImage(token[0], -84, 16, 66, 66);
      c.drawImage(token[0], 26, 27, 62, 62);
      spark(58, 2, 27);
    }),
  ];
  tokenUrl = token.map((a) => a.toDataURL());
  cardsUrl = backs.map((a) => a.toDataURL());
  ready = true;
  refresh();
}
