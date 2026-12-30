function hallGlyph(kind){
 const gold='url(#hall'+kind+')',line='#82552b';
 const shapes={
   pass:'<path d="M29 16a13 13 0 1 1-4.6-10" fill="none" stroke="#87e7b3" stroke-width="3.2"/><path d="m8 14 7 7L31 4" fill="none" stroke="#8ef2b9" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.7"/>',
   wait:'<circle cx="16" cy="16" r="13" fill="#182e5555" stroke="#b7d4f4" stroke-width="2.7" />',
   swords:[1,-1].map(k=>'<g transform="translate('+(k===1?0:32)+' 0) scale('+k+' 1)" stroke-linejoin="round"><path d="M3 1l6 2 15 17-4 4L4 8Z M22 24l3-3 6 7-2 3Z" fill="'+gold+'" stroke="'+line+'" stroke-width=".8"/><path d="M3 1l19 21 2-2L9 3Z" fill="#fff2bd"/><path d="M16 26l10-10" stroke="#906535" stroke-width="4.7" stroke-linecap="round"/><path d="M16 25l9-9" stroke="#f8d99b" stroke-width="3" stroke-linecap="round"/></g>').join(''),
   lens:'<path d="M21 21l9 9" stroke="#66431d" stroke-linecap="round" stroke-width="5"/><path d="M21 20l9 9" stroke="'+gold+'" stroke-linecap="round" stroke-width="4"/><circle cx="12" cy="12" r="10" fill="#102749aa" stroke="'+gold+'" stroke-width="2.6"/><path d="M5 12q1-6 7-7" fill="none" stroke="#fff4c8" stroke-width="1.6" stroke-linecap="round"/>',
   hand:'<g fill="'+gold+'" stroke="#564123" stroke-width=".9"><rect x="14" y="4" width="15" height="23" rx="2" transform="rotate(18 21 16)"/><rect x="9" y="2" width="16" height="24" rx="2" transform="rotate(5 17 15)"/><g transform="rotate(-12 11 17)"><rect x="2" y="3" width="17" height="25" rx="2"/><path d="M10 10Q1 18 9.7 18L8 21H13L11 18Q20 18 10 10" fill="#173460" stroke="none"/><circle cx="5.3" cy="7" r=".9" fill="#173460"/></g></g>'
 };
 return '<svg class="hallGlyph" aria-hidden="true" viewBox="0 0 32 32"><defs><linearGradient id="hall'+kind+'" x1=".1" y1="0" x2=".35" y2="1"><stop stop-color="#fffad9"/><stop offset=".48" stop-color="#ffe4aa"/><stop offset="1" stop-color="#ca985d"/></linearGradient></defs>'+shapes[kind]+'</svg>'
}
function hallBody(){
 const t=hallTarget(),ready=speedPreview||eligible(t);
 const row=(met,title,desc,battle=false)=>`<div class="reqRow ${battle&&ready?'challenger':''}">
 ${hallGlyph(met?'pass':battle?'swords':'wait')}
 <div><b>${title}</b><p>${desc}</p></div>
 <span class="statusPill ${met?'achieved':''}">${met?'已达成':battle?(ready?'待挑战':'未解锁'):'未达成'}</span></div>`;
 return frame+`<div class="examHeading"><h2>晋升考核条件</h2><span class="stream">${speedPreview?'试玩':ready?'已就绪':'准备中'}</span></div>
 <div class="tasks">
 ${row(speedPreview||full(),'牌技成长要求',(speedPreview||full()?'成长值已达 ':'成长值 ')+(speedPreview?1000:stageGrowth())+'/1000')}
 ${row(speedPreview||career.raids>=3,'专业培养要求','有效攻擂 '+(speedPreview?3:career.raids)+' / 3 次')}
 ${row(false,t===1?'牌型速识':isEndRank(t)?'残局对弈':'组队实战',t===1?'30 秒内达到 900 分':isEndRank(t)?'帮小蓝先出完手牌':'与小蓝组队击败'+examiners[t].name,true)}
 </div>
 <div class="grant"><div class="awardCaption" role="status">${speedPreview?'奖励预览':'晋升奖励'}</div>${prizes((t+1)*10)}</div>
 <div class="examFooter">
 ${btn(ready?'start':'train',ready?(t===1?'♠ 开始牌型速识':isEndRank(t)?'♠ 开始残局对弈':'♠ 开始组队考核'):inB()?'返回档案':'前往升级','cta hallGo',false,ready?(t===1?'aria-label="开始牌型速识"':isEndRank(t)?'aria-label="开始残局对弈"':'aria-label="开始组队考核"'):'')}</div>`
}

