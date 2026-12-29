// 幸运星只负责画面。使用牌桌设计坐标和实际控件中心，横屏、旋转及缩放共用。
const starLayer = canvas(1600, 900);
starLayer.id = 'lcStarFX';
starLayer.hidden = true;
starLayer.setAttribute('aria-hidden', 'true');
$('lc').appendChild(starLayer);
const starSprite = paint(canvas(192, 192), () => {
  c.translate(96, 96);
  c.lineJoin = 'round';
  const body =
    'M0 -85 Q14 -40 30 -30 Q40 -14 85 0 Q40 14 30 30 Q14 40 0 85 Q-14 40 -30 30 Q-40 14 -85 0 Q-40 -14 -30 -30 Q-14 -40 0 -85Z';
  c.save();
  c.translate(0, 5);
  path(body, '#bc590e', 10, '#52260e');
  c.restore();
  path(body, ly(-74, 143, '#fffabe', '#ffed76', '#ffa122', '#ffe359'), 7, '#fffbcd');
  path('M0 -81L0 0L-30 -30ZM82 0H0L30 -30ZM0 81V0L30 30ZM-81 0H0L-30 30Z', '#fffbe5');
  path('M0 -80L18 -16L0 0ZM78 0L19 18L0 0ZM0 82L-18 18L0 0ZM-80 0L-16 -17L0 0Z', '#e98316');
  group(0, 0, 0.49, 0, 1, () => path(spadePath, ly(-51, 110, '#3684e5', '#103782', '#071945'), 7, '#fff4ad'));
});
root.style.setProperty('--lc-star', 'url(' + starSprite.toDataURL() + ')');
const starCenter = (node) => {
  const r = node.getBoundingClientRect();
  return point({
    clientX: r.left + r.width / 2,
    clientY: r.top + r.height / 2,
  });
};
let seenStarDay;
let starScene = null,
  starDrop = false;
