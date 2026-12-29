$('dock').addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='coinMode'||t.id==='leadMode'){
  if(t.id==='coinMode')coinMode=t.value;else leadMode=Number(t.value);
  if(view!=='home'&&allowMatch()){lucky.start(false);match()}
  return
 }
 if(t.id==='jump'&&t.value){const a=t.value;t.value='';doAction(a)}
});
function flowAction(a){
 if(view==='result'&&a==='factors'){
  toggleFactors($('factorPanel').hidden);
  return true
 }
 if(a==='match'||a==='s6'){match();return true}
 if(a==='home'){home();return true}
 if(a==='tBlue'||a==='tRed'){
   match(a==='tBlue'?'attack':'defend');return true
 }
 if(!view)return false;
 if(a==='less'||a==='rate')return false;
 if(a==='close'){if(modal)closeDialog();return true}
 if(a==='pause'||a==='pauseRound'){
   if(modal)return true;
   if(view==='result')return true;
   else if(callback){hold=!hold;root.classList.toggle('paused',hold);if(hold&&less){less=false;size()}drawDock();playMotion()}
   return true
 }
 return true
}
function closeDialog(){
 modal='';$('scrim').replaceChildren();playMotion()
}
function dialog(id,title,markup,close=true){
 moveDrag=null;modal=id;
 $('scrim').innerHTML='<div class="modal" role="dialog" aria-label="'+title+'">'+(close?btn('close','×','x',false,'aria-label="关闭"'):'')+'<h2>'+title+'</h2>'+markup+'</div>';playMotion()
}

function help(){
 dialog('help','对局规则','<p>抛币决定先叫方。叫分时四人位置固定，按首叫、次叫、末叫依次叫分。有人叫到 3 分就直接确定地主。全员不叫则轮换叫分标签并重新发牌，连续三次全员不叫由当轮首叫者以 1 分当地主。</p><p>确定地主后，翻开三张底牌并加入地主手牌。地主的搭档如有牌，将整手 17 张交给另一队的候场队员。随后三位选手换位，地主先出，接牌人沿用原手牌的出牌顺序。</p><p>当地主时，「托管」在自己头像下方。当农民时，点左上角「菜单」进入对局设置即可找到「托管」。开启托管后，在原处点「接管」即可自己出牌。轮到你时，小蓝会给出打法建议。点「提示」提起推荐的牌，再点可换一手，点「出牌」才打出。小蓝当地主或替你托管地主手牌时，小蓝预选 5 秒后出牌，可直接选牌或点「提示」调整，预选和改牌共用 15 秒。</p><p>小蓝会在头像旁提醒你怎么配合。你可以直接出牌，或点「提示」查看推荐。当农民时，点右侧聊天按钮和小蓝商量。点选指令即可生效，再点已选指令可取消，也可直接切换指令。指定牌型生效一次。自己当地主时，保留出牌提示，隐藏聊天入口。</p><p>本场只打一局。叫几分就从几倍开局，每次加倍、炸弹、王炸、春天或反春都翻倍。名望和金币按队伍结算。</p>'+action('menu','返回菜单'))
}
function skin(){
 dialog('skin','牌桌换装','<h3>牌桌色调</h3><div class="grid">'+['经典蓝','深海蓝','暮色紫'].map((v,i)=>minor('theme'+i,v,i===theme?'on':'')).join('')+'</div><h3>牌面</h3><div class="row">'+minor('paper0','经典白',!cardSkin?'on':'')+minor('paper1','暖象牙',cardSkin?'on':'')+'</div><div class="row">'+action('close','完成','hot')+'</div>')
}

