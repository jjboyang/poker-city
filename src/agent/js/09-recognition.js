

// 见习牌手 → 新秀牌手。预览使用独立的满级展示数据，不改写培养方案。
let speedPreview=false,speedFrame=null;
const speedGoal=900, hallTarget=()=>speedPreview?1:targetRank();
function speedExample(){
 return '<span class="recExample" aria-label="顺子示例，补一张8">'+[8,13,18,23,24].map(c=>'<i>'+matchCard(c)+'</i>').join('')+'</span>'
}
function speedStrip(){
 return '<div class="examStrip recStrip"><div>'+speedExample()+'<div><b>上划或点按补牌</b><p>补全所需牌型</p></div></div>'+
 btn('recHelp',hallGlyph('lens')+'<span>规则说明 <b>›</b></span>','recHelp')+'</div>'
}
function speedHelp(){
 guide('牌型速识规则','<div class="recDemo">'+speedExample()+'<strong>补一张 8，顺子 +120 分</strong></div>'+
 helpRows([[hallGlyph('hand'),'帮小蓝补牌','任选一手，点按或上划下方的缺牌，小蓝会打出整手牌。'],
 [hallGlyph('pass'),'30 秒内达到 900 分','首次补牌后计时。补错扣 1 秒，漏牌或补错会断连。'],
 [hallGlyph('lens'),'万能球 ×2','凑成 3 手后点亮。点击自动补分值更高的一手，得分翻倍。']]),'recGuide')
}
class RecognitionExam {
 constructor(preview){
  this.preview=preview;this.target=1;this.examiner=examiners[1];this.over=false;this.claimed=false
 }
 promote(){
  if(this!==exam||this.preview||!this.over||!this.passed||this.claimed||!eligible(1))return false;
  this.claimed=true;return awardPromotion()
 }
}
function fitRecognition(){
 if(speedFrame?.contentWindow)speedFrame.contentWindow.postMessage({channel:'speed-size',w:speedFrame.clientWidth,h:speedFrame.clientHeight},'*')
}
addEventListener('resize',fitRecognition);
function enterRecognition(preview){
 if(speedFrame||(!preview&&!eligible(1)))return;
 clearTimeout(timer);pick=[];auto=fast=false;
 exam=new RecognitionExam(preview);screen='recognition';
 const f=document.createElement('iframe');
 f.title='新秀牌手晋升考试 · 牌型速识';f.id='speedDesk';f.setAttribute('sandbox','allow-scripts');
 f.srcdoc=speedDocument.replace('/*PREVIEW*/false',()=>String(preview)).replace('/*EXAM_SIZE*/null',()=>JSON.stringify({w:innerWidth,h:innerHeight}));
 speedFrame=f;mountDesk(f,fitRecognition,exitRecognition)
}
function exitRecognition(){
 clearTimeout(speedFrame?.loadTimer);speedFrame?.remove();speedFrame=null;$('game').inert=false;exam=null;go('hall')
}
function leaveSpeedPreview(){
 speedPreview=false;exam=null;go(previewFrom);examPicker()
}
window.addEventListener('message',event=>{
 if(!speedFrame||event.source!==speedFrame.contentWindow||event.data?.channel!=='blue-speed'||!(exam instanceof RecognitionExam)||exam.over)return;
 if(deskStatus(speedFrame,event.data.type,exitRecognition))return;
 if(event.data.type==='exit')return exitRecognition();
 if(event.data.type!=='finish')return;
 const {hits,best,wilds,score}=event.data;
 if(![hits,best,wilds,score].every(v=>Number.isSafeInteger(v)&&v>=0)||best>hits||wilds>hits||score>hits*360)return;
 const ex=exam;ex.over=true;ex.passed=score>=speedGoal;
 clearTimeout(speedFrame.loadTimer);speedFrame.remove();speedFrame=null;$('game').inert=false;
 if(ex.passed&&!ex.preview)return promote({score,hits,best,wilds});
 const title=ex.passed?'考试通过':'本次考试未通过';
 const reply=ex.passed?'牌型认得准，配合也漂亮！':'还差 '+(speedGoal-score)+' 分。牌型熟练度不够，再接再厉！';
 const stats='<div class="recTotal"><strong>'+score+'</strong> 分<span>达标 '+speedGoal+' 分</span></div><div class="recStats">'+[['成功判定',hits],['最高连击',best],['万能球',wilds]].map(([k,n])=>'<div>'+k+'<b>'+n+' 次</b></div>').join('')+'</div>';
 const line='<div class="recWords"><i class="xuFace"></i><div><strong>考官 · 许宁</strong><p>'+reply+'</p></div></div>';
 const note=ex.preview?'本次为考试试玩，不影响档案和晋升奖励。':'';
 const actions=ex.preview?act(btn('switchExam','切换考试','cta blue'),btn('speedAgain','再次挑战')):act(btn('speedExit','返回考官页','cta blue'),btn('speedAgain','再次挑战'));
 show('result',title,stats+line+(note?'<p class="subNote">'+note+'</p>':''),actions,ex.passed);
 const total=$('modal').querySelector('.recTotal'),number=total.querySelector('strong');
 if(score&& !matchMedia('(prefers-reduced-motion: reduce)').matches){
  const begin=performance.now()+105;
  number.textContent='0';
  function roll(now){
   if(!total.isConnected)return;
   const t=Math.min(1,Math.max(0,(now-begin)/435));
   number.textContent=Math.round(score*(1-(1-t)**3));
   if(t<1)requestAnimationFrame(roll);else if(ex.passed)total.classList.add('reached')
  }
  requestAnimationFrame(roll)
 }
});
function recognitionAction(id){
 if(speedFrame)return true;
 if(exam instanceof RecognitionExam&&exam.over){
  if(id==='speedAgain'&&(exam.preview||!exam.passed))enterRecognition(exam.preview);
  else if(id==='speedExit'&&!exam.passed)exitRecognition();
  else if(id==='switchExam'&&exam.preview)leaveSpeedPreview();
  return true
 }
 if(dialog==='examPicker'&&id==='previewSpeed'){
  previewFrom=screen;speedPreview=true;go('hall');return true
 }
 if(screen==='hall'&&hallTarget()===1){
  if(id==='recHelp'){speedHelp();return true}
  if(speedPreview&&id==='back'){leaveSpeedPreview();return true}
  if(id==='start'){enterRecognition(speedPreview);return true}
 }
 if(dialog==='reset'&&id==='rookieStart'){
  freshPlan();Object.assign(career,{rank:0,lv:10,xp:0,raids:3});allocation=exam=null;
  hallFrom='home';tick();save();go('hall');return true
 }
 return false
}

