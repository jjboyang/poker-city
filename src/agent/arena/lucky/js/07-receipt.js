function badgeDraw(z) {
  if (!ready) return;
  entry.innerHTML =
    '<canvas width="240" height="240"></canvas>' + '<small>' + fmtTime(z.end) + '</small>';
  paint(entry.firstChild, () => {
    group(120, 120, 1.5, 0, 1, () => {
      el(0, 0, 78, 78, ly(-75, 150, '#25529f', '#021031'), 3, '#bae2ff');
      // 牌背与局数限定在半径 60 的内圆，外侧 64–74 专供进度环。
      c.save();
      el(0, 0, 60, 60);
      c.clip();
      for (const i of [-1, 1, 0])
        group(i * 16, -16 + Math.abs(i) * 4, 0.21, i * 0.22, 1, () => c.drawImage(backs[z.tier], -113, -149));
      label(z.pts + '/' + z.goal, 0, 33, 36, '#fff', '#081b43', 900, 6);
      c.restore();
      el(0, 0, 69, 69, null, 10, '#051537');
      if (z.pts) {
        c.beginPath();
        c.arc(0, 0, 69, -P / 2, -P / 2 + (z.pts / z.goal) * T);
        c.lineWidth = 10;
        c.strokeStyle = '#42f1ab';
        c.lineCap = 'round';
        c.stroke();
      }
    });
  });
  entry.title = names[z.tier] + '底牌 · ' + z.pts + '/' + z.goal;
  entry.setAttribute('aria-label', '幸运底牌 · ' + entry.title);
}
function refresh(z = state) {
  if (!ready) return;
  const showBank = ['home', 'result'].includes(view);
  const replay = mode === 'introReplay';
  const matching = view === 'classic' || replay;
  entry.hidden = !matching && !!view;
  entry.inert = replay;
  entry.dataset.place = matching ? 'classic' : view === 'result' ? 'final' : 'table';
  bank.hidden = !showBank;
  bank.className = view === 'result' ? 'final' : view;
  entry.classList.toggle('starNear',starNear(z));
  document.querySelector('.baseHome .gem')?.classList.toggle('starNear',starNear(z));
  badgeDraw(z);
  if (showBank) bankDraw(z);
}
function line(pending = false) {
  const line = $('lcLine'),
    ac = $('lcActions');
  if (!line || !lastScore) return;
  line.removeAttribute('aria-label');
  const x = lastScore.result,
    z = pending ? lastScore.before : state;
  // 只有牌背和档位名称可操作。进度及时间是独立读数，不响应按钮按压、焦点或悬停。
  const name = names[z.tier] + '底牌';
  const infoButton = btn('lcInfo',
    tierPic(z.tier,55) + '<span class="rankName">' + name +
      '<i class="rankArrows" aria-hidden="true"></i></span>',
    'rankInfo',false,'aria-label="查看' + name + '"');
  const progress = '<div class="lcTrack" role="progressbar" aria-label="幸运值" aria-valuemin="0" ' +
    'aria-valuenow="' + z.pts + '" aria-valuemax="' + z.goal + '"><i style="width:' +
    (z.pts/z.goal)*100 + '%"></i><b>' + z.pts + '/' + z.goal + '</b></div>';
  // 倒计时与正在展示的档位、进度同步切换，避免集星时提前显示下一轮时间。
  // 旧牌的进度动画保留至发奖，新一档的计时从入账开始。
  const end = pending && x ? state.end : z.end;
  line.innerHTML = infoButton + progress + '<small class="clock9" data-end="' + end + '">' + fmtTime(end) + '</small>';
  line.classList.remove('rankIncoming', 'rankLanded', 'rankRenewed');
  line.dataset.tier = z.tier;
  total9(pending);
  const other = !pending && previewing && lastScore.ab && lastScore.raidResult;
  const shortcut = other
    ? btn('lcOther10', lastScore.raidResult.kind === 'hold' ? '试玩选宝箱' : '试玩长按偷取', 'try10')
    : !pending && x?.item === 3
      ? btn('lcShop', '去加速', 'try10')
      : '';
  ac.innerHTML = btn('home','结束攻擂','leaveArena') + shortcut + btn('match','继续攻擂','retryArena');
}
// 完局数据只结算一次。演出期间只保留牌局记录，最后再创建成绩卡与操作按钮。
let reportRound=null;
function hasDraw(r) {
  return handled.has(r) && !lastScore?.hallExample && !!lastScore?.result;
}
function startReward(r,origin){
  if(!handled.has(r)||lastScore?.hallExample||(!state.pending&&!lastScore?.result))return false;
  if(reportRound)return true;
  reportRound=r;
  showFlow('outcome','<div class="rewardSky" aria-hidden="true"></div>');
  root.classList.remove('inFlow');
  const restoring=origin==='resume';
  if(state.pending){
    beginStrike(null,!restoring);
  }else{
    if(ready)openDraw();
    else boot.then(()=>{if(reportRound===r)openDraw()});
  }
  return true
}
function openDraw(){
  pendingRank=lastScore?.result ? lastScore : null;
  if(lastScore.rankDemo){finishFilm();return}
  if(state.encounter?.started){openEvent();return}
  if(state.raidSession?.board.started){openRaid();return}
  play(lastScore.result);
}
function mountReport(){
  const r=reportRound;
  if(!r||state.pending||state.encounter||state.raidSession)return;
  reportRound=null;
  // 挥锤遮罩会隐藏整个 journey，必须恢复布局后再测量结算卡的真实顶部。
  root.classList.remove('inStrike','liftOff');
  const page=$('journey');
  page.innerHTML=resultMarkup(r);
  if(r.growth)showRoundRise(r);
  const team=$('reel').parentNode,won=r.teamGain>0,end=won?2590:2840;
  TableOutcome.draw(TableOutcome.start(team,won,end,true),end);
  $('lcActions').dataset.shown='true';
  revealResult(team,r,true);
  line();
  if(!reduced){
    team.animate([{opacity:.12},{opacity:1}],{duration:270,easing:'ease-out'});
  }
}

