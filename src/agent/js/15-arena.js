// Isolate the supplied four-person arena from the career prototype's DOM and timers.
let raidSession=null;
function enterArena(preview=null){
 if(raidSession||(!preview&&screen!=='lobby'))return;
 if(!preview&&career.gold<2400){
  return show('hBox','金币不足','<p>攻擂需要至少 2,400 金币。可以先领取牌馆收益。</p>',act(backHub(),btn('manageH','去领取')))
 }
 closeBox();clearTimeout(timer);exam=null;screen='arena';
 const frame=document.createElement('iframe');
 frame.id='raidArena';frame.title='牌馆攻擂';frame.setAttribute('sandbox','allow-scripts');
 frame.style.cssText='position:fixed;inset:0;border:0;width:100%;height:100%;display:block;background:#0a1e3a;z-index:1000';
 const session=raidSession={frame,round:0};
 frame.srcdoc=arenaDocument.replace('/*HALL_STATE*/null',JSON.stringify({gold:career.gold,fame:venue.fame,books:!inB(),preview,quiet:document.body.classList?.contains?.("stillH")||false,first:!venue.played,w:innerWidth,h:innerHeight}));
 $('game').inert=true;
 frame.addEventListener('load',fitArena);
 document.body.appendChild(frame);
 frame.focus()
}
function fitArena(){
 const f=raidSession?.frame;
 if(f?.contentWindow)f.contentWindow.postMessage({channel:'hall-size',w:f.clientWidth,h:f.clientHeight},'*')
}
addEventListener('resize',fitArena);
function exitArena(){
 if(!raidSession)return;
 const {frame}=raidSession;raidSession=null;
 frame.remove();$('game').inert=false;go('lobby');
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
}
addEventListener('message',event=>{
 const s=raidSession,d=event.data;
 if(!s||event.source!==s.frame.contentWindow||d?.channel!=='hall-raid')return;
 if(d.action==='return')exitArena();
 else if(d.action==='settle')recordArena(s,d)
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
