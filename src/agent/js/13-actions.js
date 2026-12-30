function handle(id){
 if(recognitionAction(id))return;
 if(id==='skipTeamExam')return skipTeamExam();
 if(screen==='lobby'&&id!=='greetH')hideTalk();
 if(dialog==='offline'){
  if(id==='close')return leaveAway();
  if(id==='takeB')return settleJournal(false);
  if(id.startsWith('offTip')){const k=id.slice(6);return toast(offName(k)+(friendIndex(k)>=0?' · 领取后计入好友集':''))}
  return
 }
 if(id==='reopenAway'&&dialog==='life')return showAway('life');
 if(dialog==='trialPanel'){
  // Preview the ready state even on a capped or underfunded save. No reward is credited.
  if(id==='previewRaidA'&&!inB())return enterArena({count:1,growth:{ready:true}});
  if(id==='visitDebug')return simulateVisit();
  if(id==='offNow'||(id==='simulate'&&scenario==='offline'&&inB()))return beginAway();
  if(id.startsWith('offSpan')){awayHours=Number(id.slice(7));return chooseMode()}
 }
 if(dialog==='trialPanel'&&id==='examPicker')return examPicker();
 if(dialog==='examPicker'){
   if(id==='growthPicker')return chooseMode();
   if(id==='previewEnd'||id==='previewTeam'){
     const n=$('previewNumber').value.trim();
     const q=id==='previewEnd'?(n?endBank.find(q=>q.id===Number(n)):drawProblem()):null;
     if(id==='previewEnd'&&!q){
       $('previewNumber').setAttribute('aria-invalid','true');
       $('previewHint').textContent='题号不可用，请换一题';
       return
     }
     previewFrom=screen;
     return q?launchEnd(q,true):start(true)
   }
 }
 if(screen==='table'&&exam?.preview){
   if(id==='abandon'||id==='switchExam'){
     const last=exam.puzzle?.id;
     exam=null;pick=[];auto=fast=false;go(previewFrom);return examPicker(last)
   }
   if(id==='retryTeam'&&dialog==='result'&&exam.over)return start(true);
   if(id==='promote')return;
 }
 if(inB()?actionB(id):hubAction(id))return;
 if(settling)return;
 if(id==='backFile'&&dialog==='trialPanel')return go('home');
 if(id==='debug'&&['home','train','hall','lobby'].includes(screen)){
   if(allocation)return toast('请先确认分配或取消');
   return chooseMode()
 }
 if(dialog==='trialPanel'&&['modeA','modeB'].includes(id))return useMode(id.slice(-1));
 if(inB()){
   if(['sources','fill','clear','upgrade'].includes(id)||id.startsWith('book'))return;
   if(id==='practice')return startPractice();
   if(dialog==='trialPanel'&&!full()){
     if(id==='simLess'||id==='simMore')return adjustN(batch+(id==='simLess'?-1:1));
     if(/^preset[0-4]$/.test(id))return adjustN(simPresets()[Number(id.at(-1))][0]);
     if(id==='simulate')return openScene()
   }
 }

 if(harvest){if(id==='close')harvest.dismiss();return}
 if(id==='close'&&['lifeGuide','lifeLoot'].includes(dialog))return life();
 if(id==='close'){closeBox();schedule();return}
 if(id==='testEnd'&&dialog==='trialPanel'&&eligible(3)){
  const n=$('endNumber').value.trim(),q=n?endBank.find(q=>q.id===Number(n)):drawProblem();
  if(!q)return toast('题号不可用，请换一题');
  hallFrom='home';return launchEnd(q,false,true)
 }
 if(exam?.puzzle&&screen==='table')return endInput(id);
 if(id==='lifeInfo')return energyInfo(true);
 if(/^award[0-2]$/.test(id))return describeReward(+id[5]);
 if(id==='allocate')return beginTraits();
 if(id==='cancelPoints'||id==='commit')return endTraits(id==='commit');
 if(allocation&&['examInfo','train'].includes(id))return toast('请先确认分配或取消');
 if(id==='back'&&dialog==='up')return go('home');
 if(id==='back'&&screen==='home'){
   if(allocation)return endTraits(false);
   return go('lobby')
 }
 if(id==='back')return back();
 if(id==='train'){if(inB())return go('home');if(full())return go(master()?'home':'hall');return go('train')}
 if(id==='sources')return sources();
 if(/^(plus|less)[0-3]$/.test(id))return adjustTrait(+id[4],id.startsWith('plus')?1:-1);
 if(id==='odds')return traitDetails();
 if(albumAction(id))return;
 if(id==='guide')return playTips();
 if(id==='reset')return show('reset','重新试玩？','<p>将重置 PLAN '+mode+' 的试玩进度，请选择起点。<br>另一套方案的进度不受影响。</p>',act(btn('close','取消','cta blue'),btn('rookieStart','Lv.10 见习'),btn('restart','Lv.27 进阶')));
 if(id==='restart'){freshPlan();allocation=null;hallFrom="home";exam=null;go('lobby');return}
 if(id==='talk'&&allocation)return toast('搭档，你想让我多做些什么？');
 if(id==='talk'&&resting)return toast('我先休息一下，见闻还会照常记录哦。');
 if(id==='talk')return toast(full()&&!master()?'搭档，准备好一起去考试了吗？':points()?'我还有 '+points()+' 点特质，你希望我多做点什么？':'下次我来给你递牌！');
 if(id==='skill')return guide('牌技','<p>当前牌技 <b>'+stats(career.lv).skill+'</b>，每升一级提升 <b>'+ (stats(career.lv+1).skill-stats(career.lv).skill) +' 点</b>。</p><p>晋升可提升能力阶段。<br>试玩版仅展示数值，暂未接入分阶段机器人模型。</p>','skill');
 if(id==='energy')return energyInfo();
 if(id==='life'){viewLog='recent';return life()}
 if(id==='skip'||id==='hour'){lifeOffset+=id==='hour'?1:4;viewLog='recent';return life()}
 if(id==='collect')return collect();
 if(id==='fill')return fill();
 if(id==='clear'){const last=xpWidth();bag.fill(0);return repaintBooks(last,-2)}
 if(id.startsWith('book'))return addBook(Number(id.slice(5)),id[4]==='+'?1:-1);
 if(id==='upgrade'){tick();return upgrade()}
 if(id==='examInfo'&&!master()){hallFrom=screen;return go('hall')}

 if(id==='start'&&(screen==='hall'||(exam&&exam.losses===2)))return start();
 if(screen!=='table'||!exam)return;
 if(id==='next'&&exam.hand.winner>=0&&!exam.over){exam.next();pick=[];go('table');schedule();return}
 if(id==='promote')return promote();
 if(id==='leave'&&exam.practice){clearTimeout(timer);return show('pause','退出对局？','<p>中途退出，本局不获得经验。</p>',act(btn('abandon','退出对局','cta blue'),btn('close','继续对局')))}
 if(id==='leave'){clearTimeout(timer);return show('pause','退出考试？','<p>本次考试比分将清空。等级和材料保留，你可以随时再次挑战。</p>',act(btn('abandon','退出考试','cta blue'),btn('close','继续考试')))}
 if(id==='abandon'){const practice=exam.practice;exam=null;return go(practice?'home':'hall')}
 const h=exam.hand;
 if(id==='clearHand'){pick=[];return table()}
 if(id==='speed'||id==='auto'){if(id==='speed')fast=!fast;else {auto=!auto;pick=[]}table();schedule();return}
 if(h.turn!==0||auto||h.winner>=0){if(id.startsWith('select'))toast(auto?'取消托管后可以手动选牌':'请等到你的回合');return}
 if(id.startsWith('select')){
 const c=Number(id.slice(6));if(!h.hands[0].includes(c))return;
 $('toast').style.opacity=0;pick=pick.includes(c)?pick.filter(x=>x!==c):pick.concat(c);
 return table()
 }
 if(id==='pass'&&h.last)return move([]);
 if(id==='play'&&pick.length)return move(pick.slice().sort((a,b)=>b-a));
 if(id==='hint'){$('toast').style.opacity=0;pick=h.suggest(exam.target+3);if(!pick.length)toast(h.lastSeat===1?'小蓝暂时领先，建议不出':'建议不出，让小蓝接牌');return table()}
}
$('game').addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el||el.disabled||(dialog&&!$('modal').contains(el)))return;
 handle(el.dataset.act)
});
addEventListener('keydown',e=>{
 if(e.key!=='Escape'||settling||raidSession||speedFrame)return;
 if(dialog){if(dialog==='battleEnd')handle('lobbyH');else if(dialog!=='result')handle('close')}
 else if(allocation)endTraits(false);else if(screen==='table')handle('leave');else back();
});
setInterval(()=>{let n=hours;tick();if(dialog==='life'&&n!==hours)life();else if(!dialog&&screen==='lobby'&&n!==hours)drawLobby()},30000);
const hosts=[{name:'流光牌馆',asset:'prism',owner:'林岚',fame:1200},{name:'绯樱牌馆',asset:'coral',owner:'桃桃',fame:1420},{name:'翡翠牌馆',asset:'jade',owner:'青禾',fame:1560}];
const newVenue=()=>({fame:1520,hp:850,bank:3600,last:0,host:0,played:false,inbox:welcomeReports(),seen:false});
let venue=newVenue();
const hIcon=i=>'<i class="hItem hi'+i+'" aria-hidden="true"></i>';
const hubBtn=(id,name,cls,body)=>btn(id,body,cls,false,'aria-label="'+name+'"');
