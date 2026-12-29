// 提前报牌与首次提牌使用同一个候选。牌点按组合拆分，明确需要带出的牌。
function firstHint(){return advice?.move||p.choice||p.legal[0]}
function hintDescription(m){
 const label=r=>r===13?'小王':r===14?'大王':ranks[r];
 const cards=m.cards.map(Ddz.rank),n=cards.length,hi=m.high;
 const run=len=>label(hi-len+1)+' 到 '+label(hi);
 const groups=arr=>{
  const by=new Map();
  for(const r of arr)by.set(r,(by.get(r)||0)+1);
  return [...by].sort((a,b)=>b[0]-a[0]).map(([r,c])=>c===2?'对'+label(r):label(r)).join('、')
 };
 switch(m.name){
  case '单张':return '单张 '+label(hi);
  case '对子':return '对'+label(hi);
  case '三张':case '炸弹':return m.name+' '+label(hi);
  case '王炸':return '王炸';
  case '顺子':case '连对':case '飞机':
   return m.name+' '+run(n/({顺子:1,连对:2,飞机:3}[m.name]));
  case '飞机带单':case '飞机带对':{
   const len=n/(m.name==='飞机带单'?4:5);
   const main=len===2?[hi,hi-1].map(v=>Array(3).fill(label(v)).join(label(v)==='10'?' ':'')).join(' '):run(len);
   return m.name+' '+main+'，带'+groups(cards.slice(len*3))
  }
  case '三带一':case '三带二':return '三张 '+label(hi)+'，带'+groups(cards.slice(3));
  case '四带二':case '四带两对':return '四张 '+label(hi)+'，带'+groups(cards.slice(4));
  default:return cardName(m)
 }
}
function renderBench(){
 const tip=$('advice'),key=$('actions').querySelector('[data-a="hint"]');
 tip.replaceChildren();tip.className='';tip.removeAttribute('style');
 if(!key||!canPick())return;
 let text='';
 if(blueTurn()&&proposal)text=sayPlan();
 else if(myMove()&&!sel.size&&!shownHint&&p.legal.length){
  const m=firstHint(),prefix=!p.lead?'先出':!p.choice||advice?.move===null?'可以出':'跟出';
  text='<div>'+prefix+'<b>'+hintDescription(m)+'</b>'+(tactic==='keep'&&advice?.move===null?'，建议先留着':'')+'</div>';
 }
 if(!text)return;
 tip.className=ourLord()?'atHint':'atHint plainHint';
 tip.style.left=(800-$('actions').offsetWidth/2+key.offsetLeft+98)+'px';
 tip.innerHTML='<section class="hintSpeech" role="status">'+text+'</section>';
 riseIn(tip.firstElementChild,145,0,5)
}
function nextHint(){
 if(!canPick()||!p.legal.length)return;
 const recommended=firstHint();
 const all=[recommended,...p.legal.filter(m=>m.key!==recommended.key)];
 if(planning()){
  hint=all.findIndex(m=>m.key===proposal.move?.key)+1;
  guideBlue()
 }
 const m=all[hint++%all.length];
 shownHint=m;sel=new Set(m.cards.map(c=>c.value));
 renderBench();paintSelection();ping(580)
}

function dealCards(){
 const kit=$('centerKit');
 if(!showingKit()){kit.replaceChildren();return}
 if(!kit.children.length){
  kit.innerHTML=bottom.map((_,i)=>'<div class="kpiece" aria-label="未翻开的底牌"><span class="sideB"></span></div>').join('');
  [...kit.children].forEach(el=>motion(el,[{opacity:0,translate:'0 -10px'},{opacity:1,translate:'0 0'}],142,0,'ease-out'))
 }
 if(phase==='flip')bottom.forEach((c,k)=>{
  const el=kit.children[k];if(el.classList.contains('revealed'))return;
  el.getAnimations().forEach(anim=>anim.cancel());
  // 自己当地主时，翻开的正面就是稍后移入手牌的同一张牌。
  const local=ids[landlord]===0&&!reduced;
  el.classList.toggle('toHand',local);
  el.insertAdjacentHTML('beforeend',card(c,k,local?'hand':'show'));
  if(local){
   el.lastElementChild.disabled=true;
   el.style.setProperty('--span',handSpan(hands[landlord].concat(bottom))+'px')
  }
  el.setAttribute('aria-label',c.rank+c.suit);el.classList.add('revealed');
  motion(el,[{transform:'rotateY(0deg)'},{transform:'rotateY(90deg)',offset:.51},{transform:'rotateY(180deg)'}],pace.flip,0,'ease-in-out');
  motion(el.querySelector('.card'),[{boxShadow:'0 0 0 transparent'},{boxShadow:'0 0 0 4px #fff49a,0 0 22px 5px #ffc535, inset 0 0 8px #ffd838',offset:.33},{boxShadow:'0 0 0 transparent'}],505,pace.flip+20,'ease-out','none')
 })
}
function field(){
 const actions=$('actions'),mine=!watch()&&player()===0&&!auto,wait=watchingBlue();
 let message='',text='',mode='',act='';
 const localTurn=phase==='bid'&&mine&&!threePassDemo&&!presetBid();
 
 if(phase==='bid'){
  if(localTurn)act=action('bid0','不叫','skip')+clock()+[1,2,3].map(n=>action('bid'+n,n+'分',n===3?'hot':'',n<=high())).join('');
  else if(watch()){message='你是闲家，等待叫分结果';text='对方当地主时，你将接过 17 张手牌上场'}
  else message=player()===0?'正在叫分…':'其他选手叫分中，请稍后…'
 }
 if(phase==='redeal'){mode='strong';message=passesInRow===3?'连续三轮不叫，首叫者当地主':'全部不叫，重新发牌'}

 if(phase==='received'||phase==='handoff'||phase==='enter'){
  mode='mid strong';
  if(exchange>=0){
   const from=initialIds[exchange],to=idleOf(initialIds);
   message=phase==='enter'?rndName(to)+'接牌上场':rndName(from)+'将 17 张手牌交给'+rndName(to);
   text=''
  }else{
   message=''
  }
 }
 if(phase==='double'||phase==='doubled'){
   mode='mid';message=phase==='doubled'?'本局倍数 ×'+mult:wait?'等待选手加倍':auto?'托管中':'是否加倍？';
   if(phase==='double'&&mine)act=doubleKeys()
 }
 root.toggleAttribute('data-early',offered);
 if(offered)act=earlyPick===null?doubleKeys():'<span class="alreadyChosen">'+(earlyPick?'已加倍':'不加倍')+'</span>';
 if(live()){
   renderPlays();
   if(canPick())act=(p.lead?action('skip','不出')+clock()+hintButton():hintButton()+clock())+action('send','出牌','hot',true);
 }else $('field').innerHTML=message?'<div class="prompt '+mode+'">'+message+(text?'<small>'+text+'</small>':'')+'</div>':'';
 actions.className=phase==='bid'?'bid':'';
 if(!(offered||phase==='double')||actions._content!==act)actions.innerHTML=act;
 actions._content=act;
 if(localTurn)riseIn(actions,220);
 if(blueTurn()&&$('timer'))$('timer').classList.add('proposal')
}
function render(opt={}){
 root.dataset.phase=phase;
 actors();dealCards();field();renderBench();updateHUD();showHand(opt);timing()
}
const handWidth=182;
function handSpan(list){return Math.min(97,Math.floor((1335-handWidth)/Math.max(list.length-1,1)))}
function handLeft(list){return handMid-((list.length-1)*handSpan(list)+handWidth)/2}