function present() {
  if (state.pending) {
    // 胜局直接攻击，未完成这一击前不创建底牌进度内容。
    beginStrike();
    return;
  }
  pendingRank = lastScore.result ? lastScore : null;
  if (lastScore.rankDemo) {
    finishFilm();
    return;
  }
  if (state.encounter?.started) {
    line();
    refresh();
    openEvent();
    return;
  }
  if (state.raidSession && state.raidSession.board.started) {
    line();
    refresh();
    openRaid();
    return;
  }
  if (!lastScore.result && (expire() || lastScore.roundExpired || lastScore.before.end !== state.end)) {
    line();
    refresh();
    return;
  }
  line(true);
  refresh(lastScore.before);
  starCollect();
}
function pulse() {
  (document.querySelector('#lcLine .lcTrack') || entry).animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.08,1.2)', filter: 'brightness(1.6)' }, { transform: 'scale(1)' }],
    { duration: 430 },
  );
}
function show(action) {
  const wasReplay = mode === 'introReplay';
  root.classList.remove('liftOff');
  starStop();
  cleanup8();
  $('game').classList.toggle('inStrike', action === 'strike');
  mode = action;
  if(wasReplay)refresh();
  runId++;
  v.setAttribute('aria-label', action === 'strike' ? '攻击' + titles[1] : '幸运底牌');
  mask.hidden = false;
  mask.style.background = action === 'wait' ? 'transparent' : '';
  mask.style.backdropFilter = action === 'wait' ? 'none' : '';
  $('dock').classList.add('lcBusy');
  $('dock').inert = true;
  moveDrag = null;
  modal = 'lucky';
  playMotion();
  v.hidden = !['info', 'film', 'duel', 'promotion'].includes(action);
  pane.innerHTML = '';
}
function close() {
  mountReport();
  starStop();
  cleanup8();
  $('game').classList.remove('inStrike','liftOff');
  clearTimeout(delayed);
  mode = '';
  runId++;
  mask.hidden = true;
  pane.innerHTML = '';
  modal = '';
  $('dock').classList.remove('lcBusy');
  $('dock').inert = false;
  playMotion();
  refresh();
  line();
  if (view === 'result') landRank();
}
// 跳过翻牌只结束本阶段。先处理即时奖励，再由统一出口决定是否升档。
function finishFilm(flight = null) {
  clearTimeout(delayed);
  if (state.pending) {
    beginStrike();
    return;
  }
  if (state.encounter) {
    openEvent();
    return;
  }
  if (state.raidSession) {
    openRaid();
    return;
  }
  if (promotionDue()) {
    startPromotion(flight);
    return;
  }
  close();
  if (!reduced && !lastScore?.rankDemo)
    bank.animate([{ filter: 'brightness(1.6)' }, { filter: 'brightness(1)' }], { duration: 490 });
}
function tiers(tier, t, inspect) {
  // 底牌连线、徽章与文字共用固定锚点，始终位于三连放射光前方。
  rr(317,175,1038,139,0,ly(175,139,'#061e465c','#051e456b','#041c4200'));
  stageTrail(836, 222, tierGap, 1, tier, t, inspect ? selected : -1);
}
function panel(t, d, info) {
  const w = d - hit(),
    z = info ? state : round,
    assist = round.help;
  // 固定舞台。底部区域在助攻前就预留，奖励出现时不移动标题、档位或卡位。
  c.drawImage(panelArt, 0, 0);
  if(mode==='duel')c.drawImage(plainTop,417,61);
  if (info) {
    el(1287, 111, 31, 31, '#071f468c', 2, '#a7c9f5aa');
    c.save();
    c.lineCap = 'round';
    path('M1275 99L1299 123M1299 99L1275 123', null, 5, '#f3faff');
    c.restore();
  }
  if (triple) radiate(w);
  tiers(z.tier, t, info);
  for (let i = 0; i < 12; i++) {
    let a = t * 0.8 + i * 2.3;
    spark(
      836 + (i % 2 ? -1 : 1) * (275 + i * 11 + 12 * Math.sin(a)),
      356 + ((i * 79) % 251) - 18 * Math.sin(a),
      (i % 4 === 0 ? 30 : 17) * Math.max(0, Math.sin(a * 1.7)),
    );
  }
  if (triple && assist && focus(d) > 0) {
    for (const i of [0, 1, 2]) if (i !== slot) realCard(i, t, d);
    realCard(slot, t, d);
  } else for (const i of [0, 2, 1]) realCard(i, t, d);
  if (info || (!reduced && assist && d > 1.30 && w < .20))
    group(0, 0, 1, 0, info ? 1 : at(d, 1.30, 1.50) * (1 - at(w, 0, .20)), () => agent(d));
  if (!triple && assist && !reduced) streak(d);
  if (triple) jackpot(w);
  if (w >= 0) {
    if (triple) tripleTitle(w);
    const k = reduced ? 1 : bo(s(w, triple ? .29 : .02, triple ? .52 : .24));
    group(836, triple ? 770 : 710, k * (triple ? .92 : 1), 0, 1, () => {
      halo(0, 0, 456, triple ? 92 : 143, '#f9a41b', .33);
      const count = reduced ? 1 : out(s(w, triple ? .30 : .06, triple ? .65 : .42));
      const gain = '+' + Math.round(round.coins * count);
      if (round.item) {
        c.drawImage(token[0], -304, -43, 86, 86);
        label(gain, -140, 0, 65, '#ffe58d', '#341720', 900, 7);
        c.drawImage(token[round.item], -27, -48, 96, 96);
        label(
          round.item === 2 && !state.raidSession
            ? '偷袭回放'
            : round.item === 4 && !state.encounter
              ? '奇遇回放'
              : round.prize,
          204,
          0,
          round.prize.length > 7 ? 36 : 44,
          '#fff8cd',
          '#492617',
          900,
          6,
        );
      } else {
        c.drawImage(token[0], -164, -55, 110, 110);
        label(gain, 62, 3, 87, '#ffeb8e', '#45211a', 900, 7);
      }
    });
  } else {
    if (info) {
      meter(z.pts / z.goal, z.pts + '/' + z.goal, 1);
    } else if (d > 1.3 && assist) {
      const op = at(d, 1.30, 1.49) * (1 - at(w, -.15, 0));
      group(836, 722, 1, 0, op, () => {
        halo(0, 0, 215, 61, '#278cff', .38);
        arenaTitle('小蓝助攻', 0, 0, 48);
      });
    }
  }
  if (info) {
    const energy = level(),
      assistPct = Math.round(helpRate(z.loss) * 100);
    if (z.miss === 2) {
      rr(358.5, 465, 151, 46, 23, '#ffcf71', 2, '#ffedb6');
      label('保底就绪', 434, 488, 24, '#562e07', null);
    }
    if (selected === 3) {
      group(825, 475, 1, 0, 1, () => {
        rr(-304, -135, 608, 270, 22, ly(-135, 270, '#1c518a', '#091e48'), 3, '#addefe');
        label('小蓝助攻  Lv.' + energy + '   ·   本轮 ' + z.loss + ' 败', 0, -92, 34, '#fff', '#11215f', 900, 4);
        label(
          z.miss === 2 ? '下次可补牌时必助攻' : '当前助攻率  ' + assistPct + '%   ·   保底 ' + z.miss + '/2',
          0,
          -28,
          36,
          '#ffe972',
          '#572b11',
          900,
          5,
        );
        label(
          '助攻金币 +' + assistGold(energy) + '    蓝盾双份率 ' + doublePct(energy) + '%',
          0,
          35,
          27,
          '#fff',
          '#11215f',
          900,
          3,
        );
        label(
          energy === 5 ? '已满级' : '再打 ' + (5 - ((z.plays + z.insight) % 5)) + ' 局升级',
          0,
          91,
          26,
          '#d2f7ff',
          '#11215f',
          900,
          3,
        );
      });
    } else if (selected >= 0) tip(selected, 1);
  }
}
function selectInfo(index) {
  selected = index === selected ? -1 : index;
  $('lcAgentHelp')?.setAttribute('aria-expanded', String(selected === 3));
}
function info() {
  syncStage();
  show('info');
  mask.style.background = '#010b23ae';
  clearTimeout(delayed);
  selected = -1;
  // 与结算页复用同一套按钮，进度与倒计时不拦截画布交互。
  const back = view === 'classic' ? '返回匹配' : view === 'result' ? '返回结算' : '返回牌局';
  pane.innerHTML = '<div class="lcInfoControls">' +
    '<div class="lcTierTime" role="timer" aria-label="档位剩余时间">' +
      '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">' +
        '<circle cx="16" cy="16" r="13"/><path d="M16 8v8l6 3.5"/></svg>' +
      '<span id="lcRankTime">' + fmtTime(state.end) + '</span></div>' +
    btn('lcAgentHelp', '助攻 Lv.' + level() + '<i aria-hidden="true">?</i>', 'arenaButton',
      false, 'id="lcAgentHelp" aria-expanded="false" aria-label="小蓝助攻详情"') +
    btn('lcClose', back, 'arenaButton hot infoReturn') + '</div>';
  triple = false;
  slot = -1;
  round = { tier: state.tier, help: false };
  let id = runId;
  boot.then(() => {
    function draw(now) {
      if (id !== runId) return;
      round.tier = state.tier;
      c.clearRect(0, 0, W, H);
      panel(now / 1000, -1, true);
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  });
}
function travel(x, r) {
  // 战利品飞至结算资源栏
  const goldCount = r.item && !r.overflow ? 6 : 9;
  for (let j = 0; j <= goldCount; j++) {
    let a = s(x, j * 0.026, 0.59 + j * 0.026),
      k = j === goldCount && r.credited ? r.item : 0;
    if (!a || a >= 1) continue;
    let tx = 223;
    if (k) {
      let target = bank.querySelector('img[alt="' + itemsName[k] + '"]');
      if (target) tx = ((bank.offsetLeft + target.parentElement.offsetLeft + 29) * W) / 1600;
    }
    let y = 687 + (71 - 687) * a - 206 * Math.sin(P * a),
      b = 836 + (tx - 836) * a + ((j % 3) - 1) * 127 * Math.sin(P * a);
    group(b, y, 1 - 0.56 * a, Math.sin(a * T) * 0.33, 1, () => {
      halo(0, 0, 108, 96, k ? '#60caff' : '#ffdc28');
      spark(12, 42, 31);
      c.drawImage(token[k], -58, -58, 116, 116);
    });
  }
}
function play(r, compare=false) {
  const slots=(compare || previewing) && trialStyle==='slots';
  if(previewing && !compare) {
    trialSnapshot={...r, initial:r.initial.slice(), final:r.final.slice()};
  }
  const keepFocus=compare && mode==='duel' ? document.activeElement?.dataset.a : null;
  show(compare?'duel':'film');
  if(compare){
    skipComparison=false;
    pane.innerHTML=comparisonControls();
    if(keepFocus) Array.from(pane.querySelectorAll('button')).find(el=>el.dataset.a===keepFocus)?.focus({preventScroll:true});
    v.setAttribute('aria-label','同局对比 · '+(slots?'老虎机':'翻牌'));
  }
  mask.style.background = '#010b23ae';
  clearTimeout(delayed);
  let id = runId;
  round = r;
  first = r.initial;
  slot = r.position;
  triple = r.kind === 2;
  beats = slots ? slotBeats() : flipBeats(first);
  let nextBeat = 0;
  const taps = beats.land.slice();
  if (r.help) taps.push(beats.end+hit()-1.30);
  const stay = triple ? 1.54 : 1.06;
  let last = 0,
    span = 0,
    landed = false,
    litBank = false;
  boot.then(() => {
    function draw(now) {
      if (id !== runId) return;
      if (last && !document.hidden)
        span += (Math.min(90, now - last) / 1000) * (rate === 0.5 ? 0.5 : Math.min(1.5, rate));
      last = now;
      clockTime = span;
      const local = span-(slots ? .26 : .14);
      if(!reduced && !(compare && skipComparison) && nextBeat<taps.length && local>=taps[nextBeat]){
        cardTap(nextBeat < 2 ? .68 : nextBeat === 2 ? .87 : 1);
        nextBeat++;
      }
      const d = reduced ? hit() + span : local + 1.30 - beats.end,
        w = d - hit(),
        x = w - stay;
      // 同局对比只绘制快照。停在奖励帧，不运行领取、升档、偷袭或奇遇。
      if(compare) {
        const hold=triple ? 1.72 : stay;
        const done=skipComparison || reduced || w>=hold;
        const time=done ? hit()+hold : d;
        c.clearRect(0,0,W,H);
        panel(time,time,false);
        if(!done) requestAnimationFrame(draw);
        return;
      }
      if ((state.raidSession || state.encounter) && w > 1.42) {
        finishFilm();
        return;
      }
      c.clearRect(0, 0, W, H);
      if (x < .34) {
        const opacity = (reduced ? 1 : at(span, 0, .16)) * (1 - at(x, 0, .34));
        group(0, 0, 1, 0, opacity, () => panel(span, d, false));
      }
      if (x >= 0) {
        const upgrading = promotionDue();
        if (!landed) {
          landed = true;
          if(!upgrading)mountReport();
          bankDraw(state);
          line();
          if (upgrading) $('lcLine')?.classList.add('rankIncoming');
          mask.style.backdropFilter = 'none';
        }
        // 飞币的尾段和升档并行，手动跳过时不再补播飞币。
        if (upgrading && (reduced || x >= .24)) {
          finishFilm(reduced ? null : x);
          return;
        }
        if (!upgrading) mask.style.background = 'rgba(2,9,25,' + .72 * (1 - at(x,0,.69)) + ')';
        if (!reduced) travel(x, r);
        if (!litBank && x > .52 && !reduced) {
          litBank = true;
          lightBank();
        }
        if (reduced || x >= .84) {
          finishFilm();
          return;
        }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  });
}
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
  try { cardStore.setItem(rankKey(tier), '1'); } catch {}
}
function rankTimeline(r) {
  if (reduced) return {end:.65};
  if (!previewing) {
    try { if (cardStore.getItem(rankKey(r.next)) === '1') seenRanks.add(r.next); } catch {}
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
  $('lcLine')?.classList.add('rankIncoming');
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
    if(reportRound && !reduced && elapsed>=timing.leave){
      mountReport();
      $('lcLine')?.classList.add('rankIncoming');
    }
    levelScene(elapsed,r,timing);
    requestAnimationFrame(frame);
  }
  frame(performance.now());
}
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
function replayWelcome(){
  show('introReplay');
  const id=runId;
  pane.innerHTML='<canvas id="lcPreviewMatch" width="1600" height="900"></canvas>'+
    btn('lcLab','返回试玩','arenaButton lcReplayBack');
  const render=classicArt($('lcPreviewMatch'),[2,0,3]);
  let t=0,last=performance.now();
  function frame(now){
    if(id!==runId || mode!=='introReplay')return;
    if(!document.hidden)t+=Math.min(100,now-last)/1000;
    last=now;
    if(t>=6.08){lab();return}
    render(t);
    requestAnimationFrame(frame)
  }
  followSeat(0);
  refresh();
  frame(last);
  starWelcome(true)
}
