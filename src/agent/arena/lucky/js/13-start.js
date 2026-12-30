// 共用牌桌已有美术，避免在单文件中再次嵌入立绘和桌面。
boot = Promise.all([
  faces.decode(),
  $('cloth').decode(),
  (async () => {
    const img = new Image();
    img.src = '{{asset:lucky/symbols.webp}}';
    await img.decode();
    return img;
  })(),
  strikeAtlas.decode(),
  (async () => {
    const image = new Image();
    image.src = '{{asset:lucky/raid.webp}}';
    await image.decode();
    return image;
  })(),
  treasureAtlas.decode(),
  artReady,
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
function alignWallet(){
 live.coins=hallState.gold;
 live.fame=hallState.fame;
}
function rememberGrowth(r){
 const active=live.pending||live.raidSession||live.encounter;
 if(active?.r===r)saveLive8()
}
// 养成预览只显示一份独立样例，不能覆盖正式攻击、奖励、计时或幸运值。
function exampleReceipt(r){
 demo=initState();
 state=demo;
 previewing=true;
 const before={...demo};
 demo.pts=1;
 demo.plays=1;
 const won=r.teamGain>0;
 demo.coins=won?20:0;
 lastScore={before,won,enemy:0,result:null,hallExample:true};
 handled.add(r);
}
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

  page.dataset.waiting = '1';
  const render = () => {
    if (page.isConnected) {
      delete page.dataset.waiting;
      if(lastScore?.hallExample){line();refresh();return}
      present();
    }
  };
  if (ready) render();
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
  resultPage(r,true);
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
  if(reportRound)return true;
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
  if(a==='lcIntro'){if(!resume())boot.then(replayWelcome);return true}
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
return { boot, startReward,hasDraw,alignWallet,rememberGrowth,exampleReceipt,hasSettlement:r=>handled.has(r),starStop,starWelcome,starSeat,followSeat,shortcuts, enterTable, route, settle, presentRound, start, refresh, resume, scenes };


})();