const farmerControl=()=>seated()&&!watch()&&!ourLord()&&phase!=='enter'&&!p.winner;
function toggleAuto(){
 if(!p||watch()||inOrder()||phase==='enter'||p.winner)return;
 const swap=ids[landlord]===0,ourTurn=phase==='play'&&ids[p.turn]===0;
 endPartnerTurn();auto=!auto;
 if(phase==='double')askDouble();
 else if(ourTurn&&swap){
  // 同一手反复切换也不会补时，取消托管时保留正在修改的选牌。
  if(sharedMs!==null)sharedMs=Math.max(0,sharedMs-elapsed);
  // 接手续打刚才建议的组合，也保留有意留炸弹的让牌建议。
  const suggested=tactic?p.choice:advice?advice.move:p.choice;
  moveDrag=null;hint=0;advice=null;shownHint=null;
  if(auto){
   sel.clear();propose(false,suggested)
  }else{
   const wasEditing=proposal?.mode==='edit';
   proposal=null;
   if(!wasEditing){sel.clear();advice=makeAdvice()}
   schedule(sharedMs??PARTNER_MS,()=>move(p.lead?null:blueChoice()),true);
   render()
  }
 }else if(ourTurn)nextTurn();
 else render();
 if(swap)animateHandoff()
}
function doAction(a){
 if(lucky.route(a))return;
 if(a==='leaveHall')return notifyHall('return');
 if(a==='quitRaid')return requestExit();
 if(a==='match'&&view==='result')coinMode='random';
 if(['match','original','s6','tBlue','tRed'].includes(a)&&!allowMatch())return;
 if(a==='showDock'&&view==='classic'){less=!less;size();return closeDialog()}
 if(a==='changeTimer'){manual=!manual;drawDock();timing();return menu()}

 if(a==='original'){classical=false;arenaMatch();practice=true;return}
 if(a==='match')classical=true;
 if(a==='matchMenu'&&view==='classic')return dialog('match','匹配设置','<div class="row">'+minor('matchSpeed','速度 '+rate+'×')+minor('showDock',less?'显示演示栏':'隐藏演示栏')+'</div><div class="row">'+minor('leaveHall','返回牌馆')+action('close','继续匹配','hot')+'</div>');
 if(a==='matchSpeed'&&view==='classic'){doAction('rate');return doAction('matchMenu')}
 if(a==='winDemo'||a==='lossDemo'||a==='reportDemo')return previewEnd(a!=='lossDemo',null,a==='winDemo');
 if(isTeamDemo(a))return begin(6,{line:[0,2,1],example:a,snapshot:teamSnapshot(a)});
 if(quick(a))return;
 if(a==='chat'&&!view&&!freezeGame())return chatMenu();
 if(a.startsWith('plan-')&&modal==='chat')return giveOrder(a.slice(5));
 if(a==='threePass'){begin(6,{line:[0,2,1],demo:true});practice=true;return}
 if(a==='redeal'){
  begin(6,{line:[0,2,1],demo:true});practice=true;$('flight').replaceChildren();phase='bid';bids=[0,0,null];slot=2;return sayBid(0)
 }
 if(a==='again'&&threePassDemo&&!view)return doAction('threePass');
 if(/^s[0-578]$/.test(a))return begin(+a[1]);
 if(flowAction(a))return;
 if(a==='close')return closeDialog();
 if(a==='less'){
  if(hold&&view!=='result'){hold=false;root.classList.remove('paused');playMotion();drawDock()}
  less=!less;size();if(modal==='menu')closeDialog();return
 }
 if(a==='again'){practice=true;paidRecord=null;return begin(matchId,{keep:true,snapshot,example,full:matchId===0,line:initialIds,passCount:Math.max(0,passesInRow-((phase==='redeal'||forcedLord)?1:0))})}
 if(a==='rate'){rate=rate===1?1.5:rate===1.5?2:rate===2?3:rate===3?.5:1;playMotion();drawDock();if(modal==='menu')menu();return}
 if(a==='manual'&&matchId!==7){manual=!manual;drawDock();timing();note(manual?'手动演示，等待你操作':'已开启倒计时');return}

 if(a==='menu')return menu();
 if(a==='auto'&&modal==='menu'&&farmerControl()){
  closeDialog();return toggleAuto()
 }
 if(a==='cardCount'&&seated()&&phase!=='enter'&&!freezeGame()){recorderOpen=!recorderOpen;updateHUD();return}
 if(a==='help')return help();
 if(a==='pause'&&!modal&&phase!=='done'){if(less&&!hold){less=false;size()}
  hold=!hold;root.classList.toggle('paused',hold);moveDrag=null;drawDock();playMotion();return
 }
 if(a==='skin')return skin();
 if(a.startsWith('theme')||a.startsWith('paper')){
  if(a.startsWith('theme'))theme=+a.at(-1);else cardSkin=+a.at(-1);
  root.classList.toggle('zen',theme===1);root.classList.toggle('dusk',theme===2);root.classList.toggle('paper',!!cardSkin);return skin()
 }
 if(freezeGame()||phase==='done')return;
 if(a==='feedback')return showFeedback();
 if(a==='auto')return toggleAuto();

 if(!threePassDemo&&!presetBid()&&a.startsWith('bid')&&phase==='bid'&&player()===0&&!auto)return sayBid(+a.at(-1));
 if(offered&&(a==='yes'||a==='no'))return earlyAction(a==='yes');
 if(phase==='double'&&(a==='yes'||a==='no'))return chooseDouble(a==='yes');
 if(!canPick())return;
 if(a==='hint')return nextHint();
 if(a==='send'){const m=pickedMove();if(m)playDecision(m);return}
 if(a==='skip'&&p.lead)playDecision(null)
}
function pick(el){
 if(!canPick()||freezeGame())return;
 const n=+el.dataset.v;
 if(shownHint){shownHint=null;hint=0}
 if(planning())guideBlue(n);
 moveDrag={start:p.hands[p.turn].findIndex(c=>c.value===n),was:new Set(sel),on:!sel.has(n),last:-1};
 range(n);
 if(myMove())renderBench()
}
function range(v){
 const list=p.hands[p.turn],k=list.findIndex(c=>c.value===v);
 if(k<0||k===moveDrag.last)return;
 const {start,was,on}=moveDrag;sel=new Set(was);moveDrag.last=k;
 for(let j=Math.min(k,start);j<=Math.max(k,start);j++){
  if(on)sel.add(list[j].value);else sel.delete(list[j].value)
 }
 paintSelection();ping(485+k*19,.042)
}
$('hand').addEventListener('pointerdown',e=>{
 if(e.isPrimary===false||e.button!==0)return;
 const el=e.target.closest('.card');if(!el)return;e.preventDefault();pick(el);
 if(moveDrag)moveDrag.press=point(e)
});
window.addEventListener('pointermove',e=>{
 if(!moveDrag||!canPick()||freezeGame()||!e.isPrimary)return;
 const [x,y]=point(e),n=p.hands[p.turn].length;
 if(y<573||y>900)return;
 const d=parseFloat($('hand').style.getPropertyValue('--span')),shift=handMid-((n-1)*d+handWidth)/2;
 // 露在相邻牌上方或下方的牌角仍归原牌。按住时保留命中结果，避免提落动画触发误选。
 const [px,py]=moveDrag.press||[],home=shift+moveDrag.start*d;
 if(moveDrag.last===moveDrag.start&&Math.hypot(x-px,y-py)<6)return;
 const onCorner=px>=home+d&&x>=home&&x<home+handWidth&&Math.abs(y-py)<16;
 const k=onCorner?moveDrag.start:Math.min(n-1,Math.max(0,Math.floor((x-shift)/d)));
 range(p.hands[p.turn][k].value)
});
for(const ev of ['pointerup','pointercancel','blur'])window.addEventListener(ev,()=>moveDrag=null);
$('hand').addEventListener('click',e=>{if(!e.detail&&e.target.closest('.card')){pick(e.target.closest('.card'));moveDrag=null}});
document.addEventListener('click',e=>{
 if(view==='result'&&!e.target.closest('#factorTrigger,#factorPanel'))toggleFactors(false);
 const t=e.target.closest('button[data-a]');if(t&&!t.disabled)doAction(t.dataset.a);else if(e.target===$('scrim'))doAction('close')
});
document.addEventListener('dblclick',e=>{if(canPick()&&!planning()&&!freezeGame()&&!e.target.closest('button')){sel.clear();shownHint=null;hint=0;renderBench();paintSelection()}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&view==='result'&&!$('factorPanel').hidden){
  toggleFactors(false);$('factorTrigger').focus({preventScroll:true});return
 }
 if(e.key==='Escape')return doAction(modal?'close':hold?'pause':view==='classic'?'matchMenu':view==='result'?'home':view?'pause':'menu');
 if(e.target.closest('button,select')||modal)return;
 if(e.code==='Space'){e.preventDefault();doAction('pause')}
 if(e.key==='Enter')doAction('send')
});
$('people').innerHTML=nm.map((_,i)=>'<section id="p'+i+'" class="person"></section>').join('');
const faces=new Image();faces.src=getComputedStyle(Object.assign(document.body.appendChild(document.createElement('i')),{className:'portrait',id:'sourceCrop'})).backgroundImage.replace(/^url\(["']?|["']?\)$/g,'');
$('sourceCrop').remove();
let deckback;
