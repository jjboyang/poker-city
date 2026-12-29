()=>{
 const ok=(q,msg)=>{if(!q)throw Error(msg+' '+[phase,view,example,mult,hud()].join('/'))};
 const step=()=>{const f=callback;callback=null;f()};
 const hud=()=>$('hud').querySelector('.kit b')?.textContent;
 const play=ms=>{while(ms>0){const span=Math.min(ms,10);tick(oldTs+span);ms-=span}};
 const raf=requestAnimationFrame;window.requestAnimationFrame=()=>{};oldTs=0;
 for(const score of [1,2,3]){
  begin(6,{line:[2,0,3],snapshot:exampleHand()});step();
  sayBid(0);sayBid(score);if(score!==3)sayBid(0);
  ok(phase==='confirm'&&mult===score&&hud()===score+'倍','bid on HUD');
  while(phase!=='double')step();
  ok(mult===score,'initial multiplier');
  chooseDouble(true);
  ok(mult===score*2**doubles.filter(Boolean).length&&hud()===mult+'倍','all doubles')
 }
 doAction('bombDemo');play(720);
 ok(mult===12&&hud()==='6倍'&&boosts.length===1,'defer visual');
 play(800);ok(phase==='play'&&player()===1,'next turn while animating');
 doAction('pause');const before=boosts[0].arrival;
 play(520);ok(before===boosts[0].arrival,'pause');
 doAction('pause');play(1460);
 ok(hud()==='6倍'&&boosts[0].token.style.transform,'fly');
 doAction('cardCount');play(270);
 const mid=el=>{const b=el.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]};
 const pos=mid(boosts[0].token),goal=mid($('hud').querySelector('.kit b'));
 ok(hud()==='6倍'&&Math.hypot(pos[0]-goal[0],pos[1]-goal[1])<5*viewScale,'target after recorder moved');
 play(10);ok(hud()==='12倍'&&!boosts.length&&document.querySelector('.factorFlash'),'land then pulse');
 // 构造炸弹接王炸的残局，以及最后一手炸弹同时触发春天的残局。
 const snap=exampleHand(),deck=snap.hands.flat().concat(snap.bottom).sort((a,b)=>a.value-b.value);
 for(const spring of [false,true]){
  doAction('askPair');
  const club=[20,21,22,23].map(i=>deck[i]);
  p=Ddz.start([[deck[8]],spring?club:[...club,deck[11]],[deck[52],deck[53]]],1,[],[1,2,0]);
  if(!spring)p.counts=[1,2,1];
  nextTurn();move(p.legal.find(bomb));
  if(!spring){
   play(780);move(p.legal.find(bomb));ok(p.bonus==='王炸','rocket')
  }
  ok(mult===24&&hud()==='6倍'&&boosts.length===2,'two bonuses');
  play(spring?2540:1760);ok(hud()==='12倍'&&!view,'first landing');
  play(boosts[0].arrival);ok(hud()==='24倍'&&!view,'second landing');
  play(470);
  const r=historyList[0];
  ok(view==='outcome'&&r.factor===24&&r.call===3&&Math.abs(r.teamGain)===4800,'call included only once');
  ok(!!p.spring===spring&&r.lordWins===spring,'winner');
  const panel=$('journey').querySelector('.teamEnd'),reel=$('reel');
  ok(panel.inert&&panel.contains(reel)&&!panel.querySelector('.rush,.crest,.clashStage'),'in-place overlay');
  ok(!root.classList.contains('inFlow')&&$('people').offsetWidth&&$('field').querySelector('.latest'),'final table visible');
  ok(panel.querySelector('header strong').textContent===(r.teamGain>0?'胜利':'失败'),'our result');
  const source=$(r.teamGain>0?'highfive':'comfort');
  ok(source.naturalWidth>0&&outcomeFrame.frames.length===4,'interaction frames');
  play(670);
  doAction('pause');const pausedAt=elapsed;play(290);
  ok(elapsed===pausedAt&&view==='outcome','freeze interaction');
  doAction('pause');play(780);
  ok(!Number(panel.querySelector('.summaryCard').style.opacity)&&Number(panel.querySelector('.rewardLine').style.opacity)===0,'interaction before report');
  play(1450);
  ok($('reel')===reel&&panel.isConnected&&!panel.inert&&!outcomeFrame,'same characters and result card');
  ok(view==='result'&&historyList.length===1&&document.querySelector('.teamCoin').textContent===signed(r.teamGain),'settled');
  $('factorTrigger').click();
  const factors=[...$('factorPanel').querySelectorAll('li')];
  ok(!$('factorPanel').hidden&&factors.length===4&&factors[2].innerText.includes('炸弹')&&factors[3].innerText.includes(spring?'春天':'王炸'),'combined bonuses');
  ok($('factorPanel').querySelector('footer b').textContent==='24 倍','settled multiplier')
 }
 doAction('bombDemo');play(1000);doAction('again');
 ok(!boosts.length&&!document.querySelector('.bombFx')&&mult===6,'no stale flight');
 window.requestAnimationFrame=raf;oldTs=performance.now();
 return 'bids 1–3, doubles, recorder, pause, bombs, rocket, spring, both outcomes'
}
