// 牌桌只交付一次对局结果，切换场景、重复显示与回放都不重新入账。
const scenes = [
  ['lcIntro','幸运星 · 激活回放'],
  ['lcLab', '幸运底牌 · 试玩'],
  ['lcAttackLab', '建筑攻击 · 试玩'],
  ['lcRaidLab', '偷袭 · 木头人 / 宝箱'],
  ['lcSpeedLab', '加速卡 · 试玩'],
  ['lcEvents', '分档与奇遇 · 试玩'],
  ['lcHome', '回到牌馆'],
  ['lcHistory', '偷袭战报'],
];
const handled = new WeakSet();
function settle(r, scenario) {
  if (handled.has(r)) return;
  r.won = r.teamGain > 0;
  r.to = profileFame + (practice ? r.fame : 0);
  r.from = r.to - r.fame;
  r.finishedAt = Date.now();
  resolve(r, scenario);
  handled.add(r);
}
function presentRound(r) {
  if (!handled.has(r)) return;
  const page = $('lcActions');
  if (!page || page.dataset.shown) return;
  page.dataset.shown = 'true';
  const tag = document.createElement('div');
  tag.className = 'lcRoundType';
  tag.textContent = (previewing ? '试玩 · ' : '') + title(r.won);
  $('journey').querySelector('.teamEnd').appendChild(tag);
  page.dataset.waiting = '1';
  const render = () => {
    if (page.isConnected) {
      delete page.dataset.waiting;
      present();
    }
  };
  if (state.pending || ready) render();
  else boot.then(render);
}
// 仅试玩和中断恢复使用此入口。正式单局由 finish() 传入两支队伍的真实得分。
function preview(which, scenario = 'normal') {
  resetMatch(true);
  clearStrategy();
  const won = which === 'win',
    seats = won ? [0, 2, 3] : [3, 1, 0];
  const r = saveRound(seats, seats, seats[0], true, 2, won ? 4 : 2);
  r.factors = [{label:'地主叫 2 分',value:2}];
  if (won) r.factors.push({label:'加倍',value:2});
  r.fame = won ? fameStep : -fameStep;
  r.outcome = '地主方胜利';
  settle(r, scenario);
  resultPage(r);
}
function resume() {
  const stage = live.pending || live.raidSession || live.encounter;
  if (!stage) return false;
  stage.r.factors ??= [{label:'本局倍数',value:stage.r.factor}];
  const r = stage.r;
  practice = false;
  resolve(r, 'recover');
  handled.add(r);
  historyList = [r];
  appliedResult = r;
  resultPage(r);
  return true;
}
function shortcuts(pre) {
  return (
    btn('lcLab', '底牌试玩', 'lcLab') +
    (pre ? btn('lcAttackLab', '攻击试玩') + btn('lcRaidLab', '偷袭试玩') + btn('lcSpeedLab', '加速试玩') : '')
  );
}
function route(a) {
  if(starScene?.kind==='activate')starStop();
  if (opened()) return handle(a);
  // 真实结算一旦落盘，先呈现未完成的互动。不能通过切场绕过攻击或偷袭。
  if (view === 'outcome' && !practice && !['rate', 'less', 'pause', 'pauseRound'].includes(a)) {
    if (live.pending || live.raidSession || live.encounter) {
      resume();
      return true;
    }
    if (lastScore?.result) {
      resultPage(appliedResult);
      return true;
    }
  }
  if (view === 'result' && $('lcActions')?.dataset.waiting) return true;
  if(a==='lcIntro'){if(!resume())home(true);return true}
  if (a === 'lcHome') {
    if (!resume()) home();
    return true;
  }
  if (a === 'lcEvents') {
    if (ready) bonusLab();
    else boot.then(bonusLab);
    return true;
  }
  if (a === 'match' || a === 'original' || a === 's6' || a === 'home' || a === 'tBlue' || a === 'tRed') {
    if (resume()) return true;
    start(false);
  }
  return handle(a);
}
// 牌桌开始下一局时移除过期的演出和延时任务，不改变正式仓库。
function enterTable() {
  starStop();
  clearTimeout(delayed);
  if (opened()) close();
  lastScore = pendingRank = null;
  if (practice) {
    if (!demo || demo.pending || demo.raidSession || demo.encounter) demo = initState();
    state = demo;
    previewing = true;
    rev = false;
    setTarget(0);
  } else {
    state = live;
    previewing = false;
  }
  expire();
}
return { hasSettlement:r=>handled.has(r),starStop,starWelcome,starSeat,shortcuts, enterTable, route, settle, presentRound, start, refresh, resume, scenes };

