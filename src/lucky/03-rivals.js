const users8 = [
  ['凌锋', '流光', 620831, 0],
  ['阿洲', '云海', 183052, 180],
  ['小川', '松风', 308452, 315],
  ['南星', '星河', 592118, 75],
  ['星野', '飞羽', 152709, 234],
  ['山岚', '清风', 806235, 24],
  ['沐辰', '花屿', 971033, 280],
  ['阿洛', '春晓', 349802, 120],
  ['北辰', '金桂', 792537, 202],
  ['江枫', '明月', 572186, 347],
  ['文远', '竹溪', 641593, 260],
  ['橙子', '暖阳', 451907, 53],
  ['阿弦', '琥珀', 310299, 143],
  ['墨羽', '霜华', 167408, 297],
  ['云起', '东风', 273651, 99],
  ['青禾', '雀鸣', 650382, 46],
];
let rival = 0,
  revengeKey = null,
  hold8 = null;
const labKey8 = 'dp-raid-pk-v1';
let pk8 = { kind: 'hold', runs: [], samples: [] },
  tier8 = 0,
  script8 = 0,
  skill8 = -1;
try {
  Object.assign(pk8, JSON.parse(localStorage.getItem(labKey8) || '{}'));
} catch {}
function savePK8() {
  try {
    localStorage.setItem(labKey8, JSON.stringify(pk8));
  } catch {}
}
function storeOpponent() {
  live.rivals[rival] = { hp: live.hp.slice(), ward: live.ward };
}
function setTarget(i) {
  rival = i;
  const u = users8[i];
  nm[3] = u[0];
  titles[1] = u[1] + '牌馆';
}
function start(revenge, i = 0, key = null) {
  if (live.pending || live.raidSession || live.encounter) {
    setTarget(live.activeRival || 0);
    return;
  }
  clearTimeout(delayed);
  lastScore = null;
  rev = revenge;
  state = live;
  previewing = false;
  expire();
  revengeKey = key;
  const prev = live.activeRival || 0;
  live.rivals[prev] = { hp: live.hp.slice(), ward: live.ward };
  setTarget(i);
  live.activeRival = i;
  const old = live.rivals[i] || { hp: [3, 3, 3], ward: 0 };
  live.hp = old.hp.slice();
  live.ward = old.ward;
  save();
}
function avatar8(i) {
  const u = users8[i];
  return '<span class="icon8" style="--hue:' + u[3] + 'deg">' + face([3, 2, 0, 1][i % 4]) + '</span>';
}
function identity8(i) {
  const u = users8[i];
  return avatar8(i) + '<span class="name8">' + u[0] + '<small>ID ' + u[2] + '</small></span>';
}
function cleanup8() {
  spoils=null;
  $('owner8')?.remove();
  $('holdButton8')?.remove();
  activeDelegate8?.remove();
  v.style.opacity = '';
  if (hold8) {
    clearTimeout(hold8.waitTimer);
    clearTimeout(hold8.timer);
    clearTimeout(hold8.finish);
    cancelAnimationFrame(hold8.frame);
    for(const name of ['keydown','keyup']) window.removeEventListener(name,hold8.key,true);
    mask.style.touchAction = '';
    hold8 = null;
  }
}
const skillNames8 = ['妙手', '隐匿', '逃脱', '藏金', '警觉'];
const skillTips8 = [
  '每秒多取 10%',
  '回头预警延长 0.5 秒',
  '被发现时 30% 全额带走',
  '被发现保留 70%',
  '回头预警缩短 0.1 秒',
];
function runTheft10(kind) {
  const hold = kind === 'hold';
  close();
  preview('lose', {
    quick: true,
    tier: tier8,
    key: 2,
    ab: { kind, script: hold ? script8 : 0, skill: hold ? skill8 : -1 },
  });
}
function comparison8() {
  const tabs = names
    .map((n, i) => btn('lcPkTier' + i, tierPic(i, 38) + n, 'tier7 ' + (tier8 === i ? 'on' : '')))
    .join('');
  const max = [60, 120, 200][tier8];
  const panels = ['box', 'hold']
    .map((kind, j) => {
      const runs = pk8.runs.filter((x) => x.tier === tier8 && x.kind === kind && (kind === 'box' || x.version === 'freeze'));
      const avg = (k) => (runs.length ? (runs.reduce((a, x) => a + x[k], 0) / runs.length).toFixed(1) : '—');
      const active = pk8.kind === kind;
      return (
        '<section class="method8">' +
        pic(j ? 2 : 8) +
        '<div><h3>' +
        (j ? '一二三，木头人' : '选择宝箱'+btn('lcPerfectDemo','完美演示','perfectPreview')) +
        '</h3><p>' +
        (j ? '长按偷取，松手装傻' : '五选三 · 遇守卫立即撤离') +
        '</p></div><div class="stats8"><span>' +
        runs.length +
        '<small>试玩局数</small></span><span>' +
        avg('total') +
        '<small>平均金币</small></span><span>' +
        avg('seconds') +
        '<small>平均秒数</small></span></div><div class="lcFlex">' +
        pill('lcPkMode' + j, active ? '✓ 已启用' : '设为默认', false, active) +
        pill('lcPkGo' + j, j ? '长按偷取' : '选宝箱', true) +
        '</div></section>'
      );
    })
    .join('');
  const presets = ['随机回头', '提早回头', '稍晚回头']
    .map((n, i) => pill('lcPkRisk' + i, n, script8 === i))
    .join('');
  box(
    'compare',
    '偷袭试玩',
    '<div class="lcFlex">' +
      tabs +
      '<b>挂机 ' +
      max * 4 +
      ' 金　·　最高 ' +
      max +
      ' 金</b></div><div class="methods8">' +
      panels +
      '</div><div class="lcFlex risks8">长按试玩 ' +
      presets +
      pill('lcPkSkill', skill8 < 0 ? '试用技能' : skillNames8[skill8], skill8 >= 0) +
      '</div><div class="lcSub">' +
      (skill8 >= 0 ? skillTips8[skill8] : '按下起计 3.5 秒，被抓保留一半。等待 5 秒后小蓝代偷，带回 40%。仅统计无技能随机局。') +
      '</div>',
    'compare8 bonus7',
  );
}
function skillPanel8() {
  box(
    'skills8',
    'Agent 技能试玩',
    '<div class="lcGrid">' +
      ['无技能', ...skillNames8]
        .map((x, i) =>
          btn('lcSkillSet' + i, x + '<span>' + (i ? skillTips8[i - 1] : '标准收益与风险') + '</span>', 'lcTile'),
        )
        .join('') +
      '</div>' +
      pill('lcRaidLab', '返回对比'),
    'lcLabBox',
  );
}
function when8(t) {
  return new Date(t).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}
