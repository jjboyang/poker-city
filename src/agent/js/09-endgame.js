// Two open hands. Only ranks matter to the search. An integer stores the remaining
// multiplicity of each rank as a mixed-radix digit, so equal suits share a branch.
function endCards(q){
 const used=Array(18).fill(0);
 return [q.challenger,q.landlord].map(ranks=>ranks.map(n=>{
   const r=n===30?17:n===20?16:n===17?15:n;
   if(r<3||r>17||++used[r]>(r>15?1:4))throw Error('题号 '+q.id+' 的牌不合法');
   return r>15?r+36:4*(r-3)+((q.id+3*r+used[r]-1)%4)
 }).sort((x,y)=>y-x))
}
function endBrain(initial){
 const types=new Map();
 const code=m=>{let k=m.kind+':'+m.count+':'+m.high;if(!types.has(k))types.set(k,types.size+1);return types.get(k)};
 const createSide=hand=>{
  const unit=[],digits=[];let size=1;
  for(const [r,pile] of groups(hand).entries())if(pile.length){
   unit[r]=size;digits.push([pile,size,pile.length+1]);size*=pile.length+1
  }
  const all=[],cache=[];
  for(let k=1;k<size;k++){
   const cards=[],check=[];
   for(const [pile,u,b] of digits){
    const n=Math.floor(k/u)%b;
    if(n){cards.push(...pile.slice(0,n));check.push([u,b,n])}
   }
   const m=classify(cards);
   if(m)all.push({m,k,check,tag:code(m),r:cards.map(rank)})
  }
  all.sort((a,b)=>b.m.count-a.m.count||a.m.high-b.m.high);
  function moves(s){
   if(cache[s])return cache[s];
   return cache[s]=all.filter(o=>o.check.every(([u,b,n])=>Math.floor(s/u)%b>=n))
  }
  const pack=cs=>cs.reduce((a,c)=>a+unit[rank(c)],0);
  return {pack,size,moves,all}
 };
 const sides=initial.map(createSide),cache=new Map(),span=types.size+1;
 const pass={k:0,r:[],tag:0};
 function solve(p,a,b,last){
   const key=((a*sides[1].size+b)*2+p)*span+last.tag;
   if(cache.has(key))return cache.get(key);
   const left=p?b:a,choices=sides[p].moves(left);
   // A visible-hand examiner will go out first, otherwise cover economically.
   if(p&&last.k){
    const allowed=choices.filter(o=>beats(o.m,last.m));
    const cover=allowed.find(o=>o.k===left)||allowed.find(o=>o.m.kind===last.m.kind&&!(o.m.kind==='单张'&&o.m.high>=16&&allowed.some(t=>t.m.kind==='王炸')))||allowed.find(o=>o.m.kind==='炸弹')||allowed[0]||pass;
    const w=cover.k===left||solve(0,a,b-cover.k,cover)<=0;
    const k=cover.k||1e6;
    cache.set(key,w?k:-k);return w?k:-k
   }
   let choice=0;
   for(const play of choices){
    if(last.k&&!beats(play.m,last.m))continue;
    if(play.k===left||solve(1-p,p?a:a-play.k,p?b-play.k:b,play)<=0){choice=play.k;break}
    if(!choice)choice=-play.k
   }
   if(choice<=0&&last.k&&solve(1-p,a,b,pass)<=0)choice=1e6;
   cache.set(key,choice);return choice
 }
 function advise(hands,p,prev=[]){
  const a=sides[0].pack(hands[0]),b=sides[1].pack(hands[1]);
  const last=prev.length?sides[1-p].all.find(o=>o.k===sides[1-p].pack(prev)):pass;
  const k=solve(p,a,b,last);
  if(!k||Math.abs(k)===1e6)return {win:k>0,cards:[]};
  const gr=groups(hands[p]);
  return {win:k>0,cards:sides[p].all.find(o=>o.k===Math.abs(k)).r.map(r=>gr[r].pop()).sort((a,b)=>b-a)}
 }
 // 小蓝先找整手收尾，再看能否两手走完，普通局面优先不拆牌。
 function intent(hands,prev){
  const [mine,other]=hands,side=sides[0],a=side.pack(mine),b=sides[1].pack(other);
  const last=prev.length?classify(prev):null;
  const plays=side.moves(a).filter(t=>!last||beats(t.m,last));
  if(!plays.length)return {cards:[],forced:true,why:'这手我接不了，先让他出。'};
  const finish=plays.find(t=>t.k===a);
  function shape(o){
   const g=groups(mine);
   return o.r.map(r=>g[r].pop()).sort((x,y)=>y-x)
  }
  if(finish)return {cards:shape(finish),why:'刚好能出完，收尾啦！'};
  // 收官和跟牌时精算，领牌时按牌型完整度和余牌结构判断。
  if(last||mine.length<=5||other.length<=3){
   const best=advise(hands,0,prev);
   if(best.win)return {cards:best.cards};
  }
  const value=o=>{
    const split=o.check.filter(([u,b,n])=>Math.floor(a/u)%b>n).length;
    const next=a-o.k,full=side.moves(next).some(t=>t.k===next);
    const reply=sides[1].moves(b).filter(t=>beats(t.m,o.m));
    return (full&&!reply.length?800:full?8:0)+(reply.some(t=>t.k===b)?-500:0)+o.m.count*3-split*5-o.m.high*.44+(reply.length===0?2:0)
  };
  const guess=plays.map(t=>[value(t),t]).sort((x,y)=>y[0]-x[0])[0][1];
  return {cards:shape(guess)};
 }
 function playable(mine,last){
  const side=sides[0];
  return side.moves(side.pack(mine)).filter(o=>beats(o.m,last)).map(o=>{
   const g=groups(mine);
   return o.r.map(r=>g[r].pop()).sort((a,b)=>b-a)
  })
 }
 return {advise,intent,playable}
}
const isEndRank=(r=targetRank())=>r===3;
const rankLang=(cards)=>cards.length?cards.map(cardName).join(' '):'不出';
const endTitle=(cards)=>cards.length?classify(cards).kind+' '+rankLang(cards):'不出';
function drawProblem(previous){
 const options=endBank.filter(q=>q.id!==previous);
 return options[Math.floor(Math.random()*options.length)]
}
class OpenExam{
 constructor(question,preview=false){
  this.preview=preview;this.puzzle=question;this.target=preview?3:targetRank();this.examiner=examiners[this.target];
  const hands=endCards(question);
  this.brain=endBrain(hands);this.assists=0;this.miss=null;this.moves=0;
  this.hand={hands,history:[],turn:0,winner:-1,last:undefined,previous:[]};
 }
 get over(){return this.hand.winner>=0}
 get passed(){return this.hand.winner===0}
 idea(){let h=this.hand;return this.brain.advise(h.hands,h.turn,h.previous)}
 step(input){
  const h=this.hand,p=h.turn;
  if(this.over||(!this.preview&&!eligible(this.target))||!isEndRank(this.target))return false;
  const cards=p?this.idea().cards:input;
  if(!Array.isArray(cards)||new Set(cards).size!==cards.length||cards.some(c=>!h.hands[p].includes(c)))return false;
  const m=classify(cards);
  if(cards.length?(!m||!beats(m,h.last)):!h.last)return false;
  const suggestion=(!p&&!this.miss)?this.idea():null;
  if(!p)this.moves++;
  h.hands[p]=h.hands[p].filter(c=>!cards.includes(c));
  h.history.push({seat:p,cards:cards.slice()});
  h.last=m;h.previous=cards.slice();h.turn=1-p;
  if(!h.hands[p].length)h.winner=p;
  else if(suggestion?.win&&this.idea().win)this.miss={move:this.moves,played:cards.slice(),better:suggestion.cards};
  return true
 }
 promote(){
  if(this.preview||!this.passed||!eligible(this.target)||this.claimed)return false;
  this.claimed=true;return awardPromotion()
 }
}
function launchEnd(q,preview=false,allowSwap=preview){
 if(!q||(!preview&&!eligible(3)))return;
 exam=new OpenExam(q,preview);exam.allowSwap=allowSwap;auto=false;fast=false;pick=[];prepareBlue(exam);go('table');schedule()
}
// Like the arena, a turn has one budget. Editing extends the preview
// deadline by 10s once, and never replaces the AI's timeout action.
const duelPreviewMs=5000,duelTotalMs=15000;
function prepareBlue(ex){
 const h=ex.hand;
 ex.edit=false;ex.plan=null;ex.deadline=0;ex.options=null;ex.gesture=null;pick=[];
 if(ex.over||h.turn)return;
 ex.plan=ex.brain.intent(h.hands,h.previous);
 ex.duration=ex.plan.forced?850:duelPreviewMs;
 ex.left=ex.duration
}
function freezeBlue(ex){
 clearTimeout(timer);
 if(ex.deadline)ex.left=Math.max(0,ex.deadline-performance.now());
 ex.deadline=0
}
function duelReady(ex){
 if(ex!==exam||!ex?.plan||ex.over||ex.hand.turn||dialog||document.hidden||screen!=='table'||ex.plan.forced)return false;
 if(ex.deadline&&performance.now()>=ex.deadline){endMove(ex.plan.cards);return false}
 return true
}
function editBlue(ex,touched){
 if(ex.edit)return;
 freezeBlue(ex);
 ex.edit=true;
 ex.left+=duelTotalMs-duelPreviewMs;
 ex.duration=duelTotalMs;
 pick=ex.plan.cards.includes(touched)?ex.plan.cards.slice():[];
 endSchedule(ex)
}
const duelKey=cards=>cards.map(rank).sort((a,b)=>a-b).join(',');
function duelName(cs){
 if(!cs.length)return '不出';
 const m=classify(cs),name=names[m.high-3];
 if(m.kind==='单张')return name;
 if(m.kind==='对子')return '对 '+name;
 if(m.kind==='三张')return '三张 '+name;
 if(m.kind==='炸弹')return name+' 炸弹';
 if(['顺子','连对','飞机'].includes(m.kind)){
  const n=m.count/({'顺子':1,'连对':2,'飞机':3}[m.kind]);
  return names[m.high-n-2]+' 到 '+name+' 的'+m.kind
 }
 return m.kind
}
function cycleBlue(ex){
 const h=ex.hand;
 if(!ex.options){
  const initial=duelKey(ex.plan.cards);
  const legal=ex.brain.playable(h.hands[0],h.last);
  const best=ex.idea().cards,good=duelKey(best);
  // Keep the original in the cycle, after alternative plays.
  const order=cs=>duelKey(cs)===initial?2:duelKey(cs)===good?0:1;
  ex.options=legal.sort((a,b)=>order(a)-order(b));
  ex.hintIndex=0
 }
 if(!ex.options.length)return;
 const current=duelKey(ex.edit?pick:ex.plan.cards);
 let cs=ex.options[ex.hintIndex++%ex.options.length];
 if(ex.options.length>1&&current===duelKey(cs))cs=ex.options[ex.hintIndex++%ex.options.length];
 pick=cs.slice();table()
}
function duelPress(ex,card){
 if(!duelReady(ex)||!ex.hand.hands[0].includes(card))return;
 editBlue(ex,card);
 const was=pick.slice(),on=!was.includes(card);
 ex.hintIndex=0;
 pick=on?was.concat(card):was.filter(c=>c!==card);
 table();
 return {was,on}
}
function bindDuelHand(hand,ex){
 // Pointer capture keeps the starting card stable as the hand lifts or drops.
 hand.addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-c]');
  if(!b||b.disabled||!e.isPrimary||e.button!==0)return;
  const card=+b.dataset.c,axis=innerHeight>innerWidth*1.25?'clientY':'clientX';
  const initial=duelPress(ex,card);
  if(!initial)return;
  const mine=ex.hand.hands[0];
  ex.gesture={...initial,id:e.pointerId,axis,start:mine.indexOf(card),x:e[axis],
   edges:Array.from(hand.children,n=>n.getBoundingClientRect()[axis==='clientY'?'top':'left'])};
  e.preventDefault();b.setPointerCapture(e.pointerId)
 });
 function drag(e){
  const g=ex.gesture;if(!g||g.id!==e.pointerId||!duelReady(ex))return;
  const x=e[g.axis];
  if(g.end===undefined&&Math.abs(x-g.x)<6)return;
  const end=Math.abs(x-g.x)<6?g.start:g.edges.reduce((k,item,i)=>x>=item?i:k,0);
  if(end===g.end)return;
  g.end=end;
  const range=ex.hand.hands[0].slice(Math.min(g.start,end),Math.max(g.start,end)+1);
  pick=g.on?[...new Set([...g.was,...range])]:g.was.filter(c=>!range.includes(c));
  table()
 }
 hand.addEventListener('pointermove',drag);
 hand.addEventListener('pointerup',e=>{if(ex.gesture?.id===e.pointerId){drag(e);ex.gesture=null}});
 hand.addEventListener('pointercancel',e=>{if(ex.gesture?.id===e.pointerId){pick=ex.gesture.was;ex.gesture=null;table()}});
 hand.addEventListener('click',e=>{if(e.detail)e.stopPropagation()},true)
}
function paintBlueClock(ex){
 const el=$('blueClock');if(!el)return;
 const sec=Math.ceil(ex.left/1000);
 if(el.textContent!==String(sec))el.textContent=sec;
 el.style.setProperty('--arc',(ex.left/ex.duration*360)+'deg');
 el.classList.toggle('urgent',sec<=2);
 el.setAttribute('aria-label',sec+' 秒后按小蓝原计划出牌')
}
function endSchedule(ex){
 if(document.hidden||ex.over||dialog)return;
 const valid=()=>screen==='table'&&exam===ex&&!dialog&&!ex.over&&!document.hidden;
 if(ex.hand.turn===1){
  timer=setTimeout(()=>{if(valid()&&ex.hand.turn===1)endMove()},1350);return
 }
 const plan=ex.plan;
 if(!plan)return;
 if(!ex.deadline)ex.deadline=performance.now()+ex.left;
 function tickDown(){
  if(!valid()||ex.plan!==plan||!ex.deadline)return;
  ex.left=Math.max(0,ex.deadline-performance.now());
  if(ex.left===0){endMove(plan.cards);return}
  paintBlueClock(ex);
  timer=setTimeout(tickDown,Math.min(65,ex.left))
 }
 tickDown()
}

