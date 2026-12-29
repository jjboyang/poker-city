function beginHold8() {
  beginRaidStage('holding');
  mask.style.touchAction = 'none';
  const serial = runId,
    z = picks;
  if (!Number.isFinite(z.warn)) {
    planLook8(z);
    delete z.firstAt;
    delete z.wake;
  }
  const h = (hold8 = {
    id: null,
    done: false,
    board: z,
    frame: 0,
    ready: false,
    release: -999,
    strike: -999,
    last: -Infinity,
    timer: null,
    finish: null,
    pose: Math.random() < 0.5 ? 1 : 0,
  });
  const valid = () => serial === runId && hold8 === h;
  const elapsed = () => Math.max(h.last, Date.now() - z.firstAt);
  const button = document.createElement('button');
  button.id = 'holdButton8';
  button.className = 'arenaButton hot';
  button.type = 'button';
  button.hidden = true;
  button.disabled = true;
  button.textContent = '按住偷取';
  button.oncontextmenu = (e) => e.preventDefault();
  button.setAttribute('aria-label', '按住偷取，松手装傻。守卫转开后再按住。');
  mask.appendChild(button);
  const helper = createDelegate8('自动偷取', (at) => {
    if (!valid() || h.done || !h.ready || z.firstAt) return;
    startPlay(at);
    tick(elapsed());
  });
  // 只有玩家首次按下、点代偷或等待期满才能写入开局时刻。等待不影响收益和守卫。
  function startPlay(at) {
    if (!valid() || h.done || z.firstAt || !h.ready) return;
    z.firstAt = at;
    delete z.delegateAt;
    clearTimeout(h.waitTimer);
    helper.stop();
    save();
  }
  function waitForPlayer() {
    if (!valid() || h.done || z.firstAt) return;
    const now = Date.now();
    if (!h.ready) {
      if (now < h.visibleAt) {
        if (!h.waitTimer) h.waitTimer = setTimeout(() => {
          h.waitTimer = null;
          waitForPlayer();
        }, h.visibleAt - now);
        return;
      }
      h.ready = true;
      button.hidden = button.disabled = false;
      const deadline = now + delegateDelay8;
      if (!Number.isFinite(z.delegateAt) || z.delegateAt > deadline) {
        z.delegateAt = deadline;
        save();
      }
      clearTimeout(h.waitTimer);
      helper.start(z.delegateAt);
    } else helper.update();
  }
  const limit = holdClock8.duration;
  function setButton(t) {
    const down = z.pressed !== null,
      red = t >= z.look && t < z.safe,
      warn = t >= z.warn && t < z.look;
    const beat = red ? 'watch' : warn ? 'warn' : down ? 'hold' : !z.touched ? 'auto' : t >= z.safe ? 'go' : 'ready';
    const word = red
      ? '别动！'
      : warn
        ? down
          ? '快松手！'
          : '别动！'
        : down
          ? '松手装傻'
          : z.touched ? '继续偷取' : '按住接管';
    if (button.dataset.beat === beat && button.textContent === word) return;
    if (beat === 'warn' && down && !reduced)
      button.animate(
        [{ translate: '-50% 0' }, { translate: '-52% 0' }, { translate: '-48% 0' }, { translate: '-50% 0' }],
        { duration: 160 },
      );
    button.classList.toggle('taking8', down);
    button.classList.toggle('hot', beat === 'ready');
    button.dataset.beat = beat;
    button.textContent = word;
  }
  function stopTaking(t) {
    if (z.pressed !== null) {
      z.held += Math.max(0, t - z.pressed);
      z.pressed = null;
      h.release = t;
    }
    h.id = null;
  }
  function settle(t, caught) {
    if (!valid() || h.done || state.raidSession?.board !== z) return;
    h.done = true;
    h.caught = caught;
    h.endMs = t;
    h.ended = Date.now();
    clearTimeout(h.timer);
    stopTaking(t);
    const gross = value8(z, t);
    h.gross = gross;
    z.full = gross >= limit8(z) && !caught;
    z.total = caught && !z.escape ? Math.floor(gross * (z.skill === 3 ? 0.7 : 0.5)) : gross;
    z.done = true;
    state.coins += z.total;
    saveRaid8(z, caught, gross, t / 1000);
    button.hidden = true;
    button.disabled = true;
    refresh();
    line();
    h.pauseMs = h.gross > z.total ? payout8.loss : payout8.normal;
    h.exitAt = h.ended + h.pauseMs + rest8();
    h.finish = setTimeout(() => {
      if (valid()) finishFilm();
    }, h.exitAt + payout8.fade - Date.now());
  }
  function tick(t) {
    if (!valid() || h.done) return;
    h.last = t;
    let until = limit,
      caught = false;
    if (z.pressed !== null) {
      const contact = z.pressed < z.safe ? Math.max(z.look, z.pressed) : Infinity;
      const full = fullAt8(z);
      until = Math.min(limit, contact, full);
      caught = until === contact;
    }
    if (t >= until) {
      settle(until, caught);
      return;
    }
    setButton(t);
    // 定时器处理后台超时，前台动画由 rAF 驱动。
    const next = Math.min(until, t < z.warn ? z.warn : t < z.look ? z.look : t < z.safe ? z.safe : limit);
    if (h.next === next) return;
    h.next = next;
    clearTimeout(h.timer);
    h.timer = setTimeout(
      () => {
        h.next = null;
        tick(elapsed());
      },
      Math.max(1, next - t),
    );
  }
  function grab(id) {
    if (!valid() || !h.ready || h.done || h.id !== null) return;
    if (!z.firstAt) startPlay(Math.min(Date.now(),z.delegateAt));
    const ms = elapsed();
    tick(ms);
    if (!valid() || h.done) return;
    if (!z.touched) {
      z.seedGold = auto8(z, ms);
      z.touched = true;
    }
    z.pressed = ms;
    h.id = id;
    h.strike = ms;
    tick(ms);
    if (!h.done) save();
  }
  function drop(id) {
    if (!valid() || h.id !== id || id === null || h.done) return;
    const ms = elapsed();
    tick(ms);
    if (!valid() || h.done) return;
    stopTaking(ms);
    tick(ms);
    save();
  }
  h.lost = () => {
    if (valid() && !h.done && h.ready && z.firstAt) {
      drop(h.id);
      tick(elapsed());
    }
  };
  button.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary || h.id !== null) return;
    e.preventDefault();
    if (button.hasPointerCapture && !button.hasPointerCapture(e.pointerId)) {
      try {
        button.setPointerCapture(e.pointerId);
      } catch {}
    }
    grab(e.pointerId);
  });
  for (const key of ['pointerup', 'pointercancel', 'lostpointercapture'])
    button.addEventListener(key, (e) => drop(e.pointerId));
  function hotkey(e) {
    if (e.target === helper.button) return;
    if (!valid() || !h.ready || h.done || ![' ', 'Enter'].includes(e.key) || e.metaKey || e.altKey || e.ctrlKey) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.type === 'keyup') drop('key');
    else if (!e.repeat) grab('key');
  }
  h.key = hotkey;
  for (const name of ['keydown', 'keyup']) window.addEventListener(name, hotkey, true);
  Promise.all([boot,artReady]).then(() => {
    if (!valid()) return;
    bakeScene();
    const entrance = Date.now();
    h.visibleAt = entrance + (reduced || z.firstAt ? 0 : raidInDuration * 1000);
    if (z.firstAt) {
      // 恢复进行中的偷袭时，沿用原来的开局时刻，不再等待一次。
      h.ready = true;
      button.hidden = button.disabled = false;
      tick(elapsed());
      if (!valid()) return;
      if (!h.done && z.pressed !== null) {
        stopTaking(elapsed());
        tick(elapsed());
        save();
      }
    } else waitForPlayer();
    function render(ts) {
      if (!valid()) return;
      if (!z.firstAt) waitForPlayer();
      if (!valid()) return;
      const ms = z.firstAt ? elapsed() : 0;
      if (z.firstAt) tick(ms);
      if (!valid()) return;
      const now = Date.now(), end = h.done ? Math.max(0, now - h.ended) : 0;
      if (h.done && fadeRaid8(now,h.exitAt)) return;
      h.intro = reduced ? 1 : Math.max(0,raidInDuration+(now-h.visibleAt)/1000);
      clockTime = ts / 1000;
      raidStage(h.intro, (zoom) => drawHold8(h,h.done ? h.endMs : ms,end,zoom));
      h.frame = requestAnimationFrame(render);
    }
    if (valid()) h.frame = requestAnimationFrame(render);
  });
}
for (const name of ['blur', 'pagehide']) window.addEventListener(name, () => hold8?.lost?.());
document.addEventListener('visibilitychange', () => hold8?.lost?.());
function sack8(x, y, r, f, t) {
  group(x, y, r, 0, 1, () => {
    el(0, 83, 108, 21, '#10071770');
    path(
      'M-50 -48 Q-86 -96 -65 -100 Q-13 -82 28 -99 L70 -98 L43 -46 C155 65 72 92 4 88 C-111 100 -125 26 -50 -48Z',
      lx(-95, 192, '#8d3917', '#fba139', '#ffe386', '#f0781b', '#94330c'),
      6,
      '#54200c',
    );
    for (let j of [-1, 1]) path('M' + 31 * j + ' -44 Q' + 68 * j + ' 4 ' + 57 * j + ' 46', null, 5, '#8b330451');
    rr(-56, -57, 112, 18, 9, ly(-57, 18, '#f34b46', '#b41425'), 4, '#6e240f');
    for (let j = -2; j <= 2; j++)
      if (f > 0 && Math.abs(j) <= Math.floor(f * 3))
        c.drawImage(token[0], j * 24 - 26, -102 - Math.abs(2 - j * j) * 7 - f * 16, 52, 52);
    el(0, 18, 37, 37, '#8d310e', 4, '#ffce4d');
    label('♠', 0, 16, 49, '#ffeb83', null);
    spark(39, -93, 19 + 9 * Math.sin(9 * t));
  });
}
// 头盔、耳罩、面屏、肩甲、手臂分别运动。转身时耳罩沿圆周运动，面屏由头盔轮廓裁切。
function metal8(y, h, black = false) {
  return black
    ? ly(y, h, '#c8cdff', '#565979', '#2a2d4f', '#11132d', '#35375b')
    : ly(y, h, '#ffffff', '#d3ecff', '#92afe2', '#637cbe', '#eef6ff');
}
function gilt8(y, h) {
  return ly(y, h, '#fff8af', '#ffbf39', '#fb8714', '#a84005', '#ffcb3c');
}
function orb8(x, y, r, ...colors) {
  return grad(c.createRadialGradient(x - r * 0.3, y - r * 0.5, r * 0.05, x, y, r), colors);
}
function jewel8(x, y, r, blue = false) {
  group(x, y, r / 30, 0, 1, () => {
    path('M0 -30L34 0 0 30 -34 0Z', gilt8(-30, 60), 3, '#fff7b6');
    path(
      'M0 -22L25 0 0 22 -25 0Z',
      blue ? ly(-22, 44, '#bafcff', '#2ae1ff', '#2045b9') : ly(-22, 44, '#fff6a3', '#ff7f08', '#e33706'),
      2,
      '#963c10',
    );
    path('M-24 0L0 -22 0 0Z', '#fff8d7aa');
    path('M0 0L25 0 0 22Z', '#fff9b681');
  });
}
function headset8(x, y, g, width, lamp) {
  group(x, y, 1, 0, 1, () => {
    c.scale(width, 1);
    el(0, 0, 56, 62, metal8(-62, 124, g), 5, '#141431');
    el(0, 0, 51, 56, lx(-54, 106, '#673012', '#ffb020', '#fff698', '#d07913', '#873200'), 2, '#ffd37c');
    el(0, 1, 43, 48, gilt8(-47, 96), 2, '#78430b');
    el(
      0,
      1,
      36,
      39,
      g ? ly(-36, 72, '#352647', '#170e22', '#692114') : ly(-36, 72, '#469fff', '#124eb6', '#112080'),
      3,
      '#fff3a9',
    );
    if (g) {
      jewel8(0, 0, 21);
      if (lamp > 0) {
        halo(0, 0, 88, 84, '#ff4513', lamp * 0.95);
        el(0, 0, 43, 48, null, 5, 'rgba(255,239,101,' + lamp + ')');
      }
    } else {
      path(
        'M0 -26C-7 -14 -26 -7 -23 6 Q-18 24 -3 11 Q-4 19 -12 23L12 23Q4 19 3 11 Q18 24 23 6C26 -7 7 -14 0 -26Z',
        gilt8(-26, 49),
        1.5,
        '#ffeca7',
      );
    }
    path('M-30 -30 Q-11 -48 12 -40', null, 3, '#fff9ceaa');
  });
}
function visor8(g, f) {
  const { dummy, caught, warning, watching, t, working, pose, blink } = f;
  const light = g ? (caught ? '#ff2821' : '#ffb11e') : '#23ecff';
  const ink = g ? (caught ? '#ffddd2' : '#fff496') : '#a5ffff';
  const rim = g ? '#df7619' : '#247bc9';
  const pane = 'M-110 2C-107 -55 -56 -64 0 -64C58 -64 105 -59 110 0 C120 66 69 78 0 78 C-72 78 -120 63 -110 2Z';
  path(pane, ly(-65, 140, '#282953', '#0a152d', '#060b20', '#102348'), 9, '#060d25');
  path(pane, null, 3, rim);
  c.save();
  c.clip(new Path2D(pane));
  path('M-117 -8Q-92 -84 67 -65 Q-36 -47 -96 37Z', '#9ecbff20');
  path('M-95 -32Q-60 -65 26 -59', null, 3, '#d6f8ff88');
  path('M-83 49 Q-30 76 55 62', null, 2, '#72caff35');
  const y = g ? 8 : caught ? -5 : dummy ? -14 : working ? 13 : 5;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const side of [-1, 1]) {
    const dx = g ? -9 : dummy ? -5 : working ? 10 : 3;
    const eye = side * 48 + dx,
      mid = y + (dummy ? side * 2 : 0);
    halo(eye, mid, 61, 57, light, 0.33);
    group(eye, mid, 1, 0, 1, () => {
      c.shadowColor = light;
      c.shadowBlur = 12;
      if (g) {
        // 看向小蓝，视线从上到下移动。发现后眼形收成红色锐角。
        c.scale(side, 1);
        c.translate(0, watching ? Math.sin(12 * t) * 4 : 0);
        const slant = caught
          ? 'M-19 5 L29 -26 Q32 11 5 16 Q-13 19 -19 5Z'
          : 'M-20 -3 Q-4 -2 24 -14Q26 14 0 15Q-19 15 -20 -3Z';
        path(slant, light, 4, light);
        path(slant, ink);
      } else if (caught) {
        el(0, 0, 14, 26, light, 3, ink);
        el(-3, -8, 4, 8, '#fff');
      } else if (dummy) {
        if (pose === 1) {
          path('M-19 -1Q0 12 19 -1', null, 11, light);
          path('M-19 -1Q0 12 19 -1', null, 5, ink);
        } else {
          c.scale(1, blink ? 0.12 : 1);
          el(0, -1, 11, 22, light, 2, ink);
          el(-3, -9, 4, 6, '#fff');
        }
      } else if (warning) {
        el(0, 0, 11, 20, light, 3, ink);
      } else {
        const arc = working ? 'M-21 2Q1 -28 21 2' : 'M-19 2 Q0 -24 19 2';
        path(arc, null, 12, light);
        path(arc, null, 5, ink);
      }
      if (!g && !caught)
        for (let i = 0; i < 3; i++) path('M' + (side * 8 + i * 7 - 10) + ' 24l-4 6', null, 3, dummy ? '#ff8fce' : ink);
    });
  }
  if (!g) {
    c.shadowBlur = 9;
    c.shadowColor = light;
    if (dummy || caught) {
      el(dummy ? -8 : 0, dummy ? 17 : 33, caught ? 12 : 7, caught ? 17 : 6, '#07335e', 5, ink);
    } else if (warning) path('M-12 36 Q0 24 12 36', null, 5, ink);
    else path('M-16 29Q0 49 16 29', null, 6, ink);
  }
  c.restore();
}
function helmet8(g, turn, f) {
  const dark = '#101836',
    shell = 'M-133 -2 C-130 -81 -78 -116 2 -116 C81 -116 132 -76 133 3 Q136 103 0 101 Q-137 101 -133 -2Z';
  const yaw = g ? -Math.cos(turn * P) * 0.88 : -0.85;
  const dx = g ? mix5(251, -25, turn) : 26;
  const bright = f.warning || f.caught;
  const lamp = bright ? 0.65 + 0.35 * Math.sin(f.t * 45) : f.watching ? 0.72 : 0;
  headset8(-yaw * 139, 10, g, 0.59, 0);
  path(
    shell,
    orb8(
      0,
      -4,
      145,
      ...(g ? ['#989cca', '#4b5078', '#20223e', '#0c122b'] : ['#ffffff', '#dce9ff', '#91a7d2', '#304587']),
    ),
    6,
    dark,
  );
  c.save();
  c.clip(new Path2D(shell));
  // 亮边与外壳保持固定，面屏、后盖、棱线随头部转动。
  path('M-130 -39 Q-68 -134 46 -104 L-71 -54Z', '#e6fbff28');
  if (g) {
    group(-19 - turn * 212, 0, 1, 0, 1, () => {
      path(
        'M-87 -107 L-80 -26 Q-76 46 -47 80 L47 80 Q76 46 80 -26L87 -107Z',
        ly(-107, 190, '#686785', '#393857', '#161935', '#30324c'),
        4,
        '#10122a',
      );
      path('M-55 -118L-46 -64 L0 -22 46 -64 55 -118Z', ly(-110, 98, '#fcc75b', '#f37714', '#b62d12'), 3, '#ffdb81');
      path('M-46 -116L-39 -69 L0 -34 39 -69 46 -116Z', metal8(-125, 90, true), 3, dark);
      jewel8(0, -53, 17);
      for (let i = 0; i < 3; i++) {
        const w = 49 - i * 6;
        rr(-w, -5 + 18 * i, w * 2, 11, 6, '#0a0c25', 1.5, '#555677');
        rr(-w + 6, -3 + 18 * i, w * 2 - 12, 3, 1.5, bright ? '#ffe780' : '#c96322');
      }
      if (bright) halo(0, 12, 100, 56, '#ff8027', lamp);
    });
  }
  if (dx < 250)
    group(dx, 1, 1, 0, 1, () => {
      visor8(g, f);
      path(
        'M-132 -46 Q-92 -121 0 -119 Q101 -112 127 -43 L99 -35 Q60 -63 29 -58 L0 -42 -28 -58 Q-73 -62 -107 -31Z',
        ly(
          -120,
          82,
          ...(g ? ['#948aaa', '#484359', '#29243e', '#161629'] : ['#eefcff', '#ffffff', '#cae0ff', '#7899d6']),
        ),
        4,
        dark,
      );
      path('M-100 -58Q-57 -115 21 -110 L-6 -89Q-68 -80 -100 -58Z', g ? '#fce7ec30' : '#fff');
      path(
        'M-58 -113 L-39 -77 0 -55 43 -79 58 -117Z',
        g ? ly(-112, 63, '#a32c08', '#ffa622', '#ffc342') : ly(-115, 59, '#3a99ea', '#254caa', '#192970'),
        2,
        dark,
      );
      jewel8(0, -84, g ? 26 : 22);
    });
  path('M-134 25 Q-137 -118 -1 -114Q96 -114 128 -32', null, 7, g ? '#ffd5bcb8' : '#fff');
  path('M-131 13Q-118 111 32 99Q104 91 129 42', null, 6, g ? '#ff994073' : '#6cefffaa');
  c.restore();
  headset8(yaw * 136, 9, g, 0.99 - 0.33 * yaw * yaw, lamp);
}
function hand8(x, y, angle, guard, open = false) {
  group(x, y, 1, angle, 1, () => {
    rr(-31, -18, 23, 39, 8, gilt8(-18, 39), 3, '#502740');
    el(4, 0, 27, 26, metal8(-28, 56, guard), 3, '#111939');
    for (let j = 0; j < 3; j++) {
      const len = open ? 34 - 5 * j : 18;
      rr(6, -17 + j * 11, len, 12, 6, metal8(-17 + 11 * j, 12, guard), 2, guard ? '#12172c' : '#5c6292');
    }
    rr(-7, -23, 28, 13, 7, metal8(-23, 14, guard), 2, guard ? '#12172c' : '#656c93');
  });
}
function limb8(x, y, tx, ty, side, g, open) {
  const ax = x + side * 22,
    ay = y + 54;
  const d = 'M' + x + ' ' + y + ' Q' + ax + ' ' + ay + ' ' + tx + ' ' + ty;
  c.save();
  c.lineCap = 'round';
  path(d, null, 32, '#0c1331');
  path(d, null, 24, metal8(y - 8, 78, g));
  path(d, null, 12, g ? '#29243f' : '#2145a2');
  el(x, y, 24, 23, metal8(y - 23, 45, g), 3, '#191735');
  hand8(tx, ty, Math.atan2(ty - ay, tx - ax), g, open);
  c.restore();
}
function coat8(g, turn, t, float, lean) {
  const front = g ? turn : 1,
    dye = g ? '#d9262a' : '#1759c6',
    edge = g ? '#65122c' : '#0b205a';
  group(0, 132, 1, lean, 1, () => {
    halo(-2, 74, 92, 75, g ? '#ff7619' : '#32e6ff', 0.63);
    for (const j of [-1, 1]) {
      const y = 48 + j * float * 4;
      el(j * 34, y, 28, 26, metal8(y - 27, 54, g), 4, '#101735');
      el(j * 34, y + 19, 20, 7, g ? '#ff8325' : '#46f6ff', 3, '#21204d');
      path(
        'M' + (j * 34 - 15) + ' ' + (y + 21) + 'q5 19 15 ' + (26 + float * 5) + 'q10 -11 15 ' + (-26 - float * 5) + 'Z',
        ly(y + 18, 32, '#f3fffc', g ? '#ff701100' : '#51e9ff00'),
      );
    }
    el(0, 1, 77, 69, metal8(-69, 138, g), 4, '#0d1437');
    path('M-53 -51 Q-69 -4 -115 35 Q-49 13 -10 48 L20 -45Z', ly(-52, 99, dye, edge, dye), 4, '#10183a');
    path(
      'M-61 -49 Q-39 -20 -87 22 Q-44 25 -21 48 L15 11 L54 48 Q70 16 88 11 Q66 -17 63 -52Z',
      lx(-83, 170, edge, dye, g ? '#f64532' : '#3d90f6', edge),
      5,
      '#101637',
    );
    path('M-84 23 Q-45 24 -20 44 L15 8 53 43Q62 22 83 13', null, 6, '#ffcf54');
    if (front > 0.2)
      group(g ? -18 : 17, -2, front, 0, 1, () => {
        el(0, 0, 25, 26, gilt8(-24, 49), 3, '#842e0f');
        if (g) jewel8(0, 0, 17);
        else label('♠', 0, -2, 34, '#112868', null);
      });
    path('M-92 -59Q-2 -34 90 -57L70 -25Q-1 2 -78 -32Z', ly(-58, 54, g ? '#ff9161' : '#92e4ff', dye, edge), 3, edge);
    path('M-75 -48 Q8 -17 84 -52', null, 4, g ? '#ff793d' : '#73eaff');
  });
}
function music8(x, y, k, sz) {
  group(x, y, sz, -0.24 + 0.34 * k, 1 - 0.82 * k, () => {
    c.lineJoin = 'round';
    c.lineCap = 'round';
    path('M-8 4L-8 -24L15 -29L15 -5', null, 10, '#0b3a80');
    path('M-8 4L-8 -24L15 -29L15 -5', null, 5, '#a8ffff');
    path('M-8 -22L15 -27', null, 8, '#a8ffff');
    el(-15, 5, 10, 7, '#a8ffff', 2, '#1457a6');
    el(9, -2, 10, 7, '#a8ffff', 2, '#1457a6');
  });
}
function sweat8(x, y, k) {
  group(x, y + 20 * k, 1 - k * 0.25, 0.17, 1 - 0.4 * k, () => {
    path(
      'M0 -29C-2 -21 -29 3 -13 16 Q-1 27 11 17 C28 3 2 -18 0 -29Z',
      ly(-26, 47, '#dfffff', '#32f5ff', '#1372f0'),
      3,
      '#143469',
    );
    el(-6, 7, 4, 6, '#fff');
  });
}
function blueActor8(f) {
  const { t, working, dummy, warning, caught, ending, end, pose } = f;
  const idle = reduced ? 0 : Math.sin(t * 6),
    dash = reduced ? 0 : at(end, 170, 543);
  const armT = reduced ? 0 : t * 20,
    effort = working ? 1 : 0;
  const timed = f.fakeMs;
  const fake = reduced ? Number(dummy) : f.tuck;
  const grab = at(end, 0, 155);
  const pop = !reduced && caught ? Math.sin(P * s(end, 0, 250)) : 0;
  const y = 339 + idle * 5 + effort * (11 + 6 * Math.cos(armT * 2)) - fake * 26 - 42 * pop - 24 * dash;
  const x = 309 + effort * 11 - 32 * fake - 27 * grab - dash * 643;
  const lean = 0.04 + effort * 0.09 - fake * 0.12 - 0.18 * grab;
  const tilt = mix5(warning ? -0.08 : working ? 0.12 : 0.02, -0.21, fake) + idle * 0.025 - 0.25 * pop;
  el(x + 19, 606, 181, 23, '#05082688');
  halo(x - 13, y + 64, 320, 309, '#077dff', 0.45);
  group(x, y, 1.15, 0, 1, () => {
    if (dummy || caught) for (const j of [-1, 1]) limb8(j * 59, 112, j * (86 - fake * 27), 135, j, false, false);
    coat8(false, 1, t, idle, lean);
    if (working) limb8(71, 118, 139 + 16 * Math.sin(armT), 112 + 22 * Math.cos(armT), 1, false, true);
    group(5 + 18 * lean, 0, 1, tilt, 1, () => helmet8(false, 1, f));
    if ((fake < 0.99 || !dummy) && !caught) {
      if (!working && fake < 0.8) limb8(62, 102, 112 + 18 * fake, 105 + 32 * fake, 1, false, false);
      const tx = working ? 41 + 57 * Math.sin(armT) : -32 + 43 * grab;
      const ty = working ? 99 - 15 * Math.cos(armT) : 124 - 21 * grab;
      group(-63, 107, 1 - fake * 0.51, -fake * 0.5, 1 - at(fake, 0.63, 1), () => {
        limb8(0, 0, tx + 63 - 117 * fake, ty - 107 + 36 * fake, -1, false, working);
      });
    }
    if (dummy) {
      // 突然收手、仰头吹口哨。手套收在披风后，眼神与守卫错开。
      const n = Math.max(0, timed) / 1000;
      for (let j = 0; j < 2; j++) {
        let u = n * 1.75 - j * 0.31;
        if (u >= 0) {
          u = reduced ? 0.55 : u % 1;
          music8(120 + u * 68 + j * 19, -47 - 107 * u + 12 * j, u, 1.05 + 0.22 * j);
        }
      }
      sweat8(-114, -76, reduced ? 0 : (n * 1.7) % 1);
      if (!pose && n > 0.19) spark(-82, -96, 21);
    } else if (warning || caught) sweat8(-123, -80, reduced ? 0 : (t * 3) % 1);
    if (caught) {
      for (let i = 0; i < 3; i++)
        group(-51 + i * 36, -133, 1, (i - 1) * 0.48, 1, () => {
          path('M-4 0L-8 -27L8 -32L4 0Z', '#fff37d', 3, '#c44a13');
        });
    }
  });
  if (!reduced && end > 170 && end < 415) {
    for (let j = 0; j < 5; j++)
      rr(x + 115 + j * 36, y + 68 + 24 * j, 148 - 19 * j, 5, 3, lx(x + 116, 132, '#8dfeffdf', '#4cb2ff00'));
  }
  const bx = 520 - 66 * fake - 145 * at(end, 0, 175) - dash * 643,
    by = 516 + idle * 3 - 60 * at(end, 0, 165);
  const r = 0.91 + 0.25 * f.gain + 0.025 * effort * Math.cos(armT);
  sack8(bx, by, r, f.gain, t);
  if (ending && end > 35) hand8(bx - 64, by + 18, 0.21, false, false);
}
function lookout8(f) {
  const { t, warning, watching, caught, toWatch, after, ending, end } = f;
  const alert = warning || watching || caught;
  const b = reduced ? 0 : Math.sin(t * 5),
    recoil = reduced ? 0 : Math.sin(P * s(toWatch, -430, -230));
  const flash = !reduced && caught ? Math.sin(P * s(end, 0, 210)) : 0;
  const q = after >= 0 && after < 420 && !caught;
  const turn = caught
    ? 1
    : reduced
      ? watching
        ? 1
        : warning
          ? 0.32
          : 0
      : at(toWatch, -234, -9) * (1 - at(after, -83, 125));
  const lean = warning ? 0.13 * recoil : watching ? -0.06 * turn : 0;
  const lift = at(f.warnMs, 0, 95) * (1 - at(after, 0, 183));
  const x = 1336 - 38 * turn - 20 * flash,
    y = 353 + 5 * b - 18 * lift - 18 * recoil - 28 * flash;
  const bob = !reduced ? Math.sin(P * s(toWatch, -241, 21)) : 0;
  el(1334, 604, 180, 26, '#12072488');
  halo(x, y, 356, 337, alert ? '#ff7111' : '#794db4', alert ? 0.57 : 0.26);
  group(x, y, 1.16, 0, 1, () => {
    const body = at(turn, 0.31, 0.96);
    // 披风与躯干落后于头部，背向时徽记和眼睛不可见。
    group(7 - 6 * body, 0, 1, -0.035 * body, 1, () => {
      group(55, 89, 1, -0.24 - 0.52 * turn + b * 0.07, 1, () => {
        path(
          'M-14 -23Q36 3 83 -26L61 6 80 14Q39 40 -10 14Z',
          ly(-31, 55, '#ff893a', '#d72420', '#590e28'),
          4,
          '#62112b',
        );
      });
      coat8(true, body, t, b, -lean);
      limb8(-65, 110, -91 - 37 * turn, 138 - 29 * turn - 37 * flash, -1, true, caught);
      limb8(69, 104, 94 + 13 * turn, 138 - 20 * turn - 19 * flash, 1, true, false);
    });
    group(-8 * turn, -19 * bob, 1, lean - 0.08 * bob - 0.11 * turn + (q ? 0.095 : 0), 1, () => {
      helmet8(true, turn, f);
    });
    if (warning || caught || q || watching) {
      const a = q ? '?' : caught ? '!!' : watching ? '?' : '!';
      const jump = reduced ? 0 : Math.sin(t * 21) * 4;
      const pop = warning ? bo(s(f.warnMs + 22, 0, 98)) : q ? 1 - at(after, 203, 420) : 1;
      group(-43, -162 + jump, pop, -0.17, 1, () => {
        halo(0, 0, 90, 85, caught ? '#ff1b0e' : '#ffa710', 0.9);
        label(a, 0, 0, caught ? 90 : 101, '#8f330b', '#331341', 1000, 13);
        label(
          a,
          0,
          -5,
          caught ? 90 : 101,
          caught ? '#ff5540' : watching || q ? '#fffac2' : '#ffdc2d',
          '#fff7b6',
          1000,
          4,
        );
      });
    }
  });
  if (!reduced && Math.abs(toWatch + 112) < 100) {
    for (let j = 0; j < 3; j++)
      group(x + 176, y - 44 + j * 32, 1, -0.1, 1, () => {
        rr(-30, 0, 75 - j * 14, 5, 3, lx(-30, 75, '#fff7c6', '#ff971300'));
      });
  }
}
function radar8(f) {
  const { watching, caught, warning, t } = f;
  if (!watching && !caught && !warning) return;

  const tone = warning ? '#ffa718' : '#ff3535';
  if (!reduced) rr(0, 0, W, H, 0, ly(0, H, tone + '37', tone + '00', tone + '00', tone + '3c'));
  if (warning) return;
  const a = f.toWatch;
  group(1204, 344, 1, reduced ? 0 : 0.068 * Math.sin(a * 0.013), reduced ? 0.48 : at(a, -22, 55), () => {
    path('M0 -17 L-1220 -235V230 L0 17Z', lx(-1160, 1150, tone + '00', tone + '32', tone + '4b'));
    path('M0 -17 L-1220 -235 M0 17L-1230 230', null, 2, lx(-1190, 1170, tone + '00', '#ff6b46a1'));
    if (!reduced) {
      const x = -1040 * at(a, 0, 235),
        ht = 22 - x * 0.19;
      rr(x, -ht, 45, ht * 2, 18, lx(x, 45, '#ffce86c4', '#ff381600'));
    }
  });
}
function timer8(ms, f) {
  const fraction = 1 - s(ms, 0, holdClock8.duration);
  const hot = f.warning || f.watching;
  const color = hot ? '#ff4748' : ms > 2770 ? '#ffb830' : '#37f4d7';
  const fill = Math.max(0.1, 648 * fraction);
  group(836, 683, 1, 0, 1, () => {
    rr(-358, -17, 667, 34, 17, '#061432', 3, '#9bbdda');
    if (fill > 1) {
      rr(-349, -10, fill, 20, 10, ly(-10, 20, '#fff7d8', color, hot ? '#e40d43' : ms > 2770 ? '#e87906' : '#0ebba5'));
      halo(-349 + fill, 0, 37, 36, color, 0.62);
      spark(-349 + fill, 0, 21);
    }
    el(-353, 0, 32, 32, '#122143', 4, '#ffc751');
    el(-353, 0, 25, 25, '#fffbdd', 3, '#b05c14');
    rr(-361, -39, 16, 8, 3, '#ffc543', 1, '#88532c');
    group(-353, 0, 1, T * (1 - fraction), 1, () => rr(-3, -19, 6, 20, 3, '#c05823'));
    el(-353, 0, 5, 5, '#843014');
    label((Math.ceil((3500 - ms) / 100) / 10).toFixed(1) + 's', 370, 0, 40, hot ? '#ffc7a3' : '#fffaf1', '#07112a');
  });
}
function hoard8(f) {
  const { t, working, ending, caught, end } = f;
  group(836, 483, 1.14, 0, 1, () => {
    halo(0,89,173,42,'#131431',.79);
    halo(0,-37,229,166,'#ff9c12',working ? .48 : .28);
    boxArt5(1,true,picks.vault?3:picks.tier, reduced ? 0 : .5+.5*Math.sin(t*6));
  });
  if (reduced) return;
  if (!working) return;
  // 从宝箱到钱袋，紧接着从袋口飞进收益栏。
  for(let j=0;j<(f.manual?6:3);j++){
    const gap=f.manual?69:138;
    const age=(f.run-j*gap+414)%414;
    if(f.run<age || age<0)continue;
    const u=age/414;
    const x=836-u*316+Math.cos(6.93*j)*(42-28*u);
    const y=412+21*u-(112+45*Math.sin(j*4.7))*Math.sin(P*u);
    lootCoin(x,y,44+9*Math.sin(P*u),u,j,at(u,0,.085)*(1-at(u,.91,1)));
  }
}
let stageFloor8;
function backdrop8(zoom) {
  group(836, 470, 1.04 + zoom, 0, 1, () => c.drawImage(scenery, -836, -470, W, H));
  rr(0, 0, W, H, 0, ly(0, H, '#040c2bc7', '#13183a66', '#261d3b29', '#0d123ae6', '#040821'));
  halo(865, 439, 670, 401, '#29165c', 0.54);
}
function drawHold8(h, elapsedMs, end, zoom) {
  const waiting=!h.board.firstAt, ms=Math.max(0,elapsedMs);
  const z = h.board,
    auto = !z.touched,
    t = ms / 1000,
    ts = waiting ? h.intro * .44 : t + end / 1000;
  const warning = !waiting && ms >= z.warn && ms < z.look && !h.done,
    watching = ms >= z.look && ms < z.safe && !h.done;
  const working = !h.done && !waiting && (auto ? ms < z.look - 110 || ms >= z.safe : z.pressed !== null);
  const beginFake = auto ? z.look - 110 : Math.max(h.release, z.warn);
  const relax = z.safe;
  const pull = 1 - at(ms, relax, relax + 138);
  const tuck = auto || (h.release >= 0 && h.release < z.safe) ? at(ms, beginFake, beginFake + 110) * pull : 0;
  const dummy = !waiting && !working && !h.done && ms >= z.warn && ms < z.safe + 110;
  const fakeMs = ms - beginFake;
  const gain = h.done ? z.total : value8(z, ms);
  const f = {
    t: ts,
    working,
    dummy,
    warning,
    watching,
    caught: h.caught,
    escape: z.escape,
    toWatch: waiting ? -1500 : ms - z.look,
    after: ms - z.safe,
    warnMs: ms - z.warn,
    ending: h.done,
    end,
    fakeMs,
    tuck,
    pose: h.pose,
    blink: fakeMs > 120 && fakeMs < 185,
    manual: !auto,
    gain: gain / limit8(z),
    run: working ? (auto ? (ms >= z.safe ? ms - z.safe : ms) : ms - z.pressed) : 0,
  };
  // 保留守卫和角色本身的动作，背景保持静止。
  if (zoom > 0) backdrop8(zoom);
  else {
    if (!stageFloor8) stageFloor8 = paint(canvas(), () => backdrop8(0));
    c.drawImage(stageFloor8, 0, 0);
  }
  if (!reduced) glints(839, 433, 766, 270, ts, 18);
  radar8(f);
  hoard8(f);
  blueActor8(f);
  lookout8(f);
  if (waiting) readyHint8();
  else if (!h.done) {
    timer8(ms,f);
    if(auto) label('小蓝代偷中',1348,837,33,'#b2e5ff','#081231',900,5);
  }
  holdSpoils(h,f,elapsedMs,end,gain);
}
function openRaid() {
  const session = state.raidSession;
  if (!session) return;
  clearTimeout(delayed);
  picks = session.board;
  if (!picks.kind) {
    picks.kind = 'box';
    picks.owner = 0;
    picks.idle = (picks.unit || 15) * 16;
  }
  picks.started = true;
  save();
  refresh();
  if (picks.kind === 'hold') beginHold8();
  else raidView();
}
let sneak = null;
const chests5 = [
  [329, 390], [836, 390], [1343, 390],
  [563, 680], [1109, 680],
];
// 共用一套箱体和锁牌，箱盖围绕后铰链转动。箱底和接触阴影留在原处。
const treasureAtlas = new Image();
treasureAtlas.src = '{{asset:lucky/treasure.webp}}';
const finishes = new Map();
function woodFinish(tier) {
  if (tier === 0) return treasureAtlas;
  if (finishes.has(tier)) return finishes.get(tier);
  const sheet = canvas(treasureAtlas.width, treasureAtlas.height);
  const g = sheet.getContext('2d');
  g.drawImage(treasureAtlas, 0, 0);
  // 木纹沿用同一明暗关系，档位只影响红漆，不染金币、金边和锁扣。
  const pixels = g.getImageData(0,0,sheet.width,sheet.height), buf = pixels.data;
  const [r,g1,b] = [[0,0,0],[.05,.47,1],[1,.32,-.06],[.52,.15,1]][tier];
  for (let i=0; i<buf.length; i+=4) {
    if (!buf[i+3]) continue;
    const red=buf[i], green=buf[i+1], blue=buf[i+2];
    const sat=red-blue;
    if(sat < 9 || red <= green) continue;
    const k = at((red-green)/sat,.49,.73)*at(sat,9,36);
    if(!k) continue;
    buf[i] += ((blue+sat*r)-red)*k;
    buf[i+1] += ((blue+sat*g1)-green)*k;
    buf[i+2] += sat*b*k;
  }
  g.putImageData(pixels,0,0);
  finishes.set(tier,sheet);
  return sheet;
}
function boxArt5(f, coins=false, tier=0, shine=0) {
  const sheet=woodFinish(tier);
  const part=(mid,start,end,top,bottom)=>{
    if(bottom-top>.01)c.drawImage(sheet,mid-280,start,560,end-start,-140,top,280,bottom-top);
  };
  // 关箱、掀盖、开箱三种视角的锁扣和底座共用一条基线。
  if(f<=0){
    part(316,136,548,-106,100);
    if(shine>0) spark(-86,-80,shine*15);
    return;
  }
  const hinge=-39;
  part(coins ? 931:316,917,1195,hinge,100);
  if(f<1){
    const lip=5-44*s(f,0,.32);
    const roof=-106-58*f;
    if(f<.32){
      part(316,136,377,roof,lip);
    }else{
      const sweep=s(f,.32,1);
      const crown=hinge-90*sweep;
      const mid=at(sweep,.18,.73);
      part(931,94,248,roof,crown);
      part(931,248,310,crown,hinge+.5);
      group(0,0,1,0,mid,()=>part(316,650,919,roof,hinge+.5));
    }
    // 搭扣固定于下半箱，起盖时不随上盖漂移。
    if(f<.32)c.drawImage(sheet,251,358,130,124,-32.5,5,65,62);
  } else part(316,650,919,-164,hinge+.5);
  if(coins){
    const reveal=at(f,.32,.85);
    group(0,0,1,0,reveal,()=>{
      part(931,886,1029,-54.5,17);
      halo(0,-34,128,63,'#ffb628',.22);
      if(shine>0)spark(42,-47,13*shine);
    });
  }
}
// 空箱只透出空的绒面内衬。开盖带起浅色尘团，散去后留下一点暗部。
function emptyChest(phase,age) {
  if (phase<.5) return;
  group(0,-16,1,0,at(phase,.5,1),()=>{
    el(0,7,79,6,'#0a0e223b');
    el(0,6,58,4,'#080d242e');
  });
  if(reduced || age<.16 || age>=.82) return;
  const u=s(age,.16,.82);
  for (let i=0;i<3;i++) {
    const side=[-1,1,.18][i];
    const q=s(u,.085*i,.88+.06*i), p=out(q);
    const a=at(q,0,.16)*(1-at(q,.26,1));
    if(!a)continue;
    const x=side*(13+53*p), y=-10-([58,49,83][i])*p-16*q;
    group(x,y,(.42+.70*p)*(i===2 ? .69 : 1),side*(-.16+.4*q),a,()=>{
      const shade=ly(-21,36,'#f0f3ffdb','#d1dceec6','#b9c5da7c');
      path('M-19 10C-33 8 -30 -9 -17 -9C-13 -26 11 -21 12 -8C30 -11 32 10 17 11Z',shade);
      path('M-15 -10 Q-9 -21 2 -15',null,2,'#ffffffc2');
    });
  }
  for (let j=0;j<7;j++){
    const q=s(u,.03*(j%4),.81+.06*(j%4)), k=1-at(q,.25,1);
    const dx=(j%2?1:-1)*(12+((j*31)%84)*out(q));
    const dy=-15-(54+(j*19)%64)*q+31*q*q;
    if(q>0 && k>0) el(dx,dy,(2+j%3)*k,(2+j%3)*k,'#dce7efb8');
  }
}
function raidView(n = -1) {
  if (n >= 0) {
    if (!sneak) return;
    const hit = n !== picks.guard && n !== picks.empty;
    sneak.active = n;
    sneak.at = sneak.time;
    sneak.gain = hit ? picks.gain : 0;
    if (sneak.gain) chestBurst(n, sneak.time, sneak.gain);
    return;
  }
  beginRaidStage('raid');
  const serial = runId;
  sneak = { time: reduced || picks.opened.length ? 1 : 0, active: -1, at: -10, gain: 0, last: 0, exit: null };
  Promise.all([boot,artReady]).then(() => {
    if (serial !== runId) return;
    bakeScene();
    function raidFrame(now) {
      if (serial !== runId || mode !== 'raid') return;
      let z = sneak;
      if (z.last) z.time += Math.min(0.085, (now - z.last) / 1000);
      z.last = now;
      clockTime = now / 1000;
      const t=z.time;
      // 固定开箱顺序的演示独立于随机试玩和正式存档。
      if(picks.showcase && !picks.done && t>=1.06+picks.opened.length*.92)
        revealChest(picks,[3,4,1][picks.opened.length]);
      const d=t-z.at, j=z.active;
      const perfect=perfectBoxes(picks);
      const resultAt=chestResultTime(z);
      if (picks.done && d >= resultAt+rest8()/1000 && z.exit === null) z.exit = t;
      if (z.exit !== null && fadeRaid8(t*1000,z.exit*1000)) return;
      raidStage(t, zoom => {
        const guard = picks.guard === j;
        group(836, 470, 1.03 + zoom, 0, 1, () => {
          c.translate(-836, -470);
          c.drawImage(scenery, 0, 0, W, H);
          rr(0, 0, W, H, 0, ly(0, H, '#001339bf', '#16235d97', '#151c5599', '#0d113caa'));
          // 警示只在守卫和馆主头像上显示。
        });
        if (!reduced) glints(836,416,765,312,t,8);
        for (let i = 0; i < 5; i++) {
          const [x, y] = chests5[i], opened = picks.opened.includes(i);
          const age = i===j && !reduced ? d : 6;
          const empty = i===picks.empty, alarm = i===picks.guard;
          const n = opened ? at(age,.04,.265) : 0;
          const scale=(i>2 ? 1.075:1) * (reduced?1:bo(s(t,.31+i*.045,.61+i*.045)));
          const punch = opened ? .035*Math.sin(P*s(age,0,.09))-.035*Math.sin(P*s(age,.09,.27)) : 0;
          const twinkle = reduced ? 0 : Math.pow(Math.max(0,Math.cos(2.35*t - 1.26*i)),10);
          const warm=perfect ? (reduced ? 1 : at(d,.17,.34)*(1-at(d,1,1.38))) : 0;
          const lift=perfect && opened && !reduced ? .048*Math.sin(P*s(d,.20,.53)) : 0;
          group(x,y,scale*(1+lift),0,opened?1:1-.63*warm,()=>{
            if(opened)treasureHalo(warm);
            halo(0,91,177,39,'#0c0c2b',.74);
            el(0,92,114,12,'#11081e45');
            if(!opened)halo(0,-3,168,128,'#ffac31',.16);
            group(0,94,1,0,1,()=>{
              c.scale(1+punch,1-punch);
              c.translate(0,-94);
              boxArt5(n,!empty && !alarm,picks.vault?3:picks.tier,twinkle);
              if(warm && opened && !reduced) {
                spark(-109,-15,29*warm);
                spark(102,14,24*warm);
              }
            });
            if (opened && alarm) {
              const peek=at(age,.09,.27)*(1-at(age,.50,.84));
              group(0,-36-32*peek,.89*bo(s(age,.09,.28)),0,peek,()=>{
                halo(0,0,128,117,'#ff423b',.68);
                jet(0,0,1,-.14,1);
                label('!',94,-45,78,'#ffda46','#bc2320',1000,8);
              });
            } else if(opened && empty) {
              emptyChest(n,age);
            }
          });
        }
        if(!picks.done) chestPrompt(t);
        boxSpoils(t, d, guard, resultAt);
      });
      requestAnimationFrame(raidFrame);
    }
    requestAnimationFrame(raidFrame);
  });
}
function raidTap(x, y) {
  if (!sneak || sneak.exit !== null) return;
  const t = sneak.time;
  if (picks.done && t - sneak.at > chestResultTime(sneak) + .52) {
    sneak.exit = t;
    return;
  }
  if (t < 0.49 || picks.done || t - sneak.at < 0.51) return;
  if(picks.showcase) return;
  const n = chests5.findIndex(([cx, cy]) => Math.abs(cx - x) <= 195 && Math.abs(cy - y) <= 153);
  if (n >= 0) handle('lcPick' + n);
}
