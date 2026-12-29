/* 牌馆攻擂。活动流程和牌桌共用同一时钟，避免切换场景后旧回调继续执行。 */
let view='',initialIds=[],leadMode=0,coinMode='defend',blueFirst=false,counting=null;
let practice=false,profileFame=1690,appliedResult=null;
const titles=['星桥牌馆','流光牌馆'],baseValue=100,initialValue=10000;
const signed=v=>(v>0?'+':'')+num(v);
const shortRound=()=>'本局';
const totalsOf=totals=>[totals[0]+totals[1],totals[2]+totals[3]];
const boardPoints=()=>historyList.length?historyList.at(-1).sides.slice():[initialValue*2,initialValue*2];

const winLabel=r=>r.lordWins?'地主胜':'农民胜';
const idleOf=line=>nm.findIndex((_,i)=>!line.includes(i));
const panorama=()=>'<div class="panorama"></div><div class="shade"></div>';
const gem=(a,t,c='',dis=false)=>btn(a,t,'gem '+c,dis);
const branch='<svg viewBox="0 0 46 74" aria-hidden="true" fill="currentColor"><path d="M42 71Q3 55 15 10Q7 51 43 68ZM15 20Q10 9 24 1Q22 15 15 20M12 32Q1 28 5 13Q14 21 12 32M13 41Q2 39 1 26Q10 31 13 41M17 52Q5 52 1 40Q14 44 17 52M26 62Q12 65 6 54Q19 54 26 62M37 69Q24 76 16 67Q27 63 37 69M14 32Q14 18 26 14Q24 25 14 32M15 43Q14 32 26 27Q24 39 15 43M20 53Q18 42 29 37Q27 48 20 53M29 62Q22 52 33 47Q34 56 29 62M39 68Q33 57 40 54Q45 62 39 68"/></svg>';
icons.record='<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/>';
function resetMatch(demo=false){
 feedback=[];proposal=null;sharedMs=null;auto=false;
 historyList=[];practice=demo;appliedResult=null;round=1;
 points=opening=boardPoints();snapshot=null;initialIds=[];matchId=6;ids=[];p=null;landlord=-1;bids=[];
}
function showFlow(name,markup){
 lucky.starStop();
 outcomeFrame=null;
 clearStrategy();clearBoosts();
 proposal=null;
 clearExits();counting=null;callback=null;moveDrag=null;modal='';hold=false;phase='journey';view=name;
 root.classList.remove('flip','inBid','paused','landing');root.classList.add('inFlow');
 $('scrim').replaceChildren();$('journey').innerHTML=markup;
 $('journey').dataset.step=name;
 drawDock();playMotion()
}
function leaveFlow(){
 outcomeFrame=null;
 view='';counting=null;$('journey').replaceChildren();root.classList.remove('inFlow')
}
function crestPanel(k,value){
 const side=k?'守擂':'攻擂';
 return `<div class="blade ${team(k*2)}"><div class="rail"></div>${crest()}<span class="clubname">${titles[k]}</span>${value===undefined?'<span class="duty">'+side+'</span>':'<span id="side'+k+'" class="total '+(num(value).length>8?'tinyScore':num(value).length>6?'compact':'')+'">'+num(value)+'</span>'}</div>`
}
function actor(id,x,rig=false){
 return `<div class="actor ${team(id)} ${id===1||id===2?'robot':''}" style="--x:${x}px"><i class="portrait ${art[id]}${rig?' rig':''}">${rig?'<span class="joint fixed"></span>'+([1,2].includes(id)?'<span class="servo"></span>':'')+'<span class="joint limb"></span><span class="glare"></span>':''}</i><div class="tagplate">${suit(id)}　${nm[id]}</div></div>`
}
function home(replay=false){
 lucky.start(false);
 resetMatch();showFlow('home',panorama()+`<section class="baseHome blue">${actor(0,268)+actor(1,600)}${crest()}<div class="gild">星桥牌馆</div><div class="homeStat">牌馆名望　${num(profileFame)}</div>${gem('match','开始攻擂<i class="matchStar" aria-hidden="true"></i>')}</section>`);
 lucky.starWelcome(replay)
}
function arenaMatch(forced=''){
 resetMatch(!!forced);
 showFlow('versus',panorama()+`<section class="duel" aria-label="星桥牌馆对阵${titles[1]}">
 ${crestPanel(0)+crestPanel(1)}${actor(0,164,true)+actor(3,1436,true)+actor(1,448,true)+actor(2,1152,true)}
 <div class="duelMark"><div class="vsSpace"><b class="gild">VS</b></div></div>
 <div id="coinMount" aria-hidden="true"></div>
 <div class="orderPrompt"><div class="coinTitle gild" id="coinTitle"></div><div id="coinInfo" class="coinNote"></div></div>
 </section>`);
 // VS 在第 710 毫秒落稳，再停留 750 毫秒。硬币从字标下方的光线抛出。
 if(forced)$('coinMode').value=forced;
 schedule(reduced?800:1460,()=>toss(forced||coinMode))
}
function nextOrder(ours){
 // 先叫方占首席和末席。次叫方优先安排上一局观战的成员，首局默认小蓝次叫。
 const first=ours?leadMode:3,last=historyList.at(-1),reserve=last?.rest;
 const second=last&&blue(reserve)!==ours?reserve:ours?2:1;
 return [first,second,first^1]
}
function toss(mode){
 if(view!=='versus')return;
 blueFirst=mode==='random'?Math.random()<.5:mode==='attack';
 const side=k=>'<div class="coinSide '+team(2*k)+'">'+crest()+'</div>';
 view='toss';$('journey').dataset.step=view;
 $('coinMount').innerHTML=`<div class="tokenBox"><div class="token air ${blueFirst?'':'reverseSide'}">${side(0)+side(1)}</div></div>`;
 ping(812,.16);ping(1050,.14,.17);
 playMotion();schedule(reduced?380:1320,()=>lockOrder(blueFirst))
}
function lockOrder(ours){
 const line=nextOrder(ours);
 view='locked';$('journey').dataset.step=view;
 $('coinTitle').textContent=(ours?'我方':'对方')+'先叫地主';
 $('coinInfo').innerHTML=`<div class="lockedOrder">${line.map((id,i)=>'<span><small>'+order[i]+'</small><b>'+nm[id]+'</b></span>').join(icon('arrow',23))}</div><div class="idleHint">${nm[idleOf(line)]}本轮候场</div>`;
 ping(615);playMotion();
 schedule(1350,()=>clash(line))
}
function clash(line){
 if(view!=='locked')return;
 view='clash';$('journey').dataset.step=view;
 const duel=$('journey').querySelector('.duel');
 const finishClash=()=>{begin(6,{round:1,line,keep:true});lucky.starSeat()};
 if(reduced)return schedule(80,finishClash);
 const run=(el,frames,ms,delay=0,ease='ease-in-out')=>exitMotion(el,frames,ms,delay,ease);
 duel.querySelectorAll('.orderPrompt,.duelMark,#coinMount,.tagplate').forEach(el=>run(el,[{opacity:1},{opacity:0}],260));
 const pose=(selector,angles,delay)=>run(duel.querySelector(selector+' .limb'),angles.map(a=>({rotate:a+'deg'})),780,delay);
 // 蓝方先抬下巴挑衅，红方压眉点头回应。
 pose('.me',[0,-7,-6,3,-3],0);
 pose('.cap',[0,4,7,-5,2],280);
 duel.querySelectorAll('.actor').forEach(el=>{
  const d=el.classList.contains('blue')?1:-1,bot=el.classList.contains('robot');
  const delay=bot?720:d>0?120:410;
  run(el.querySelector('.glare'),[{opacity:0,scale:'.2 1'},{opacity:1,scale:'2.5 1'},{opacity:0,scale:'.4 1'}],360,delay);
  if(!bot){
   run(el,[{translate:'0 0',rotate:'0deg'},{translate:d*35+'px -8px',rotate:d*2+'deg',offset:.42},{translate:d*55+'px 2px',rotate:d*4+'deg'}],1250);
   return
  }
  const fist=el.querySelector('.limb');
  run(fist,[{rotate:'0deg',translate:'0 0'},{rotate:-d*34+'deg',translate:'0 -5px',offset:.36},{rotate:-d*19+'deg',translate:-d*4+'px 0',offset:.64},{rotate:d*17+'deg',translate:d*10+'px -4px',offset:.82},{rotate:d*9+'deg',translate:d*4+'px 0'}],1000,420);
  run(el,[{translate:'0 0',rotate:'0deg'},{translate:-d*39+'px 18px',rotate:-d*10+'deg',offset:.57},{translate:d*191+'px -100px',rotate:d*5+'deg',offset:.79},{translate:d*168+'px -75px',rotate:d*2+'deg'}],1000,450,'linear')
 });
 duel.insertAdjacentHTML('beforeend','<div class="impact"><i></i><i></i><span class="pulse"></span>'+ '<span class="spark"></span>'.repeat(26)+'<b>开战</b></div>');
 const impact=duel.querySelector('.impact');
 run(impact,[{opacity:0},{opacity:1}],220,1020);
 impact.querySelectorAll('i').forEach((el,i)=>run(el,[{translate:(i?890:-890)+'px 0'},{translate:'0 0',offset:.52},{scale:'1 9',opacity:0}],484,988));
 run(impact.querySelector('.pulse'),[{scale:'.08',opacity:1},{scale:'3.6',opacity:0}],540,1240,'ease-out');
 impact.querySelectorAll('.spark').forEach((el,i)=>{
  const r='rotate('+i*137.5+'deg) ';
  run(el,[{transform:r+'translateX(0px) scaleX(.2)',opacity:1},{transform:r+'translateX('+(280+i%7*81)+'px) scaleX(1.45)',opacity:0}],410+i%5*48,1240,'ease-out')
 });
 run(impact.querySelector('b'),[{scale:'1.42',opacity:0},{scale:'1',opacity:1}],190,1240,'ease-out');
 motion(duel,[0,-10,6,-3,1,0].map(x=>({translate:x+'px 0'})),200,1240,'linear');
 schedule(1240,()=>{
  ping(122,.19);ping(405,.12,.06/rate);
  run($('journey'),[{opacity:1},{opacity:0}],235,460);
  schedule(700,finishClash)
 })
}
