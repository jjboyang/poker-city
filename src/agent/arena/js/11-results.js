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
function finish(resultPreview=false){
 if(phase!=='played'||!p.winner)return;
 const r=saveRound(initialIds,ids,ids[landlord],p.winner==='landlord',high(),mult,p.spring||'');
 const won=r.teamGain>0;
 r.fame=won?fameStep:-fameStep;
 r.outcome=r.lordWins?'地主方胜利':'农民方胜利';
 if(!practice&&appliedResult!==r){reportToHall(r);profileFame=hallState.fame;appliedResult=r}
 ping(won?523:349,.35);ping(won?659:294,.35,.15);ping(won?784:220,.55,.32);
 // 独立的小蓝配合残局只演示出牌和倍数，保持原版结算。
 if(resultPreview===true)lucky.exampleReceipt(r);
 else if(resultPreview==='showStrike')lucky.settle(r,'strike0');
 else if(!(practice && isTeamDemo(example)))lucky.settle(r);
 announceWinner(r)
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
function resultMarkup(r){
 const won=r.teamGain>0,score=signed(r.teamGain);
 return `<section class="teamEnd ${won?'won':'lostGame'}" aria-label="本局结算">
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
 ${lucky.hasSettlement(r)?'<div class="luckyReceipt"><div id="earned9" hidden></div><div id="lcLine"></div></div>':''}
 <div id="lcActions" class="endButtons">${btn('home','结束攻擂','leaveArena')}${btn('match','继续攻擂','retryArena')}</div>
 <canvas id="reel" width="1600" height="900" aria-hidden="true"></canvas>
 </section>`
}

function previewEnd(positive,preview=null,withStrike=false){
 // 演示栏沿用实际的结算流程，示例牌局不写入名望。
 begin(6,{line:preview?[3,0,2]:[1,3,0],snapshot:exampleHand()});
 root.getAnimations({subtree:true}).forEach(a=>a.cancel());$('flight').replaceChildren();
 bids=preview?[1,3,0]:[1,2,0];landlord=1;exchange=-1;practice=true;initTable();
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
 phase='played';render();
 if(!preview)return finish(withStrike?'showStrike':true);
 const r=saveRound(initialIds,ids,ids[landlord],true,high(),mult,p.spring||'');
 r.outcome='地主方胜利';r.fame=fameStep;r.preview=preview.count;r.growth=preview.growth;
 lucky.exampleReceipt(r);announceWinner(r)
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
 resetMatch(true);blueFirst=blue(chosen[0]);
 begin(6,{line:chosen,keep:true,example:a,snapshot:['fig','toBlue','boss'].includes(a)?exampleHand():null});return true
}
function matchClassic(){
 if(!allowMatch())return;
 resetMatch(false);matchedLine=coinMode==='attack'?[leadMode,2,leadMode^1]:coinMode==='random'?nextOrder(Math.random()<.5):[2,0,3];
 const line=matchedLine.slice();blueFirst=blue(line[0]);
 showFlow('classic','<canvas id="introCanvas" width="1600" height="900"></canvas>'+btn('matchMenu',icon('menu',50),'plateMenu',false,'aria-label="菜单"'));
 const intro=classicArt($('introCanvas'),line);
 introPaint=sec=>{intro(sec);lucky.followSeat(sec)};
 introPaint(0);
 schedule(reduced?1100:7100,goDesk);
 lucky.starWelcome()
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
 const matching=['classic','versus','toss','locked','clash'].includes(view);
 $('dock').classList.toggle('matching',matching);
 lucky.refresh();
 const menuList=[['','演示场景'],['fig','我次叫 · 自由叫分'],['boss','我当地主 · 托管'],['toBlue','小蓝接牌'],['toMe','我接牌'],['toRed','我交牌后观战'],['blueLord','小蓝当地主'],['middle','对方次叫当地主'],['myLead','我首叫'],['myLast','我末叫'],['redeal','全员不叫'],['threePass','连续三轮不叫'],['s3','地主出牌 · 托管'],['s7','帮小蓝改牌'],['s8','农民出牌'],...teamDemos,['winDemo','胜利 · 击掌出锤'],['reportDemo','仅看胜利结算'],['lossDemo','结算 · 我方失败'],['original','竞技场匹配'],...lucky.scenes];
 const pre=['home','versus','toss','locked','clash','classic'].includes(view);
 const settings=pre?prefDrop('coinMode','抛币结果',[['defend','对方先叫'],['attack','我方先叫'],['random','随机抛币']],coinMode)+prefDrop('leadMode','我方先叫时首发',[[0,'本人首发'],[1,'小蓝首发']],leadMode):'';
 const controls=!view?btn('again',icon('again',21)+'重来')+btn('manual',manual&&matchId!==7?'手动 · 不限时':'倒计时',manual&&matchId!==7?'on':'',matchId===7):'';
 const paused=btn('pause',icon(hold?'play':'pause',20)+(hold?'继续':'暂停'),hold?'on':'',['result','home'].includes(view));
 $('dock').innerHTML=btn('match',icon('play',20)+'匹配入场','gold')+lucky.shortcuts(pre&&!matching)+settings+prefDrop('jump','跳转到演示场景',menuList,'')+(pre?'':btn('boss','我当地主',example==='boss'?'on':'')+btn('toBlue','小蓝接牌',example==='toBlue'?'on':'')+btn('blueLord','小蓝地主',example==='blueLord'?'on':''))+'<span class="filler"></span>'+controls+paused+btn('rate',rate+'×')+btn('less',icon('full',22),'',false,'aria-label="隐藏演示栏"')
}
function menu(){
 const bidding=sealed();
 const current=bidding?fullOrder(ids).map((id,i)=>chips[i]+' '+nm[id]).join('　'):inOrder()?Array.from({length:3},(_,j)=>nm[afterPick()[(j+landlord)%3]]).join(' → '):orderList();
 const control=farmerControl()?action('auto',icon(auto?'human':'bot',27)+(auto?' 接管':' 托管'),auto?'hot':''):'';
 dialog('menu','对局设置','<p class="goldtext">'+(bidding?'':'出牌顺序　')+current+'</p><div class="row">'+minor('help','对局规则')+minor('skin','牌桌换装')+minor('rate','速度 '+rate+'×')+'</div><div class="row">'+minor('less',less?'显示演示栏':'隐藏演示栏')+minor('changeTimer',manual?'开启倒计时':'改为不限时')+'</div><div class="row">'+minor('quitRaid','返回牌馆')+control+action('close','继续比赛','hot')+'</div>')
}

