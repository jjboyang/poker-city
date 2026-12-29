()=>{
 const ok=(yes,msg)=>{if(!yes)throw Error(msg+' '+[example,phase,p.turn,partnerCall?.kind].join('/'))};
 const step=()=>{const f=callback;callback=null;ok(f,'missing callback');f()};
 const checkBubble=()=>{
  const box=$('bubble').querySelector('.partnerCall');
  ok(box&&box.textContent.trim()&&box.childElementCount===0,'only speech');
  ok(getComputedStyle(box).pointerEvents==='none'&&!modal&&!hold,'passive bubble');
  ok(!/[0-9AJQK王]|[一二三四五六七八九十]张|炸弹/.test(box.textContent),'specific hand disclosed');
  ok(!$('advice').textContent&&!sel.size&&!$('hand').querySelector('.keyCard,.raised'),'no second cue or visible selection');
  box.getAnimations().forEach(a=>a.finish());
  const b=box.getBoundingClientRect();
  ok(b.top>=0&&b.bottom<=innerHeight+.01&&b.left>=0&&b.right<=innerWidth+.01,'bubble off screen');
  for(const el of root.querySelectorAll('#hud button,.kit,.countStrip,.tablePlay,.timerSlot,#actions,.dsSeat:not([hidden])')){
   const a=el.getBoundingClientRect();
   ok(!a.width||a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom,'bubble overlaps '+el.className)
  }
 };
 for(const [scene,kind] of [['askBomb','bomb'],['askTake','take']]){
  doAction(scene);if(scene==='askBomb')step();
  ok(!partnerCall&&phase==='played','no prompt for reply before turn');
  step();ok(phase==='play'&&player()===1&&turnTime===1450&&!botHand,'standard timer');
  ok(partnerCall?.kind===kind,'partner intent');checkBubble();
  const normal=blueChoice();
  step();
  const m=p.plays[p.turn];
  ok(normal?m.key===normal.key:m.pass,'normal AI');
  ok(!partnerCall&&!$('bubble').children.length,'expired cue')
 }
 doAction('askPair');doAction('cardCount');checkBubble();
 ok(partnerCall?.kind==='pair'&&firstHint().name==='对子'&&firstHint().high<10&&!sel.size,'legal feed hint');
 doAction('hint');ok(pickedMove().name==='对子'&&sel.size===2,'manual hint');doAction('send');
 ok(!partnerCall&&p.lead.name==='对子','direct play');
 step();step();step();ok(!partnerCall,'no redundant takeover');step();
 ok(p.winner==='farmer'&&p.turn===blueSeat(),'partner goes out');
 doAction('keyDemo');step();checkBubble();
 ok(partnerCall?.kind==='counter'&&$('bubble').innerText==='这时一定要炸了！','key moment');
 for(const el of $('hand').querySelectorAll('.card'))if((+el.dataset.v>>2)===5)el.click();
 ok(pickedMove()?.name==='炸弹'&&phase==='play'&&!$('advice').textContent,'manual selection');doAction('send');
 ok(mult===12&&!partnerCall,'user bomb');
 doAction('askTake');step();doAction('chat');doAction('plan-yield');step();
 ok(p.plays[p.turn].pass&&!partnerCall,'manual tactics take precedence');
 doAction('askBomb');step();step();doAction('again');
 ok(!partnerCall&&!$('bubble').children.length,'restart');
 // 使用固定手牌分别触发六种主动沟通，覆盖小蓝位于左右两侧的情况。
 const snap=exampleHand(),deck=snap.hands.flat().concat(snap.bottom).sort((a,b)=>a.value-b.value);
 const hand=values=>values.map(i=>deck[i]).sort(byRank);
 function setup(mine,buddy,enemy,previous,otherSide=false){
  doAction('askPair');endPartnerTurn();lastCue.clear();
  if(otherSide)ids=[0,1,2];
  landlord=ids.indexOf(2);
  const hands=ids.map(id=>hand([mine,buddy,enemy][id]));
  p=Ddz.start(hands,landlord,[],[1,2,0]);
  if(previous!==undefined){
   const m=p.legal.find(m=>m.name==='单张'&&m.high===Ddz.rank(deck[previous]));
   commitPlay(m);
   if(!otherSide){Ddz.next(p,landlord);commitPlay(null)}
  }else p.turn=2;
  Ddz.next(p,landlord);nextTurn();checkBubble();
  ok(seatOf(1)===(otherSide?'right':'left'),'teammate seat');
  return partnerCall.kind
 }
 const h=[51,44,36,16,17,8],foe=[48,40,31,30],b=[32,24,12];
 ok(setup(h,[20,21,22,23,3],foe,undefined,true)==='guard','bomb cover');
 ok(setup(h,b,[48])==='last'&&firstHint().name!=='单张','single warning');
 ok(setup(h,[28,29],foe)==='pair','last pair');
 ok(setup(h,[45],foe)==='give','finish');
 ok(setup(h.slice(2),b,foe)==='cover','protect');
 ok(setup(h,[9,6,4],foe,31)==='help','cannot beat landlord');
 ok(setup(h,[9,6,4],[45,40,31,30],45)==='trump','single key card');
 ok(setup([51,44,39,31],[8,9],foe)==='needPair','need pair');
 return 'passive cues, normal AI, pair feed, hidden key cards, direct play, manual strategy'
}
