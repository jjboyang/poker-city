let mode='A',settling=false,batch=5,lastRun=null;
const plans={},perGame=100;
const inB=()=>mode==='B';
const toCap=()=>Math.max(0,Math.ceil(((limit()-career.lv)*cap-career.xp)/perGame));
const toNext=()=>Math.min(toCap(),Math.ceil((cap-career.xp)/perGame));
function rememberPlan(){
 plans[mode]={career,bag,pending,received,mind,hours,spentEnergy,resting,claimedThrough,viewLog,lifeOffset,journal,batch,lastRun,venue}
}
function freshPlan(){
 career=initial();bag=[0,0,0];journal=[];lifeOffset=hours=spentEnergy=0;resting=false;clearEarnings();initAlbum();batch=5;lastRun=null;
 venue=newVenue();pendingB=null;
 if(inB()){career.books.fill(0);batch=toNext();scenario='battle'}
}
function useMode(next){
 if(next!==mode){
   tick();rememberPlan();mode=next;
   if(plans[next])({career,bag,pending,received,mind,hours,spentEnergy,resting,claimedThrough,viewLog,lifeOffset,journal,batch,lastRun,venue}=plans[next]);
   else freshPlan();
   tick()
 }
 allocation=null;exam=null;hallFrom='home';auto=fast=false;pick=[];
 go('lobby');chooseMode()
}
function debugButton(){
 return btn('debug',insignia(5)+'调试 <b>PLAN '+mode+'</b>','utility switchTrial',false,'aria-label="调试 · PLAN '+mode+'"')
}
// Preview runs the real exam rules without changing either career.
let previewFrom='lobby';
function examShortcut(){
 return btn('visitDebug','模拟来袭','examShortcut visitDebug')+examLaunch()
}
function examLaunch(){
 return btn('examPicker',hallGlyph('swords')+'考试直达 <span>›</span>','examShortcut',false,'aria-label="考试直达"')
}
function examPicker(last){
 const choice=(stage,kind,detail)=>{
   const end=stage===3;
   const face=stage===1?'<i class="palPic xuFace"></i>':'<i class="palPic" style="background-image:var(--p'+stage+');background-size:cover;background-position:50% 10%"></i>';
   const copy='<span class="examChoiceText"><small>Lv.'+(stage*10)+' · '+ranks[stage]+'晋升</small><strong>'+kind+'</strong><span>考官 · '+examiners[stage].name+'　'+detail+'</span></span>';
   return btn(stage===1?'previewSpeed':end?'previewEnd':'previewTeam',face+copy+'<span class="quickPlay">'+(stage===1?'进入':'开局')+' <b>›</b></span>','examChoice',false,'aria-label="'+ranks[stage]+' · '+kind+'"')
 };
 const body='<div class="examChoices"><div>'+choice(1,'牌型速识','30 秒内达到 900 分')+'</div><div>'+choice(3,'残局对弈','明牌对弈，一局定胜负')+
 '<div class="endDebug"><label for="previewNumber">残局题号</label><input id="previewNumber" inputmode="numeric" autocomplete="off" maxlength="3" placeholder="输入题号" aria-describedby="previewHint"><span id="previewHint" role="status">'+(last?'上次第 '+last+' 题，留空随机':'留空随机抽题')+'</span></div></div><div>'+
 choice(4,'三局两胜','你和小蓝组队')+'</div></div>';
 show('examPicker','调试 · 考试直达',body+'<p class="subNote">试玩不影响培养进度，不发放晋升奖励。</p>',act(btn('growthPicker','返回调试','cta blue'),btn('close','关闭','cta blue')))
}
$('game').addEventListener('input',e=>{
 if(e.target.id!=='previewNumber')return;
 const field=e.target;
 field.value=field.value.replace(/[^0-9]/g,'');
 const hint=$('previewHint');
 hint.textContent=field.value?'点击上方开局':'留空随机抽题';
 field.removeAttribute('aria-invalid')
});
function previewActions(puzzle){
 return act(btn('switchExam','切换考试','cta blue'),puzzle?btn('swapEnd','换个残局','cta blue'):'',puzzle?btn('againEnd','再次挑战'):btn('retryTeam','再次挑战'))
}

