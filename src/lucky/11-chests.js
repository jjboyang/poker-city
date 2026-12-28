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
  [330, 339],
  [836, 299],
  [1342, 339],
  [567, 664],
  [1105, 664],
];
function boxArt5(f) {
  c.save();
  c.lineJoin = 'round';
  const style = picks?.vault ? 3 : picks?.tier || 0;
  const gold = ly(
    -100,
    173,
    ...[
      ['#ffe8b4', '#e6904e', '#a64419', '#ffbd7b'],
      ['#ffffff', '#bde9ff', '#6272aa', '#e3faff'],
      ['#fffdac', '#ffc93e', '#db6408', '#ffb822'],
      ['#ffffcd', '#ffda16', '#bc5400', '#fff988'],
    ][style],
  );
  const wood = ly(
    -60,
    158,
    ...[
      ['#ff9751', '#b44412', '#71230d'],
      ['#62caff', '#1c63af', '#142653'],
      ['#ffa631', '#ce5512', '#922200'],
      ['#ca84ff', '#742ecb', '#300c6c'],
    ][style],
  );
  el(0, 105, 145, 28, '#21122a77');
  halo(0, 101, 191, 49, '#1c1131', 0.97);
  path('M-126 -24L128 -24L109 82L94 100L-98 100L-110 82Z', wood, 6, '#431527');
  for (let i = 0; i < 3; i++) rr(-105, 15 + i * 25, 210, 6, 3, '#68290f');
  for (let j of [-1, 1]) {
    c.save();
    c.scale(j, 1);
    path('M83 -30L121 -23L106 94L78 94Z', gold, 4, '#8f3c13');
    c.restore();
  }
  rr(-106, 76, 212, 24, 9, ly(76, 24, '#ffeb8f', '#ffae10', '#c56811'), 4, '#8e3208');
  rr(-131, -37, 262, 54, 13, '#602026', 13, '#ffbc30');
  rr(-117, -31, 234, 39, 9, '#30142a', 4, '#9f4821');
  for (let i of [-1, 1]) {
    el(i * 95, 48, 10, 10, gold, 3, '#8c390f');
    el(i * 95 - 2, 45, 4, 4, '#fff5a6');
  }
  group(0, -9 - 63 * f, 1, 0, 1, () => {
    c.scale(1, 1 - 0.37 * f);
    path(
      'M-137 9L-132 -55Q-126 -106 -83 -106H83Q130 -106 134 -55L137 9Z',
      style === 1 || style === 3 ? wood : ly(-108, 115, '#ffcf62', '#ff882c', '#a63107', '#6e1b12'),
      6,
      '#471120',
    );
    for (let i of [-1, 1]) {
      c.save();
      c.scale(i, 1);
      path(
        'M72 7L72 -60Q72 -100 51 -105L91 -105Q110 -97 110 -53L112 7Z',
        ly(-98, 108, '#f7a716', '#fff28e', '#ffb613', '#bf5810'),
        4,
        '#893417',
      );
      c.restore();
    }
    rr(-138, -17, 276, 32, 10, ly(-17, 32, '#fff9ac', '#ffc100', '#d76403'), 4, '#85351d');
    rr(-57, -87, 114, 7, 4, '#fff198aa');
    if (f > 0.15) group(0, 0, 1, 0, at(f, 0.15, 0.7), () => rr(-110, -77, 220, 81, 11, '#3b1629', 7, '#7a390b'));
    if (f < 0.7)
      group(0, 14, 1, 0, 1 - f, () => {
        rr(-41, -40, 82, 78, 18, ly(-39, 77, '#fffcc7', '#ffbe09', '#fa8002'), 6, '#86320b');
        label('♠', 0, 1, 55, '#602039', null);
      });
  });
  c.restore();
}
function raidView(n = -1) {
  if (n >= 0) {
    if (!sneak) return;
    const hit = n !== picks.guard && n !== picks.empty;
    sneak.active = n;
    sneak.at = sneak.time;
    sneak.gain = hit ? picks.gain : 0;
    return;
  }
  show('raid');
  showOwner8(picks.owner, '潜入');
  v.hidden = false;
  mask.style.background = 'transparent';
  mask.style.backdropFilter = 'none';
  const serial = runId;
  sneak = { time: 0, active: -1, at: -10, gain: 0, last: 0, exit: null };
  artReady.then(() => {
    if (serial !== runId) return;
    bakeScene();
    function raidFrame(now) {
      if (serial !== runId || mode !== 'raid') return;
      let z = sneak;
      if (z.last) z.time += Math.min(0.085, (now - z.last) / 1000);
      z.last = now;
      clockTime = now / 1000;
      const t = z.time,
        d = t - z.at,
        j = z.active,
        f = s(t, 0.02, 0.71),
        hit = z.gain > 0;
      if (picks.done && d > 2.55 && z.exit === null) z.exit = t;
      const end = z.exit === null ? 0 : s(t, z.exit, z.exit + 0.39);
      if (end === 1) {
        close();
        return;
      }
      c.clearRect(0, 0, W, H);
      if (f < 0.5) {
        rr(0, 0, W, H, 0, 'rgba(5,12,32,' + 0.76 * out(s(t, 0, 0.2)) + ')');
        group(836, 433, bo(s(t, 0, 0.26)), 0, 1, () => {
          halo(0, 0, 534, 321, '#2dafff', 0.9);
          spiral(0, 0, 412, t, 0.35, '#79ebff');
          c.drawImage(token[2], -202, -202, 404, 404);
          glints(0, 0, 273, 158, t, 18);
        });
      } else if (end < 0.5) {
        const guard = picks.guard === j;
        const shake = guard && d > 0.16 ? 12 * Math.sin(90 * d) * (1 - at(d, 0.18, 0.43)) : 0;
        group(836 + shake, 470, 1.03 + 0.15 * (1 - out(s(t, 0.32, 0.91))), 0, 1, () => {
          c.translate(-836, -470);
          c.drawImage(scenery, 0, 0, W, H);
          rr(0, 0, W, H, 0, ly(0, H, '#001339bf', '#16235d97', '#151c5599', '#0d113caa'));
          if (guard && d < 0.8) rr(0, 0, W, H, 0, 'rgba(204,12,39,' + 0.35 * Math.sin(d * 13) ** 2 + ')');
        });
        glints(836, 412, 800, 340, t, 22);
        if (!picks.done)
          for (let i = 0; i < 3; i++)
            group(778 + i * 58, 149, 0.65, 0, i < 3 - picks.opened.length ? 1 : 0.26, () => {
              el(0, 0, 34, 34, '#a6dcff', 2, '#fff');
              c.drawImage(token[2], -37, -37, 74, 74);
            });
        for (let i = 0; i < 5; i++) {
          let [x, y] = chests5[i],
            opened = picks.opened.includes(i),
            active = i === j,
            age = active ? d : 6;
          const lift = opened ? Math.sin(P * s(age, 0, 0.3)) * 32 : Math.sin(3 * t + 1.1 * i) * 5;
          group(
            x,
            y - lift,
            bo(s(t, 0.34 + i * 0.055, 0.66 + i * 0.055)) * (i > 2 ? 1.1 : 1),
            opened ? 0.08 * Math.sin(s(age, 0, 0.26) * T) : 0,
            1,
            () => {
              if (!opened) {
                halo(0, -13, 252, 173, '#ffba2a', 0.45);
                glints(1, -36, 136, 94, t + 0.2 * i, 7);
              }
              const n = opened ? out(s(age, 0, 0.23)) : 0;
              boxArt5(n);
              if (opened) {
                if (i === picks.guard) {
                  group(0, -62 - 87 * n + 264 * at(age, 0.81, 1.19), 1, 0, 1 - at(age, 0.78, 1.17), () => {
                    halo(0, 0, 204, 151, '#ff423b', 0.8);
                    jet(0, 0, 1.11, -0.14, 1);
                    label('!', 106, -64, 94, '#ffda46', '#bc2320', 1000, 9);
                  });
                } else if (i === picks.empty) {
                  if (!picks.done || d < 0.83) label('空箱', 0, 47, 35, '#e6d6de', '#3d1933', 900, 6);
                } else {
                  halo(0, -46, 149, 100, '#ffbe00', 0.89);
                  for (let q = -2; q <= 2; q++) c.drawImage(token[0], q * 34 - 39, -86 + q * q * 8, 76, 76);
                }
              } else spark(76, -88, 19 + 17 * Math.sin(clockTime * 4 + i));
            },
          );
        }
        if (hit && d < 1) cash5(...chests5[j], z.gain, (d - 0.1) / 0.86, 10);
        const a = at(d, 0.46, 0.95);
        if (!picks.done || d < 0.86) take9(picks.total - Math.round(z.gain * (1 - a)), 71, Math.sin(P * a));
        if (!picks.done) label('选一个钱箱', 836, 877, 38, '#fffbec', '#1a1233');
        if (picks.done && d > 0.83) {
          const k = at(d, 0.83, 1.16);
          rr(0, 0, W, H, 0, 'rgba(6,8,33,' + 0.73 * k + ')');
          fadeOwner9();
          moneyText(picks.total, 836, 498, bo(k), guard ? '惊动守卫 · 实得' : '从' + users8[picks.owner][0] + '处偷得');
        }
      }
      rollIn(f);
      rollIn(end);
      requestAnimationFrame(raidFrame);
    }
    requestAnimationFrame(raidFrame);
  });
}
function raidTap(x, y) {
  if (!sneak || sneak.exit !== null) return;
  const t = sneak.time;
  if (picks.done && t - sneak.at > 0.56) {
    sneak.exit = t;
    return;
  }
  if (t < 0.49 || picks.done || t - sneak.at < 0.51) return;
  const n = chests5.findIndex(([cx, cy]) => Math.abs(cx - x) <= 195 && Math.abs(cy - y) <= 153);
  if (n >= 0) handle('lcPick' + n);
}
