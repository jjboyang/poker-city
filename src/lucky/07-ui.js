function bankDraw(z) {
  if (view === 'result') {
    bank.innerHTML =
      btn('lcBag', pic(8) + '背包') +
      btn('lcShop', previewing ? '试玩牌馆' : '我的牌馆') +
      btn('lcHistory', '战报' + (live.history.some((x) => x.incoming && !x.consumed) ? ' •' : ''));
    return;
  }
  bank.innerHTML =
    [
      [0, z.coins],
      [6, z.hammers],
      [1, z.shield],
      [3, z.cards],
      [7, z.ticket],
    ]
      .filter(([id, n]) => id === 0 || n)
      .map(([id, n]) =>
        btn('lcBag', pic(id) + num(n) + ([1, 6].includes(id) ? '/' + LIMIT : ''), '', false, 'title="我的奖励"'),
      )
      .join('') +
    btn('lcShop', '牌馆' + (z.visitors ? ' · 有客' : z.buildEnd ? ' · 施工中' : ''), 'openShop') +
    btn('lcRaidLab', '偷袭试玩', 'quickPK') +
    btn('lcHistory', '战报' + (live.history.some((x) => x.incoming && !x.consumed) ? ' •' : ''), 'openShop');
}
function badgeDraw(z) {
  if (!ready) return;
  entry.innerHTML =
    '<canvas width="240" height="240"></canvas>' + (z.tier ? '<small>' + fmtTime(z.end) + '</small>' : '');
  paint(entry.firstChild, () => {
    group(120, 120, 1.5, 0, 1, () => {
      el(0, 0, 78, 78, ly(-75, 150, '#25529f', '#021031'), 3, '#ffe2a1');
      el(0, 0, 68, 68, null, 10, '#051537');
      if (z.pts) {
        c.beginPath();
        c.arc(0, 0, 68, -P / 2, -P / 2 + (z.pts / z.goal) * T);
        c.lineWidth = 10;
        c.strokeStyle = '#78f320';
        c.lineCap = 'round';
        c.stroke();
      }
      for (let i of [-1, 1, 0])
        group(i * 23, -10 + Math.abs(i) * 6, 0.28, i * 0.26, 1, () => c.drawImage(backs[z.tier], -113, -149));
      label(z.pts + '/' + z.goal, 0, 47, 34, '#fff', '#081b43', 900, 7);
    });
  });
  entry.title = names[z.tier] + '底牌 · ' + z.pts + '/' + z.goal;
  entry.setAttribute('aria-label', '幸运底牌 · ' + entry.title);
}
function refresh(z = state) {
  if (!ready) return;
  const showBank = ['home', 'result'].includes(view);
  entry.hidden = !!view && !showBank;
  entry.dataset.place = view === 'result' ? 'final' : view || 'table';
  bank.hidden = !showBank;
  bank.className = view === 'result' ? 'final' : view;
  badgeDraw(z);
  if (showBank) bankDraw(z);
}
function line(pending = false) {
  const line = $('lcLine'),
    ac = $('lcActions');
  if (!line || !lastScore) return;
  const x = lastScore.result,
    z = pending ? lastScore.before : state;
  const prog = btn(
    'lcInfo',
    tierPic(z.tier, 55) +
      names[z.tier] +
      '底牌<div class="lcTrack"><i style="width:' +
      (z.pts / z.goal) * 100 +
      '%"></i><b>' +
      z.pts +
      '/' +
      z.goal +
      '</b></div>',
  );
  line.innerHTML = prog + (z.tier ? '<small class="clock9">' + fmtTime(z.end) + '</small>' : '');
  total9(pending);
  const other = !pending && previewing && lastScore.ab && lastScore.raidResult;
  const shortcut = other
    ? gem('lcOther10', lastScore.raidResult.kind === 'hold' ? '试玩选宝箱' : '试玩长按偷取', 'try10')
    : !pending && x?.item === 3
      ? gem('lcShop', '去加速', 'try10')
      : '';
  ac.innerHTML = gem('home', '回馆', 'ink') + shortcut + gem('match', '重新匹配');
}
function present() {
  if (state.pending) {
    line(true);
    refresh(lastScore.before);
    show('wait');
    delayed = setTimeout(() => beginStrike(), state.pending.due || state.pending.record ? 0 : 360);
    return;
  }
  if (state.encounter?.started) {
    line();
    refresh();
    openEvent();
    return;
  }
  if (state.raidSession && state.raidSession.board.started) {
    line();
    refresh();
    openRaid();
    return;
  }
  const r = lastScore.result;
  line(true);
  refresh(lastScore.before);
  if (r) {
    show('wait');
    delayed = setTimeout(() => play(r), 365);
  } else {
    const el = document.querySelector('#lcLine .lcTrack i'),
      z = lastScore.before;
    if (el) {
      el.nextElementSibling.textContent = z.pts + 1 + '/' + z.goal;
      el.style.width = ((z.pts + 1) / z.goal) * 100 + '%';
      el.animate([{ width: (z.pts / z.goal) * 100 + '%' }, { width: el.style.width }], {
        duration: 400,
        easing: 'ease-out',
      });
    }
    delayed = setTimeout(() => {
      if (view === 'result' && !opened()) {
        line();
        refresh();
        pulse();
      }
    }, 425);
  }
}
function pulse() {
  (document.querySelector('#lcLine .lcTrack') || entry).animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.23)', filter: 'brightness(1.6)' }, { transform: 'scale(1)' }],
    { duration: 430 },
  );
}
function show(action) {
  cleanup8();
  mode = action;
  runId++;
  v.setAttribute('aria-label', action === 'strike' ? '攻击' + titles[1] : '幸运底牌');
  mask.hidden = false;
  mask.style.background = action === 'wait' ? 'transparent' : '';
  mask.style.backdropFilter = action === 'wait' ? 'none' : '';
  $('dock').classList.add('lcBusy');
  $('dock').inert = true;
  moveDrag = null;
  modal = 'lucky';
  playMotion();
  v.hidden = action !== 'info' && action !== 'film';
  pane.innerHTML = '';
}
function close() {
  cleanup8();
  clearTimeout(delayed);
  mode = '';
  runId++;
  mask.hidden = true;
  pane.innerHTML = '';
  modal = '';
  $('dock').classList.remove('lcBusy');
  $('dock').inert = false;
  playMotion();
  refresh();
  line();
}
function finishFilm() {
  clearTimeout(delayed);
  if (state.pending) {
    beginStrike();
    return;
  }
  if (state.encounter) {
    openEvent();
    return;
  }
  if (state.raidSession) {
    openRaid();
    return;
  }
  close();
  pulse();
  bank.animate([{ filter: 'brightness(1.8)' }, { filter: 'brightness(1)' }], { duration: 600 });
}
function tiers(tier, t) {
  rr(577, 241, 516, 13, 7, '#97bcff45');
  if (tier) rr(577, 241, 258 * tier, 13, 7, ly(241, 13, '#fffed5', '#ffcb4e', '#ffaf2c'));
  for (let i = 0; i < 3; i++) {
    const x = coordinates[i],
      active = tier === i;
    group(x, 247, active ? 1 : 0.82, 0, i > tier ? 0.67 : 1, () => {
      if (active) halo(0, 0, 131, 106, '#ffcd57', 0.44);
      c.drawImage(backs[i], -45, -59, 90, 118);
      if (active) {
        spark(-40, -46, 22);
        spark(41, 44, 16);
      }
    });
  }
}
function panel(t, d, info) {
  const w = d - hit(),
    z = info ? state : round,
    assist = round.help;
  halo(836, 443, 836, 648, '#0b3083', 0.84);
  halo(836, 462, 657, 406, ['#fe7626', '#1e9fff', '#ae5dff'][z.tier], 0.42);
  if (info) {
    el(1286, 99, 37, 37, '#cadfff24', 2, '#ffffff6b');
    label('×', 1286, 98, 50, '#fff', null);
  }
  label('幸运底牌', 836, 104, 71, ly(67, 71, '#ffffff', '#fff4bb', '#ffd66f'), '#241237', 900, 6);
  tiers(z.tier, t);
  for (let i = 0; i < 12; i++) {
    let a = t * 0.8 + i * 2.3;
    spark(
      836 + (i % 2 ? -1 : 1) * (275 + i * 11 + 12 * Math.sin(a)),
      356 + ((i * 79) % 251) - 18 * Math.sin(a),
      (i % 4 === 0 ? 30 : 17) * Math.max(0, Math.sin(a * 1.7)),
    );
  }
  if (triple) radiate(w);
  let shake = triple && w > 0.163 && w < 0.36 ? (1 - at(w, 0.163, 0.36)) * 6 : 0;
  group(0, shake * Math.sin(99 * w), 1, 0, 1, () => {
    if (triple && assist && d > 1.33 && w < 0.19) {
      for (let i of [0, 1, 2]) if (i !== slot) realCard(i, t, d, false);
      group(0, 0, 1, 0, focus(d) * 0.35, () => rr(0, 0, W, H, 0, '#000422'));
      realCard(slot, t, d, false);
    } else for (let i of [0, 2, 1]) realCard(i, t, d, false);
  });
  if (info || (assist && d > 1.21 && w < 0.16))
    group(0, 0, 1, 0, info ? 1 : at(d, 1.21, 1.43) * (1 - at(w, 0, 0.16)), () => agent(d));
  if (!triple && assist) streak(d);
  if (triple) jackpot(w, t);
  if (w >= 0) {
    const k = bo(s(w, triple ? 0.16 : 0.02, triple ? 0.41 : 0.24));
    group(836, 727, k, 0, 1, () => {
      halo(0, 0, 488, 143, '#f9a41b', 0.33);
      let gain = '+' + Math.round(round.coins * out(s(w, 0.06, 0.47)));
      if (round.item) {
        c.drawImage(token[0], -304, -43, 86, 86);
        label(gain, -140, 0, 65, '#ffe58d', '#341720', 900, 7);
        c.drawImage(token[round.item], -27, -48, 96, 96);
        label(
          round.item === 2 && !state.raidSession
            ? '偷袭回放'
            : round.item === 4 && !state.encounter
              ? '奇遇回放'
              : round.prize,
          204,
          0,
          round.prize.length > 7 ? 36 : 44,
          '#fff8cd',
          '#492617',
          900,
          6,
        );
      } else {
        c.drawImage(token[0], -164, -55, 110, 110);
        label(gain, 62, 3, 87, '#ffeb8e', '#45211a', 900, 7);
      }
      if (triple) label('三连！', 8, 96, 45, '#ffe476', '#2f1631', 900, 5);
    });
  } else {
    if (info) {
      if (z.tier) {
        group(836, 669, 1, 0, 1, () => {
          rr(-112, -25, 224, 51, 26, ly(-25, 52, '#fff', '#ffe2ab'), 3, '#ffb630');
          c.drawImage(art, 744, 647, 48, 45, -99, -23, 48, 45);
          label(fmtTime(z.end), 23, 2, 32, '#7c350b', null);
        });
      } else label('再打 ' + (z.goal - z.pts) + ' 局自动开奖', 836, 666, 32, '#ffec9b');
      meter(z.pts / z.goal, z.pts + '/' + z.goal, 1);
    } else {
      if (d > 1.3 && assist) label('小蓝助攻', 836, 715, 49, '#fff9a0', '#30215a', 900, 6);
      group(0, 0, 1, 0, 1 - at(d, 0.22, 0.5), () =>
        meter((z.goal - 1 + out(s(d, -0.29, 0))) / z.goal, (d < 0 ? z.goal - 1 : z.goal) + '/' + z.goal, d + 0.25),
      );
      if (d > -0.29 && d < 0.13)
        spark(1155 - (624 / z.goal) * (1 - out(s(d, -0.29, 0))), 735, 43 * (1 - at(d, 0, 0.13)));
    }
  }
  if (info) {
    if (z.miss === 2) {
      group(435, 485, 1, 0, 1, () => {
        rr(-64, -21, 128, 42, 21, ly(-21, 42, '#fff6ae', '#ffa526'), 2, '#fff');
        label('保底就绪', 0, 0, 24, '#5c2806', null);
      });
    }
    let energy = level(),
      assistPct = Math.round(helpRate(z.loss) * 100);
    group(440, 547, 1, 0, 1, () => {
      rr(-52, -19, 104, 40, 20, ly(-19, 40, '#2697fd', '#154098'), 2, '#8defff');
      label('Lv.' + energy + '  ?', 0, 0, 25, '#fff', '#052a76', 900, 2);
    });
    if (view === 'home' || view === 'result') {
      group(1194, 664, 1, 0, 1, () => {
        rr(-68, -29, 136, 58, 29, ly(-29, 58, '#277cec', '#0e358f'), 3, '#9edcff');
        label('试玩  ›', 0, 0, 31, '#fff', '#083d86', 900, 3);
      });
      group(836, 844, 1, 0, 1, () => {
        rr(-181, -45, 362, 94, 48, ly(-45, 94, '#fff09a', '#ffb629'), 2, '#ffe490');
        label(view === 'home' ? '回馆' : '返回结算', 0, 3, 41, '#502603', null);
      });
    }
    if (selected === 3) {
      group(825, 475, 1, 0, 1, () => {
        rr(-304, -135, 608, 270, 32, ly(-135, 270, '#267ddd', '#0b276e'), 4, '#fff2a8');
        label('小蓝  Lv.' + energy + '   ·   本轮 ' + z.loss + ' 败', 0, -92, 34, '#fff', '#11215f', 900, 4);
        label(
          z.miss === 2 ? '下次可补牌时必助攻' : '当前助攻率  ' + assistPct + '%   ·   保底 ' + z.miss + '/2',
          0,
          -28,
          36,
          '#ffe972',
          '#572b11',
          900,
          5,
        );
        label(
          '助攻金币 +' + assistGold(energy) + '    蓝盾双份率 ' + doublePct(energy) + '%',
          0,
          35,
          27,
          '#fff',
          '#11215f',
          900,
          3,
        );
        label(
          energy === 5 ? '已满级' : '再打 ' + (5 - ((z.plays + z.insight) % 5)) + ' 局升级',
          0,
          91,
          26,
          '#d2f7ff',
          '#11215f',
          900,
          3,
        );
      });
    } else if (selected >= 0) tip(selected, 1);
  }
}
function info() {
  show('info');
  mask.style.background = '#050c23da';
  selected = -1;
  triple = false;
  slot = -1;
  round = { tier: state.tier, help: false };
  let id = runId;
  boot.then(() => {
    function draw(now) {
      if (id !== runId) return;
      round.tier = state.tier;
      c.clearRect(0, 0, W, H);
      panel(now / 1000, -1, true);
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  });
}
function travel(x, r) {
  // 战利品飞至结算资源栏
  const goldCount = r.item && !r.overflow ? 6 : 9;
  for (let j = 0; j <= goldCount; j++) {
    let a = s(x, j * 0.026, 0.59 + j * 0.026),
      k = j === goldCount && r.credited ? r.item : 0;
    if (!a || a >= 1) continue;
    let tx = 223;
    if (k) {
      let target = bank.querySelector('img[alt="' + itemsName[k] + '"]');
      if (target) tx = ((bank.offsetLeft + target.parentElement.offsetLeft + 29) * W) / 1600;
    }
    let y = 687 + (71 - 687) * a - 206 * Math.sin(P * a),
      b = 836 + (tx - 836) * a + ((j % 3) - 1) * 127 * Math.sin(P * a);
    group(b, y, 1 - 0.56 * a, Math.sin(a * T) * 0.33, 1, () => {
      halo(0, 0, 108, 96, k ? '#60caff' : '#ffdc28');
      spark(12, 42, 31);
      c.drawImage(token[k], -58, -58, 116, 116);
    });
  }
}
function levelScene(x, r, t) {
  const same = r.tier === r.next,
    duration = same ? 1.08 : 1.55,
    a = s(x, 0, 0.26),
    e = smooth(s(x, duration - 0.47, duration)),
    f = s(x, 0.13, same ? 0.41 : 0.68),
    burst = Math.sin(P * f),
    q = f > 0.55 ? r.next : r.tier;
  const dx = 836 + (79 - 836) * e,
    dy = 417 + (77 - 417) * e - 155 * Math.sin(P * e);
  group(836, 0, 1, 0, at(x, 0, 0.16) * (1 - e), () => {
    label(
      same ? '黄金续时' : '升至' + names[r.next],
      0,
      173,
      71,
      ly(128, 92, '#fffffc', '#fff6a8', '#ffbc21'),
      '#72360a',
      1000,
      11,
    );
    rr(-262, 690, 524, 26, 13, '#1f2c50', 4, '#d89845');
    rr(-262, 690, 262 * (r.tier + (r.next - r.tier) * f), 26, 13, ly(690, 26, '#fff9a9', '#ffd52b', '#fb7c04'));
    for (let i = 0; i < 3; i++) chip(i, (i - 1) * 262, 703, i === q ? 82 + burst * 8 : 61, i === q, t);
    spark(262 * (r.tier - 1 + (r.next - r.tier) * f), 703, burst * 51);
    label(fmtTime(r.now + 7200000), 0, 604, 39, '#fff4ba', '#482307', 900, 6);
  });
  group(dx, dy, (0.76 + 0.24 * bo(a) + burst * 0.13) * (1 - 0.85 * e), -0.17 * Math.sin(e * P), a, () => {
    halo(0, 0, 390, 278, '#ffb81b', 0.83);
    for (let i = 0; i < 26; i++) {
      let j = (x * 1.2 + i * 0.172) % 1;
      spark(Math.sin(i * 4) * 290 * (1 - j * 0.49), 185 - 365 * j, Math.sin(P * j) * 20);
    }
    for (let i of [-1, 1, 0])
      group(i * (121 - 90 * burst), i * i * 15, 0.94, i * 0.24 * (1 - burst), 1, () =>
        c.drawImage(backs[q], -113, -149),
      );
    if (burst) halo(0, 0, 366, 308, '#fffbb1', burst ** 4);
  });
}
function play(r) {
  show('film');
  mask.style.background = '#050c23da';
  let id = runId;
  round = r;
  first = r.initial;
  slot = r.position;
  triple = r.kind === 2;
  const duration = r.next === r.tier ? 1.08 : 1.55,
    stay = triple ? 1.54 : 1.06;
  let last = 0,
    span = 0,
    landed = false,
    litBank = false;
  boot.then(() => {
    function draw(now) {
      if (id !== runId) return;
      if (last && !document.hidden)
        span += (Math.min(90, now - last) / 1000) * (rate === 0.5 ? 0.5 : Math.min(1.5, rate));
      last = now;
      clockTime = span;
      const d = span - 0.46,
        w = d - hit(),
        x = w - stay,
        u = x - 0.63;
      if ((state.raidSession || state.encounter) && w > 1.15) {
        finishFilm();
        return;
      }
      c.clearRect(0, 0, W, H);
      if (x < 0.34)
        group(836, 470, bo(s(span, 0, 0.22)) * (1 - 0.18 * at(x, 0, 0.34)), 0, 1 - at(x, 0, 0.34), () => {
          c.translate(-836, -470);
          panel(span, d, false);
        });
      if (x >= 0 && x < 0.94) {
        mask.style.background = 'rgba(2,9,25,' + (0.72 - 0.54 * Math.sin(s(x, 0, 0.94) * P)) + ')';
        mask.style.backdropFilter = 'none';
        if (!landed) {
          landed = true;
          bankDraw(state);
          line();
        }
        travel(x, r);
        if (x > 0.52 && !litBank) {
          litBank = true;
          bank.animate(
            [
              { transform: 'scale(1)' },
              { filter: 'brightness(1.75)', transform: 'scale(1.12)' },
              { transform: 'scale(1)' },
            ],
            { duration: 390 },
          );
        }
      }
      if (u >= 0 && !state.pending) {
        mask.style.background = 'rgba(2,9,25,' + 0.68 * (1 - at(u, duration - 0.28, duration)) + ')';
        levelScene(u, r, span);
      }
      if (u >= duration) {
        finishFilm();
        return;
      }

      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  });
}