addEventListener('visibilitychange',()=>{
 if(screen!=='table'||dialog||!exam?.puzzle||exam.over)return;
 if(document.hidden)freezeBlue(exam);else schedule()
});
function endMove(cards,confirmed=false){
 if(!exam?.puzzle||exam.over||dialog||screen!=='table')return;
 const ex=exam,h=ex.hand,manual=confirmed&&!h.turn&&duelKey(cards)!==duelKey(ex.plan.cards);
 if(!ex.step(cards))return toast(!cards?.length?'请选择要出的牌':!classify(cards)?'不能组成有效牌型':h.last?'需要压过考官，或选择不出':'请选择有效的牌');
 clearTimeout(timer);
 if(manual)ex.assists++;
 h.history.at(-1).manual=manual;
 prepareBlue(ex);$('toast').style.opacity=0;table();
 if(ex.over)timer=setTimeout(()=>{if(exam===ex&&!dialog&&screen==='table')endResult()},840);
 else schedule()
}
function endResult(simulated=false){
 const ex=exam,ok=ex.passed,m=ex.miss;
 if(ok&&!ex.preview)return promote();
 const review=!ok&&m?'<div class="hintStrip">'+portraitMini()+'<div><strong>小蓝复盘 · 第 '+m.move+' 手</strong><p>'+(ex.hand.history[2*m.move-2].manual?'咱们改成了':'我选了')+'「'+endTitle(m.played)+'」。<br>换成「'+endTitle(m.better)+'」还有胜算。</p></div></div>':'';
 const note=ex.preview
  ?(simulated?'模拟通关。':ok?'残局获胜！':'莱昂先出完了手牌。')+'本次试玩不影响档案。'
  :'莱昂先出完了手牌。成长进度已保留，可以再次挑战。';
 show('result',ok?'小蓝通过残局考核':'残局挑战未通过', '<p class="subNote duelNote">'+note+'</p>'+(ok?'':review),ex.preview?previewActions(true):act(btn('abandon','返回考场','cta blue'),ex.allowSwap?btn('swapEnd','换个残局','cta blue'):'',btn('againEnd','再次挑战')),ok)
}
function endInput(id){
 const ex=exam,h=ex.hand;
 if(id==='abandon'&&['pause','result'].includes(dialog)&&!ex.passed){exam=null;pick=[];return go('hall')}
 if(ex.preview||!ex.passed){
  if(id==='againEnd'&&(dialog==='result'||dialog==='pause'))return launchEnd(ex.puzzle,ex.preview,ex.allowSwap);
  if(id==='swapEnd'&&ex.allowSwap&&dialog==='result')return launchEnd(drawProblem(ex.puzzle.id),ex.preview,true)
 }
 if(dialog||ex.over)return;
 if(id==='simulateEndPass'){
  if(!ex.preview&&!eligible(ex.target))return;
  freezeBlue(ex);
  h.winner=0;
  prepareBlue(ex);
  $('toast').style.opacity=0;
  return endResult(true)
 }
 if(['leave','restartEnd','endRules'].includes(id)){
  freezeBlue(ex);
  if(id==='endRules')return guide('小蓝的残局考试',helpRows([
   [hallGlyph('hand'),'小蓝先选，你来配合','双方明牌，先出完手牌的一方获胜。蓝色高亮是小蓝的选择，等 5 秒就会自动打出。'],
   [hallGlyph('swords'),'点牌、滑选或点「提示」','金色高亮是你选的牌。再点「提示」可换一手，点「出牌」确认。跟牌时也可以选「不出」。'],
   [hallGlyph('lens'),'只改这一手','预选和改牌共用 15 秒。超时未确认，小蓝按原计划出牌。没有能压过的牌时自动不出。']
  ]));
  const again=id==='restartEnd';
  return show('pause',again?'重开本局？':'退出残局考核？','<p>'+(again?'小蓝将用原来的手牌重新挑战莱昂。':'退出后将结束本局。小蓝的等级和成长进度会保留。')+'</p>',act(btn('close','继续对弈','cta blue'),btn(again?'againEnd':'abandon',again?'重新开始':'退出考试')))
 }
 if(!duelReady(ex))return;
 if(id==='hint'){editBlue(ex);return cycleBlue(ex)}
 if(id==='clearHand'&&ex.edit){pick=[];return table()}
 if(id.startsWith('select'))return duelPress(ex,Number(id.slice(6)));
 if(id==='play'){
  const cs=ex.edit?pick:ex.plan.cards;
  if(cs.length)return endMove(cs.slice().sort((a,b)=>b-a),true)
 }
 if(id==='pass'&&h.last)return endMove([],true)
}