const starDayKey = keyName + '-intro';
function starToday() {
  return Math.floor((Date.now() + 28800000) / 86400000);
}
function starNear(z) {
  return z.goal - z.pts === 1;
}
function starPing(node) {
  if (!reduced && node)
    node.animate(
      [
        { scale: 1 },
        { scale: 1.18, filter: 'brightness(1.8)', offset: 0.32 },
        { scale: 0.97, offset: 0.73 },
        { scale: 1 },
      ],
      { duration: 350, easing: 'ease-out' },
    );
}
function starClear() {
  starScene = null;
  starLayer.hidden = true;
  delete starLayer.dataset.stage;

  root.classList.remove('starIntro', 'starLaunch');
}
function starStop() {
  if (starScene?.kind === 'activate') starHomeDone();
  starClear();
}
function starRun(kind, seconds, draw, done) {
  starClear();
  const fx = { kind };
  starScene = fx;
  starLayer.dataset.stage = kind;
  starLayer.hidden = false;
  let last = 0,
    t = 0;
  function frame(now) {
    if (starScene !== fx) return;
    if (last && !document.hidden) t += Math.min(100, now - last) / 1000;
    last = now;
    paint(starLayer, () => {
      c.clearRect(0, 0, 1600, 900);
      draw(Math.min(t, seconds));
    });
    if (t >= seconds) {
      starClear();
      done?.();
      return;
    }
    requestAnimationFrame(frame);
  }
  frame(performance.now());
}
function starGem(x, y, size, angle = 0) {
  group(x, y, size / 192, angle, 1, () => {
    halo(0, 0, 165, 165, '#ffbe22', 0.83);
    c.drawImage(starSprite, -96, -96);
  });
}
// 三次曲线，尾迹与星屑均从同一条曲线采样，保持不同帧率下的长度。
function starPath(a, b, h, k) {
  return (u) => {
    const v = 1 - u;
    return [0, 1].map((i) => v ** 3 * a[i] + 3 * u * v * v * h[i] + 3 * u * u * v * k[i] + u ** 3 * b[i]);
  };
}
function starStreak(route, u, width = 1) {
  c.save();
  c.lineCap = 'round';
  c.globalCompositeOperation = 'lighter';
  for (let i = 22; i > 0; i--) {
    const f = i / 22,
      t = u - f * 0.39;
    if (t < 0 || t > 1) continue;
    const [x, y] = route(t),
      [a, b] = route(Math.min(1, t + 0.02));
    const m = (1 - f) * width;
    for (const [w, color] of [
      [34, '#ff700d24'],
      [13, '#ffae2dbb'],
      [4, '#ffffcf'],
    ]) {
      c.strokeStyle = color;
      c.lineWidth = 0.2 + m * w;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(a, b);
      c.stroke();
    }
  }
  for (let i = 1; i <= 39; i++) {
    const birth = i / 40,
      age = (u - birth) * 1.93;
    if (age < 0 || age > 1) continue;
    const [x, y] = route(birth),
      d = 1 - age;
    spark(
      x + Math.sin(i * 87) * age * 73,
      y + Math.cos(i * 14) * age * 104 + 35 * age * age,
      (i % 3 ? 7 : 19) * d * width,
    );
  }
  c.restore();
}
function starBurst(x, y, u, r = 92) {
  if (u <= 0 || u >= 1) return;
  const e = out(u);
  group(x, y, 1, 0, 1 - u, () => {
    halo(0, 0, r * 1.6, r * 1.6, '#ffb32c', 0.75);
    el(0, 0, r * e, r * e, null, 5 * (1 - u), '#fff6b1');
    spark(0, 0, r * (1 - u));
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4,
        d = e * r * (0.73 + (i % 5) * 0.22);
      spark(Math.cos(a) * d, Math.sin(a) * d, (i % 3 ? 13 : 23) * (1 - u));
    }
  });
}
function starTravel(route, u, size, landing) {
  if (u < 0 || u > 1.55) return;
  starStreak(route, u);
  const f = s(u, 0, 1),
    [x, y] = route(f);
  if (u < 1) starGem(x, y, landing + (size - landing) * (1 - f) + Math.sin(P * f) * 17, Math.sin(f * T) * 0.28);
  starBurst(x, y, (u - 1) * 2, 75);
}
function starRail(z, t) {
  group(800, 625, 1, 0, at(t, 0.17, 0.42), () => {
    const progress = z.tier * (reduced ? 1 : at(t, .2, .66));
    stageTrail(0, 0, 235, 1.22, progress, t, -1, Math.sin(P*s(t,.66,.92)));
    const w = 544,
      fill = ((w * z.pts) / z.goal) * out(s(t, 0.32, 0.89));
    rr(-w / 2 - 5, 121, w + 10, 51, 26, '#061835', 3, '#c1e6ff');
    if (fill > 1) rr(-w / 2, 126, fill, 41, 21, ly(126, 41, '#beff93', '#44e68b', '#00a977'));
    label(z.pts + '/' + z.goal, 0, 147, 35, '#fff', '#052644', 900, 6);
  });
}
function starFan(t, z, fold) {
  const open = bo(s(t, 0.08, 0.48)) * (1 - 0.7 * fold);
  for (const i of [-1, 1, 0]) {
    group(144 * i * open, Math.abs(i) * 38 * open, 1 - (i ? 0.055 : 0), i * open * 0.3, 1, () => {
      c.save();
      c.shadowColor = '#010c2fc9';
      c.shadowBlur = 18;
      c.shadowOffsetY = 10;
      c.drawImage(backs[z.tier], -113, -149);
      c.restore();
      const shift = 540 * s(t, 0.3 + 0.09 * i, 0.95 + 0.09 * i) - 270;
      c.save();
      c.beginPath();
      c.roundRect(-100, -137, 200, 272, 18);
      c.clip();
      c.transform(1, 0, -0.38, 1, shift, 0);
      rr(-72, -151, 144, 302, 0, lx(-72, 144, '#fffffc00', '#fff9dc76', '#ffffff00'));
      c.restore();
      spark(i === 1 ? 96 : -96, -127, 12 + 10 * Math.sin(t * 7 + i));
    });
  }
}
function starHomeDone() {
  root.classList.remove('starIntro', 'starLaunch');
  const btn = document.querySelector('.baseHome .gem');
  if (!btn) return;
  starPing(entry.querySelector('canvas'));
  if (starNear(live) && !reduced) {
    const tip = document.createElement('span');
    tip.className = 'starTip';
    tip.textContent = '再打1局开奖';
    btn.append(tip);
    setTimeout(() => tip.remove(), 1950);
  }
}
function starWelcome(force = false) {
  const here = document.querySelector('.baseHome');
  if (!here) return;
  const today = starToday();
  let day = seenStarDay;
  try {
    day = localStorage.getItem(starDayKey) ?? seenStarDay;
  } catch {}
  const drop = starDrop && live.tier === 0,
    first = day == null;
  const full = force || first;
  const playIntro = full || drop || Number(day) !== today;
  starDrop = false;
  const go = () => {
    if (!here.isConnected || view !== 'home' || opened()) return;
    if (!force) {
      seenStarDay = today;
      try {
        localStorage.setItem(starDayKey, String(today));
      } catch {}
    }
    if (!playIntro || (reduced && !force)) {
      starHomeDone();
      return;
    }
    const z = live,
      goal = starCenter(here.querySelector('.matchStar')),
      dock = starCenter(entry);
    const cast = starPath([800, 353], goal, [936, 185], [goal[0] - 58, goal[1] - 308]);
    const fly = starPath([800, 353], [dock[0], dock[1] - 9], [1050, 366], [1220, 62]);
    starRun(
      'activate',
      full ? 2.1 : 1.5,
      (time) => {
        const t = time * (full ? 1 : 1.4),
          appear = bo(s(t, 0, 0.32)),
          dim = 1 - at(t, 1.16, 1.56),
          f = at(t, 1.63, 2.1);
        rr(0, 0, 1600, 900, 0, 'rgba(1,10,34,' + 0.89 * dim + ')');
        group(800, 368, 1, 0, dim, () => {
          halo(0, 0, 720, 520, '#145cbe', 0.49);
          halo(0, 0, 452, 317, '#309aff', 0.34);
          for (let i = 0; i < 22; i++)
            group(0, 0, 1, (i * T) / 22 + t * 0.09, 0.12, () => {
              path('M0 0L-40 -442H40Z', ly(-428, 390, '#9fdaff00', '#68b4ff'));
            });
          for (let i = 0; i < 28; i++) {
            const a = i * 47,
              d = 250 + 65 * Math.sin(i * 35);
            spark(
              Math.sin(a) * (d + 116),
              Math.cos(a) * d - 26 * t,
              (8 + 8 * Math.sin(t * 6 + i)) * (i % 4 ? 0.69 : 1.38),
            );
          }
        });
        group(800, 105, appear, 0, dim, () => {
          for (let i of [-1, 1])
            group(226 * i, 0, 1, i < 0 ? P : 0, 1, () => {
              path('M0 0L19 -6L182 0L19 6Z', lx(0, 182, '#fff9c9', '#fabe45', '#e79b1200'));
              spark(0, 0, 21);
            });
          arenaTitle(drop && !force ? '回到青铜' : '幸运底牌', 0, 0, 86);
        });
        group(0, 0, 1, 0, dim, () => {
          label(fmtTime(z.end), 800, 541, 32, '#ffe8ae', '#091e49', 900, 5);
          starRail(z, t);
        });
        const [x, y] = fly(f);
        if (f > 0) starStreak(fly, f, 0.82);
        group(
          x,
          y + 48 * (1 - appear),
          appear * (1.05 - 0.19 * at(t, 1.18, 1.53) - 0.74 * f),
          -0.18 * Math.sin(f * P),
          1,
          () => {
            halo(0, 0, 390, 264, '#319eff', 0.6);
            const energy = at(t, 0.83, 1.2) * (1 - at(t, 1.2, 1.48));
            halo(0, 0, 342, 267, '#ffba39', energy);
            starFan(t, z, at(t, 1.55, 1.98));
            if (energy) halo(0, 0, 175, 175, '#fff0a1', energy);
          },
        );
        if (t > 0.89 && t < 1.2) starGem(800, 353, 106 * bo(s(t, 0.89, 1.2)));
        starTravel(cast, (t - 1.2) / 0.5, 106, 61);
        if (t >= 1.7) root.classList.add('starLaunch');
      },
      starHomeDone,
    );
    root.classList.add('starIntro');
  };
  if (ready) go();
  else boot.then(go);
}
function starSeat() {
  if (reduced || entry.hidden) return;
  const [x, y] = starCenter(entry);
  starRun('seat', 0.38, (t) => starBurst(x, y, t / 0.38, 50));
  starPing(entry.querySelector('canvas'));
}
function starCollect() {
  const parent = $('lcLine'),
    meter = parent.querySelector('.lcTrack'),
    fill = meter.firstElementChild;
  const z = lastScore.before,
    draw = lastScore.result,
    earned = z.pts + 1;
  const finish = () => {
    if (!parent.isConnected) return;
    line();
    refresh();
    pulse();
  };
  if (draw) {
    show('wait');

    // 领奖期间锁住输入，但结算卡片仍需从头播放到位。
    for (const a of document.querySelector('.teamEnd').getAnimations({ subtree: true })) {
      if (a.playState === 'paused') a.play();
    }
  }
  const start = lastScore.won ? 0.33 : 0.49,
    impact = start + 0.56;
  let pathTo,
    landed = false;
  const shift = () => {
    fill.style.width = (earned / z.goal) * 100 + '%';
    meter.setAttribute('aria-valuenow',earned);
    fill.nextElementSibling.textContent = earned + '/' + z.goal;
    if (!reduced)
      fill.animate([{ width: (z.pts / z.goal) * 100 + '%' }, { width: fill.style.width }], {
        duration: 260,
        easing: 'ease-out',
      });
    starPing(meter);
  };
  if (reduced) {
    shift();
    if (draw) delayed = setTimeout(() => play(draw), 235);
    else finish();
    return;
  }
  starRun(
    'collect',
    impact + 0.4,
    (t) => {
      if (t < start - 0.16) return;
      if (!pathTo) {
        const a = starCenter(document.querySelector('.teamEnd .endScene'));
        a[0] += 26; a[1] += 62;
        const b = starCenter(meter);
        b[0] += (earned / z.goal - 0.5) * (meter.offsetWidth - 18);
        pathTo = starPath(a, b, [a[0] - 245, a[1] + 96], [a[0] - 96, b[1] - 123]);
      }
      const u = (t - start) / 0.56;
      if (u < 0) starGem(...pathTo(0), 91 * bo(s(t, start - 0.16, start)));
      starTravel(pathTo, u, 91, 55);
      if (u >= 1) {
        if (!landed) {
          landed = true;
          shift();
        }
        const [x, y] = pathTo(1),
          k = s(t, impact, impact + 0.4);
        group(x, y - 32 - 43 * out(k), bo(s(k, 0, 0.29)), 0, 1 - at(k, 0.68, 1), () => arenaTitle('+1', 0, 0, 56));
      }
    },
    () => (draw ? play(draw) : finish()),
  );
}
starLayer.addEventListener('click', () => {
  if (starScene?.kind === 'activate') starStop();
});
mask.addEventListener('click', () => {
  if (mode === 'wait' && lastScore?.result) {
    starClear();
    play(lastScore.result);
  }
});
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
    '<canvas width="240" height="240"></canvas>' + '<small>' + fmtTime(z.end) + '</small>';
  paint(entry.firstChild, () => {
    group(120, 120, 1.5, 0, 1, () => {
      el(0, 0, 78, 78, ly(-75, 150, '#25529f', '#021031'), 3, '#bae2ff');
      // 牌背与局数限定在半径 60 的内圆，外侧 64–74 专供进度环。
      c.save();
      el(0, 0, 60, 60);
      c.clip();
      for (const i of [-1, 1, 0])
        group(i * 16, -16 + Math.abs(i) * 4, 0.21, i * 0.22, 1, () => c.drawImage(backs[z.tier], -113, -149));
      label(z.pts + '/' + z.goal, 0, 33, 36, '#fff', '#081b43', 900, 6);
      c.restore();
      el(0, 0, 69, 69, null, 10, '#051537');
      if (z.pts) {
        c.beginPath();
        c.arc(0, 0, 69, -P / 2, -P / 2 + (z.pts / z.goal) * T);
        c.lineWidth = 10;
        c.strokeStyle = '#42f1ab';
        c.lineCap = 'round';
        c.stroke();
      }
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
  entry.classList.toggle('starNear',starNear(z));
  document.querySelector('.baseHome .gem')?.classList.toggle('starNear',starNear(z));
  badgeDraw(z);
  if (showBank) bankDraw(z);
}
function line(pending = false) {
  const line = $('lcLine'),
    ac = $('lcActions');
  if (!line || !lastScore) return;
  line.removeAttribute('aria-label');
  const x = lastScore.result,
    z = pending ? lastScore.before : state;
  // 只有牌背和档位名称可操作。进度及时间是独立读数，不响应按钮按压、焦点或悬停。
  const name = names[z.tier] + '底牌';
  const infoButton = btn('lcInfo',
    tierPic(z.tier,55) + '<span class="rankName">' + name +
      '<i class="rankArrows" aria-hidden="true"></i></span>',
    'rankInfo',false,'aria-label="查看' + name + '"');
  const progress = '<div class="lcTrack" role="progressbar" aria-label="幸运值" aria-valuemin="0" ' +
    'aria-valuenow="' + z.pts + '" aria-valuemax="' + z.goal + '"><i style="width:' +
    (z.pts/z.goal)*100 + '%"></i><b>' + z.pts + '/' + z.goal + '</b></div>';
  // 倒计时与正在展示的档位、进度同步切换，避免集星时提前显示下一轮时间。
  // 旧牌的进度动画保留至发奖，新一档的计时从入账开始。
  const end = pending && x ? state.end : z.end;
  line.innerHTML = infoButton + progress + '<small class="clock9" data-end="' + end + '">' + fmtTime(end) + '</small>';
  line.classList.remove('rankIncoming', 'rankLanded', 'rankRenewed');
  line.dataset.tier = z.tier;
  total9(pending);
  const other = !pending && previewing && lastScore.ab && lastScore.raidResult;
  const shortcut = other
    ? btn('lcOther10', lastScore.raidResult.kind === 'hold' ? '试玩选宝箱' : '试玩长按偷取', 'try10')
    : !pending && x?.item === 3
      ? btn('lcShop', '去加速', 'try10')
      : '';
  ac.innerHTML = btn('home','结束攻擂','leaveArena') + shortcut + btn('match','继续攻擂','retryArena');
}
function present() {
  if (state.pending) {
    // 胜局直接攻击，未完成这一击前不创建底牌进度内容。
    beginStrike();
    return;
  }
  pendingRank = lastScore.result ? lastScore : null;
  if (lastScore.rankDemo) {
    finishFilm();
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
  if (!lastScore.result && (expire() || lastScore.roundExpired || lastScore.before.end !== state.end)) {
    line();
    refresh();
    return;
  }
  line(true);
  refresh(lastScore.before);
  starCollect();
}
function pulse() {
  (document.querySelector('#lcLine .lcTrack') || entry).animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.08,1.2)', filter: 'brightness(1.6)' }, { transform: 'scale(1)' }],
    { duration: 430 },
  );
}
function show(action) {
  starStop();
  cleanup8();
  $('game').classList.toggle('inStrike', action === 'strike');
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
  v.hidden = !['info', 'film', 'duel', 'promotion'].includes(action);
  pane.innerHTML = '';
}
function close() {
  starStop();
  cleanup8();
  $('game').classList.remove('inStrike');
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
  if (view === 'result') landRank();
}
// 跳过翻牌只结束本阶段。先处理即时奖励，再由统一出口决定是否升档。
function finishFilm(flight = null) {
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
  if (promotionDue()) {
    startPromotion(flight);
    return;
  }
  close();
  if (!reduced && !lastScore?.rankDemo)
    bank.animate([{ filter: 'brightness(1.6)' }, { filter: 'brightness(1)' }], { duration: 490 });
}
function tiers(tier, t, inspect) {
  // 底牌连线、徽章与文字共用固定锚点，始终位于三连放射光前方。
  rr(317,175,1038,139,0,ly(175,139,'#061e465c','#051e456b','#041c4200'));
  stageTrail(836, 222, tierGap, 1, tier, t, inspect ? selected : -1);
}
function panel(t, d, info) {
  const w = d - hit(),
    z = info ? state : round,
    assist = round.help;
  // 固定舞台。底部区域在助攻前就预留，奖励出现时不移动标题、档位或卡位。
  c.drawImage(panelArt, 0, 0);
  if(mode==='duel')c.drawImage(plainTop,417,61);
  if (info) {
    el(1287, 111, 31, 31, '#071f468c', 2, '#a7c9f5aa');
    c.save();
    c.lineCap = 'round';
    path('M1275 99L1299 123M1299 99L1275 123', null, 5, '#f3faff');
    c.restore();
  }
  if (triple) radiate(w);
  tiers(z.tier, t, info);
  for (let i = 0; i < 12; i++) {
    let a = t * 0.8 + i * 2.3;
    spark(
      836 + (i % 2 ? -1 : 1) * (275 + i * 11 + 12 * Math.sin(a)),
      356 + ((i * 79) % 251) - 18 * Math.sin(a),
      (i % 4 === 0 ? 30 : 17) * Math.max(0, Math.sin(a * 1.7)),
    );
  }
  if (triple && assist && focus(d) > 0) {
    for (const i of [0, 1, 2]) if (i !== slot) realCard(i, t, d);
    realCard(slot, t, d);
  } else for (const i of [0, 2, 1]) realCard(i, t, d);
  if (info || (!reduced && assist && d > 1.30 && w < .20))
    group(0, 0, 1, 0, info ? 1 : at(d, 1.30, 1.50) * (1 - at(w, 0, .20)), () => agent(d));
  if (!triple && assist && !reduced) streak(d);
  if (triple) jackpot(w);
  if (w >= 0) {
    if (triple) tripleTitle(w);
    const k = reduced ? 1 : bo(s(w, triple ? .29 : .02, triple ? .52 : .24));
    group(836, triple ? 770 : 710, k * (triple ? .92 : 1), 0, 1, () => {
      halo(0, 0, 456, triple ? 92 : 143, '#f9a41b', .33);
      const count = reduced ? 1 : out(s(w, triple ? .30 : .06, triple ? .65 : .42));
      const gain = '+' + Math.round(round.coins * count);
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
    });
  } else {
    if (info) {
      meter(z.pts / z.goal, z.pts + '/' + z.goal, 1);
    } else if (d > 1.3 && assist) {
      const op = at(d, 1.30, 1.49) * (1 - at(w, -.15, 0));
      group(836, 722, 1, 0, op, () => {
        halo(0, 0, 215, 61, '#278cff', .38);
        arenaTitle('小蓝助攻', 0, 0, 48);
      });
    }
  }
  if (info) {
    const energy = level(),
      assistPct = Math.round(helpRate(z.loss) * 100);
    if (z.miss === 2) {
      rr(358.5, 465, 151, 46, 23, '#ffcf71', 2, '#ffedb6');
      label('保底就绪', 434, 488, 24, '#562e07', null);
    }
    if (selected === 3) {
      group(825, 475, 1, 0, 1, () => {
        rr(-304, -135, 608, 270, 22, ly(-135, 270, '#1c518a', '#091e48'), 3, '#addefe');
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
function selectInfo(index) {
  selected = index === selected ? -1 : index;
  $('lcAgentHelp')?.setAttribute('aria-expanded', String(selected === 3));
}
function info() {
  syncStage();
  show('info');
  mask.style.background = '#010b23ae';
  clearTimeout(delayed);
  selected = -1;
  // 与结算页复用同一套按钮，进度与倒计时不拦截画布交互。
  const back = view === 'home' ? '回馆' : view === 'result' ? '返回结算' : '返回牌局';
  pane.innerHTML = '<div class="lcInfoControls">' +
    '<div class="lcTierTime" role="timer" aria-label="档位剩余时间">' +
      '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">' +
        '<circle cx="16" cy="16" r="13"/><path d="M16 8v8l6 3.5"/></svg>' +
      '<span id="lcRankTime">' + fmtTime(state.end) + '</span></div>' +
    btn('lcAgentHelp', '小蓝 Lv.' + level() + '<i aria-hidden="true">?</i>', 'arenaButton',
      false, 'id="lcAgentHelp" aria-expanded="false" aria-label="小蓝助攻详情"') +
    btn('lcClose', back, 'arenaButton hot infoReturn') + '</div>';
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
function play(r, compare=false) {
  const slots=(compare || previewing) && trialStyle==='slots';
  if(previewing && !compare) {
    trialSnapshot={...r, initial:r.initial.slice(), final:r.final.slice()};
  }
  const keepFocus=compare && mode==='duel' ? document.activeElement?.dataset.a : null;
  show(compare?'duel':'film');
  if(compare){
    skipComparison=false;
    pane.innerHTML=comparisonControls();
    if(keepFocus) Array.from(pane.querySelectorAll('button')).find(el=>el.dataset.a===keepFocus)?.focus({preventScroll:true});
    v.setAttribute('aria-label','同局对比 · '+(slots?'老虎机':'翻牌'));
  }
  mask.style.background = '#010b23ae';
  clearTimeout(delayed);
  let id = runId;
  round = r;
  first = r.initial;
  slot = r.position;
  triple = r.kind === 2;
  beats = slots ? slotBeats() : flipBeats(first);
  let nextBeat = 0;
  const taps = beats.land.slice();
  if (r.help) taps.push(beats.end+hit()-1.30);
  const stay = triple ? 1.54 : 1.06;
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
      const local = span-(slots ? .26 : .14);
      if(!reduced && !(compare && skipComparison) && nextBeat<taps.length && local>=taps[nextBeat]){
        cardTap(nextBeat < 2 ? .68 : nextBeat === 2 ? .87 : 1);
        nextBeat++;
      }
      const d = reduced ? hit() + span : local + 1.30 - beats.end,
        w = d - hit(),
        x = w - stay;
      // 同局对比只绘制快照。停在奖励帧，不运行领取、升档、偷袭或奇遇。
      if(compare) {
        const hold=triple ? 1.72 : stay;
        const done=skipComparison || reduced || w>=hold;
        const time=done ? hit()+hold : d;
        c.clearRect(0,0,W,H);
        panel(time,time,false);
        if(!done) requestAnimationFrame(draw);
        return;
      }
      if ((state.raidSession || state.encounter) && w > 1.42) {
        finishFilm();
        return;
      }
      c.clearRect(0, 0, W, H);
      if (x < .34) {
        const opacity = (reduced ? 1 : at(span, 0, .16)) * (1 - at(x, 0, .34));
        group(0, 0, 1, 0, opacity, () => panel(span, d, false));
      }
      if (x >= 0) {
        const upgrading = promotionDue();
        if (!landed) {
          landed = true;
          bankDraw(state);
          line();
          if (upgrading) $('lcLine')?.classList.add('rankIncoming');
          mask.style.backdropFilter = 'none';
        }
        // 飞币的尾段和升档并行，手动跳过时不再补播飞币。
        if (upgrading && (reduced || x >= .24)) {
          finishFilm(reduced ? null : x);
          return;
        }
        if (!upgrading) mask.style.background = 'rgba(2,9,25,' + .72 * (1 - at(x,0,.69)) + ')';
        if (!reduced) travel(x, r);
        if (!litBank && x > .52 && !reduced) {
          litBank = true;
          lightBank();
        }
        if (reduced || x >= .84) {
          finishFilm();
          return;
        }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  });
}
