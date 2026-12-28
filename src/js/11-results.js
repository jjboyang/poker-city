// 所有排名与队分都由四名成员的同一份记录计算。观战者没有分数转移。
function saveRound(line,seats,lord,lordWins,call,factor,bonus=''){
 const previous=historyList.at(-1)?.totals||Array(4).fill(initialValue);
 const rest=idleOf(seats),unit=baseValue*call*factor*(lordWins?1:-1);
 const delta=nm.map((_,id)=>id===rest?0:id===lord?unit*2:-unit);
 const totals=previous.map((v,id)=>v+delta[id]),sides=totalsOf(totals);
 const record={n:historyList.length+1,line:line.slice(),seats:seats.slice(),lord,lordWins,call,factor,bonus,rest,delta,totals,sides,teamGain:delta[0]+delta[1]};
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
 lucky.settle(r);
 ping(won?523:349,.35);ping(won?659:294,.35,.15);ping(won?784:220,.55,.32);
 announceWinner(r)
}
function announceWinner(r){
 const winners=ids.filter((id,k)=>(k===landlord)===r.lordWins);
 showFlow('outcome',`<section class="sideWin" role="status">
  <div class="winBand"></div><div class="winFlare"></div>
  <div class="winBody"><div class="sideHat">${winners.map(id=>dressed(id,r.lordWins)).join('')}</div>
  <div class="victoryText">${branch}<b class="gild">${r.outcome}</b>${branch}</div>
  <div class="winSide">${r.teamGain>0?'我方':'对方'}　·　${r.teamGain>0?'我 和 小蓝':nm[3]+' 和 小金'}</div></div>
 </section>`);
 root.classList.remove('inFlow');
 const el=$('journey').firstElementChild;
 motion(el.querySelector('.winBand'),[{scale:'0.02 0.04',opacity:0},{scale:'1 .04',opacity:1,offset:.4},{scale:'1 1'}],380);
 motion(el.querySelector('.winFlare'),[{scale:'.06',opacity:.15,rotate:'0deg'},{scale:'1.12',opacity:1,rotate:'13deg',offset:.29},{scale:'1.23',opacity:.36,rotate:'38deg'}],1700,75,'ease-out');
 motion(el.querySelector('.sideHat'),[{scale:'.36',translate:'0 70px',opacity:0},{scale:'1.1',translate:'0 -7px',opacity:1,offset:.74},{scale:'1',translate:'0 0'}],400,80,'ease-out');
 motion(el.querySelector('.victoryText'),[{opacity:0,scale:'1.55'},{opacity:1,scale:'.95',offset:.68},{scale:'1'}],365,178);
 riseIn(el.querySelector('.winSide'),250,420,18);
 if(!reduced)for(let i=0;i<24;i++){
  const mote=document.createElement('i'),x=i%2?1:-1,y=Math.sin(i*3.7)*235;
  mote.className='winDust';el.append(mote);
  motion(mote,[{opacity:0,scale:'.24',translate:'0 0'},{opacity:1,offset:.29},{opacity:0,translate:x*(294+(i*97%400))+'px '+y+'px',scale:'1'}],780+i%6*115,105+i*13,'ease-out','both')
 }
 motion(el,[{opacity:1},{opacity:0}],195,1650,'ease-in','both');
 schedule(reduced?700:1850,()=>resultPage(r))
}
const cupIcon=`<svg class="prizeIcon" viewBox="0 0 54 54" aria-hidden="true"><path d="M14 11H5Q5 28 21 29M40 11H49Q49 28 33 29" stroke="#e99728" fill="none" stroke-width="5" stroke-linecap="round"/><path fill="url(#goldEdge)" stroke="#ca7219" stroke-width="1.5" d="M13 6H41Q41 28 30 33V41L40 44V48H14V44L24 41V33Q13 28 13 6Z"/><path fill="#fffbd0" d="M27 10L30 16L37 17L32 22L33 28L27 25L21 28L22 22L17 17L24 16Z"/></svg>`;
const goldIcon=`<svg class="prizeIcon" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="28" r="22" fill="#c26b18"/><circle cx="27" cy="25" r="22" fill="url(#goldEdge)" stroke="#e88b12" stroke-width="1.3"/><circle cx="27" cy="25" r="16" stroke="#fff2aa" stroke-width="2.5" fill="#f39a20"/><path fill="#ffed86" d="M27 11L38 25L27 39L16 25Z"/></svg>`;
function teamLine(r,ours){
 const people=ours?[0,1]:[3,2],sign=ours?1:-1,won=r.teamGain*sign>0;
 const boss=people.includes(r.lord);
 const icon=id=>'<span class="roundPic"><i class="portrait '+art[id]+'"></i></span>';
 return `<div class="teamLine ${ours?'ours':'theirs'} ${won?'gained':'lost'}" role="listitem">
 <div class="teamIdent"><div class="duoFaces">${people.map(icon).join('')}</div>
 <div class="pairNames"><div><strong>${ours?'我方':'对方'}</strong><span>${boss?'地主方':'农民方'}</span></div><small>${people.map(id=>nm[id]).join(' · ')}</small></div></div>
 <b class="teamFame" aria-label="名望变化">${signed(sign*r.fame)}</b><b class="teamCoin" aria-label="金币变化">${signed(sign*r.teamGain)}</b></div>`
}
function resultPage(r){
 const won=r.teamGain>0;
 showFlow('result',`<section class="teamEnd ${won?'won':'lostGame'}" aria-label="队伍结算">
 <div class="summaryCard">
 <div class="endScene"><div class="sceneArt"></div><div class="endTitle">${branch}<b>${won?'胜利':'失败'}</b>${branch}</div></div>
 <section class="reportBlock"><header><strong>队伍结算</strong><span>${r.outcome}</span></header>
 <div class="headLine"><span>对局队伍</span><span>${cupIcon}名望</span><span>${goldIcon}金币</span></div>
 <div role="list" class="teams">${teamLine(r,true)}${teamLine(r,false)}</div>
 </section></div>
 <div class="luckyReceipt"><div id="earned9" hidden></div><div id="lcLine"></div></div>
 <div id="lcActions" class="endButtons">${gem('home','回馆','ink')}${gem('match','重新匹配')}</div>
 ${feedback.length?btn('feedback','配合记录','endReview'):''}</section>`);
 root.classList.remove('inFlow');
 const box=$('journey');
 motion(box.querySelector('.summaryCard'),[{opacity:0,scale:'.95',translate:'0 33px'},{opacity:1,scale:'1',translate:'0 0'}],310);
 box.querySelectorAll('.teamLine').forEach((el,i)=>riseIn(el,245,150+i*105,16));
 riseIn(box.querySelector('.endButtons'),275,315,18);
 lucky.presentRound(r)
}