function chooseMode(){
 const card=(key,title,artwork)=>{
   const active=mode===key,c=active?career:plans[key]?.career||initial();
   return btn('mode'+key,`<span class="optionArt">${artwork}</span>
    <span class="optionCopy"><small>PLAN ${key} <em>Lv.${c.lv}</em></small><strong>${title}</strong></span>
    <i aria-hidden="true"></i>`,'planOption',false,'aria-pressed="'+active+'" aria-label="PLAN '+key+' '+title+'"')
 };
 const choices='<div class="planOptions">'+card('A','经验书升级',paintedBook(1,'modeBook'))+card('B','对局自动升级',hallGlyph('hand'))+'</div>';
 const prompt=full()?(master()?'小蓝已满级，当前方案无需继续升级。':'已到 Lv.'+limit()+'，通过晋升考试后可继续升级。'):'使用牌谱经验书和金币，手动为小蓝升级。';
 if(inB())return debugB(choices);
 const winPreview=btn('previewRaidA',hallGlyph('hand')+'模拟攻擂胜利结算<small>预览「可升级」</small><span aria-hidden="true">›</span>','previewRaidA',false,'aria-label="模拟攻擂胜利结算"');
 const tools='<div class="modeNote">'+prompt+'</div>'+winPreview+offDebug();
 const actions=act(btn('lobbyH','回到牌馆','cta blue'),full()?(master()?btn('backFile','小蓝档案'):btn('examInfo','晋升考试')):btn('train','升级培养'));
 show('trialPanel','调试 · 成长方案',examShortcut()+choices+tools+(eligible(3)?'<div class="endDebug"><label for="endNumber">残局题号</label><input id="endNumber" inputmode="numeric" maxlength="3" placeholder="随机抽题">'+btn('testEnd','进入残局','tryEnd')+'</div>':'')+'<p class="subNote">两个方案进度独立，自动保存在本机。</p>',actions)
}
function projections(n){
 const total=career.xp+n*perGame;
 return {lv:career.lv+Math.floor(total/cap),xp:total%cap,exp:n*perGame}
}
function simPresets(){return [[1,'1 局'],[5,'5 局'],[10,'10 局'],[toNext(),'升一级'],[toCap(),'到上限']]}
function forecast(){
 const p=projections(batch);
 const end=p.lv===limit()?(master()?'已满级':'可晋升'):p.xp+' / 1,000';
 const result=p.lv===career.lv?'经验 '+career.xp+' <em>➜</em> <b>'+p.xp+'</b>':'Lv.'+career.lv+' <em>➜</em> <b>Lv.'+p.lv+'</b> · '+end;
 return '<span>预计 <b>+'+fmt(p.exp)+'</b> 经验</span><span>'+result+'</span>'
}
function simulationFields(){
 const max=toCap();
 batch=Math.min(max,Math.max(1,batch));
 const card=`<div class="selector simulator">
  <div class="split simHeading"><strong>${journalGlyph('next')}模拟对局</strong><span>累计 ${career.played||0} 局　每局 +${perGame} 经验</span></div>
  <div class="simNumber">
   ${btn('simLess','−','simStep',batch<=1,'aria-label="减少一局"')}
   <label><input id="simCount" type="text" inputmode="numeric" autocomplete="off" maxlength="3" aria-label="模拟局数" value="${batch}"><span>局</span></label>
   ${btn('simMore','+','simStep',batch>=max,'aria-label="增加一局"')}
  </div>
  <div class="presetLine">${simPresets().map(([n,t],i)=>btn('preset'+i,t,'quickGame',n>max,'aria-pressed="'+(n===batch&&i<3)+'"')).join('')}</div>
  <div id="simPreview" class="split">${forecast()}</div>
 </div>`;
 return card
}
function adjustN(n,keep=false){
 if(full()||!inB()||settling)return;
 batch=Math.max(1,Math.min(toCap(),Math.floor(+n)||1));
 const field=$('simCount');
 if(field&&!keep)field.value=batch;
 $('simGo').textContent='模拟 '+batch+' 局';
 $('simPreview').innerHTML=forecast();
 const box=$('modal');
 if(!box.querySelector)return;
 box.querySelector('[data-act=simLess]').disabled=batch<=1;
 box.querySelector('[data-act=simMore]').disabled=batch>=toCap();
 box.querySelectorAll('.quickGame').forEach((button,i)=>button.setAttribute('aria-pressed',String(i<3&&simPresets()[i][0]===batch)))
}
$('game').addEventListener('input',e=>{
 const f=e.target;if(f.id!=='simCount')return;
 f.value=f.value.replace(/[^0-9]/g,'');
 adjustN(f.value, !f.value||(+f.value>=1&&+f.value<=toCap()))
});
$('game').addEventListener('focusout',e=>{if(e.target.id==='simCount'&&e.target.isConnected)e.target.value=batch});
$('game').addEventListener('focusin',e=>{if(e.target.id==='simCount')e.target.select()});
$('game').addEventListener('keydown',e=>{if(e.target.id==='simCount'&&e.key==='Enter')e.target.blur()});
function startPractice(){
 if(!inB()||full()||screen!=='home'||dialog||allocation)return;
 exam=new Exam();exam.practice=true;pick=[];fast=auto=false;go('table');schedule()
}
// Commit on match completion or an explicit claim. Only the source renders this receipt.
function creditB(n,label,plays=0,gold=0){
 if(!inB()||!Number.isInteger(n)||n<0)return null;
 tick();
 const start=career.lv,was=career.xp,p=projections(Math.min(n,toCap()));
 career.lv=p.lv;career.xp=p.xp;career.gold+=gold;career.played=(career.played||0)+plays;
 const step=p.lv-start;
 return lastRun={start,was,lv:p.lv,xp:p.xp,gain:p.exp,label,step,gold,
 skill:stats(p.lv).skill-stats(start).skill,energy:stats(p.lv).energy-stats(start).energy};
}
const lowFX=()=>document.body.classList.contains('stillH')||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const xpMark=()=>'<i class="xpGem" aria-hidden="true"><b>XP</b></i>';
function detailsB(r){
 return r.step?'<div class="boostB"><span>'+icon('skill')+'牌技 <b>+'+r.skill+'</b></span><span>'+icon('energy')+'体力上限 <b>+'+r.energy+'</b></span></div>':'';
}
function progressB(r){
 return '<section class="progressB" role="status"><div class="payB">'+portraitMini()+'<div class="numbersB"><div><b>小蓝　Lv.'+r.start+'</b><em></em><strong>'+(r.gain?'+'+fmt(r.gain)+' 经验':'已达等级上限')+'</strong></div><div class="xpTrack"><i style="width:'+(r.gain?r.was/10:100)+'%"></i></div><div class="xpFoot"><span></span><small></small></div></div></div>'+detailsB(r)+'</section>'
}
function animateB(r){
 const box=$('modal').querySelector('.progressB');if(!box)return;
 const track=box.querySelector('.xpTrack i'),number=box.querySelector('.numbersB b'),counter=box.querySelector('small'),txt=box.querySelector('.xpFoot span');
 const start=performance.now()+230,ms=lowFX()?0:Math.min(1750,630+320*r.step);
 let lv=r.start;
 function update(now){
  if(!box.isConnected)return;
  const t=ms?Math.max(0,Math.min(1,(now-start)/ms)):1;
  const total=r.was+Math.round(r.gain*(1-Math.pow(1-t,1.35))),visible=r.start+Math.floor(total/cap);
  const v=visible===limit()?cap:total%cap;
  track.style.width=v/10+'%';
  if(lv!==visible&&ms)number.animate([{transform:'scale(1.13)',color:'#ffe277'},{transform:'scale(1)'}],{duration:320});
  lv=visible;
  number.textContent='小蓝　Lv.'+r.start+(lv>r.start?' → Lv.'+lv:'');
  counter.textContent=v===cap?(master()?'已满级':'可晋升'):fmt(v)+' / 1,000';
  txt.textContent=lv>r.start?(lv-r.start>1?'连升 '+(lv-r.start)+' 级':'升级成功'):'';
  if(t<1)requestAnimationFrame(update);
  else{box.classList.add('countedB');if(ms&&r.step)rewardChime([1175],.04)}
 }
 update(performance.now())
}
function roundRise(r,withPortrait=false){
 if(!r||(!r.ready&&(!Number.isInteger(r.start)||!Number.isInteger(r.lv)||r.lv<=r.start)))return '';
 const desc=r.ready?'小蓝可升级':'小蓝升级，从 Lv.'+r.start+' 升至 Lv.'+r.lv;
 const badge=`<span class="rrTag" role="status" aria-label="${desc}">
 <svg class="rrMark" viewBox="0 0 64 68" aria-hidden="true">
 <defs>
 <linearGradient id="rrGold" x2=".16" y2="1"><stop stop-color="#fffdd3"/><stop offset=".35" stop-color="#ffdf76"/><stop offset=".56" stop-color="#fff6be"/><stop offset=".8" stop-color="#ffb52d"/><stop offset="1" stop-color="#e1790d"/></linearGradient>
 <linearGradient id="rrBlue" x2="0" y2="1"><stop stop-color="#79ecff"/><stop offset=".45" stop-color="#2782de"/><stop offset=".95" stop-color="#112e79"/></linearGradient>
 </defs>
 <path d="M32 2L61 18V50L32 66 3 50V18Z" stroke="#71360d" stroke-width="2.5" fill="url(#rrGold)" stroke-linejoin="round"/>
 <path d="M32 8L55 21V46L32 59 9 46V21Z" stroke="#fff5bd" stroke-width="1.8" fill="url(#rrBlue)"/>
 <path d="M10 22L32 10 54 22V27L32 16 10 28Z" fill="#bdfaff" opacity=".65"/>
 <path d="M16 31L32 20 48 31V40L32 29 16 40ZM16 43L32 32 48 43V52L32 41 16 52Z" fill="url(#rrGold)" stroke="#823c11" stroke-width="1.45" stroke-linejoin="round"/>
 <path d="M17 31L32 21 47 31M17 43L32 33 47 43" stroke="#fffde3" stroke-width="1.65" fill="none"/></svg>
 <i class="rrGlow"></i>${r.ready?'<b>可升级</b>':'<svg class="rrArrow" viewBox="0 0 24 28" aria-hidden="true"><path d="M12 25V4M3 13L12 4 21 13" fill="none" stroke="#8affdf" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><b>Lv.'+r.lv+'</b>'}
 <i class="rrStar"></i></span>`;
 return withPortrait?'<div class="roundRise">'+face(1)+badge+'</div>':badge
}

