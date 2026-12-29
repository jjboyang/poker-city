// 试玩复用正式升档，不修改正式进度、计时或首播记录。
function rankDemos() {
  return '<div class="rankPreviews" role="group" aria-label="升档演示">' +
    [0, 1].map(i => btn('lcUpgrade' + i,
      '<span class="rankPair" aria-hidden="true">' + tierPic(i,32) + tierPic(i+1,41) + '</span>' +
      names[i] + '升' + names[i+1] + '<i aria-hidden="true"></i>', i ? 'arenaButton hot toGold' : 'arenaButton toSilver')).join('') +
    '</div>';
}
const seenRanks = new Set();
const rankKey = tier => keyName + '-seen-tier-' + tier;
function rememberRank(tier) {
  seenRanks.add(tier);
  try { localStorage.setItem(rankKey(tier), '1'); } catch {}
}
function rankTimeline(r) {
  if (reduced) return {end:.65};
  if (!previewing) {
    try { if (localStorage.getItem(rankKey(r.next)) === '1') seenRanks.add(r.next); } catch {}
  }
  const gold = r.next === 2;
  const quick = !previewing && seenRanks.has(r.next);
  // 单位为秒。变色与点亮下一节点同时发生，翻完再完整展示，最后才收牌。
  const [gather, turn, reveal, leave, end] = quick
    ? (gold ? [.18,.45,.70,1.13,1.45] : [.14,.36,.54,.95,1.23])
    : (gold ? [.30,.76,1.09,1.76,2.20] : [.24,.59,.83,1.44,1.80]);
  return {gather, turn, reveal, leave, end};
}

// 每次结算只反馈一次。奖励已由 drawResult 结算，跳过、关弹窗和回放不重复发奖。
let pendingRank = null;
function landRank() {
  const row = $('lcLine');
  if (!row || !pendingRank || pendingRank !== lastScore || state.pending || state.raidSession || state.encounter) return;
  const r = pendingRank.result;
  pendingRank = null;
  if (state.tier !== r.next) return;
  const promoted = r.next > r.tier;
  row.setAttribute('aria-label', (promoted ? '升至' + names[r.next] : '黄金续时') +
    '，' + state.pts + '/' + state.goal + '，剩余 ' + fmtTime(state.end));
  row.classList.add(promoted ? 'rankLanded' : 'rankRenewed');
}