function hallArt(){
 const t=hallTarget(),x=examiners[t],current=t-1;
 return `<div class="bg" style="background-image:var(--${t===3?'hall':'gallery'})"></div>${t===1?'<div class="xuStage"></div>':t===2?'<div class="luStage"><img alt="陆驰" draggable="false" src="'+art.faculty+'"></div>':t===4?'<div class="examiner"></div>':''}
 <div class="entrant"><i></i>${t===1||isEndRank(t)?'考生':'出战'} · 小蓝</div>
 <div class="ladder">${ranks.map((r,i)=>`<span class="${i===t?'goal':i===current?'now':i<t?'past':'later'}"><i></i>${r.slice(0,2)}</span>`).reverse().join('')}</div>
 <div class="examStage">
 <div class="route">${badge(current)}<span class="toRank">➜</span>${badge(t)}</div>
 <p class="quote"><i aria-hidden="true"></i>${x.line}<i aria-hidden="true"></i></p>
 <div class="examName">NPC考官 · ${x.name}</div>
 ${t===1?speedStrip():`<div class="examStrip${isEndRank(t)?' duelStrip':''}"><div>${hallGlyph('hand')}<div><b>考核赛制</b><p>${isEndRank(t)?'明牌对弈 · 一局定胜负':'组队实战 · 三局两胜'}</p></div></div><div>${hallGlyph('lens')}<div><b>${isEndRank(t)?'小蓝自主出牌':'考官牌风'}</b><p>${isEndRank(t)?'点牌或点「提示」改牌':x.tags.map(n=>'<span>'+n+'</span>').join('')}</p></div></div></div>`}
 </div>`
}
