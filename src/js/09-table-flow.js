// 毫秒。以入桌为发牌起点，以亮出底牌为翻牌起点。所有动画使用局内时钟。
const pace={
 dealAt:350, interval:44, fall:176, gather:1280, stack:1470, open:1700, bidAt:2070,
 confirm:55, fullBid:1200, flip:325, read:1750, offer:960, flight:405, gap:100,
 toHand:520, spreadAt:125, inspect:380, settle:170
};
const handY=750.5;
function startDeal(){
 phase='deal';render();
 if(!reduced){
  const deck=document.createElement('div');deck.className='drawDeck';
  deck.setAttribute('aria-hidden','true');
  deck.innerHTML='<i></i>'.repeat(8);
  $('flight').append(deck);
  motion(deck,[
   {opacity:0,translate:'0 -64px',scale:'1.08'},
   {opacity:1,translate:'0 -42px',scale:'1',offset:.36},
   {opacity:1,translate:'0 0',scale:'1'}
  ],285,24,'ease-out');
  [...deck.children].reverse().forEach((el,i)=>{
    el.style.setProperty('--depth',7-i);
    motion(el,[{opacity:1},{opacity:0}],45,pace.dealAt+i*2.25*pace.interval,'linear','both')
  });
  if(watch()){
   // 自己候场时只展示发往三个叫分席的牌背。
   ids.forEach((id,j)=>{
    const [x,y]=portraitCenter(id);
    for(let i=0;i<6;i++){
     const el=packet($('flight'),800,320);
     motion(el,[{opacity:0,transform:'scale(.65)'},{opacity:1,transform:'scale(.88)',offset:.12},
      {opacity:.95,transform:'translate('+(x-800)*.83+'px,'+(y-320)*.83+'px) scale(.65)',offset:.81},
      {opacity:0,transform:'translate('+(x-800)+'px,'+(y-320)+'px) scale(.28)'}],
      285,pace.dealAt+(i*3+j)*pace.interval,'linear','both')
    }
   })
  }else fanDeal()
 }
 schedule(reduced?150:watch()?1650:pace.bidAt,()=>{$('flight').replaceChildren();askBid()})
}
function fanDeal(){
 // 洗的是入场次序，手牌对象和牌局用的随机序列不变。
 const cards=[...$('hand').children],span=handSpan(cards);
 const order=cards.map((_,i)=>i);
 let seed=cards.reduce((v,c)=>(v*67+(+c.dataset.v)+1)%2147483647,17);
 for(let i=order.length-1;i>0;i--){
   seed=seed*16807%2147483647;
   const k=seed%(i+1);[order[i],order[k]]=[order[k],order[i]]
 }
 const frame=(dx,dy,rot,scale,z,time,opts={})=>({
  transform:'translate('+dx+'px,'+dy+'px) perspective(720px) rotateX('+rot+'deg) scale('+scale+')',
  zIndex:z,offset:time/pace.open,...opts
 });
 order.forEach((final,i)=>{
  const card=cards[final],origin=handLeft(cards)+span*final+handWidth/2;
  const at=pace.dealAt+pace.interval*i,land=at+pace.fall;
  const start=800-origin,dx=(i-final)*span,center=handMid-origin,z=i+1;
  const pip=card.querySelector(':scope > .suitInk');
  if(pip&&final!==cards.length-1)motion(pip,[{visibility:'visible'},{visibility:'visible'}],pace.stack+12,0,'linear','none');
  motion(card,[
   frame(start,310-handY,53,.65,z,0,{opacity:0}),
   frame(start,310-handY,53,.65,z,at,{opacity:0}),
   frame(start,310-handY,53,.65,z,at+4,{opacity:1,easing:'cubic-bezier(.28,.08,.68,.76)'}),
   frame(dx,0,0,1,z,land,{opacity:1}),
   frame(dx,0,0,1,z,pace.gather,{easing:'cubic-bezier(.48,.01,.68,.94)'}),
   frame(center,0,0,1,z,pace.stack),
   frame(center,0,0,1,final+1,pace.stack+14,{easing:'cubic-bezier(.24,.08,.26,1)'}),
   frame(0,0,0,1,final+1,pace.open)
  ],pace.open,0,'linear')
 })
}

