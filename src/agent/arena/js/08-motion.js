function motion(el,frames,duration,delay=0,easing='cubic-bezier(.2,.74,.24,1)',fill='backwards'){
 if(!el||reduced)return;
 const a=el.animate(frames,{duration,delay,easing,fill});
 a.playbackRate=rate;if(freezeGame())a.pause();return a
}
function riseIn(el,duration,delay=0,distance=13){
 return motion(el,[{opacity:0,translate:'0 '+distance+'px'},{opacity:1,translate:'0 0'}],duration,delay)
}

let exits=[];
function exitMotion(el,frames,duration,delay=0,easing='ease-in'){
 const anim=motion(el,frames,duration,delay,easing,'both');
 if(anim)exits.push(anim)
}
function clearExits(){for(const a of exits)a.cancel();exits=[]}

const animateEl=motion;

function freezeGame(){return hold||!!modal||document.hidden}
function schedule(delay,fn,interactive=false){elapsed=0;turnTime=delay;callback=fn;botHand=interactive;timing()}
function timing(){
 if(view)return;
 let el=$('timer');if(!el)return;
 if((botHand||offered)&&manual&&matchId!==7){
  el.textContent='∞';el.classList.add('unlimited');el.setAttribute('aria-label','手动演示，不限时');return
 }
 el.classList.remove('unlimited');el.removeAttribute('aria-label');
 if(!botHand&&auto&&player()===0)return;
 const budget=offered||phase==='double'&&botHand?10000:phase==='bid'&&!botHand?15000:turnTime;
 const left=offered?budget-offerElapsed:phase==='double'&&botHand?turnTime-elapsed:budget-elapsed;
 const t=Math.max(1,Math.ceil(left/1000));
 if(el.textContent!==String(t))el.textContent=t;
 el.classList.toggle('urgent',(botHand||!!proposal)&&t<=(proposal?2:5));el.classList.toggle('lastCall',(botHand||!!proposal)&&t<=2);
 el.style.setProperty('--pc',(100*left/Math.max(1,budget))+'%')
}
function tick(now){
 const dt=Math.min(110,now-oldTs)*rate;oldTs=now;

 if(!view&&!freezeGame()&&boosts.length)advanceBoosts(dt);
 if(view==='classic'&&!freezeGame())introPaint(elapsed/1000);
 if(!view&&phase==='handoff'&&callback===transferDone&&!freezeGame())transferCount(Math.max(0,Math.min(17,1+Math.floor((elapsed-490)/30))));

 if(callback&&!document.hidden&&!freezeGame()&&!(botHand&&manual&&matchId!==7)){
  elapsed+=dt;
  if(view==="outcome"&&!reduced)paintOutcome(elapsed);
  if(!view&&phase==='flip'&&ids[landlord]!==0&&elapsed>=pace.offer&&!offered)offerDuringReveal();
  if(offered&&earlyPick===null&&!manual)offerElapsed+=dt;
  timing();
  if(elapsed>=turnTime){const fn=callback;callback=null;fn()}
 }
 requestAnimationFrame(tick)
}
function playMotion(){
 const paused=freezeGame();
 root.getAnimations({subtree:true}).forEach(a=>{
  // 对已结束的动画先暂停再播放会从头重播，尤其是保留末帧的换座动画。
  if(a.effect?.target?.closest('#scrim,#lc,.luckyReceipt')||a.playState==='finished'||a.playState==='idle')return;
  if(a.playbackRate!==rate)a.playbackRate=rate;
  if(paused&&a.playState==='running')a.pause();
  else if(!paused&&a.playState==='paused')a.play()
 })
}
document.addEventListener('visibilitychange',()=>{oldTs=performance.now();playMotion()});
function aiBid(s){
 const h=hands[s],strength=h.reduce((v,c)=>v+([1,1.5,3,4][Ddz.rank(c)-11]||0),0)+(doubleAI(h)?2:0);
 return strength>=11?3:strength>=7?2:strength>=4?1:0
}
function begin(i,opts={}){
 clearStrategy();clearBoosts();
 doubles=null;roundFactors=[];recorderOpen=false;
 resetOffer();
 example=opts.example||'';scripted=!!example;
 $('centerKit').replaceChildren();
 $('hand').replaceChildren();$('hand')._id='';
 $('field').replaceChildren();

 passesInRow=opts.passCount||0;forcedLord=false;threePassDemo=!!opts.demo;
 proposal=null;leaveFlow();
 if(opts.keep&&!opts.snapshot)feedback=feedback.filter(f=>f.round<=historyList.length);
 if(opts.snapshot)feedback=feedback.filter(f=>f.round!==historyList.length+1);
 clearExits();root.getAnimations({subtree:true}).forEach(a=>a.cancel());
 root.classList.remove('flip','landing');flipped=false;
 $('orderStage').replaceChildren();
 for(let k=0;k<4;k++){const el=$('p'+k);el._html='';el.replaceChildren()}
 callback=null;modal='';hold=false;root.classList.remove('paused');moveDrag=null;matchId=i;auto=false;phase='bid';landlord=-1;p=null;slot=0;mult=1;exchange=-1;advice=null;sel.clear();hint=0;shownHint=null;
 $('scrim').replaceChildren();$('note').replaceChildren();$('bubble').replaceChildren();$('flight').replaceChildren();
 if(!opts.keep){
   resetMatch(i!==6||!!opts.snapshot||!!opts.demo);matchId=i;
 }
 lucky.enterTable();
 round=historyList.length+1;opening=boardPoints();points=opening.slice();
 ids=(opts.line||[[1,2,0],[0,2,1],[1,2,0],[1,2,0],[3,1,2],[3,1,2],nextOrder(true),[2,1,3],[1,2,0]][i]).slice();
 initialIds=ids.slice();
 snapshot=opts.snapshot||cardsFor(i);hands=snapshot.hands;bottom=snapshot.bottom;bids=[null,null,null];
 drawDock();
 if(isTeamDemo(example))return startTeamDemo(example);
 if(i===8){
  bids=[1,3,null];landlord=1;initTable();applyDoubles([true,true,true]);
  for(const plays of sideExample.moves){
   let option=null;
   if(plays){
    const cards=p.hands[p.turn].filter(c=>plays.includes(c.value));
    const found=p.legal.find(m=>m.key===Ddz.signature(cards));
    if(!found||cards.length!==plays.length)throw Error('演示牌序和手牌不符');
    option={...found,cards}
   }
   commitPlay(option);Ddz.next(p,landlord)
  }
  return nextTurn(true)
 }
 if(i===7){
  bids=[1,3,null];landlord=1;initTable();applyDoubles(ids.map((_,i)=>i===landlord));
  for(const high of [2,4,6]){
    const pair=p.legal.find(m=>m.name==='对子'&&m.high===high);
    commitPlay(pair);Ddz.next(p,landlord)
  }
  return nextTurn(true)
 }
 if(i===0&&!opts.full){bids=[1,2,null];slot=2;phase='bid';return askBid()}
 if(i===2||i===3){
  if(i===2){bids=[1,2,0];landlord=1}
  if(i===3){bids=[1,2,3];landlord=2;ids[0]=3}
  initTable();applyDoubles(ids.map((_,i)=>i===landlord));phase='play';
  if(i===2){commitPlay(openingPair());Ddz.next(p,landlord)}
  return nextTurn(true)
 }
 startDeal()
}
const presetBid=()=>['toBlue','toRed','boss','middle'].includes(example);
function packet(parent,x,y){
 const el=document.createElement('i');el.className='packet';el.style.left=x+'px';el.style.top=y+'px';parent.append(el);return el
}