function endLayout(){
 return `<div class="matchDesk endDesk">
 <div class="felt" data-act="clearHand"><span>♠</span></div>
 <div class="nav cultivation"><div class="title">${btn('leave','<i></i>','navBack',false,'aria-label="退出残局考核"')}${exam.preview?'考试试玩':'晋升考试'}${btn('endRules','i','navInfo',false,'aria-label="残局规则"')}<span class="sub">考生 · 小蓝</span></div>
 <div class="row">${btn('simulateEndPass','<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 5v14l10-7zm10 0v14l10-7z"/></svg>模拟通关','matchOption endSimulate')}${btn('restartEnd','<span aria-hidden="true">↻</span> 重开本局','matchOption')}</div></div>
 <div class="endSeal"><i>♠</i> 残局对弈 <i>♠</i></div>
 <div id="openTop" role="group" aria-label="莱昂的手牌"></div>
 <div class="matchPlayer pos2 exam3" id="endOther"><div class="bodyCrop"><div class="matchBody"></div></div>
 <div class="seatTag">莱昂<b>考官</b></div><span class="remain" id="endCount1"></span></div>
 <div class="matchPlayer pos1" id="endSelf"><div class="bodyCrop"><div class="matchBody"></div></div>
 <div class="seatTag">小蓝<b>考生</b></div><span class="remain" id="endCount0"></span></div>
 <div id="endPlays" aria-live="polite" data-act="clearHand"></div>
 <div id="endMsg" role="status"></div><div id="duelFoot"></div>
 <div id="matchControls"></div>
 <div id="myCards" role="group" aria-label="小蓝的手牌"></div>
 </div>`
}
function endDisplay(){
 const ex=exam,h=ex.hand,scene=$('scene'),mine=h.hands[0],their=h.hands[1],me=!h.turn&&!ex.over;
 scene.dataset.screen='table';
 if(activeDeal!==h||!scene.querySelector?.('.endDesk')){
  activeDeal=h;scene.innerHTML=endLayout();
  if(!scene.querySelector)return;
  bindDuelHand($('myCards'),ex)
 }
 const blocked=me&&h.last&&ex.plan?.forced;
 const hand=$('myCards'),top=$('openTop');
 if(hand._cards!==mine){
  hand._cards=mine;hand.style.setProperty('--gaps',Math.max(1,mine.length-1));
  hand.innerHTML=mine.map(c=>btn('select'+c,matchCard(c),'inHand',false,'data-c="'+c+'" aria-label="'+suit(c)+cardName(c)+'"')).join('')
 }
 syncPicks(hand,me&&!ex.edit?ex.plan?.cards||[]:pick);
 for(const b of hand.children)b.disabled=!!blocked||!me;
 if(top._cards!==their){
  top._cards=their;
  top.style.setProperty('--pitch',Math.min(62,728/Math.max(1,their.length-1))+'px');
  top.innerHTML=their.map(matchCard).join('');
  top.setAttribute('aria-label','莱昂的手牌 '+rankLang(their))
 }
 for(let p=0;p<2;p++){
  const left=$('endCount'+p),len=h.hands[p].length;
  left.textContent=len;left.classList.toggle('low',len<=2);
  $(p?'endOther':'endSelf').classList.toggle('acting',!ex.over&&h.turn===p)
 }
 const moves=$('endPlays');
 if(moves._turn!==h.history.length){
  moves._turn=h.history.length;
  const last=h.history.at(-1);
  if(!last)moves.innerHTML='<div class="endFirst"><strong></strong><span></span></div>';
  else{
   const {seat:i,cards}=last,kind=classify(cards)?.kind,step=Math.min(45,(i?554:620)/Math.max(1,cards.length-1));
   const body=cards.length?'<div class="endStack '+(cards.length>10?'dense':'')+'" style="--step:'+step+'px" aria-label="'+rankLang(cards)+'">'+cards.map(matchCard).join('')+'</div>':'<b class="endPass">不出</b>';
   const label=(i?'莱昂':last.manual?'小蓝 · 你已改牌':'小蓝')+' · '+(kind||'不出');
   moves.innerHTML='<div class="endLane latest '+(i?'endRival':'mine')+'" role="group" aria-label="'+label+'">'+body+'</div>';
  }
  $('endSelf').classList.toggle('played',last?.seat===0&&!!last.cards.length);
  $('endOther').classList.toggle('played',!!last?.seat&&!!last.cards.length)
 }
 const controls=$('matchControls'),msg=$('endMsg'),p=ex.plan;
 const mode=!me?'wait':p?.forced?'forced':h.last?'follow':'lead';
 const first=moves.querySelector('.endFirst');
 if(first){
  first.querySelector('strong').textContent=ex.edit?'这手听你的！':'帮小蓝先出完手牌';
  first.querySelector('span').textContent=ex.edit?'点「出牌」确认，下一手小蓝继续打':'点牌、滑选或点「提示」换一手'
 }
 if(controls.dataset.mode!==mode){
  controls.dataset.mode=mode;
  const hint=btn('hint','<span class="duelBot" aria-hidden="true"></span>提示','cta blue');
  const clock='<span id="blueClock" role="timer"></span>';
  controls.innerHTML=me&&!blocked?
    (h.last?btn('pass','不出','cta blue')+clock+hint:hint+clock)+btn('play',matchSymbol('play')+'出牌','cta'):''
 }
 hand.classList.toggle('planned',!!(me&&p&&!ex.edit&&!blocked));
 msg.className='';
 if(!me){
  msg.className=ex.over?'awaiting finished':'awaiting';
  msg.textContent=ex.over?(ex.passed?'小蓝出完了！':'莱昂出完了'):'莱昂思考中…';
  return
 }
 if(blocked){msg.textContent='小蓝要不起，自动不出';return}
 const cards=ex.edit?pick:p.cards;
 const shape=classify(cards),ok=!!shape&&beats(shape,h.last);
 controls.querySelector('[data-act="play"]').disabled=!ok;
 const skip=controls.querySelector('[data-act="pass"]');
 if(skip)skip.classList.toggle('bluePass',!ex.edit&&!cards.length);
 let line;
 if(ex.edit){
  if(!cards.length)line='重新选牌，超时按原计划';
  else if(!shape)line='这些牌不能一起出';
  else if(!ok)line='要压过'+duelName(h.previous);
  else line='已选 '+duelName(cards);
 }else if(!cards.length)line='这手我想先让过';
 else if(cards.length===mine.length)line='我能出完啦！';
 else line=(h.last?'我来接 ':'我想先出 ')+duelName(cards);
 const hint=controls.querySelector('[data-act="hint"]');
 msg.className='duelTalk'+(ex.edit&&cards.length&&!ok?' warn':'');
 msg.style.setProperty('--anchor',(hint.offsetLeft-controls.offsetWidth/2+hint.offsetWidth/2)+'px');
 msg.textContent=line;
 const foot=$('duelFoot');
 if(foot)foot.textContent=ex.edit?'超时按原计划'+(p.cards.length?'出 '+duelName(p.cards):'不出'):'倒计时结束，小蓝自动'+(p.cards.length?'出牌':'不出');
 paintBlueClock(ex)
}