function sayBid(n){
 if(phase!=='bid'||![0,1,2,3].includes(n)||(n!==0&&n<=high()))return;
 bids[slot]=n;ping(n?535+n*60:320);
 if(n!==3&&slot<2){slot++;return askBid()}
 if(!high()){
  passesInRow++;phase='redeal';render();
  if(passesInRow<3)return schedule(1280,rotateBidders);
  return schedule(1280,()=>{forcedLord=true;bids[0]=1;confirmLord()})
 }
 confirmLord()
}
function askBid(){
 phase='bid';
 const mine=ids[slot]===0&&!auto&&!threePassDemo&&!presetBid();
 const preset=example==='boss'?[1,3,0]:example==='middle'?[0,3,0]:example==='toRed'?[3,0,0]:example==='toBlue'?[1,0,0]:example==='toMe'?[3,0,0]:example==='blueLord'?[1,3,0]:[1,0,2];
 const ai=threePassDemo?0:scripted&&!passesInRow?preset[slot]:matchId===6||passesInRow?aiBid(slot):[[1,2,0],[1,2,0],[],[],[1,0,3],[1,3,0],[]][matchId][slot];
 const wait=threePassDemo?835:slot===0?2040:1440;
 schedule(mine?15000:wait,()=>sayBid(mine||ai<=high()?0:ai),mine);render()
}
// 叫分落定后，按钮和牌面各走自己的时间线。早选的加倍结果在换位完成后结算。
let offered=false,earlyPick=null,offerElapsed=0;
function resetOffer(){offered=false;earlyPick=null;offerElapsed=0}
function offerDuringReveal(){
 if(offered||reduced||watch()||auto||!afterPick().includes(0))return;
 offered=true;field();timing();riseIn($('actions'),165,0,9)
}
function doubleKeys(){return action('no','不加倍')+clock()+action('yes','加倍','hot')}
function earlyAction(yes){
 if(!offered||earlyPick!==null)return;
 earlyPick=yes;ping(523);field()
}
function confirmLord(){
 mult=high();landlord=bids.indexOf(mult);exchange=landlord===1?-1:2-landlord;phase='confirm';render();
 // 叫满 3 分直接结束竞叫，保留读分时间，包括减少动效模式。
 const readBid=high()===3?pace.fullBid:(reduced?0:pace.confirm);
 schedule(readBid,()=>{
  phase='flip';render();ping(665);
  for(const el of $('people').querySelectorAll('.dsSeat:not([hidden]):is(.land,.farm)'))changeLook(el);
  schedule(reduced?900:pace.flip+pace.read,collectBottom)
 })
}
// 在牌桌坐标系里记录起点，避免横竖屏旋转、缩放影响轨迹。
function collectMine(sorted,finish){
 const hand=$('hand'),kit=$('centerKit');
 const before=new Map([...hand.children].map(el=>[el,{
  x:el.offsetLeft-hand.offsetWidth/2,label:el.querySelector('.id').offsetWidth
 }]));
 const from=new Map([...kit.children].map(el=>[+el.querySelector('.card').dataset.v,{
  x:kit.offsetLeft-kit.offsetWidth/2+el.offsetLeft+el.offsetWidth/2,
  y:kit.offsetTop-kit.offsetHeight/2+el.offsetTop+el.offsetHeight/2,
  w:el.offsetWidth,h:el.offsetHeight
 }]));
 const spread=pace.toHand-pace.spreadAt,dropAt=pace.toHand+pace.inspect,total=dropAt+pace.settle;
 showHand({incoming:sorted});
 const height=hand.offsetHeight,raised='translateY(-'+Math.round(height*.19)+'px)';
 const centerY=hand.offsetTop+height/2;
 // 与本次 tick 同帧起算，避免等浏览器下一帧启动合成时落后于加倍按钮。
 const start=document.timeline.currentTime;
 const animate=(...args)=>{
  const animation=motion(...args);
  if(animation?.playState==='running'&&start!=null)animation.startTime=start
 };
 animate(hand.querySelector('.roleCorner'),[{opacity:0},{opacity:1}],70,dropAt+30,'linear');
 const slide=(el,dx)=>animate(el,[{translate:dx+'px 0'},{translate:'0 0'}],spread,pace.spreadAt,'cubic-bezier(.25,.12,.45,1)');
 [...hand.children].forEach((el,i)=>{
  const origin=from.get(+el.dataset.v),left=el.offsetLeft-hand.offsetWidth/2;
  if(!origin){
   // 先保留原来 17 张牌的位置，再让出空位。点数栏也随牌距一起收窄。
   const old=before.get(el),label=el.querySelector('.id');
   slide(el,old.x-left);
   slide(label,(old.label-label.offsetWidth)/2);
   return
  }
  const dx=origin.x-hand.offsetLeft-left-handWidth/2,dy=origin.y-centerY;
  // 飞行时三张牌在最上层，抵达后按手牌顺序叠放，露出牌头再一起落平。
  animate(el,[{zIndex:i+1},{zIndex:i+1}],pace.toHand,0,'linear','none');
  animate(el,[
   {transform:'translate('+dx+'px,'+dy+'px) scale('+origin.w/handWidth+','+origin.h/height+')',easing:'cubic-bezier(.32,.52,.68,1)'},
   {transform:raised,offset:pace.toHand/total},
   {transform:raised,offset:dropAt/total,easing:'ease-in-out'},
   {transform:'translateY(0)'}
  ],total,0,'linear')
 });
 schedule(total,finish)
}
function collectBottom(){
 const target=ids[landlord],local=target===0;
 $('flight').replaceChildren();
 phase='collect';root.dataset.phase=phase;field();timing();
 function finishCollection(){
  initTable();phase='received';render();ping(853);
  if(local)offerDuringReveal();else pulseAt(target);
  schedule(reduced?100:exchange>=0?320:125,exchange>=0?handOff:completeSeats)
 }
 if(reduced)return schedule(80,finishCollection);
 if(local)return collectMine(hands[landlord].concat(bottom).sort((a,b)=>Ddz.rank(b)-Ddz.rank(a)),finishCollection);
 const qty=$('p'+target).querySelector('.qty'),[px,py]=portraitCenter(target);
 const tx=px-66+qty.offsetLeft+qty.offsetWidth/2,ty=py-66+qty.offsetTop+qty.offsetHeight/2;
 [...$('centerKit').children].forEach((el,i)=>{
  const dx=tx-800-(i-1)*132,dy=ty-312;
  const at=(ratio,k,opacity)=>({transform:'translate('+dx*ratio+'px,'+dy*ratio+'px) scale('+k+')',opacity});
  motion(el,[at(0,1,1),{...at(.52,.72,1),offset:.54},{...at(.957,.395,1),offset:.89},at(1,.32,0)],
   pace.flight,(target===3?2-i:i)*pace.gap,'cubic-bezier(.31,.03,.45,1)','both')
 });
 schedule(pace.flight+2*pace.gap+15,finishCollection)
}

