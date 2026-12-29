// 所有排名与队分都由四名成员的同一份记录计算。观战者没有分数转移。
function saveRound(line,seats,lord,lordWins,call,factor,bonus=''){
 const previous=historyList.at(-1)?.totals||Array(4).fill(initialValue);
 const rest=idleOf(seats),unit=baseValue*factor*(lordWins?1:-1);
 const delta=nm.map((_,id)=>id===rest?0:id===lord?unit*2:-unit);
 const totals=previous.map((v,id)=>v+delta[id]),sides=totalsOf(totals);
 const record={n:historyList.length+1,line:line.slice(),seats:seats.slice(),lord,lordWins,call,factor,bonus,base:baseValue,factors:roundFactors.slice(),rest,delta,totals,sides,teamGain:delta[0]+delta[1]};
 historyList.push(record);points=sides.slice();round=record.n;return record
}
// 单局原型的名望变化暂用示例值，金币由两名队员本局的变化相加。
const fameStep=10;
function finish(){
 if(phase!=='played'||!p.winner)return;
 const r=saveRound(initialIds,ids,ids[landlord],p.winner==='landlord',high(),mult,p.spring||'');
 const won=r.teamGain>0;
 r.fame=won?fameStep:-fameStep;
 r.outcome=r.lordWins?'地主方胜利':'农民方胜利';
 if(!practice&&appliedResult!==r){profileFame+=r.fame;appliedResult=r}
 ping(won?523:349,.35);ping(won?659:294,.35,.15);ping(won?784:220,.55,.32);
 announceWinner(r)
}
// 红狮和蓝鹰沿用入场队徽。两个阵营始终左右固定，击破方向由本局胜方决定。
function crestClash(stage,won){
 const direction=won?1:-1,hit=675,burst=990;
 const fx=(el,frames,ms,delay=0,easing='linear')=>motion(el,frames,ms,delay,easing,'both');
 const pose=(x,s,tilt=0)=>({transform:'translateX('+x+'px) rotate('+tilt+'deg) scale('+s+')'});
 for(const side of [-1,1]){
  const wins=side!==direction;
  const group=document.createElement('div');
  group.className='rush '+(side<0?'blue':'red')+(wins?' breaksThrough':' shattered');
  group.innerHTML='<div class="rushTrail"></div><div class="rushBadge">'+crest()+'</div>';
  stage.append(group);
  const rest=side*114;
  const drive=[
   {...pose(side*1020,.75,side*14),opacity:0,easing:'ease-out'},
   {...pose(side*360,1.08,-side*5),opacity:1,offset:.47,easing:'ease-in'},
   {...pose(rest,1),offset:.65},{...pose(side*137,.94,side*6),offset:.72},
   {...pose(side*115,1.02,-side*2),offset:.88},{...pose(rest,1),offset:1}
  ];
  fx(group,drive,900,hit-585);
  const badge=group.querySelector('.rushBadge'),trail=group.firstElementChild;
  if(wins){
   motion(group,[pose(rest,1),{...pose(direction*69,1.18,-side*8),offset:.39},pose(direction*1010,1.04,-side*12)],460,burst,'ease-in','forwards');
   fx(badge,[{opacity:1},{opacity:.96,offset:.67},{opacity:0}],435,burst);
   fx(trail,[{scale:'1 1'},{scale:'1.65 2.3',opacity:1,offset:.64},{scale:'2 3.3',opacity:0}],545,burst)
  }else{
   // 仍是一面盾。击破那一帧才切成不规则碎片，沿着胜方的冲击方向飞散。
   const edges=[[0,0],[36,0],[68,0],[100,0],[100,42],[100,100],[50,100],[0,100],[0,51]];
   for(let i=0;i<edges.length;i++){
    const a=edges[i],b=edges[(i+1)%edges.length],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    const shard=badge.cloneNode(true);
    shard.style.clipPath='polygon(47% 46%,'+a.join('% ')+'%,'+b.join('% ')+'%)';
    group.append(shard);
    const dx=side*(280+i%3*148)+(mid[0]-50)*4,dy=(mid[1]-49)*(6+i%4*1.6);
    fx(shard,[{opacity:0,transform:'none'},{opacity:1,offset:.005},{opacity:.96,offset:.45},
     {opacity:0,transform:'translate('+dx+'px,'+dy+'px) rotate('+(i%2?115:-107)+'deg) scale(.32)'}],430+i%4*45,burst,'ease-out')
   }
   fx(badge,[{opacity:1,filter:'brightness(1)'},{opacity:1,filter:'brightness(2.2)',offset:.98},{opacity:0}],112,burst-112);
   fx(trail,[{opacity:1},{opacity:0,translate:side*500+'px 0',scale:'1 .18'}],245,burst,'ease-in')
  }
 }
 stage.insertAdjacentHTML('beforeend','<div class="impactLight"></div><div class="impactWave"></div><div class="lightCut"></div>');
 fx(stage.querySelector('.impactLight'),[{opacity:0,scale:.3},{opacity:1,scale:1,offset:.14},{opacity:.47,scale:.65,offset:.48},{opacity:1,scale:1.6,offset:.64},{opacity:0,scale:'4 1.65'}],585,hit-30);
 fx(stage.querySelector('.impactWave'),[{scale:.05,opacity:0},{scale:.12,opacity:1,offset:.05},{scale:1.15,opacity:0}],410,hit,'ease-out');
 fx(stage.querySelector('.lightCut'),[{opacity:0,scale:'1 .18'},{opacity:1,scale:'1 1',offset:.24},{opacity:.75,offset:.78},{opacity:0,scale:'2.2 1.5'}],414,hit-20);
 fx(stage,[0,-10,8,-4,2,0].map(x=>({translate:x+'px '+x*.6+'px'})),185,hit);
 for(let i=0;i<46;i++){
  const spark=document.createElement('i'),second=i%2;
  spark.className='clashSpark';stage.append(spark);
  const angle=i*2.4,d=210+i*37%395,dx=d*(Math.cos(angle)+(second?direction*.8:0)),dy=d*Math.sin(angle);
  const line='rotate('+Math.atan2(dy,dx)+'rad)';
  fx(spark,[{transform:line+' scaleX(.1)',opacity:0},{opacity:1,offset:.17},{opacity:.9,offset:.54},
   {transform:'translate('+dx+'px,'+dy+'px) '+line+' scaleX('+(i%3+1)*.57+')',opacity:0}],375+i%7*42,(second?burst:hit)+i%5*15,'ease-out')
 }
}
function announceWinner(r){
 const won=r.teamGain>0,showAt=1370;
 showFlow('outcome',`<section class="sideWin ${won?'won':'lostGame'}" role="status">
  <div class="clashStage" aria-hidden="true"></div>
  <div class="winBand"></div><div class="winFlare"></div>
  <div class="victoryText">${branch}<b class="gild">${r.outcome}</b>${branch}</div>
 </section>`);
 root.classList.remove('inFlow');
 const el=$('journey').firstElementChild;
 if(reduced)return schedule(760,()=>resultPage(r));
 crestClash(el.querySelector('.clashStage'),won);
 motion($('journey'),[{opacity:0},{opacity:1}],300);
 motion(el.querySelector('.winBand'),[{scale:'1 0.02',opacity:0},{scale:'1 .16',opacity:1,offset:.35},{scale:'1 1'}],295,showAt-70);
 motion(el.querySelector('.winFlare'),[{scale:'.08',opacity:0,rotate:'0deg'},{scale:'1.1',opacity:1,rotate:'13deg',offset:.27},{scale:'1.27',opacity:.5,rotate:'38deg'}],1460,showAt-60,'ease-out');
 motion(el.querySelector('.victoryText'),[{opacity:0,scale:'1.5'},{opacity:1,scale:'.94',offset:.65},{scale:'1'}],354,showAt+38);
 for(let i=0;i<28;i++){
  const mote=document.createElement('i'),x=i%2?1:-1,y=Math.sin(i*3.7)*235;
  mote.className='winDust';el.append(mote);
  motion(mote,[{opacity:0,scale:'.24',translate:'0 0'},{opacity:1,offset:.29},{opacity:0,translate:x*(294+(i*97%400))+'px '+y+'px',scale:'1'}],780+i%6*95,showAt+55+i*10,'ease-out','both')
 }
 motion(el,[{opacity:1},{opacity:0,scale:1.08}],235,showAt+1275,'ease-in','both');
 schedule(showAt+1500,()=>resultPage(r))
}
const fameIcon=`<svg class="prizeIcon" viewBox="0 0 72 60" aria-hidden="true">
 <defs>
 <linearGradient id="fameFace" x2=".2" y2="1"><stop stop-color="#55b1ff"/><stop offset=".44" stop-color="#2670d7"/><stop offset="1" stop-color="#173b92"/></linearGradient>
 <linearGradient id="starGold" x2=".12" y2="1"><stop stop-color="#fffbc1"/><stop offset=".4" stop-color="#ffde66"/><stop offset="1" stop-color="#e6880c"/></linearGradient>
 </defs>
 <path fill="url(#fameFace)" stroke="#fff" d="M20 16 1 12l7 13 16 5M21 30 7 27l9 12 13 2M52 16l19-4-7 13-16 5M51 30l14-3-9 12-13 2"/>
 <path fill="url(#fameFace)" stroke="url(#starGold)" stroke-width="3" d="M36 3 58 12 54 41Q49 49 36 56 23 49 18 41L14 12Z"/>
 <path fill="url(#starGold)" stroke="#ffdfa1" d="m36 15 4.3 9.1L51 25.6l-7.5 7.3 1.7 10.4L36 38l-9.2 5.3 1.7-10.4-7.5-7.3 10.7-1.5Z"/>
</svg>`;
const goldIcon=`<svg class="prizeIcon" viewBox="0 0 64 60" aria-hidden="true">
 <circle cx="32" cy="31" r="26" fill="#d57908"/><circle cx="32" cy="29" r="26" fill="url(#goldEdge)" stroke="#ec9b0c" stroke-width="1.5"/>
 <circle cx="32" cy="29" r="20" stroke="#fff3a1" stroke-width="2" fill="#ffb619"/>
 <path fill="#fff5aa" stroke="#e1840d" stroke-width="1.7" d="M32 14 42 29 32 44 22 29Z"/>
</svg>`;
function factorPanel(r){
 const rows=r.factors.map(({label,value})=>'<li><span>'+label+'</span><b>× '+num(value)+'</b></li>').join('');
 return `<aside id="factorPanel" aria-label="倍数说明" hidden>
  <strong>倍数说明</strong><ul tabindex="0">${rows}</ul>
  <footer>总倍数<b>${num(r.factor)} 倍</b></footer></aside>`
}
function toggleFactors(open){
 const panel=$('factorPanel'),trigger=$('factorTrigger');
 if(!panel||!trigger)return;
 panel.hidden=!open;
 trigger.setAttribute('aria-expanded',String(open));
 if(open){
  const rows=panel.querySelector('ul');
  rows.scrollTop=0;
  rows.tabIndex=rows.scrollHeight>rows.clientHeight?0:-1;
  motion(panel,[{opacity:0,scale:'.95'},{opacity:1,scale:'1'}],145)
 }
}
function resultPage(r){
 const won=r.teamGain>0,score=signed(r.teamGain);
 showFlow('result',`<section class="teamEnd ${won?'won':'lostGame'}" aria-label="本局结算">
 <div class="summaryCard">
  <div class="endScene" aria-hidden="true"><div class="sceneArt"></div></div>
  <section class="reportBlock">
   <header><i></i><strong>${won?'胜利':'失败'}</strong><i></i></header>
   <div class="rewardLine"><span>${fameIcon}</span>牌馆名望<b class="teamFame">${signed(r.fame)}</b></div>
   <div class="rewardLine"><span>${goldIcon}</span>金币<b class="teamCoin">${score}</b></div>
   <div class="roundStats">
    <div>底分<b>${num(r.base)}</b></div>
    <button type="button" id="factorTrigger" data-a="factors" aria-controls="factorPanel" aria-expanded="false" aria-label="总倍数 ${num(r.factor)} 倍，查看倍数说明">总倍数<b>${num(r.factor)} 倍<i aria-hidden="true">!</i></b></button>
    <div>我方得分<b class="myScore">${score}</b></div>
   </div>
  </section>
 </div>
 ${factorPanel(r)}
 <div class="endButtons">${btn('home','结束攻擂','leaveArena')}${btn('match','继续攻擂','retryArena')}</div>
 </section>`);
 root.classList.remove('inFlow');
 const box=$('journey');
 motion(box.querySelector('.summaryCard'),[{opacity:0,scale:'.95',translate:'0 33px'},{opacity:1,scale:'1',translate:'0 0'}],310);
 box.querySelectorAll('.rewardLine,.roundStats').forEach((el,i)=>riseIn(el,225,110+i*65,12));
 riseIn(box.querySelector('.endButtons'),275,295,18)
}

