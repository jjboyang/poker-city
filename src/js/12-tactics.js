// 每局只保留最后一条可执行的指令。指定牌型只执行一次，打法偏好保留到改口或牌局结束。
const tactics={
 single:['出单张','单张'],pair:['出对子','对子'],run:['出顺子','顺子'],
 yield:['我来'],rush:['你先走'],block:['顶住'],low:['先出小牌'],clear:['多走几张'],take:['抢牌权'],
 blast:['有炸就炸'],keep:['留住炸弹'],reset:['自由出牌']
};
const greetings={go:['一起加油','好，咱俩一起赢！'],read:['看看牌','等牌发齐再商量吧。'],ready:['准备好了吗','准备好啦！']};
let tactic='',lastTalk=null;
const chatReady=()=>seated()&&phase!=='enter'&&!p.winner;
const ourLord=()=>!!p&&blue(ids[landlord]);
const blueSeat=()=>ourLord()?landlord:ids.indexOf(1);
const callingShots=()=>ourLord()&&ids[landlord]===0&&!auto;
const bomb=m=>m&&['炸弹','王炸'].includes(m.name);
function bombRanks(hand){
 const count=Array(15).fill(0),locked=new Set();
 for(const c of hand)count[Ddz.rank(c)]++;
 count.forEach((n,r)=>{if(n===4)locked.add(r)});
 if(count[13]&&count[14]){locked.add(13);locked.add(14)}
 return locked
}
function chooseTactic(state,seat,lord,id,normal){
 const pool=state.legal,lead=state.lead,hand=state.hands[seat];
 if(!id||!pool.length||state.turn!==seat)return normal;
 const finish=pool.find(m=>m.cards.length===hand.length);
 if(finish)return finish;
 const partnerLeads=lead&&seat!==lord&&lead.seat!==lord;
 const locked=bombRanks(hand);
 const plain=pool.filter(m=>!m.cards.some(c=>locked.has(Ddz.rank(c))));
 const bombs=pool.filter(bomb);
 const ordinary=pool.filter(m=>!bomb(m));
 const playable=plain.length?plain:ordinary;
 const top=(list,score)=>list.reduce((best,m)=>!best||score(m)>score(best)?m:best,null);
 const gentle=m=>-m.high*4-m.cost;
 const urgent=lead&&lead.seat===lord&&state.hands[lord].length<=2;
 if(id==='keep'){
  if(!locked.size)return normal;
  if(normal&&plain.includes(normal))return normal;
  if(lead&&(!normal||!plain.length||partnerLeads))return null;
  return plain[0]||bombs[0]||pool[0]
 }
 if(id==='blast')return bombs[0]||normal;
 if(id==='yield'){
  if(lead)return urgent&&!partnerLeads?normal:null;
  return top(playable.filter(m=>m.name==='单张'||m.name==='对子'),gentle)||normal
 }
 if(partnerLeads&&id!=='rush')return null;
 const kind=tactics[id]?.[1];
 if(kind){
  const matches=pool.filter(m=>m.name===kind);
  if(matches.length)return top(matches,m=>-m.cost*3-m.high+(m.name==='顺子'?m.cards.length*6:0));
  return normal
 }
 if(id==='rush'||id==='clear'){
  return top(playable,m=>m.cards.length*32-m.cost-m.high)||normal
 }
 if(id==='block'||id==='take'){
  if(urgent&&bombs.length)return bombs[0];
  if(!lead){
   const compound=playable.filter(m=>m.cards.length>1);
   return top(compound.length?compound:playable,m=>m.cards.length*9+m.high*2-m.cost)||normal
  }
  return top(ordinary,m=>m.high*5-m.cost)||bombs[0]||normal
 }
 if(id==='low')return top(playable,gentle)||normal;
 return normal
}
function blueChoice(normal=p.choice){
 return tactic&&p.turn===blueSeat()?chooseTactic(p,p.turn,landlord,tactic,normal):normal
}
function syncTactic(){
 const key=$('chatKey');
 const label=tactic?tactics[tactic][0]:'';
 key.classList.toggle('following',!!label);
 key.setAttribute('aria-label',label?'和小蓝商量，当前指令'+label:'和小蓝商量');
 key.dataset.tactic=label;
 key.title=label?'小蓝正在配合「'+label+'」':'和小蓝商量'
}
function clearStrategy(){
 endPartnerTurn();lastCue.clear();
 clearTimeout(chatT);tactic='';lastTalk=null;syncTactic();$('bubble').replaceChildren()
}
function afterBlueMove(seat,move){
 if(!tactic||seat!==blueSeat()||!move)return;
 const kind=tactics[tactic][1],left=p.hands[seat];
 if((kind&&(move.name===kind||!Ddz.moves(left,null).some(m=>m.name===kind)))||
    (['keep','blast'].includes(tactic)&&!bombRanks(left).size)){
  tactic='';syncTactic()
 }
}
function changeStrategy(id){
 const seat=blueSeat(),hand=p.hands[seat],kind=tactics[id][1],mine=callingShots();
 if(id==='reset')return {reply:'好，接下来我看牌再定。',next:''};
 if(kind&&!Ddz.moves(hand,null).some(m=>m.name===kind)){
  return {reply:kind==='顺子'?'手里凑不出顺子呀。':'手里没有'+kind+'，换一手吧。'}
 }
 if(['keep','blast'].includes(id)&&!bombRanks(hand).size)return {reply:'手里没炸弹，换个打法吧。'};
 const answer={
  yield:'好，你来！我给你让牌。',rush:'收到，我争取先走完！',block:'我来拦住地主！',
  low:'好，先从小牌开始！',clear:'好，优先多走几张。',take:'好，尽量把出牌权抢回来！',
  blast:'有机会我就炸！',keep:'好，先把炸弹留住。'
 };
 let reply=answer[id]||'收到，能出就先出'+kind+'！';
 if(mine)reply=kind?'好，优先提示'+kind+'。':({blast:'好，能炸时我会提醒你。',keep:'好，先帮你留住炸弹。'})[id]||reply;
 if(phase==='play'&&p.turn===seat){
  const m=chooseTactic(p,seat,landlord,id,p.choice);
  if(editing()||(mine&&sel.size))reply='这手听你的，下手再换！';
  else if(m&&m.cards.length===hand.length)reply='这手能出完，直接走吧！';
  else if(kind&&m?.name!==kind)reply='这手出不了'+kind+'，等有机会再出。';
  else if(id==='blast'&&!bomb(m))reply='这手炸不了，我等下一次机会。';
  else if(!m&&!p.legal.length)reply='这手压不住，下一手配合你。';
  else if(id==='keep'&&!m)reply='先不出，留着炸弹。';
  else if(id==='keep'&&bomb(m))reply='只剩炸弹能领出，这手得炸。';
  else if(id==='yield'&&m&&p.lead)reply='地主快走完了，我先帮你拦一下！'
 }
 return {reply,next:id}
}
function refreshBlueDecision(){
 if(phase!=='play'||p.turn!==blueSeat()||editing())return;
 if(myMove()){
  advice=makeAdvice();
  hint=0;if(sel.size)return;
  shownHint=null;hint=0;renderBench()
 }else if(planning()){
  proposal.move=blueChoice(proposal.base);
  shownHint=null;hint=0;renderBench();paintSelection()
 }
 // 农民小蓝在实际出牌时读取最新指令。时间和已选的手牌均不重置。
}
function chatMenu(){
 if($('chatKey').disabled||p?.winner)return;
 clearTimeout(chatT);if(!partnerCall)$('bubble').replaceChildren();
 const ready=chatReady();
 const style=!ready?'赛前交流':!ourLord()?'农民配合':callingShots()?'出牌建议':delegated()?'托管出牌':'小蓝当地主';
 const items=ready?['single','pair','run',...(ourLord()?['low','clear','take']:['yield','rush','block']),'blast','keep','reset']:Object.keys(greetings);
 const badge=ready&&tactic?(ourLord()?'当前 · '+tactics[tactic][0]:'再点可取消'):style;
 const history=lastTalk&&lastTalk.ready===ready?`<div class="teamPreview"><span>我</span><strong>${lastTalk.words}</strong><span>小蓝</span><strong>${lastTalk.reply}</strong></div>`:
  `<div class="teamInvite">${!ready?'等身份确定后，咱们再商量打法。':!ourLord()?'我来配合你，咱们怎么打？':callingShots()?'你想怎么打？我会按你的想法给提示。':'这把听你的，想让我怎么打？'}</div>`;
 const buttons=items.map(id=>btn('plan-'+id,(ready?tactics:greetings)[id][0],
   'tacticKey '+(id===tactic?'chosen ':'')+(id==='reset'?'restore':''),false,'aria-pressed="'+(id===tactic)+'"')).join('');
 moveDrag=null;modal='chat';
 $('scrim').innerHTML=`<section class="teamTalk" role="dialog" aria-label="和小蓝商量"><header><span class="blueBuddy"><i class="portrait pal"></i></span><h2>和小蓝商量</h2><span class="mode">${badge}</span>${btn('close','×','talkClose',false,'aria-label="关闭"')}</header>${history}<div class="tactics">${buttons}</div></section>`;
 playMotion()
}
function sayToBlue(words,reply,ready){
 clearTimeout(chatT);
 const b=$('bubble');
 const place=ready&&!ourLord()?seatOf(1):'home';
 lastTalk={words,reply,ready};
 b.className='teamMessages '+place;
 // 自己没有张数框。气泡避开头像右上角的「倍」和手牌左边缘。
 if(ready&&place!=='home'&&(words.length>3||words.length>2&&$('p0').querySelector('.doubleTag')))b.classList.add('aboveTag');
 b.innerHTML=`<div class="myWords"><b>我</b>${words}</div><div class="blueWords"><b>小蓝</b>${reply}</div>`;
 const fresh=b.lastElementChild;
 riseIn(b.firstElementChild,160,0,6);riseIn(fresh,200,330,6);
 chatT=setTimeout(()=>{if(fresh===b.lastElementChild)b.replaceChildren()},3650)
}
function giveOrder(id){
 const ready=chatReady();
 if(ready?!Object.hasOwn(tactics,id):!Object.hasOwn(greetings,id))return;
 closeDialog();
 if(partnerCall){endPartnerTurn();renderBench()}
 if(!ready)return sayToBlue(...greetings[id],false);
 // 同一条仍生效的农民指令再次点选时，恢复自主判断。
 const cancel=!ourLord()&&id===tactic;
 const {reply,next}=changeStrategy(cancel?'reset':id);
 if(next!==undefined){
  tactic=next;syncTactic();refreshBlueDecision()
 }
 sayToBlue(cancel?'取消'+tactics[id][0]:tactics[id][0],reply,true);ping(635,.055)
}