function pulseAt(id,delay=0){
 const el=$('p'+id);
 motion(el.querySelector('.box'),[{boxShadow:'0 0 0 transparent'},{boxShadow:'0 0 0 5px var(--rim),0 0 42px var(--glare)',offset:.34},{boxShadow:'0 0 0 transparent'}],560,delay);
 motion(el.querySelector('.qty'),[{scale:'1'},{scale:'1.34',color:'#ffe473',offset:.3},{scale:'1'}],516,delay)
}
function handOff(){
 // 轮次和整副牌都属于逻辑席位，只在动画结束时更换操作人。
 const from=ids[exchange],to=idleOf(ids);
 if(from===0&&!reduced){
  for(const [i,el] of [...$('hand').children].entries()){
   const x=el.offsetLeft+handLeft(hands[exchange])+91;
   exitMotion(el,[{transform:'none',opacity:1},{transform:'translate('+(222-x)+'px,-148px) scale(.26) rotateY(90deg)',opacity:.4},{transform:'translate('+(215-x)+'px,-155px) scale(.2) rotateY(90deg)',opacity:0}],355,i*10,'ease-in-out')
  }
  return schedule(518,()=>travel(from,to))
 }
 travel(from,to)
}
// 交接过程中仍在原来的四个座位上计数。牌到齐、原席清空后才开始三人换位。
function transferCount(n){
 const write=(id,num)=>{
  const box=$('p'+id),counter=box.querySelector('.qty');
  if(counter&&counter.textContent!==String(num))counter.textContent=num;
  box.dataset.count=String(num)
 };
 write(ids[exchange],17-n);write(idleOf(ids),n)
}
function travel(from,to){
 clearExits();phase='handoff';render();transferCount(0);
 const [x,y]=from===0?[220,606]:portraitCenter(from);
 const [tx,ty]=to===0?[268,688]:portraitCenter(to);
 const pack=document.createElement('div');pack.className='bunch';
 pack.setAttribute('aria-label',nm[from]+'交给'+nm[to]+' 17 张');
 $('flight').append(pack);
 if(!reduced){
  const dx=tx-x,dy=ty-y;
  const key=(u,lift,rot,zoom,alpha)=>({opacity:alpha,transform:'translate('+(x+dx*u)+'px,'+(y+dy*u+lift)+'px) rotate('+rot+'deg) scale('+zoom+')'});
  for(let j=0;j<17;j++){
   const el=packet(pack,0,0),r=(j-8)*.85;
   motion(el,[key(0,0,0,.32,0),{...key(.16,20,6+r,.74,1),offset:.21},
    {...key(.52,from&&to?56:-74,-6+r,.87,1),offset:.52},{...key(.91,6,-5,.63,1),offset:.85},key(1,0,0,.25,0)],504,30*j,'linear','both')
  }
 }
 schedule(reduced?170:1010,transferDone)
}
function transferDone(){
  const to=idleOf(ids);
  transferCount(17);$('flight').replaceChildren();pulseAt(to);ping(735);
  schedule(reduced?80:236,completeSeats)
}
function completeSeats(){
 const old=ids.slice(),out=exchange<0?idleOf(old):old[exchange],incoming=idleOf(old),transfer=exchange>=0;
 const ghost=$('p'+out).cloneNode(true);
 ghost.removeAttribute('id');ghost.setAttribute('aria-hidden','true');
 const assist=old[landlord]===0;
 ids=afterPick();
 phase='enter';render({deal:incoming===0&&transfer||watch(),delay:reduced?0:watch()?565:0});
 if(!reduced){
  if(!assist){
   $('flight').append(ghost);
   motion(ghost,[{opacity:1,scale:'1'},{opacity:0,scale:'.66',translate:'0 -27px'}],310,0,'ease-in','both')
  }
  for(const id of ids){
   const el=$('p'+id),[x,y]=posCache[id],[tx,ty]=portraitCenter(id),dx=x-tx,dy=y-ty;
   const status=el.querySelector('.seatStatus');
   if(dx||dy){
    const curve=(y===300&&ty===300)?(x>tx?-125:125):id===1&&watch()?32:-36;
    motion(el,[
     {transform:'translate('+dx+'px,'+dy+'px)'},
     {transform:'translate('+dx*.48+'px,'+(dy*.50+curve)+'px) scale(.8)',offset:.53},
     {transform:'translate(0,0) scale(1.05)',offset:.91},{transform:'none'}
    ],765,50,'cubic-bezier(.44,.06,.28,1)');
    riseIn(status,210,612,9)
   }
   if(transfer&&id===incoming)changeLook(el,dx||dy?325:70)
  }
  if(watch()){
   // 小蓝落座后，在地主框左上角显出本人头像。
   motion($('p1').querySelector('.ownerSkin'),[
    {opacity:0,scale:'.65',translate:'0 12px'},
    {opacity:1,scale:'1.1',translate:'0 -3px',offset:.7},
    {opacity:1,scale:'1',translate:'0 0'}
   ],288,582,'ease-out','backwards')
  }
  if(assist){
   const bud=$('p0').querySelector('.blueSkin');
   const [x,y]=posCache[1],[homeX,homeY]=posCache[0];
   motion(bud,[
     {translate:(x-homeX+41)+'px '+(y-homeY+78)+'px',scale:'1.84'},
     {translate:'431px -371px',scale:'1.38',rotate:'-9deg',offset:.47},
     {translate:'0 4px',scale:'.92',rotate:'5deg',offset:.86},
     {translate:'0 0',scale:'1',rotate:'0deg'}
   ],842,0,'ease-in-out','backwards')
  }
 }
 schedule(reduced?180:1100,()=>{$('flight').replaceChildren();askDouble()})
}
// 头像主体与小头像属于同一个牌位。仅改变两层的显示比例，不改动牌局数据。
function animateHandoff(){
 if(reduced)return;
 const el=$('p0');
 for(const name of ['.ownerSkin','.blueSkin']){
  const part=el.querySelector(name);
  for(const a of part.getAnimations())a.cancel();
  const entering=(name==='.blueSkin')===delegated();
  const frames=[
   {transform:'translate(-41px,-78px) scale(.47)',opacity:.3},
   {transform:'translate(-17px,-52px) scale(.65)',opacity:.85,offset:.4},
   {transform:'translate(0,2px) scale(1.05)',opacity:1,offset:.82},
   {transform:'translate(0,0) scale(1)',opacity:1}
  ];
  const anim=motion(part,frames,475,0,'ease-in-out');
  if(!entering)anim.effect.updateTiming({direction:'reverse'})
 }
 motion(el.querySelector('.who'),[{opacity:.48},{opacity:1}],330);pulseAt(0)
}

