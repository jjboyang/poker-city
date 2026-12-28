const MIN = 60000,
  buildTime = 30 * MIN;
function shopSettle(z, now = Date.now()) {
  if (now < z.shopAt) return;
  const accrue = (to) => {
    const interval = to - z.shopAt,
      extra = Math.max(0, Math.min(to, z.boostEnd) - z.shopAt);
    z.takings += (z.shopLevel * (interval + extra)) / MIN;
    z.shopAt = to;
  };
  if (z.buildEnd && z.buildEnd <= now) {
    accrue(Math.max(z.shopAt, z.buildEnd));
    z.buildEnd = 0;
    z.shopLevel++;
  }
  accrue(now);
}
function accelerate(z, mins) {
  const now = Date.now();
  shopSettle(z, now);
  if (!z.buildEnd) return false;
  z.buildEnd = Math.max(now, z.buildEnd - mins * MIN);
  shopSettle(z, now);
  return true;
}
// 点击和展示都按剩余毫秒向上取整，每张抵 5 秒。
function cost10(z, now) {
  return Math.ceil(Math.max(0, z.buildEnd - now) / SPEED_MS);
}
function workshop(message = '', finished = false) {
  const z = state;
  shopSettle(z);
  if (previewing && z.sampleConstruction) {
    delete z.sampleConstruction;
    z.buildEnd = Date.now() + 1081000;
  }
  save();
  const cost = 10 + 10 * z.shopLevel;
  const wallet = '<div class="stocks10"><b>' + pic(0) + num(z.coins) + '</b><b>' + pic(3) + num(z.cards) + '</b></div>';
  const work = z.buildEnd
    ? btn('lcAllCards', '<span>立即完成</span><b>' + pic(3) + '<strong id="need10"></strong></b>', 'skip10', true)
    : btn(
        'lcConstruct',
        '<span>升级大厅</span><b>' + pic(0) + '<strong>' + num(cost) + '</strong></b>',
        'skip10 build10',
        z.coins < cost,
      );
  const guest = z.visitors ? pill('lcVisit', '接待来客 ' + z.visitors, true) : '';
  const construction =
    '<div class="task10"><div class="stage10">' +
    prop(3) +
    (finished ? '<span>✦</span><span>✦</span><span>✦</span>' : '') +
    '</div><div class="info10"><h3>大厅 Lv.' +
    z.shopLevel +
    (z.buildEnd ? ' <span>→ ' + (z.shopLevel + 1) + '</span>' : '') +
    '</h3><div id="time7"></div><div class="meter10"><i id="progress7"></i></div></div>' +
    work +
    '</div>';
  const cash =
    '<div class="collect10">' +
    pic(0) +
    '<strong id="take10"></strong><span id="cash7"></span>' +
    guest +
    pill('lcCollect', '收取收益') +
    '</div>';
  box(
    'shop',
    previewing ? '试玩牌馆' : '星桥牌馆',
    wallet + construction + '<div id="tips10" role="status">' + message + '</div>' + cash,
    'shop7 shop10' + (finished ? ' finished10' : ''),
  );
  shopTick();
}
function shopTick() {
  const z = state,
    b = z.buildEnd,
    now = Date.now();
  shopSettle(z, now);
  if (b && !z.buildEnd) {
    refresh();
    workshop('升级完成！每分钟赚 ' + z.shopLevel + ' 金', true);
    return;
  }
  const need = cost10(z, now),
    seconds = Math.max(0, Math.ceil((b - now) / 1000));
  const format = (n) => String(n).padStart(2, '0');
  $('time7').textContent = b
    ? '剩余 ' + format(Math.floor(seconds / 60)) + ':' + format(seconds % 60)
    : '施工时间 30:00';
  $('progress7').style.width = (b ? Math.max(0, 100 * (1 - (b - now) / buildTime)) : 100) + '%';
  if (b) {
    const k = $('need10'),
      button = k.closest('button');
    if (k.textContent !== String(need)) {
      if (k.textContent) k.animate([{ transform: 'scale(1.19)' }, { transform: 'scale(1)' }], { duration: 240 });
      k.textContent = need;
      button.disabled = z.cards < need;
      button.setAttribute('aria-label', '消耗 ' + need + ' 张加速卡立即完成');
      $('tips10').textContent = button.disabled ? '还差 ' + (need - z.cards) + ' 张加速卡' : '每张加速 5 秒';
    }
  }
  $('take10').textContent = num(Math.floor(z.takings));
  $('cash7').textContent = z.boostEnd > now ? '双倍营业 ' + fmtTime(z.boostEnd) : z.shopLevel + ' 金 / 分钟';
  pane.querySelector('[data-a="lcCollect"]').disabled = z.takings < 1;
}
function manageShop(a) {
  const z = state,
    now = Date.now(),
    was = z.buildEnd;
  shopSettle(z, now);
  let msg = '',
    finished = !!was && !z.buildEnd;
  if (a === 'lcConstruct' && !z.buildEnd) {
    const cost = 10 + 10 * z.shopLevel;
    if (z.coins < cost) return;
    z.coins -= cost;
    z.buildEnd = now + buildTime;
  } else if (a === 'lcAllCards') {
    const used = cost10(z, now);
    if (!used) {
      if (!finished) return;
      msg = '升级完成！';
    } else {
      if (z.cards < used) {
        shopTick();
        return;
      }
      z.cards -= used;
      z.buildEnd = now;
      shopSettle(z, now);
      finished = true;
      msg = '升级完成！　加速卡 −' + num(used);
    }
  } else if (a === 'lcVisit' && z.visitors) {
    z.album++;
    z.visitors--;
    z.coins += 30;
    msg = '牌友入册　·　见面礼 +30 金';
  } else if (a === 'lcCollect') {
    const sum = Math.floor(z.takings);
    z.takings -= sum;
    z.coins += sum;
    msg = '营业收入 +' + sum + ' 金';
  } else return;
  save();
  refresh();
  workshop(msg, finished);
}