// 将结算栏实际坐标映射到幸运底牌画布，同时兼容横屏与竖屏旋转。
function rankDestination() {
  const dest = document.querySelector('#lcLine img');
  if (!dest) return [W/2, H*.77, .25];
  const [x,y] = starCenter(dest);
  return [x*W/1600, y*H/900, dest.offsetWidth*W/1600/226];
}
function rankFan(tier, spread, turn, gloss) {
  for (const side of [-1, 1, 0]) {
    group(side*139*spread, Math.abs(side)*18*spread, 1, side*.23*spread, 1, () => {
      c.scale(Math.max(.025,turn),1);
      c.shadowColor = '#00133988';
      c.shadowBlur = 14;
      c.shadowOffsetY = 9;
      c.drawImage(backs[tier], -113, -149);
      if (gloss > 0 && gloss < 1) {
        c.shadowColor = 'transparent';
        rr(-110,-146,220,292,22);
        c.clip();
        c.transform(1,0,-.4,1,0,0);
        const left = -320 + 530*gloss - 60*side;
        c.fillStyle = lx(left,122,'#ffffff00','#ffffffe0','#ffffff40','#ffffff00');
        c.globalAlpha *= .6;
        c.fillRect(left,-150,122,300);
      }
    });
  }
}
function levelScene(u, r, timing) {
  const {gather,turn,reveal,leave,end} = timing;
  const gold = r.next === 2;
  const shade = gold ? '#ffa429' : '#39aeff';
  const shine = gold ? '#fff2a2' : '#b9efff';
  const appear = reduced ? 1 : at(u,0,gather);
  const transit = reduced ? 1 : at(u,gather,turn);
  const spread = reduced ? 1 : at(u,turn,reveal);
  const landing = reduced ? 0 : at(u,leave,end);
  const flash = reduced ? 0 : Math.sin(P*s(u,turn-.09,reveal+.04));
  const q = reduced || u>=turn ? r.next : r.tier;
  const visible = 1 - landing;
  // 标题和轨道先退出，不与恢复亮度的结算内容叠字。
  const backdrop = reduced ? 1 : 1-at(u,leave+(end-leave)*.21,end);
  const accent = reduced ? 1 : at(u,turn-.04,reveal-.04);
  const flip = reduced ? 0 : u<turn ? at(u,gather,turn) : 1-spread;
  const gloss = reduced ? 0 : s(u,reveal-.09,leave-.02);
  mask.style.background = 'rgba(1,12,39,' + ((.75+.19*appear)*backdrop) + ')';
  group(836,403,1,0,(1-at(landing,0,.42))*appear, () => {
    halo(0,0,720,525,'#154d93',.77);
    halo(0,0,510,387,shade,.35+accent*.33);
    if (!reduced) {
      group(0,0,1,u*.12,.15*accent + .24*flash,()=>{
        const beam = ly(0,430,shine,shine+'00');
        for (let i=0;i<18;i++) {
          c.rotate(T/18);
          path('M0 0L-24 422H24Z',beam);
        }
      });
      for (let i=0;i<(gold?20:14);i++) {
        const age=(.67*u+.618*i)%1;
        const x=(i%2?1:-1)*(197+160*Math.sin(i*4)**2+60*age);
        const y=205-408*age;
        group(x,y,1,0,.42+.55*accent,()=>spark(0,0,(9+(i%4)*4)*Math.sin(P*age)));
      }
    }
    group(0,-249+14*(1-accent),1+.055*flash,0,accent,()=>{
      const edge = gold ? '#ffdb80' : '#bdefff';
      for (const side of [-1,1]) {
        group(193*side,0,1,side===1?0:P,1,()=>{
          path('M-7 0L0 -7 7 0 0 7Z',edge);
          path('M16 0L29 -3 170 0 29 3Z',lx(16,155,edge,edge+'00'));
        });
      }
      arenaTitle('升至'+names[r.next],0,0,76);
    });
    stageTrail(0,315,tierGap,1.24,r.tier+transit,timing.end+u,-1,flash);
    group(0,207,1,0,accent,()=>{
      label(fmtTime((r.claimedAt ?? r.now)+protectionMs),0,0,38,'#fff1bb','#071b3d',900,4);
    });
  });
  const [tx,ty,scale] = rankDestination();
  const arc = Math.sin(landing*P);
  const x = 836 + (tx-836)*landing + 86*arc;
  const y = 403 + (ty-403)*landing - 74*arc;
  if (landing>0) {
    for(let i=5;i>=1;i--) {
      const a = Math.max(0,landing-i*.04);
      const k = Math.sin(P*a);
      halo(836+(tx-836)*a+86*k,403+(ty-403)*a-74*k,84-i*6,70-i*5,shade,(.52-.07*i)*arc);
    }
    halo(tx,ty,145,80,shine,.63*landing**3);
  }
  const size = (.74+.26*bo(appear)+flash*.095)*visible + scale*landing;
  group(x,y,size,-.17*arc,appear,()=>{
    halo(0,0,380,265,shade,.59);
    rankFan(q, (1-transit+spread)*visible**2,Math.cos(P*.5*flip),gloss);
    if (flash) halo(0,0,285,247,shine,.73*flash**2);
    if (!reduced && accent>0) {
      // 从新牌背上点亮对应的银星或皇冠，光晕收回原位。
      const mark = Math.sin(P*s(u,turn+.06,reveal+.27));
      group(0,0,1,0,Math.min(1,mark*3),()=>{
        halo(0,0,125,116,shine,.43*mark);
        tierMark(q,0,0,(gold ? .655 : .70)+mark*(gold ? .55 : .30));
      });
      spark(93,-138,27*Math.sin(P*gloss));
      spark(-98,123,19*Math.sin(P*gloss)**2);
    }
  });
}

// 升档只消费当前结算的展示请求，绝不在演出里重新入账或延长保档期。
function promotionDue() {
  if (!pendingRank || pendingRank !== lastScore || state.pending || state.raidSession || state.encounter) return false;
  const r = pendingRank.result;
  return r.next > r.tier && state.tier === r.next && state.end > Date.now();
}
function lightBank() {
  bank.animate([{scale:1},{filter:'brightness(1.6)',scale:1.09},{scale:1}],{duration:390});
}
function startPromotion(flight) {
  const score = pendingRank, r = score.result;
  const timing = rankTimeline(r);
  show('promotion');
  const serial = runId;
  v.setAttribute('aria-label', names[r.tier]+'升'+names[r.next]+'，轻触跳过');
  mask.style.backdropFilter = 'none';
  refresh();
  line();
  $('lcLine').classList.add('rankIncoming');
  // 升档使用独立时钟。牌桌倍速只作用于对局与开牌，不压缩落点前的展示时间。
  let prev = null, elapsed = 0, lit = false;
  function frame(now) {
    if (serial !== runId || mode !== 'promotion' || score !== lastScore) return;
    if (prev !== null && !document.hidden) elapsed += Math.min(90, Math.max(0,now-prev))/1000;
    prev = now;
    if (elapsed >= timing.end || !promotionDue()) {
      if (elapsed >= timing.end && !previewing && !reduced) rememberRank(r.next);
      close();
      return;
    }
    c.clearRect(0,0,W,H);
    if (flight !== null && !reduced && flight+elapsed < .94) {
      travel(flight+elapsed,r);
      if (!lit && flight+elapsed > .52) {
        lit = true;
        lightBank();
      }
    }
    levelScene(elapsed,r,timing);
    requestAnimationFrame(frame);
  }
  frame(performance.now());
}
