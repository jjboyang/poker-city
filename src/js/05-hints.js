// 自动提示只讲意图，点「提示」后才提起具体的牌。
function firstHint(){return partnerCall?.card||advice?.move||p.choice||p.legal[0]}
function hintIntent(m){
 if(m.cards.length===p.hands[p.turn].length)return '好机会，趁现在！';
 if(p.lead){
  if(advice?.move===null||(!p.choice&&!advice))return '先让一手，等等机会。';
  if(farmersTogether()&&p.lead.seat===blueSeat())return '这手你可以接。';
  if(bomb(m))return '这手得炸了！';
  if(p.hands[p.lead.seat].length<=2)return '别让对面跑了！';
  return m.cost?'先把牌权抢回来！':'这手可以接。'
 }
 if(bomb(m))return '可以炸一手！';
 if(m.cards.length>=4)return '趁现在，多走几张！';
 return m.high>=11?'先试试对面的底。':'先从小的出吧。'
}
function renderBench(){
 const tip=$('advice'),key=$('actions').querySelector('[data-a="hint"]');
 tip.replaceChildren();tip.className='';tip.removeAttribute('style');
 // 本人当地主并交给小蓝后保留普通提示键，不再向本人解释预选牌或改牌。
 if(!key||!canPick()||partnerCall||delegated())return;
 let text='';
 if(blueTurn()&&proposal)text=sayPlan();
 else if(myMove()&&!sel.size&&!shownHint&&p.legal.length){
  text='<div>'+hintIntent(firstHint())+'</div>';
 }
 if(!text)return;
 if(farmersTogether()){
  // 农民局的普通建议和关键提醒共用小蓝的座位锚点。
  tip.className='seatHint '+seatOf(1);
  tip.innerHTML='<section class="partnerCall" role="status">'+text+'</section>'
 }else{
  tip.className='atHint';
  tip.style.left=(800-$('actions').offsetWidth/2+key.offsetLeft+98)+'px';
  tip.innerHTML='<section class="hintSpeech" role="status">'+text+'</section>'
 }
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
  else if(watch()){message='你正在候场，等待叫分结果';text='对方当地主时，你将接过 17 张手牌上场'}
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
 const chat=$('chatKey');
 chat.hidden=landlord>=0&&ids[landlord]===0;
 chat.disabled=chat.hidden;
 actors();dealCards();field();renderBench();updateHUD();showHand(opt);timing()
}
const handWidth=182;
function handSpan(list){return Math.min(97,Math.floor((1335-handWidth)/Math.max(list.length-1,1)))}
function handLeft(list){return handMid-((list.length-1)*handSpan(list)+handWidth)/2}

