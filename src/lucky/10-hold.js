function beginHold8() {
  show('holding');
  v.hidden = false;
  showOwner8(picks.owner, '潜入');
  mask.style.background = 'transparent';
  mask.style.backdropFilter = 'none';
  mask.style.touchAction = 'none';
  const serial = runId,
    board = picks;
  const h = (hold8 = { id: null, done: false, board, opened: Date.now() });
  const button = document.createElement('button');
  button.id = 'holdButton8';
  button.textContent = '按住偷取';
  button.disabled = true;
  button.oncontextmenu = (e) => e.preventDefault();
  mask.appendChild(button);
  function press(id) {
    if (!h.ready || h.done || board.firstAt || serial !== runId) return;
    h.id = id;
    board.firstAt = Date.now();
    save();
    button.textContent = '松手逃跑';
    button.classList.add('taking8');
    h.timer = setTimeout(() => stopHold8(), Math.ceil(1000 * Math.min(5, board.wake)));
  }
  button.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary || h.id !== null) return;
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    press(e.pointerId);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    button.addEventListener(name, (e) => {
      if (h.id === e.pointerId && hold8 === h) stopHold8();
    });
  button.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      press('key');
    }
  });
  button.addEventListener('keyup', (e) => {
    if (h.id === 'key' && (e.key === ' ' || e.key === 'Enter')) stopHold8();
  });
  artReady.then(() => {
    if (serial !== runId) return;
    bakeScene();
    h.ready = true;
    button.disabled = false;
    if (board.firstAt) stopHold8();
    const render8 = (ts) => {
      if (serial !== runId || hold8 !== h) return;
      clockTime = ts / 1000;
      const t = board.firstAt ? Math.max(0, (Date.now() - board.firstAt) / 1000) : 0;
      if (t >= Math.min(5, board.wake) && !h.done) stopHold8();
      drawHold8(h, h.done ? h.seconds : t, ts / 1000);
      requestAnimationFrame(render8);
    };
    requestAnimationFrame(render8);
  });
}
function stopHold8() {
  const h = hold8,
    z = h?.board;
  if (!h || h.done || !z.firstAt || state.raidSession?.board !== z) return;
  clearTimeout(h.timer);
  const elapsed = Math.max(0, (Date.now() - z.firstAt) / 1000);
  h.done = true;
  h.caught = z.wake <= 5 && elapsed >= z.wake;
  h.seconds = Math.min(z.wake, 5, elapsed);
  h.ended = Date.now();
  const gross = gold8(z, h.seconds);
  z.total = h.caught && !z.escape ? Math.floor(gross * (z.skill === 3 ? 0.7 : 0.5)) : gross;
  z.done = true;
  state.coins += z.total;
  saveRaid8(z, h.caught, gross, h.seconds);
  const button = $('holdButton8');
  if (button) button.hidden = true;
  refresh();
  line();
  h.exit = setTimeout(() => {
    if (hold8 === h) close();
  }, 2900);
}
addEventListener('blur', stopHold8);
addEventListener('pagehide', stopHold8);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopHold8();
});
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
function guard8(t, stage, awake) {
  const pulse = Math.sin(t * (stage ? 5 : 2.5)),
    jitter = stage >= 3 ? Math.sin(30 * t) * (stage === 4 ? 8 : 4) : 0;
  group(1309 + jitter, 459 + 5 * pulse - (awake ? 44 : 0), 1.18, awake ? 0 : 0.07 * pulse - 0.12, 1, () => {
    el(0, 113, 141, 26, '#060c2988');
    halo(0, -2, 231, 211, awake ? '#ff2316' : stage > 1 ? '#ff9c33' : '#8498ff', 0.5);
    rr(-92, 16, 184, 94, 35, ly(16, 94, '#485378', '#141324'), 6, '#0c0d22');
    path('M-74 61 L0 79 73 61 0 106Z', '#ffb316', 3, '#f66519');
    for (let j of [-1, 1]) {
      el(j * 110, 55, 35, 40, ly(20, 79, '#647486', '#111426'), 4, '#151327');
      el(j * 123, -26, 30, 53, ly(-80, 98, '#ffdb55', '#e6620a', '#56250d'), 7, '#1c1422');
    }
    rr(-127, -128, 254, 189, 82, ly(-128, 189, '#8991ae', '#303247', '#121423', '#46516b'), 6, '#101024');
    rr(-113, -95, 226, 134, 60, ly(-96, 140, '#111027', '#050817', '#31212c'), 5, '#ffc05b');
    path('M-59 -124 L0 -157 59 -124 0 -80Z', ly(-157, 76, '#fee490', '#f97f04', '#b9300f'), 4, '#fff9bf');
    for (let j of [-1, 1]) {
      group(j * 49, -27, 1, j < 0 ? 0.1 : -0.1, 1, () => {
        c.shadowBlur = 19;
        c.shadowColor = awake ? '#ff4122' : '#ffb623';
        c.lineCap = 'round';
        if (awake) el(0, 0, 17, 29, '#ff5434', 6, '#ffd995');
        else if (stage === 4 || (stage === 3 && j < 0)) el(0, 0, 22, stage === 4 ? 9 : 6, '#ffcb52');
        else path('M-22 1 Q0 18 22 1', null, 9, '#ffb539');
      });
    }
    path('M-112 45 Q0 79 112 45 L84 73 Q0 105 -93 73Z', ly(45, 37, '#ff5d31', '#ac1418'), 4, '#590a16');
    if (awake || stage >= 2)
      label(
        awake ? '!' : stage === 4 ? '!!' : '?',
        85,
        -172 + 6 * pulse,
        78,
        awake || stage === 4 ? '#ff503c' : '#fff391',
        '#44152a',
        1000,
        9,
      );
    else
      for (let k = 0; k < 3; k++) {
        let f = (t * 0.55 + k / 3) % 1;
        group(99 + 55 * f, -112 - 84 * f, 1 - 0.35 * f, 0.28 * f, 1 - f * 0.78, () =>
          label('Z', 0, 0, 44, '#b5e4ff', '#161842', 900, 5),
        );
      }
  });
}
function drawHold8(h, t, ts) {
  const z = h.board,
    active = z.firstAt && !h.done,
    ending = h.done ? (Date.now() - h.ended) / 1000 : 0;
  const phase = Math.max(0, t - (z.skill === 1 ? 0.5 : 0)),
    stage = Math.min(4, Math.floor(phase));
  const gross = gold8(z, t),
    cap = gold8(z, 5),
    wake = h.caught;
  const col = ['#6ff2ff', '#9bf9d5', '#ffdf6b', '#ffab38', '#ff5639'][stage];
  c.clearRect(0, 0, W, H);
  const shock = wake ? Math.sin(73 * ending) * 19 * Math.exp(-6 * ending) : 0;
  group(836 + shock, 470, 1.04 + 0.03 * Math.sin(ts * 0.32), 0, 1, () => c.drawImage(scenery, -836, -470, W, H));
  rr(0, 0, W, H, 0, ly(0, H, '#080e2ae0', '#12235568', '#07123555', '#0d1238f0', '#050a20'));
  halo(839, 441, 600, 421, '#1b185d', 0.65);
  if (stage > 1 || wake)
    halo(1390, 469, 495, 482, '#ff3721', wake ? 0.8 : 0.12 * stage * (0.68 + 0.29 * Math.sin(ts * stage * 2)));
  if (wake && ending < 0.5) rr(0, 0, W, H, 0, 'rgba(255,70,15,' + 0.45 * (1 - 2 * ending) + ')');
  glints(837, 443, 780, 316, ts, 19);
  // 收益轨迹与牌灵警戒同时推进
  const bop = active ? Math.abs(Math.sin(12 * ts)) : 0;
  el(361, 603, 216, 28, '#05091e77');
  halo(325, 390, 250, 230, '#27a6ff', 0.45);
  group(322 - 151 * at(ending, 0, 0.62), 406 + 11 * Math.sin(ts * 3) - 27 * bop, 1.95, -0.13, 1, () => {
    jet(0, 0, 1, 0.04, active ? 0.7 : 0);
    for (const j of [-1, 1]) {
      el(j * 72, 44 + 7 * bop, 22, 24, ly(20, 50, '#fff', '#8096dc'), 4, '#0d2343');
    }
  });
  sack8(501 - 151 * at(ending, 0, 0.62), 517, 1.05 + (0.16 * t) / 5 + 0.04 * bop, t / 5, ts);
  guard8(ts, stage, wake);
  const status = wake ? '惊醒了！' : ['熟睡中', '呼吸加快', '有动静', '开始晃动', '快醒了！'][stage];
  if (!h.done) {
    rr(1170, 600, 276, 61, 31, '#100f2fc4', 2, col);
    label(status, 1308, 630, 32, wake ? '#ff7144' : col, null);
  }
  group(836, 500, 1.08, 0, 1, () => {
    halo(0, -16, 254, 167, '#ffab36', 0.6);
    boxArt5(0.78 + 0.07 * Math.sin(ts * 4));
    for (let i = -3; i <= 3; i++) c.drawImage(token[0], i * 26 - 34, -84 + 3 * i * i, 68, 68);
  });
  if (active)
    for (let j = 0; j < 12; j++) {
      const u = (t * 1.6 + j / 12) % 1;
      if (t < 0.6 * u) continue;
      const x = 836 - 335 * u + Math.sin(j * 28) * 43,
        y = 439 - 4 * u - (155 + 54 * Math.sin(j * 3.5)) * Math.sin(P * u);
      group(x, y, 0.62 + 0.2 * Math.sin(u * P), u * 6 + j, 1, () => {
        spark(-27, 0, 32);
        c.scale(0.28 + 0.72 * Math.abs(Math.cos(u * 10)), 1);
        c.drawImage(token[0], -42, -42, 84, 84);
      });
    }
  if (!h.done) take9(gross, 179, bop);
  else fadeOwner9();
  if (!h.done) {
    const safe = z.skill === 1 ? 2.5 : 2;
    const pct = phase < 2 ? 0 : [0, 0, 10, 25, 50][stage] + (z.skill === 4 ? 10 : 0);
    label(
      t.toFixed(1) + ' s   ·   ' + (pct ? '本秒惊醒 ' + pct + '%' : '安全期'),
      836,
      638,
      34,
      col,
      '#122041',
      900,
      4,
    );
    rr(383, 681, 906, 30, 15, '#080c27ef', 3, '#f1dcc19c');
    if (t > 0)
      rr(
        388,
        686,
        Math.max(2, (896 * t) / 5),
        20,
        10,
        lx(388, 896, '#4befde', '#66fe97', '#ffd452', '#ff9044', '#ff483a'),
      );
    for (let sec of [safe, safe + 1, safe + 2]) {
      const x = 388 + (896 * sec) / 5;
      rr(x - 2, 681, 4, 30, 2, '#f9ffffbb');
    }
    label('0', 357, 696, 26, '#cbebff');
    label('5s', 1328, 696, 26, '#cbebff');
    if (!active && !h.done)
      label(
        z.script === 1
          ? '演示 · 3.5 秒惊醒'
          : z.script === 2
            ? '演示 · 睡满 5 秒'
            : '前 ' + safe + ' 秒安全　·　惊醒后保留 ' + (z.skill === 3 ? 70 : 50) + '%',
        836,
        905,
        28,
        '#e6edff',
        null,
      );
  } else {
    rr(0, 0, W, H, 0, 'rgba(5,8,26,' + 0.75 * at(ending, 0.18, 0.45) + ')');
    if (ending > 0.21) {
      const k = bo(at(ending, 0.21, 0.52));
      moneyText(z.total, 836, 498, k, wake && !z.escape ? '惊动守卫 · 实得' : '从' + users8[z.owner][0] + '处偷得');
    }
  }
}