function rotateBidders(){
 const all=fullOrder(ids),line=all.slice(1);
 if(!watch())exitMotion($('hand'),[{opacity:1,translate:'0 0'},{opacity:0,translate:'0 72px'}],330);
 exitMotion($('centerKit'),[{opacity:1,scale:'1'},{opacity:0,scale:'.55'}],320);
 const tags=all.map(i=>$('p'+i).querySelector('.role'));
 tags.forEach((el,i)=>{
  const src=all[i],dst=all[(i+1)%4],xy=id=>[posCache[id][0],posCache[id][1]-66+$('p'+id).querySelector('.role').offsetTop];
  const [x,y]=xy(src),[xx,yy]=xy(dst),dx=xx-x,dy=yy-y;
  exitMotion(el,[{transform:'none'},{transform:'translate('+dx/2+'px,'+(dy/2+(i%2?70:-62))+'px) scale(1.06)'},{transform:'translate('+dx+'px,'+dy+'px)'}],830,0,'ease-in-out')
 });
 schedule(reduced?100:840,()=>begin(matchId,{keep:true,full:true,line,snapshot:cardsFor(6),rotated:true,passCount:passesInRow,demo:threePassDemo}))
}

function initTable(){
 p=Ddz.start(hands,landlord,bottom,[1,2,0])
}
function askDouble(){
 phase='double';const mine=!watch()&&!auto;
 const pick=earlyPick,remaining=Math.max(0,10000-offerElapsed);resetOffer();
 if(mine&&pick!==null)return chooseDouble(pick);
 schedule(mine?remaining:1380,()=>chooseDouble(mine?false:null),mine);render()
}
// 同一步更新实战总倍数和结算明细，避免从最后一手倒推连炸和春天。
let roundFactors=[];
function recordFactor(label,value){
 roundFactors.push({label,value});
 mult*=value
}
function seatFactor(seat,action){
 return (seat===landlord?'地主':'农民')+' · '+nm[ids[seat]]+action
}
function applyDoubles(choices){
 doubles=choices;
 roundFactors=[];mult=1;
 const score=high();
 recordFactor(forcedLord?'连续不叫，默认 1 分':'地主叫 '+score+' 分',score);
 // 以玩家视角排列加倍项，后续事件按实际出牌顺序追加。
 for(const id of nm.keys()){
  const seat=ids.indexOf(id);
  if(seat>=0&&choices[seat])recordFactor(seatFactor(seat,'加倍'),2)
 }
}
function commitPlay(m,animate=false){
 Ddz.commit(p,m,landlord);
 for(const bonus of [p.bonus,p.spring]){
  if(!bonus)continue;
  if(animate&&!reduced)queueBoost(bonus,mult);
  recordFactor(bonus===p.spring?bonus:seatFactor(p.turn,'打出'+bonus),2)
 }
}
function chooseDouble(yes){
 if(phase!=='double')return;
 applyDoubles(ids.map((id,s)=>id===0&&yes!==null?yes:doubleAI(p.hands[s])));
 phase='doubled';render();ping(523);schedule(1270,()=>nextTurn())
}
function openingPair(){
 const two=p.hands[landlord].filter(c=>c.value===26||c.value===25);
 const pair=p.legal.find(m=>m.name==='对子'&&m.high===6);
 return pair&&two.length===2?{...pair,cards:two}:p.choice
}
const aiThinkMs=1450;
function nextTurn(deal=false){
 phase='play';proposal=null;sharedMs=null;sel.clear();moveDrag=null;hint=0;shownHint=null;
 if(p.actions===0&&ids[landlord]===2&&[0,1,2].includes(matchId))p.choice=openingPair();
 if(p.actions===1&&matchId===1&&p.turn!==landlord&&ids[p.turn]===1&&p.lead)p.choice=null;
 const mine=myMove();advice=makeAdvice();
 if(blueTurn())return propose(deal);
 const aiTime=matchId===8&&p.actions===sideExample.moves.length?8000:matchId===1&&p.actions===1?2450:aiThinkMs;
 schedule(mine?(p.legal.length?18000:3200):aiTime,()=>move(mine&&p.lead?null:blueChoice()),mine);
 partnerTurn();render({deal});if(mine)ping(638)
}
function move(m){
 if(phase!=='play'||(!m&&!p.lead))return;
 const who=player(),fromHand=who===0||watchingBlue()&&who===1;
 let origin;
 if(m&&fromHand){
  const list=p.hands[p.turn],step=handSpan(list),left=handLeft(list);
  const positions=m.cards.map(c=>{const n=list.indexOf(c);return n*step+(n===list.length-1?handWidth:step)/2});
  origin=[left+(Math.min(...positions)+Math.max(...positions))/2,planning()||sel.size?736:768]
 }
 proposal=null;sel.clear();advice=null;shownHint=null;moveDrag=null;endPartnerTurn();commitPlay(m,true);afterBlueMove(p.turn,m);
 phase='played';render();
 if(m){
   const el=document.querySelector('.latest');if(el){
   const {cx,cy,w}=tableZone(p.turn,m.cards.length);
   const approach=portraitCenter(ids[p.turn])[0]<800?-1:1;
   const dx=origin?origin[0]-cx:approach*(w*.29+12),dy=origin?origin[1]-cy:0;
   const frame=(x,y,scale,opacity)=>({transform:'translate(-50%,-50%) translate('+x+'px,'+y+'px) scale('+scale+')',opacity});
   const flight=[frame(dx,dy,.38,.58)];
   if(origin)flight.push({...frame(0,Math.min(136,dy*.5),.68,.97),offset:.49});
   flight.push(frame(0,0,1,1));
   animateEl(el,flight,238)
   }
   ping(460,.08);ping(365,.1,.065)
 }else ping(253);
 if(p.winner)return schedule(Math.max(p.spring?1100:345,boostTimeLeft()),finish);
 schedule(m?780:720,()=>{Ddz.next(p,landlord);nextTurn()})
}
