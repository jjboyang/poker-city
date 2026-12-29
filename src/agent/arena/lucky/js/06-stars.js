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
  if (starScene?.kind === 'activate') finishWelcome();
  starClear();
}
function starRun(kind, seconds, draw, done, clock) {
  starClear();
  const fx = { kind };
  starScene = fx;
  starLayer.dataset.stage = kind;
  starLayer.hidden = false;
  let last = 0,
    t = 0;
  function frame(now) {
    if (starScene !== fx) return;
    if (clock) t = clock();
    else if (last && !document.hidden) t += Math.min(100, now - last) / 1000;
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
// 牌馆名牌右缘为 x=1437，匹配时将徽标放在其右侧。名牌收起后原位过渡到牌桌布局。
function followSeat(sec) {
  const progress=at(sec,6.39,7.03);
  entry.style.setProperty('--lcShift', (87*(1-progress))+'px');
}
function finishWelcome() {
  root.classList.remove('starIntro','starLaunch');
  entry.style.removeProperty('--lcArrive');
  if(!entry.hidden)starPing(entry.querySelector('canvas'));
}
function starWelcome(force=false) {
  const here = $(force?'lcPreviewMatch':'introCanvas');
  if (!here) return;
  const go = () => {
    if (!here.isConnected || (!force && (view !== 'classic' || opened() || modal))) return;
    const today=starToday();
    let day=seenStarDay;
    try { day=cardStore.getItem(starDayKey)??day } catch {}
    const drop = !force && starDrop && live.tier===0;
    const full = force || day==null;
    if (!force) {
      starDrop=false;
      if(!full && !drop && Number(day)===today)return;
      seenStarDay=today;
      try { cardStore.setItem(starDayKey,String(today)) } catch {}
      if(reduced || elapsed>1350)return;
    }
    // 跟随本局匹配时钟，正常情况下落在 VS 前。跳过只收起介绍，不推进对局。
    const startAt=elapsed/1000;
    const duration=full?2.1:1.5, pace=duration/Math.min(duration,2.16-startAt);
    const z=force?state:live;
    const dock=starCenter(entry.querySelector('canvas'));
    const fly=starPath([800,353],[dock[0],dock[1]-7],[1070,377],[dock[0]-213,39]);
    starRun(
      'activate',
      duration,
      (time) => {
        const t = time * (full ? 1 : 1.4),
          appear = bo(s(t, 0, 0.32)),
          dim = 1 - at(t, 1.16, 1.56),
          f = at(t, 1.4, 1.99);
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
        const merge = at(t, 1.87, 2.02);
        if (merge > 0) {
          entry.style.setProperty('--lcArrive', String(merge));
          root.classList.add('starLaunch');
        }
        if (f > 0 && t<2.1) starStreak(fly, f + .44*at(t,1.96,2.1), .70*(1-at(t,1.91,2.1)));
        group(
          x,
          y + 48 * (1 - appear),
          appear * (1.05 - 0.19 * at(t, 1.18, 1.53) - 0.74 * f),
          -0.18 * Math.sin(f * P),
          1-merge,
          () => {
            halo(0, 0, 390, 264, '#319eff', 0.6);
            const energy = at(t, 0.83, 1.2) * (1 - at(t, 1.2, 1.48));
            halo(0, 0, 342, 267, '#ffba39', energy);
            starFan(t, z, at(t, 1.55, 1.98));
            if (energy) halo(0, 0, 175, 175, '#fff0a1', energy);
          },
        );
        if(t>.89 && t<1.54)
          starGem(x,y,106*bo(s(t,.89,1.2))*(1-at(t,1.2,1.54)));
        if(t>1.88) starBurst(dock[0],dock[1],s(t,1.88,2.10),42);
      },
      finishWelcome,
      force ? null : () => Math.max(0,elapsed/1000-startAt)*pace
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
