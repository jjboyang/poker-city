()=>{
 const ok=(yes,why)=>{if(!yes)throw Error(why+' '+[phase,view,example,tactic].join('/'))};
 const step=()=>{const f=callback;callback=null;f()};
 const finishAnimations=()=>root.getAnimations({subtree:true}).forEach(a=>{if(isFinite(a.effect.getComputedTiming().endTime))a.finish()});
 const click=key=>{
  const b=root.querySelector('button[data-a="'+key+'"]');
  ok(b&&!b.disabled&&b.offsetWidth,'missing '+key);b.click()
 };
 const speak=key=>{click('chat');click('plan-'+key);finishAnimations()};
 const above=(el,who)=>{
  const b=el.getBoundingClientRect(),face=$(who).getBoundingClientRect();
  const gap=(portrait?b.left-face.right:face.top-b.bottom)/viewScale;
  const middle=portrait?face.top+face.height/2:face.left+face.width/2;
  ok(gap>0&&gap<=26&&
   (portrait?middle>=b.top&&middle<=b.bottom:middle>=b.left&&middle<=b.right),'speech not close to '+who+' '+gap)
 };
 const separate=(a,b)=>{
  const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();
  ok(x.right<=y.left||x.left>=y.right||x.top>=y.bottom||x.bottom<=y.top,'overlap '+a.className+' '+b.className)
 };
 for(const side of ['left','right']){
  doAction('keyDemo');
  if(side==='right'){
   const demo=teamSnapshot('keyDemo');
   ids=[0,1,2];landlord=2;bids=[1,0,3];
   p=Ddz.start([demo.hands[0],demo.hands[2],demo.hands[1]],landlord,demo.bottom,[1,2,0]);
   commitPlay(p.legal.find(m=>m.name==='对子'&&m.high===12));
   Ddz.next(p,landlord);nextTurn()
  }else step();
  applyDoubles([true,true,true]);render();finishAnimations();
  ok(myMove()&&seatOf(1)===side,'seat');
  above($('bubble').querySelector('.partnerCall'),'p1');
  const prior=[turnTime,elapsed,p.actions,callback];
  speak('block');
  ok(tactic==='block'&&$('chatKey').dataset.tactic==='顶住','enabled');
  above($('bubble').querySelector('.myWords'),'p0');
  above($('bubble').querySelector('.blueWords'),'p1');
  separate($('bubble').querySelector('.myWords'),$('p0').querySelector('.doubleTag'));
  ok(!$('advice').offsetWidth,'no competing reminder');
  click('chat');
  ok($('scrim').querySelector('[data-a="plan-block"][aria-pressed=true]'),'active choice');
  click('plan-block');finishAnimations();
  ok(!tactic&&!$('chatKey').dataset.tactic&&!$('chatKey').classList.contains('following'),'same choice cancels');
  speak('rush');speak('yield');ok(tactic==='yield','direct switch');
  click('chat');click('close');finishAnimations();
  ok($('advice').classList.contains('seatHint')&&!$('advice').querySelector('.hintSpeech'),'tip detached from controls');
  above($('advice').querySelector('.partnerCall'),'p1');
  ok(prior.every((x,i)=>x===[turnTime,elapsed,p.actions,callback][i]),'chat changed turn');
  click('hint');ok(pickedMove()&&!$('advice').textContent,'manual hint')
 }
 for(const won of [true,false]){
  doAction(won?'winDemo':'lossDemo');step();finishAnimations();
  const r=historyList.at(-1);
  ok((r.teamGain>0)===won&&r.factor===8&&r.call===2,'sample');
  ok($('journey').querySelector('header strong').textContent===(won?'胜利':'失败')&&!$('journey').querySelector('.endTitle'),'one title');
  ok($('journey').querySelector('.teamFame').textContent===signed(r.fame),'fame');
  ok($('factorPanel').hidden,'start closed');
  click('factors');finishAnimations();
  const panel=$('factorPanel');
  ok(!panel.hidden&&$('factorTrigger').getAttribute('aria-expanded')==='true','open');
  ok([...panel.querySelectorAll('li span')].map(el=>el.textContent).join('/')==='地主叫 2 分/农民 · 我加倍/地主 · 凌锋加倍','detail order');
  ok(panel.querySelector('footer b').textContent==='8 倍','total');
  separate(panel,$('factorTrigger'));separate(panel,$('journey').querySelector('header strong'));
  click('factors');ok(panel.hidden,'toggle');
  click('factors');$('journey').querySelector('.sceneArt').click();ok(panel.hidden,'click away');
  click('factors');document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));ok(panel.hidden,'escape');
  click(won?'home':'match');ok(view===(won?'home':'classic')&&!$('factorPanel'),'end or continue')
 }
 // 地主只出一手，农民接牌走完，结算需保留反春。
 doAction('keyDemo');
 const deck=exampleHand().hands.flat();
 const lo=deck.find(c=>Ddz.rank(c)===0),hi=deck.find(c=>Ddz.rank(c)===11);
 p=Ddz.start([[deck[0]],[lo,deck.find(c=>Ddz.rank(c)===3)],[hi]],1,[],[1,2,0]);
 commitPlay(p.legal.find(m=>m.high===0));Ddz.next(p,landlord);commitPlay(p.legal[0]);phase='played';finish();
 const r=historyList[0];
 ok(r.factor===12&&r.factors.at(-1).label==='反春','anti spring');
 return 'left and right anchors, confirm/cancel/switch, both results, detail controls and anti spring'
}