let filter8 = 0;
function records8(msg = '') {
  const list = filter8 === 2 ? pk8.samples : live.history.filter((x) => !!x.incoming === (filter8 === 0));
  const entries = list
    .map((row) => {
      const action = row.incoming
        ? row.consumed
          ? row.won
            ? '复仇成功'
            : '复仇已结束'
          : btn('lcDuel'+row.id,'复仇<i class="matchStar"></i>','lcPill arenaButton hot starRevenge'+(starNear(live)?' starNear':''))
        : '';
      const desc = row.incoming
        ? '偷走未领取收益'
        : (row.kind === 'hold' ? (row.version ? '木头人 ' : '长按 ') + row.seconds.toFixed(2) + ' 秒' : '选宝箱') + ' · ' + row.note;
      return (
        '<div class="row8">' +
        identity8(row.owner) +
        '<span class="what8">' +
        desc +
        '<small>' +
        when8(row.at) +
        '　' +
        users8[row.owner][1] +
        '牌馆</small></span><b>' +
        (row.incoming ? '−' : '+') +
        row.total +
        ' 金</b>' +
        action +
        '</div>'
      );
    })
    .join('');
  const nav = ['来袭', '我的偷袭', '试玩'].map((t, i) => pill('lcLogTab' + i, t, i === filter8)).join('');
  shopSettle(live);
  saveLive8();
  box(
    'records',
    '偷袭战报',
    '<div class="lcFlex">' +
      nav +
      '</div><div class="rows8">' +
      (entries || '<p>暂无战报</p>') +
      '</div><div class="lcFlex">' +
      (filter8 === 0 ? pill('lcMockRaid', '模拟营业及来袭') : '') +
      pill('lcRaidLab', '偷袭对比') +
      '</div><div class="lcSub">' +
      (msg ||
        (filter8 === 0
          ? '未领取 ' + Math.floor(live.takings) + ' 金　·　模拟营业增加 240 金，再由对方偷取其中 60 金。'
          : '只记录已结束的偷袭。')) +
      '</div>',
    'logs8',
  );
}
function saveLive8() {
  try {
    localStorage.setItem(keyName, JSON.stringify(live));
  } catch {}
}
function menuActions8(a) {
  if (a === 'lcRaidLab') {
    comparison8();
    return true;
  }
  if(a==='lcPerfectDemo' && mode==='compare'){
    previewPerfect();
    return true;
  }
  if (a === 'lcOther10' && previewing && lastScore?.ab && lastScore.raidResult) {
    tier8 = lastScore.result.tier;
    runTheft10(lastScore.raidResult.kind === 'hold' ? 'box' : 'hold');
    return true;
  }
  if (a === 'lcHistory' || a === 'lcRevenge') {
    filter8 = a === 'lcRevenge' ? 0 : previewing ? 2 : 0;
    records8();
    return true;
  }
  if (mode === 'records') {
    if (a.startsWith('lcLogTab')) {
      filter8 = Number(a.slice(-1));
      records8();
      return true;
    }
    if (a === 'lcMockRaid') {
      shopSettle(live);
      live.takings += 240;
      const row = {
        id: (live.serial8 || 0) + 1,
        at: Date.now(),
        incoming: true,
        total: 60,
        owner: 1 + rand(users8.length - 1),
      };
      live.serial8 = row.id;
      live.takings -= row.total;
      live.history.unshift(row);
      saveLive8();
      filter8 = 0;
      records8('营业 +240 金，来袭 −60 金　·　未领取 ' + Math.floor(live.takings) + ' 金');
      return true;
    }
    if (a.startsWith('lcDuel')) {
      const r = live.history.find((x) => x.incoming && x.id === Number(a.slice(6)));
      if (r && !r.consumed) {
        close();
        start(true, r.owner, r.id);
        match();
      }
      return true;
    }
  }
  if (mode === 'skills8' && a.startsWith('lcSkillSet')) {
    skill8 = Number(a.slice(-1)) - 1;
    comparison8();
    return true;
  }
  if (mode !== 'compare') return false;
  if (a === 'lcPkSkill') {
    skillPanel8();
    return true;
  }
  if (a.startsWith('lcPkTier')) {
    tier8 = Number(a.slice(-1));
    comparison8();
    return true;
  }
  if (a.startsWith('lcPkRisk')) {
    script8 = Number(a.slice(-1));
    comparison8();
    return true;
  }
  if (a.startsWith('lcPkMode')) {
    pk8.kind = a.endsWith('1') ? 'hold' : 'box';
    savePK8();
    comparison8();
    return true;
  }
  if (a.startsWith('lcPkGo')) {
    runTheft10(a.endsWith('1') ? 'hold' : 'box');
    return true;
  }
  return false;
}

function title(won) {
  return (rev ? '复仇' : '攻擂') + (won ? '胜利' : '失败');
}