function previewEnd(positive){
 // 演示栏沿用实际的结算流程，示例牌局不写入名望。
 begin(6,{line:[2,0,3],snapshot:exampleHand()});
 root.getAnimations({subtree:true}).forEach(a=>a.cancel());$('flight').replaceChildren();
 bids=[1,3,null];landlord=1;exchange=-1;practice=true;initTable();
 doubles=[true,false,true];mult=4;
 for(let n=0;n<160&&!p.winner;n++){
  const favoured=(p.turn===landlord)===positive;
  let m=favoured?p.legal[0]:p.lead?null:p.legal.find(x=>x.name==='单张');
  Ddz.commit(p,m||null,landlord);if(p.bonus||p.spring)mult*=2;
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
 resetMatch(true);blueFirst=blue(chosen[0]);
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
 lucky.refresh();
 const menuList=[['','演示场景'],['fig','我次叫 · 自由叫分'],['boss','我当地主 · 托管'],['toBlue','小蓝接牌'],['toMe','我接牌'],['toRed','我交牌后观战'],['blueLord','小蓝当地主'],['middle','对方次叫当地主'],['myLead','我首叫'],['myLast','我末叫'],['redeal','全员不叫'],['threePass','连续三轮不叫'],['s3','地主出牌 · 托管'],['s7','帮小蓝改牌'],['s8','农民出牌'],['winDemo','结算 · 我方胜利'],['lossDemo','结算 · 我方失败'],['original','竞技场匹配'],...lucky.scenes];
 const pre=['home','versus','toss','locked','clash','classic'].includes(view);
 const settings=pre?prefDrop('coinMode','抛币结果',[['defend','对方先叫'],['attack','我方先叫'],['random','随机抛币']],coinMode)+prefDrop('leadMode','我方先叫时首发',[[0,'本人首发'],[1,'小蓝首发']],leadMode):'';
 const controls=!view?btn('again',icon('again',21)+'重来')+btn('manual',manual&&matchId!==7?'手动 · 不限时':'倒计时',manual&&matchId!==7?'on':'',matchId===7):'';
 const paused=btn('pause',icon(hold?'play':'pause',20)+(hold?'继续':'暂停'),hold?'on':'',['result','home'].includes(view));
 $('dock').innerHTML=btn('match',icon('play',20)+'匹配入场','gold')+lucky.shortcuts(pre)+settings+prefDrop('jump','跳转到演示场景',menuList,'')+(pre?'':btn('boss','我当地主',example==='boss'?'on':'')+btn('toBlue','小蓝接牌',example==='toBlue'?'on':'')+btn('blueLord','小蓝地主',example==='blueLord'?'on':''))+'<span class="filler"></span>'+controls+paused+btn('rate',rate+'×')+btn('less',icon('full',22),'',false,'aria-label="隐藏演示栏"')
}
function menu(){
 const bidding=sealed();
 const current=bidding?fullOrder(ids).map((id,i)=>chips[i]+' '+nm[id]).join('　'):inOrder()?Array.from({length:3},(_,j)=>nm[afterPick()[(j+landlord)%3]]).join(' → '):orderList();
 dialog('menu','对局菜单','<p class="goldtext">'+(bidding?'':'出牌顺序　')+current+'</p><div class="modes">'+[['fig','我次叫'],['boss','我当地主'],['middle','对方次叫'],['myLast','我末叫'],['toBlue','小蓝接牌'],['toMe','我接牌'],['myLead','我首叫'],['toRed','我交牌'],['blueLord','小蓝地主'],['threePass','三轮不叫'],['skin','牌桌换装'],['help','对局规则']].map(([a,t])=>minor(a,t,example===a?'on':'')).join('')+'</div><div class="row">'+minor('less',less?'显示演示栏':'收起演示栏')+minor('again','重开这局')+minor('match','重新匹配')+minor('rate','速度 '+rate+'×')+'</div><div class="row">'+action('close','继续比赛','hot')+'</div>')
}

