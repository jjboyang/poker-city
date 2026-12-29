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
 return {advise,intent}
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
function prepareBlue(ex){
 const h=ex.hand;
 ex.edit=false;ex.plan=null;pick=[];
 if(ex.over||h.turn)return;
 ex.plan=ex.brain.intent(h.hands,h.previous);
 ex.duration=ex.plan.forced?1400:5000;
 ex.left=ex.duration;ex.deadline=0
}
function freezeBlue(ex){
 clearTimeout(timer);
 if(ex.deadline)ex.left=Math.max(1,ex.deadline-Date.now());
 ex.deadline=0
}
function takeHand(ex){
 if(!ex?.plan||ex.edit||ex.plan.forced||ex.hand.turn||ex.over||dialog)return;
 freezeBlue(ex);ex.edit=true;pick=[];table()
}
function endSchedule(ex){
 if(ex.edit||document.hidden||ex.over)return;
 const valid=()=>screen==='table'&&exam===ex&&!dialog&&!ex.over&&!document.hidden;
 if(ex.hand.turn===1){
  timer=setTimeout(()=>{if(valid()&&ex.hand.turn===1)endMove()},1350);return
 }
 const plan=ex.plan;
 if(!plan)return;
 ex.deadline=Date.now()+ex.left;
 function tickDown(){
  if(!valid()||ex.plan!==plan||ex.edit||!ex.deadline)return;
  ex.left=Math.max(0,ex.deadline-Date.now());
  if(ex.left===0){endMove(plan.cards);return}
  const el=$('blueClock');
  if(el){
   el.textContent=Math.ceil(ex.left/1000);
   el.style.setProperty('--arc',(ex.left/ex.duration*360)+'deg')
  }
  timer=setTimeout(tickDown,Math.min(60,ex.left))
 }
 tickDown()
}
addEventListener('visibilitychange',()=>{
 if(screen!=='table'||dialog||!exam?.puzzle||exam.over)return;
 if(document.hidden)freezeBlue(exam);else schedule()
});
function endMove(cards){
 if(!exam?.puzzle||exam.over||dialog||screen!=='table')return;
 const ex=exam,h=ex.hand,manual=ex.edit&&!h.turn;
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
 const review=!ok&&m?'<div class="hintStrip">'+portraitMini()+'<div><strong>小蓝复盘 · 第 '+m.move+' 手</strong><p>'+(ex.hand.history[2*m.move-2].manual?'咱们改成了':'我选了')+'「'+endTitle(m.played)+'」。<br>换成「'+endTitle(m.better)+'」还有胜算。</p></div></div>':'';
 const note=simulated
  ?(ex.preview?'模拟过关成功。本次试玩不影响档案。':'模拟过关成功，可以晋升为 <b>'+ranks[ex.target]+'</b> 了。')
  :ex.preview?(ok?'残局获胜！本次试玩不影响档案。':'莱昂先出完了手牌。本次试玩不影响档案。'):ok?(ex.assists?'你和小蓝一起赢下残局！':'小蓝独立赢下残局！')+'可以晋升为 <b>'+ranks[ex.target]+'</b> 了。':'莱昂先出完了手牌。成长进度已保留，可以再次挑战。';
 show('result',ok?'小蓝通过残局考核':'残局挑战未通过', '<p class="subNote duelNote">'+note+'</p>'+(ok?'':review),ex.preview?previewActions(true):ok?act(btn('promote','确认晋升')):act(btn('abandon','返回考场','cta blue'),ex.allowSwap?btn('swapEnd','换个残局','cta blue'):'',btn('againEnd','再次挑战')),ok)
}
function endInput(id){
 const ex=exam,h=ex.hand;
 if(id==='promote'&&dialog==='result')return promote();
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
  if(id==='endRules')return guide('小蓝的残局考试',helpRows([[hallGlyph('hand'),'小蓝自主出牌','双方明牌，小蓝先出。它先出完手牌就能通过考试。'],[hallGlyph('swords'),'倒计时内随时干预','小蓝抬起准备出的牌。点牌、滑选或点「干预出牌」可暂停倒计时。'],[hallGlyph('lens'),'只改这一手','确认后小蓝继续打。想取消干预，点「交还小蓝」。没有牌能压时自动不出。']]));
  const again=id==='restartEnd';
  return show('pause',again?'重开本局？':'退出残局考核？','<p>'+(again?'小蓝将用原来的手牌重新挑战莱昂。':'退出后将结束本局。小蓝的等级和成长进度会保留。')+'</p>',act(btn('close','继续对弈','cta blue'),btn(again?'againEnd':'abandon',again?'重新开始':'退出考试')))
 }
 if(h.turn||!ex.plan)return;
 if(id==='blueNow'&&!ex.edit)return endMove(ex.plan.cards);
 if(ex.plan.forced)return;
 if(id==='intervene')return takeHand(ex);
 if(id==='resumeBlue'&&ex.edit){
  pick=[];ex.edit=false;ex.left=ex.duration;$('toast').style.opacity=0;table();return schedule()
 }
 if(id==='clearHand'&&ex.edit){pick=[];return table()}
 if(id.startsWith('select')){
  const card=Number(id.slice(6));if(!h.hands[0].includes(card))return;
  takeHand(ex);
  pick=pick.includes(card)?pick.filter(c=>c!==card):pick.concat(card);$('toast').style.opacity=0;return table()
 }
 if(id==='play'&&ex.edit&&pick.length)return endMove(pick.slice().sort((a,b)=>b-a));
 if(id==='pass'&&h.last&&ex.edit)return endMove([])
}
function endLayout(){
 return `<div class="matchDesk endDesk">
 <div class="felt" data-act="clearHand"><span>♠</span></div>
 <div class="nav cultivation"><div class="title">${btn('leave','<i></i>','navBack',false,'aria-label="退出残局考核"')}${exam.preview?'考试试玩':'晋升考试'}${btn('endRules','i','navInfo',false,'aria-label="残局规则"')}<span class="sub">考生 · 小蓝</span></div>
 <div class="row">${btn('simulateEndPass','<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 5v14l10-7zm10 0v14l10-7z"/></svg>模拟过关','matchOption endSimulate')}${btn('restartEnd','<span aria-hidden="true">↻</span> 重开本局','matchOption')}</div></div>
 <div class="endSeal"><i>♠</i> 残局对弈 <i>♠</i></div>
 <div id="openTop" role="group" aria-label="莱昂的手牌"></div>
 <div class="matchPlayer pos2 exam3" id="endOther"><div class="bodyCrop"><div class="matchBody"></div></div>
 <div class="seatTag">莱昂<b>考官</b></div><span class="remain" id="endCount1"></span></div>
 <div class="matchPlayer pos1" id="endSelf"><div class="bodyCrop"><div class="matchBody"></div></div>
 <div class="seatTag">小蓝<b>考生</b></div><span class="remain" id="endCount0"></span></div>
 <div id="endPlays" aria-live="polite" data-act="clearHand"></div>
 <div id="endMsg" role="status"></div>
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
  $('myCards').addEventListener('pointerdown',e=>{
   if(e.isPrimary&&e.button===0&&e.target.closest('[data-c]')&&exam===ex)takeHand(ex)
  },true);
  $('matchControls').addEventListener('pointerdown',e=>{
    if(e.button===0&&e.isPrimary&&e.target.closest('[data-act="intervene"]')&&exam===ex)takeHand(ex)
  });
  swipeHand($('myCards'),h)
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
  if(!last)moves.innerHTML='<div class="endFirst"><strong>小蓝先出牌</strong><span>倒计时结束自动出牌，点牌可干预</span></div>';
  else{
   const {seat:i,cards}=last,kind=classify(cards)?.kind,step=Math.min(45,(i?554:620)/Math.max(1,cards.length-1));
   const body=cards.length?'<div class="endStack '+(cards.length>10?'dense':'')+'" style="--step:'+step+'px" aria-label="'+rankLang(cards)+'">'+cards.map(matchCard).join('')+'</div>':'<b class="endPass">不出</b>';
   const label=(i?'莱昂':last.manual?'小蓝 · 你已干预':'小蓝')+' · '+(kind||'不出');
   moves.innerHTML='<div class="endLane latest '+(i?'endRival':'mine')+'" role="group" aria-label="'+label+'">'+body+'</div>';
  }
  $('endSelf').classList.toggle('played',last?.seat===0&&!!last.cards.length);
  $('endOther').classList.toggle('played',!!last?.seat&&!!last.cards.length)
 }
 const controls=$('matchControls'),msg=$('endMsg'),p=ex.plan;
 let content='',text='';
 if(me&&p){
  if(ex.edit){
   text='已暂停 · 你来调整这一手';
   content=btn('resumeBlue','交还小蓝','cta blue')+(h.last?btn('pass','不出','cta blue'):'')+btn('play',matchSymbol('play')+'确认出牌','cta',!pick.length)
  }else{
   const kind=classify(p.cards)?.kind;
   text=p.forced?'小蓝没有能压过的牌':kind?'小蓝准备出'+kind:'小蓝准备不出';
   content=(p.forced?'':btn('intervene','干预出牌','cta blue'))+'<span id="blueClock" aria-hidden="true">'+Math.ceil(ex.left/1000)+'</span>'+btn('blueNow',matchSymbol('play')+(kind?'立即出牌':'立即不出'))
  }
 }else text=ex.over?(ex.passed?'小蓝出完了！':'莱昂出完了'):'莱昂思考中…';
 const first=moves.querySelector('.endFirst');
 if(first){
  first.querySelector('strong').textContent=ex.edit?'调整首手牌':'小蓝先出牌';
  first.querySelector('span').textContent=ex.edit?'确认后，下一手由小蓝继续出牌':'倒计时结束自动出牌，点牌可干预'
 }
 if(controls._last!==content){controls.innerHTML=content;controls._last=content}
 msg.textContent=text;msg.classList.toggle('awaiting',!me);msg.classList.toggle('finished',ex.over);
}

function hallArt(){
 const t=targetRank(),x=examiners[t];
 return `<div class="bg" style="background-image:var(--${t===3?'hall':'gallery'})"></div>${t===4?'<div class="examiner"></div>':''}
 <div class="entrant"><i></i>${isEndRank(t)?'考生':'出战'} · 小蓝</div>
 <div class="ladder">${ranks.map((r,i)=>`<span class="${i===t?'goal':i===career.rank?'now':i<t?'past':'later'}"><i></i>${r.slice(0,2)}</span>`).reverse().join('')}</div>
 <div class="examStage">
 <div class="route">${badge(career.rank)}<span class="toRank">➜</span>${badge(t)}</div>
 <p class="quote"><i aria-hidden="true"></i>${t===3?"小蓝，这一局你先出。":x.line}<i aria-hidden="true"></i></p>
 <div class="examName">NPC考官 · ${x.name}</div>
 <div class="examStrip"><div>${hallGlyph('hand')}<div><b>考核赛制</b><p>${isEndRank(t)?'小蓝先出 · 赢一局':'组队实战 · 三局两胜'}</p></div></div><div>${hallGlyph('lens')}<div><b>考官牌风</b><p>${(isEndRank(t)?['小牌跟压','保留王炸']:x.tags).map(n=>'<span>'+n+'</span>').join('')}</p></div></div></div>
 </div>`
}
