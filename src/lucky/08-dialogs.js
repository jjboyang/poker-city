const pill = (a, t, hot = false, disabled = false) => btn(a, t, 'lcPill arenaButton' + (hot ? ' hot' : ''), disabled);
const prop = (i) =>
  '<i class="lcProp" style="background-position:' + (i % 3) * 50 + '% ' + Math.floor(i / 3) * 50 + '%"></i>';
function box(m, title, html, cl = '') {
  show(m);
  pane.innerHTML =
    '<section class="lcBox ' +
    cl +
    '" role="dialog" aria-label="' +
    title +
    '">' +
    btn('lcClose', '×', 'lcX', false, 'aria-label="关闭"') +
    '<h2>' +
    title +
    '</h2>' +
    html +
    '</section>';
}
let sampleTier = 2;
function bonusLab() {
  const tabs = names
    .map((name, i) => btn('lcTier' + i, tierPic(i, 45) + name, 'tier7 ' + (sampleTier === i ? 'on' : '')))
    .join('');
  const list = [...adventures, '建筑加速', '普通偷袭', '随机奇遇', '金币三连'];
  const icons = [...emblems, 3, 2, 4, 0];
  const sub = [
    '挑战次数 +1',
    '金币 +' + [30, 60, 100][sampleTier],
    '营业翻倍',
    '施工中',
    '三选一',
    '回馆接待',
    '二选一',
    '金库有守卫',
    '加速卡 ' + cardGifts[sampleTier] + ' 张',
    '最高 ' + [60, 120, 200][sampleTier] + ' 金',
    '按档位抽取',
    '+' + [45, 90, 150][sampleTier] + ' 金',
  ];
  box(
    'bonusLab',
    '分档与奇遇',
    '<div class="lcFlex">' +
      tabs +
      '</div><div class="lcGrid">' +
      list.map((n, i) => btn('lcShow' + i, pic(icons[i]) + n + '<span>' + sub[i] + '</span>', 'lcTile')).join('') +
      '</div><div class="lcFlex">' +
      pill('lcLab', '返回底牌试玩') +
      '</div>',
    'lcLabBox bonus7',
  );
}