function start(preview=false){if(!preview&&!eligible(targetRank()))return;if(!preview&&targetRank()===1)return enterRecognition(false);if(!preview&&isEndRank())return launchEnd(drawProblem());exam=new Exam(preview);auto=false;fast=false;pick=[];go('table');schedule()}
// Promotion match. Each deal keeps its own hand nodes while the trick changes.
function matchCard(c){return raidPrinter.examFace(c,'matchFace',false)}
const matchName=i=>['我','小蓝',exam.examiner.name][i];
function matchPlayer(i){
 const role=i===2?'地主':'农民';
 return `<div id="seat${i}" class="matchPlayer pos${i} ${i===2?'exam'+exam.target:''}">
 <div class="bodyCrop"><div class="matchBody"></div></div>
 <div class="seatTag"><i>♠</i>${matchName(i)}<b>${role}</b></div>
 <span class="remain" id="left${i}"></span></div>`;
}
const matchSymbol=k=>'<svg viewBox="0 0 32 32" aria-hidden="true" width="32" height="32">'+({
 speed:'<path fill="currentColor" d="M3 6Q3 4 5 5L17 15Q18 16 17 17L5 27Q3 28 3 26ZM17 6Q17 4 19 5L31 15V17L19 27Q17 28 17 26Z"/>',
 auto:'<g stroke="currentColor" stroke-width="2.5" fill="none"><rect x="3" y="8" width="26" height="20" rx="9"/><path d="M16 8V4M1 15v6M31 15v6M11 16v4M21 16v4" stroke-linecap="round"/></g><circle cx="16" cy="4" r="3" fill="currentColor"/>',
 hint:'<path fill="currentColor" d="M12 25h8v2h-8zm1 4h6l-2 2h-2zM11 23C10 18 5 18 5 11a11 11 0 0 1 22 0c0 7-5 7-6 12h-4v-7l4-5-2-1-3 4-3-4-2 1 4 5v7Z"/>',
 play:'<path fill="currentColor" d="M2 3L31 16 2 29 5 18 23 16 5 14Z"/>'
})[k]+'</svg>';
function teamExamOnly(ex){
 return ex instanceof Exam && !ex.practice && !ex.raid && (ex.target===2||ex.target===4)
}
function skipTeamExam(){
 const ex=exam;
 if(screen!=='table'||dialog||!teamExamOnly(ex)||ex.over||ex.hand.winner>=0||(!ex.preview&&!eligible(ex.target)))return;
 clearTimeout(timer);pick=[];auto=fast=false;
 $('toast').style.opacity=0;
 ex.wins=2;ex.simulated=true;
 $('matchScore').innerHTML=matchScore();
 result()
}
function matchLayout(h){
 const time=exam.wins+exam.losses+(h.winner<0?1:0);
 return `<div class="matchDesk ${exam.raid?'raiding':''}" style="--host:url('${exam.raid?art['rival'+exam.venue.asset]:''}')">
 <div class="felt" data-act="clearHand"><span>♠</span></div>
 <div class="nav cultivation"><div class="title">${btn('leave','<i></i>','navBack',false,exam.practice||exam.raid?'aria-label="退出对局"':'aria-label="退出考试"')}${exam.raid?'牌馆攻擂':exam.practice?'实战对局':exam.preview?'考试试玩':'晋升考试'}<span class="sub">${exam.raid?'搭档场 · 单局':exam.practice?'斗地主 · 单局':'第 '+time+' 局 · 三局两胜'}</span></div>
 <div class="row${teamExamOnly(exam)?' teamTools':''}">${teamExamOnly(exam)?btn('skipTeamExam','<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 5v14l10-7zm10 0v14l10-7z"/></svg>模拟通关','matchOption teamSkip'):''}${btn('speed','','matchOption')}${btn('auto','','matchOption')}</div></div>
 <div class="matchCrown">
 <div id="matchScore"></div>
 <div class="matchBottom" aria-label="地主底牌"><b>底牌</b>${h.bottom.map(c=>'<div aria-label="'+suit(c)+cardName(c)+'">'+matchCard(c)+'</div>').join('')}</div></div>
 ${matchPlayer(1)}${matchPlayer(2)}${matchPlayer(0)}
 <div id="trick" data-act="clearHand">
 ${[1,2,0].map(i=>'<div id="played'+i+'" role="group" class="playSlot by'+i+'"></div>').join('')}</div>
 <div id="matchControls"></div>
 <div id="myCards" data-act="clearHand" aria-label="我的手牌"></div></div>`
}
function matchScore(){
 if(exam.raid)return '<span>搭档场</span><span>'+exam.venue.name+'</span>';
 if(exam.practice)return '<span>完赛奖励</span><span class="gold">+'+perGame+' 经验</span>';
 const dots=n=>[0,1].map(i=>'<i class="'+(n>i?'winDot':'')+'"></i>').join('');
 return `<span>我方 ${dots(exam.wins)}</span><strong>${exam.wins} <em>:</em> ${exam.losses}</strong><span>${dots(exam.losses)} 考官</span>`
}
// Keep the two responses facing the current seat. A new lead starts a fresh trick.
function visiblePlays(h){
 const spots=[null,null,null];
 for(let i=h.history.length-1;i>=Math.max(0,h.history.length-2);i--){
   const m=h.history[i];
   spots[m.seat]=m;
   if(m.cards.length && (i===0 || (i>=2&&!h.history[i-1].cards.length&&!h.history[i-2].cards.length)))break
 }
 return spots
}
function playPile(cards,seat){
 const kind=classify(cards).kind;
 const sorted=cards.slice().sort((a,b)=>b-a);
 const groupsBySize=kind.startsWith('三带')||kind.startsWith('四带');
 if(groupsBySize){
   const ranks=groups(cards);
   sorted.sort((a,b)=>ranks[rank(b)].length-ranks[rank(a)].length)
 }
 const multi=seat!==0&&sorted.length>8;
 const split=multi?Math.ceil(sorted.length/2):sorted.length;
 const rows=multi?[sorted.slice(0,split),sorted.slice(split)]:[sorted];
 const step=seat===0?Math.min(51,724/Math.max(1,split-1)):multi?Math.min(43,277/(split-1)):Math.min(50,249/Math.max(1,split-1));
 const markup=rows.map(row=>'<div class="trickCards">'+row.map(c=>matchCard(c)).join('')+'</div>').join('');
 return `<div class="playPile ${multi?'stacked':''} ${kind.includes('炸')?'powerPlay':''}" style="--shift:${step}px">
 ${markup}<b class="playKind">${kind}</b></div>`
}
function renderTrick(h){
 const spots=visiblePlays(h);
 for(let n=0;n<3;n++){
   const zone=$('played'+n),m=spots[n],active=!!h.last&&h.lastSeat===n;
   const waiting=h.winner<0&&n===h.turn;
   const state=m||(waiting?(n?'thinking':auto?'auto':h.last?'idle':'lead'):'idle');
   zone.classList.toggle('toBeat',active);
   if(zone._state===state)continue;
   zone._state=state;
   let text='',markup='';
   if(m){
     if(m.cards.length){
       text=classify(m.cards).kind+' '+m.cards.map(c=>suit(c)+cardName(c)).join(' ');
       markup=playPile(m.cards,n)
     }else{
       text='不出';markup='<b class="passWord">不出</b>'
     }
   }else if(state==='lead'){
     text='轮到你先出';markup='<b class="leadWord">轮到你先出</b>'
   }else if(state==='thinking'||state==='auto'){
     text=n?(h.last?'思考中':'先出牌'):'托管中';
     markup='<div class="turnText">'+text+'<i></i><i></i><i></i></div>'
   }
   zone.innerHTML=markup;
   zone.setAttribute('aria-label',matchName(n)+(text?' · '+text:''))
 }
}
function syncPicks(hand,values){
 for(const card of hand.children){
   const on=values.includes(+card.dataset.c);
   card.setAttribute('aria-pressed',String(on))
 }
}
function swipeHand(hand,h){
 let stroke,ignoreClick=false;
 const ready=()=>screen==='table'&&!dialog&&exam.hand===h&&h.turn===0&&!auto&&h.winner<0;
 hand.addEventListener('pointerdown',e=>{
   ignoreClick=false;
   if(!e.isPrimary)return;
   const item=e.target.closest('[data-c]');
   if(!item||item.disabled||!ready()||e.button!==0)return;
   const vertical=innerHeight>innerWidth*1.25;
   const axis=vertical?'clientY':'clientX', edge=vertical?'top':'left';
   stroke={id:e.pointerId,start:h.hands[0].indexOf(+item.dataset.c),item,axis,origin:e[axis],bounds:Array.from(hand.children,c=>c.getBoundingClientRect()[edge])};
   item.setPointerCapture(e.pointerId)
 });
 function slide(e){
   const s=stroke;if(!s||s.id!==e.pointerId||!ready())return;
   if(!s.values&&Math.abs(e[s.axis]-s.origin)<6)return;
   const end=Math.max(0,s.bounds.reduce((v,b,i)=>e[s.axis]>=b?i:v,0));
   const ids=h.hands[0].slice(Math.min(s.start,end),Math.max(s.start,end)+1);
   s.values=pick.filter(c=>!ids.includes(c)).concat(ids.filter(c=>!pick.includes(c)));
   syncPicks(hand,s.values)
 }
 hand.addEventListener('pointermove',slide);
 hand.addEventListener('pointerup',e=>{
   slide(e);
   if(!stroke||stroke.id!==e.pointerId)return;
   const values=stroke.values;stroke=null;
   if(!values||!ready())return;
   ignoreClick=true;pick=values;$('toast').style.opacity=0;table()
 });
 hand.addEventListener('pointercancel',()=>{stroke=null;syncPicks(hand,pick)});
 hand.addEventListener('click',e=>{if(ignoreClick&&e.detail){e.stopPropagation();ignoreClick=false}},true)
}
let activeDeal;
function table(){
 if(exam?.puzzle)return endDisplay();
 const h=exam.hand,scene=$('scene'),last=h.history.at(-1);
 scene.dataset.screen='table';
 if(activeDeal!==h||!scene.querySelector?.('.matchDesk')){
   activeDeal=h;scene.innerHTML=matchLayout(h);
   if(!scene.querySelector)return;
   swipeHand($('myCards'),h)
 }
 const write=(node,markup)=>{if(node._matchValue!==markup){node.innerHTML=markup;node._matchValue=markup}};
 write($('matchScore'),matchScore());
 const option=(id,label,pressed)=>{
   const item=scene.querySelector('[data-act="'+id+'"]');
   write(item,matchSymbol(id)+label);item.setAttribute('aria-pressed',String(pressed))
 };
 option('speed',fast?'4×':'1×',fast);option('auto',auto?'取消托管':'托管',auto);
 const me=h.turn===0&&!auto&&h.winner<0;

 for(let i=0;i<3;i++){
   const count=h.hands[i].length,seat=$('seat'+i),rest=$('left'+i);
   rest.classList.toggle('low',count<=2);
   rest.setAttribute('aria-label','剩余 '+count+' 张');
   write(rest,String(count));
   seat.classList.toggle('acting',h.turn===i&&h.winner<0);
   if(seat._move!==last){
     seat._move=last;
     if(i!==0&&last?.seat===i&&last.cards.length){
       clearTimeout(seat._hold);
       seat.classList.add('played');
       seat._hold=setTimeout(()=>seat.classList.remove('played'),fast?205:510)
     }else seat.classList.remove('played')
   }
 }
 renderTrick(h);
 const hand=$('myCards'),mine=h.hands[0];
 if(hand._cards!==mine){
   hand._cards=mine;
   hand.classList.toggle('shortHand',mine.length<=11);
   hand.style.setProperty('--gaps',Math.max(1,mine.length-1));
   hand.innerHTML=mine.map(c=>btn('select'+c,matchCard(c),'inHand',false,'data-c="'+c+'" aria-label="'+suit(c)+cardName(c)+'"')).join('')
 }
 syncPicks(hand,pick);
 const controls=$('matchControls');
 write(controls,me?btn('pass','不出','cta blue',!h.last)+btn('hint',matchSymbol('hint')+'提示','cta blue')+btn('play',matchSymbol('play')+'出牌','cta',!pick.length):'');
}
function schedule(){
 clearTimeout(timer);if(screen!=='table'||dialog||!exam||exam.hand.winner>=0)return;
 let h=exam.hand;
 if(exam.puzzle)return endSchedule(exam);
 if(h.turn!==0||auto)timer=setTimeout(()=>{if(screen==='table'&&!dialog&&exam&&exam.hand===h)move(h.turn===0?h.suggest(exam.target+3):undefined)},fast?250:1000)
}
function move(cards){
 if(exam?.puzzle)return endMove(cards);
 let h=exam.hand;
 if(!exam.step(cards)){
 if(!auto&&h.turn===0)return toast('牌型不对或没有压过上家，试试提示');
 if(!exam.step(h.last?[]:h.hands[h.turn].slice(-1)))return toast('请重新选择出牌')
 }
 pick=[];$('toast').style.opacity=0;table();
 if(h.winner>=0){if(exam.practice)practiceDone();else result()}else schedule()
}

function promote(report){
 if(!exam||!exam.promote())return;
 clearTimeout(timer);auto=fast=false;pick=[];
 tick();city.rememberEvent(mind,{type:'promoted',at:career.started+hours*3600000},cityContext());
 let old=limit()-10;exam=null;go('home');
 promotionSuccess(old,report);
}

function back(){
 if(speedPreview)return leaveSpeedPreview();
 if(screen==='lobby')return;
 if(screen==='home'||(screen==='hall'&&hallFrom==='lobby'))return go('lobby');
 if(screen==='table'&&!exam.over)return;
 if(screen==='train')bag.fill(0);
 const dest=screen==='hall'&&hallFrom==='train'&&!full()?'train':'home';
 exam=null;go(dest)
}
// Session-only alternative careers. Each plan keeps its own wallet, life and progression.