function previewEnd(positive){
 // 演示栏沿用实际的结算流程，示例牌局不写入名望。
 begin(6,{line:[1,3,0],snapshot:exampleHand()});
 root.getAnimations({subtree:true}).forEach(a=>a.cancel());$('flight').replaceChildren();
 bids=[1,2,0];landlord=1;exchange=-1;practice=true;initTable();
 applyDoubles([false,true,true]);
 for(let n=0;n<160&&!p.winner;n++){
  // 两方先各出过牌，再演示指定一方走完，避免额外触发春天或反春。
  const opening=p.counts[landlord]<2;
  const favoured=(p.turn!==landlord)===positive;
  // 开头地主领出小牌，农民跟牌，地主收回牌权。
  const shouldPlay=!p.lead||(opening?(p.turn===landlord||p.lead.seat===landlord):favoured);
  const m=shouldPlay&&p.legal.find(x=>opening||!favoured?x.name==='单张':!bomb(x));
  commitPlay(m||null);
  if(!p.winner)Ddz.next(p,landlord)
 }
 if(!p.winner)throw Error('对局演示未结束');
 phase='played';render();finish()
}
function prefDrop(id,label,labels,sel){
 return '<select class="sceneSel alt" id="'+id+'" aria-label="'+label+'">'+labels.map(([k,t])=>'<option value="'+k+'" '+(String(k)===String(sel)?'selected':'')+'>'+t+'</option>').join('')+'</select>'
}
function exampleHand(){
 const all=Array.from({length:54},(_,value)=>({value,rank:value<52?ranks[value>>2]:value===52?'小':'大',suit:value<52?suits[value%4]:'王'}));
 const take=vs=>vs.map(n=>all.splice(all.findIndex(c=>c.value===n),1)[0]);
 const mine=take([49,42,40,41,39,36,37,35,32,22,21,17,14,10,9,7,3]);
 const bottom=take([46,28,19]),first=take([52,50,47,45,38,34,31,30,24,20,18,16,12,11,6,4,1]);
 return {hands:[first,mine,all.sort(byRank)],bottom}
}
function quick(a){
 const chosen={boss:[2,0,3],middle:[1,2,0],fig:[2,0,3],toBlue:[2,0,3],toMe:[3,1,2],toRed:[1,2,0],blueLord:[3,1,2],myLead:[0,2,1],myLast:[1,2,0]}[a];
 if(!chosen)return false;
 resetMatch(false);blueFirst=blue(chosen[0]);
 begin(6,{line:chosen,keep:true,example:a,snapshot:['fig','toBlue','boss'].includes(a)?exampleHand():null});return true
}
function matchClassic(){
 resetMatch(false);matchedLine=coinMode==='attack'?[leadMode,2,leadMode^1]:coinMode==='random'?nextOrder(Math.random()<.5):[2,0,3];
 const line=matchedLine.slice();blueFirst=blue(line[0]);
 showFlow('classic','<canvas id="introCanvas" width="1600" height="900"></canvas>'+btn('matchMenu',icon('menu',50),'plateMenu',false,'aria-label="菜单"'));
 const intro=classicArt($('introCanvas'),line);intro(0);introPaint=intro;
 schedule(reduced?1100:7100,goDesk)
}
function goDesk(){
 if(view!=='classic')return;
 const demo=coinMode==='defend';
 begin(6,{keep:true,line:matchedLine,snapshot:demo?exampleHand():null,example:demo?'fig':''})
}
let introPaint=()=>{};
function match(forced=''){
 if(classical&&!forced)return matchClassic();
 return arenaMatch(forced)
}
function drawDock(){
 const menuList=[['','演示场景'],['fig','我次叫 · 自由叫分'],['boss','我当地主 · 托管'],['toBlue','小蓝接牌'],['toMe','我接牌'],['toRed','我交牌后观战'],['blueLord','小蓝当地主'],['middle','对方次叫当地主'],['myLead','我首叫'],['myLast','我末叫'],['redeal','全员不叫'],['threePass','连续三轮不叫'],['s3','地主出牌 · 托管'],['s7','帮小蓝改牌'],['s8','农民出牌'],...teamDemos,['winDemo','结算 · 我方胜利'],['lossDemo','结算 · 我方失败'],['original','竞技场匹配']];
 const pre=['home','versus','toss','locked','clash','classic'].includes(view);
 const settings=pre?prefDrop('coinMode','抛币结果',[['defend','对方先叫'],['attack','我方先叫'],['random','随机抛币']],coinMode)+prefDrop('leadMode','我方先叫时首发',[[0,'本人首发'],[1,'小蓝首发']],leadMode):'';
 const controls=!view?btn('again',icon('again',21)+'重来')+btn('manual',manual&&matchId!==7?'手动 · 不限时':'倒计时',manual&&matchId!==7?'on':'',matchId===7):'';
 const paused=btn('pause',icon(hold?'play':'pause',20)+(hold?'继续':'暂停'),hold?'on':'',['result','home'].includes(view));
 $('dock').innerHTML=btn('match',icon('play',20)+'匹配入场','gold')+settings+prefDrop('jump','跳转到演示场景',menuList,'')+(pre?'':btn('boss','我当地主',example==='boss'?'on':'')+btn('toBlue','小蓝接牌',example==='toBlue'?'on':'')+btn('blueLord','小蓝地主',example==='blueLord'?'on':''))+'<span class="filler"></span>'+controls+paused+btn('rate',rate+'×')+btn('less',icon('full',22),'',false,'aria-label="隐藏演示栏"')
}
function menu(){
 const bidding=sealed();
 const current=bidding?fullOrder(ids).map((id,i)=>chips[i]+' '+nm[id]).join('　'):inOrder()?Array.from({length:3},(_,j)=>nm[afterPick()[(j+landlord)%3]]).join(' → '):orderList();
 const control=farmerControl()?action('auto',icon(auto?'human':'bot',27)+(auto?' 接管':' 托管'),auto?'hot':''):'';
 dialog('menu','对局设置','<p class="goldtext">'+(bidding?'':'出牌顺序　')+current+'</p><div class="modes">'+[['fig','我次叫'],['boss','我当地主'],['middle','对方次叫'],['myLast','我末叫'],['toBlue','小蓝接牌'],['toMe','我接牌'],['myLead','我首叫'],['toRed','我交牌'],['blueLord','小蓝地主'],['threePass','三轮不叫'],['skin','牌桌换装'],['help','对局规则']].map(([a,t])=>minor(a,t,example===a?'on':'')).join('')+'</div><div class="row">'+minor('less',less?'显示演示栏':'收起演示栏')+minor('again','重开这局')+minor('match','重新匹配')+minor('rate','速度 '+rate+'×')+'</div><div class="row">'+control+action('close','继续比赛','hot')+'</div>')
}