function simProgress() {
  return names[demo?.tier || 0] + '　' + (demo?.pts || 0) + ' / ' + (demo?.goal || 2);
}
function timerLab() {
  box('timerLab', '到期试玩',
    '<div class="lcGrid">' + names.map((name,i) =>
      btn('lcTimer'+i, tierPic(i,78) + name + '<span>' + (i ? '2/3' : '1/2') + '　·　剩 5 秒</span>', 'lcTile')
    ).join('') + '</div><div class="lcSub">选择档位，观察倒计时归零后的进度变化</div>' +
    '<div class="lcFlex">' + pill('lcLab','返回试玩') + '</div>', 'lcLabBox clockLab');
}
function lab() {
  if (demo) expire(Date.now(), demo);
  box(
    'lab',
    '幸运底牌试玩',
    trialControls() + rankDemos() + '<div class="lcGrid">' +
      cases
        .map(([name, desc, id], i) => btn('lcCase' + i, pic(id) + name + '<span>' + desc + '</span>', 'lcTile'))
        .join('') +
      '</div><div class="lcFlex">' +
      pill('lcIntro', '激活回放', true) +
      pill('lcAttackLab', '建筑攻击') +
      pill('lcRaidLab', '偷袭对比', true) +
      pill('lcTryAll', '分档与奇遇') +
      pill('lcSimWin', '模拟胜局') +
      pill('lcSimLose', '模拟败局') +
      pill('lcTimeLab', '到期试玩', true) +
      pill('lcSimReset', '重置试玩') +
      pill('lcRules', '玩法规则') +
      '</div><div class="lcSub">模拟进度　<span id="lcSimStage">' + simProgress() +
      '</span>　·　试玩独立结算，回馆后恢复正式进度</div>',
    'lcLabBox motionLab',
  );
}
function rules() {
  box(
    'rules',
    '幸运底牌',
    '<div class="lcGrid">' +
      names
        .map(
          (n, i) =>
            '<div class="lcTile">' +
            tierPic(i, 64) +
            n +
            '<span>保底 ' +
            floors[i] +
            '　对子 ' +
            pairs[i] +
            '<br>金币三连 ' +
            floors[i] * 3 +
            '<br>偷袭最高 ' +
            [60, 120, 200][i] +
            ' 金<br>加速卡 ' +
            cardGifts[i] +
            ' 张</span></div>',
        )
        .join('') +
      '</div><div style="text-align:left;line-height:1.64;font-size:26px;color:#e5f4ff">青铜 2 局，白银、黄金各 3 局。满进度自动领奖。<br>每档 2 小时。领奖后升一档并重新计时，黄金只续时。<br>到期回到青铜 0/2，本轮败局和助攻保底清零。全胜基础金币 +20%。<br>问号触发奇遇，挑战次数仅在奇遇中获得。每张抵 5 秒，不足 5 秒按 1 张。<br>金锤每次发 1 把。金锤、蓝盾各限 3，超出按本档散牌折金。<br>本轮 0 / 1 / 2 / 3 败，助攻率 10% / 20% / 35% / 60%。<br>连续两次未助攻，下次可补必出手。首抽三连不计。<br>每胜先攻一次，金锤使赏金变为 3 倍。眼罩三连立即偷袭。</div><div class="lcFlex" style="margin-top:22px">' +
      pill('lcLab', '返回试玩', true) +
      '</div>',
  );
}
function details() {
  const z = lastScore?.result;
  if (!z) return;
  const row = (name, value) => '<div class="lcBillRow"><span>' + name + '</span><strong>' + value + '</strong></div>';
  const kind = ['散牌', '对子', '三连'];
  const status =
    z.position < 0
      ? z.kind === 2
        ? '首抽三连'
        : '未触发'
      : (z.guarantee ? '保底助攻' : '助攻命中') + ' · ' + kind[z.kind - 1] + ' → ' + kind[z.kind];
  let str =
    row('本轮 ' + z.loss + ' 败 · ' + (z.won ? '胜利池' : '失败池'), status) +
    row(
      '小蓝 Lv.' + z.lv + ' · 未触发次数 ' + z.missBefore + ' → ' + z.missAfter,
      z.kind === 2 && !z.help ? '免判定' : z.guarantee ? '必触发' : '助攻率 ' + Math.round(z.rate * 100) + '%',
    ) +
    row(kind[z.kind] + '基础金币', '+' + z.base);
  if (z.bonus) str += row('全胜加成', '+' + z.bonus);
  if (z.agentCoins) str += row('小蓝额外金币', '+' + z.agentCoins);
  if (z.item === 2)
    str += row('眼罩三连', lastScore.raidResult ? '偷袭另得 ' + lastScore.raidResult.total + ' 金币' : '立即进入偷袭');
  if (lastScore.raidResult?.kind === 'hold')
    str += row(
      (lastScore.raidResult.auto ? '自动偷取' : '长按 ' + (lastScore.raidResult.held ?? lastScore.raidResult.seconds).toFixed(2) + ' 秒') + ' · 累计 ' + lastScore.raidResult.gross + ' 金',
      lastScore.raidResult.note,
    );
  else if (z.item === 3) str += row('加速卡 · 每张 5 秒', z.qty + ' 张');
  else if (z.item === 4)
    str += row(
      lastScore.eventName || '幸运奇遇',
      lastScore.raidResult ? '金库另得 ' + lastScore.raidResult.total + ' 金币' : lastScore.eventText || '触发奇遇',
    );
  else if (z.item === 6 || z.item === 1) {
    const unit = z.item === 6 ? ' 把' : ' 个';
    str += row(itemsName[z.item] + '应得 ' + z.qty + unit, '实际入库 ' + z.credited + unit);
  }
  if (z.converted)
    str += row(
      itemsName[z.item] + '溢出 ' + z.overflow + (z.item === 6 ? ' 把' : ' 个'),
      '折金 +' + z.converted + '（已计入）',
    );
  str += row('底牌金币', '+' + z.coins);
  box(
    'detail',
    names[z.tier] + '底牌 · 奖励明细',
    str +
      '<div class="lcFlex" style="margin-top:28px">' +
      pill('lcReplay', '回放') +
      pill('lcClose', '返回结算', true) +
      '</div>',
    'lcBill',
  );
}
function bag(msg = '') {
  const z = state;
  const inventory = [
    [0, '金币', num(z.coins)],
    [6, '金锤', z.hammers + ' / ' + LIMIT],
    [1, '蓝盾', z.shield + ' / ' + LIMIT],
    [5, '小蓝', 'Lv.' + level()],
    [3, '加速卡', z.cards + ' 张'],
    [7, '挑战次数', z.ticket],
  ];
  const toggles =
    pill('lcAuto', '自动攻击 ' + (z.autoHit ? '开' : '关'), z.autoHit) +
    pill(
      'lcGold',
      level() < 5 ? 'Lv.5 自动金锤' : z.autoGold ? '自动金锤 ≥' + z.autoGold : '自动金锤 关',
      !!z.autoGold,
      level() < 5,
    );
  box(
    'bag',
    previewing ? '试玩奖励' : '我的奖励',
    '<div class="lcGrid">' +
      inventory.map(([id, n, count]) => '<div class="lcTile">' + pic(id) + n + '　' + count + '</div>').join('') +
      '</div><div class="lcFlex">' +
      toggles +
      pill('lcGuard', '模拟守馆', false, !z.shield) +
      pill('lcShop', '牌馆升级', true) +
      (z.ticket ? pill('lcTicket', '挑战一次') : '') +
      '</div><div class="lcSub">' +
      (msg || '金锤使攻击赏金变为 3 倍，遇盾不消耗。蓝盾可挡一次来袭。') +
      '</div>',
  );
}
// 每个胜局只有一条待处理攻击。动画只读落锤快照，回放不写账。
// 攻击层独立于偷袭室内场景。城市沿用主界面图集的上半幅，不重复嵌入。
