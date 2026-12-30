// Isolate the supplied four-person arena from the career prototype's DOM and timers.
let raidSession=null;
function enterArena(preview=null){
 if(raidSession||(!preview&&screen!=='lobby'))return;
 let unfinished=false;
 try{
  const saved=JSON.parse(venue.cardStore?.['dp-lucky-arena-1228-v1']||'null');
  unfinished=!!(saved?.pending||saved?.raidSession||saved?.encounter)
 }catch{}
 if(!preview&&!unfinished&&career.gold<2400){
  return show('hBox','金币不足','<p>攻擂需要至少 2,400 金币。可以先领取牌馆收益。</p>',act(backHub(),btn('manageH','去领取')))
 }
 closeBox();clearTimeout(timer);exam=null;screen='arena';
 const frame=document.createElement('iframe');
 frame.id='raidArena';frame.title='牌馆攻擂';frame.setAttribute('sandbox','allow-scripts');
 frame.style.cssText='position:fixed;inset:0;border:0;width:100%;height:100%;display:block;background:#0a1e3a;z-index:1000';
 const session=raidSession={frame,round:0,wallet:career.gold,seq:0};
 const startData={gold:career.gold,fame:venue.fame,books:!inB(),preview,quiet:document.body.classList?.contains?.("stillH"),first:!venue.played,w:innerWidth,h:innerHeight,cache:venue.cardStore||{}};
 const payload=JSON.stringify(startData).replace(/</g,'\\u003c');
 frame.srcdoc=arenaDocument.replace('/*HALL_STATE*/null',()=>payload);
 mountDesk(frame,fitArena,exitArena)
}
function fitArena(){
 const f=raidSession?.frame;
 if(f?.contentWindow)f.contentWindow.postMessage({channel:'hall-size',w:f.clientWidth,h:f.clientHeight},'*')
}
addEventListener('resize',fitArena);
function exitArena(){
 if(!raidSession)return;
 const {frame}=raidSession;raidSession=null;
 clearTimeout(frame.loadTimer);frame.remove();$('game').inert=false;stashLife();go('lobby');
 $('scene').querySelector('[data-act="raidH"]')?.focus({preventScroll:true})
}
function recordArena(session,data){
 if(session!==raidSession||data.round!==session.round+1||!Number.isSafeInteger(data.gold)||!data.gold||career.gold<2400)return;
 session.round=data.round;
 const win=data.gold>0,diff=win?10:-Math.min(10,venue.fame),gold=Math.max(-career.gold,data.gold);
 career.raids++;venue.fame+=diff;
 if(win)addShot(5,'拿下攻擂赛的那一刻，大家把我举得比奖杯还高！');
 if(inB()){
   const growth=creditB(1,win?'攻擂成功':'攻擂失利',1,gold);
   if(growth.step)session.frame?.contentWindow?.postMessage({
     channel:'hall-level',round:data.round,start:growth.start,lv:growth.lv
   },'*')
 }
 else{
  career.gold+=gold;
  if(win){
   career.books[1]++;
   if(canTrainAfterRaid())session.frame?.contentWindow?.postMessage({channel:'hall-level',round:data.round,ready:true},'*')
  }
 }
 venue.played=true;
 session.wallet+=gold;
 stashLife()
}
// 对局金币沿用原接口。底牌、攻击和偷袭按增量对账，预览、回放不发奖。
function receiveCards(session,d){
 if(session!==raidSession||d.seq!==session.seq+1||typeof d.key!=='string'||typeof d.value!=='string')return;
 if(!/^(?:dp-lucky-arena-1228-v1(?:-intro|-seen-tier-[0-2])?|dp-lucky-lab-motion-v1|dp-raid-pk-v1)$/.test(d.key))return;
 if(d.key==='dp-lucky-arena-1228-v1'){
   let next;
   try{next=JSON.parse(d.value)}catch{return}
   if(!next||![0,1,2].includes(next.tier)||!Number.isSafeInteger(next.coins)||next.coins<0||!Number.isSafeInteger(next.plays))return;
   const delta=next.coins-session.wallet;
   if(!Number.isSafeInteger(career.gold+delta)||career.gold+delta<0)return;
   career.gold+=delta;
   session.wallet=next.coins;
 }
 session.seq=d.seq;
 (venue.cardStore??={})[d.key]=d.value;
 stashLife()
}
addEventListener('message',event=>{
 const s=raidSession,d=event.data;
 if(!s||event.source!==s.frame.contentWindow||d?.channel!=='hall-raid')return;
 if(deskStatus(s.frame,d.action,exitArena))return;
 if(d.action==='return')exitArena();
 else if(d.action==='settle')recordArena(s,d);
 else if(d.action==='cards')receiveCards(s,d)
});

class PartnerRaid{
 constructor(v){this.venue=v;this.target=3;this.examiner={name:v.owner};this.hand=new RaidHand(deck(),2);this.raid=true;this.paid=false;this.wins=this.losses=0}
 get over(){return this.hand.winner>=0}
 step(hand){
  const h=this.hand;
  if(this.over)return false;
  return h.play(h.turn===0?hand:h.suggest(h.turn===2?5:6))
 }
}