// Book values are exact multiples of the smaller denominations. Never overfill the rank cap.
function canTrainAfterRaid(){
 if(full())return false;
 const need=cap-career.xp;
 let budget=Math.min((limit()-career.lv)*cap-career.xp,career.gold*5),total=0;
 for(let i=sizes.length-1;i>=0;i--){
  const add=Math.min(career.books[i],Math.floor((budget-total)/sizes[i]))*sizes[i];
  total+=add;
  if(total>=need)return true
 }
 return false
}

function practiceDone(){finishRoundB(1,exam.hand.winner!==2?'实战胜利':'实战落败','和小蓝搭档完成 1 局',false)}
function settleBookRaid(){
 if(!exam?.raid||exam.paid||!exam.over)return;
 exam.paid=true;
 const win=exam.hand.winner!==2,h=exam.venue;
 career.raids++;career.gold+=win?2400:-2400;
 const diff=win?20:-Math.min(venue.fame,10);
 venue.fame+=diff;
 if(win)career.books[1]++;
 venue.played=true;
 show('battleEnd',win?'攻擂成功':'攻擂失利',`<div class="hVerdict">${hMark(win?6:3)}<strong>${matchName(exam.hand.winner)}率先出完手牌</strong><p>${h.name} · 搭档场</p></div>
 <div class="hTotals"><span>名望 ${win?'+':''}${diff}</span><span>${icon('coin')}${win?'+2,400':'−2,400'}</span>${win?'<span>中牌谱 +1</span>':''}</div>`,act(btn('lobbyH','回到牌馆','cta blue'),btn('againH','下一位对手')))
}
function settleRaid(){
 if(!inB())return settleBookRaid();
 if(!exam?.raid||exam.paid||!exam.over)return;
 const win=exam.hand.winner!==2,diff=win?20:-Math.min(venue.fame,10);
 career.raids++;venue.fame+=diff;
 if(win)addShot(5,'拿下攻擂赛的那一刻，大家把我举得比奖杯还高！');exam.renown=(diff>0?'+':'')+diff;
 venue.played=true;
 finishRoundB(1,win?'攻擂成功':'攻擂失利',exam.venue.name+'　名望 '+(win?'+':'')+diff+'　金币 '+(win?'+':'−')+'2,400',false,win?2400:-2400)
}
function finishRoundB(n,title,caption,isDemo,gold=0){
 if(!exam||exam.paid)return;
 exam.paid=true;auto=fast=false;pick=[];
 const r=creditB(n,title,n,gold);
 if(exam.raid){
   const won=exam.hand.winner!==2;
   const text=isDemo?(n===1?(won?'攻擂成功':'攻擂失利'):'攻擂战绩'):title;
   const body='<div class="raidBill"><div class="teamReceipt"><span class="rrOwner">'+portraitMini()+roundRise(r)+'</span><div>我和小蓝<small>农民搭档</small></div></div><b>VS</b><div class="teamReceipt"><div>'+exam.venue.owner+'<small>'+exam.venue.name+'</small></div><i class="palPic host_'+exam.venue.asset+'"></i></div></div>';
   const result=isDemo?'<div class="raidDelta">共 '+n+' 局　<b>'+exam.simWins+' 胜</b>　'+(n-exam.simWins)+' 负</div>':'<div class="raidDelta"><span>名望 <b>'+exam.renown+'</b></span><span>'+icon('coin')+'金币 <b>'+(gold>0?'+':'−')+fmt(Math.abs(gold))+'</b></span></div>';
   return show('battleEnd',text,body+result,act(btn('lobbyH','回到牌馆','cta blue'),btn('againH',isDemo?'去攻擂':'下一位对手')))
 }
 const again=full()&&!master()?btn('testB','晋升考试'):btn('againPractice','再来一局');
 show('battleEnd',title,'<div class="pairB"><span>我和小蓝</span><b>搭档场</b></div><p>'+caption+'</p>'+progressB(r),act(btn('lobbyH','回到牌馆','cta blue'),again));
 animateB(r)
}
function openScene(){
 if(full()||!inB()||dialog!=='trialPanel')return;
 if(scenario==='battle'){
   auto=fast=false;pick=[];
   // Apply the batch once. The arena renders a sample victory without posting a second settlement.
   if(raidSession)return;
   const growth=creditB(batch,'对局结算',batch);
   stashLife();
   enterArena({count:batch,growth:growth.step?{start:growth.start,lv:growth.lv}:null});
   return
 }
 go('lobby');
 const gold=200;
 pendingB={n:batch,gold};
 const reward='<div class="prizeLineB"><div>'+xpMark()+'<span>小蓝经验</span><strong>+'+fmt(batch*100)+'</strong></div><div>'+icon('coin')+'<span>金币</span><strong>+'+fmt(gold)+'</strong></div></div>';
 show('takePrize','每日任务','<div class="taskLine">'+journalGlyph('log')+'<b>与小蓝一起完成 1 场攻擂</b><em>✓ 已完成</em></div>'+reward,act(btn('close','返回牌馆','cta blue'),btn('takeB','领取奖励')))
}
function claimB(){
 if(!pendingB||dialog!=='takePrize')return;
 const {n,gold}=pendingB;pendingB=null;
 const old=$('modal').firstElementChild;
 const origin=['.xpGem','.prizeLineB img'].map(sel=>stagePoint(old.querySelector(sel)));
 const r=creditB(n,'任务奖励',0,gold);
 go('lobby');lobbyGainB(r,origin)
}
// Stage coordinates include the portrait rotation and the landscape safe area.
function stagePoint(node){
 const b=node.getBoundingClientRect(),stage=$('game'),box=stage.getBoundingClientRect();
 const x=b.left+b.width/2-box.left,y=b.top+b.height/2-box.top;
 const portrait=innerHeight>innerWidth*1.25;
 return portrait?[y*stage.offsetWidth/box.height,(box.width-x)*756/box.width]:
   [x*stage.offsetWidth/box.width,y*756/box.height]
}
const burstEase='cubic-bezier(.17,.84,.3,1.24)';
function motion(node,frames,ms,delay=0,easing='linear'){
 return node.animate(frames,{fill:'both',duration:ms,delay,easing})
}
function bit(parent,cls,body=''){
 const el=document.createElement('div');el.className=cls;el.innerHTML=body;el.setAttribute('aria-hidden','true');parent.appendChild(el);return el
}
