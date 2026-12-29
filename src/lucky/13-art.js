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
// 共用牌桌已有美术，避免在单文件中再次嵌入立绘和桌面。
boot = Promise.all([
  faces.decode(),
  $('cloth').decode(),
  (async () => {
    const img = new Image();
    img.src = '{{asset:lucky/stage.png}}';
    await img.decode();
    return img;
  })(),
  strikeAtlas.decode(),
  (async () => {
    const image = new Image();
    image.src = '{{asset:lucky/symbols.png}}';
    await image.decode();
    return image;
  })(),
  treasureAtlas.decode(),
]).then(([, , symbols, , raidIcon]) => {
  items = symbols;
  layers(raidIcon);
  addArt();
});
setInterval(() => {
  if (ready && !state.pending && mode === 'shop') shopTick();
}, 1000);
function syncStage() {
  if (!ready) return;
  const now = Date.now();
  if (demo && state !== demo && mode === 'lab') expire(now, demo);
  if (expire(now)) {
    if (mode === 'info') selectInfo(-1);
    if (starScene?.kind === 'collect' && !lastScore?.result) starStop();
    refresh();
    line();
  }
  const sim = $('lcSimStage');
  if (sim && sim.textContent !== simProgress()) sim.textContent = simProgress();
  if (state.pending) return;
  const timer = entry.querySelector('small'), rankTime = $('lcRankTime');
  if ((timer || rankTime) && state.end) {
    const time = fmtTime(state.end);
    if (timer && timer.textContent !== time) timer.textContent = time;
    if (rankTime && rankTime.textContent !== time) rankTime.textContent = time;
  }
  const ct = document.querySelector('#lcLine .clock9');
  if (ct) {
    const time = fmtTime(Number(ct.dataset.end));
    if (ct.textContent !== time) ct.textContent = time;
  }
}
setInterval(syncStage, 250);
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncStage(); });
window.addEventListener('pageshow', syncStage);
window.addEventListener('focus', syncStage);
