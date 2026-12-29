// 主动沟通只说打法。推荐组合留给玩家点「提示」时使用。
let partnerCall=null;
const lastCue=new Map();
const farmersTogether=()=>!auto&&!ourLord()&&ids.includes(0)&&ids.includes(1);
function endPartnerTurn(){
 partnerCall=null;
 $('bubble').querySelector('.partnerCall')?.remove()
}
function signalPartner(kind,words,card=null,limit=0){
 const recent=lastCue.get(kind);
 if(recent!==undefined&&p.actions-recent<limit)return;
 lastCue.set(kind,p.actions);
 partnerCall={kind,card};
 const host=$('bubble'),box=document.createElement('div');
 clearTimeout(chatT);
 host.className='partnerMessages '+(ourLord()?'home':seatOf(1));
 box.className='partnerCall';
 box.setAttribute('role','status');
 box.textContent=words;
 host.replaceChildren(box);
 riseIn(box,155,0,8)
}
function partnerTurn(){
 if(auto||watch()||partnerCall||!p||p.winner||tactic)return;
 const moves=p.legal,lead=p.lead;
 // 小蓝轮到自己才报意图，和实际出牌使用相同的判断，不额外等玩家回应。
 if(farmersTogether()&&player()===1){
  if(!lead||!moves.length)return;
  const planned=blueChoice();
  if(lead.seat===landlord&&moves.some(bomb)){
   return signalPartner('bomb',bomb(planned)?'这手我来炸！':'先留一手，别急～',null,4)
  }
  if(ids[lead.seat]===0&&moves.some(m=>!bomb(m))&&!moves.some(m=>m.cards.length===p.hands[p.turn].length))
   return signalPartner('take',planned?'这手我来接！':'你先走，我掩护你！',null,7);
  return
 }
 if(!myMove()||!moves.length)return;
 const mine=p.hands[p.turn],finish=moves.find(m=>m.cards.length===mine.length);
 const blast=moves.find(bomb),plain=moves.find(m=>!bomb(m));
 const critical=lead&&p.hands[lead.seat].length<=2;
 if(finish)return signalPartner('finish',bomb(finish)?'这手炸完就赢了！':'好机会，趁现在！',finish);
 if(ourLord()){
  if(blast&&lead&&!plain)signalPartner('counter',critical?'这时一定要炸了！':'这手得抢回来！',blast,6);
  return
 }
 if(!farmersTogether()||lead&&lead.seat!==landlord)return;
 const hand=p.hands[blueSeat()],left=p.hands[landlord].length;
 const canStop=lead&&Ddz.moves(hand,lead).length>0;
 const whole=Ddz.moves(hand,null).find(m=>m.cards.length===hand.length);
 if(whole?.name==='对子'){
  const feed=moves.find(m=>m.name==='对子'&&m.high<whole.high);
  if(feed)return signalPartner('pair','帮我送个对子吧！',feed,6)
 }
 if(lead&&blast&&!plain)
  return signalPartner('counter',critical?'这时一定要炸了！':'这手得抢回来！',blast,6);
 if(left===1){
  const multi=moves.find(m=>m.name!=='单张'&&!bomb(m));
  if(!lead&&multi)return signalPartner('last','别出单张，我来拦！',multi,5);
  if(lead)return signalPartner('stop','快拦住地主！',plain||blast,4)
 }
 if(lead&&!canStop){
  if(plain&&plain.high>=12&&moves.filter(m=>!bomb(m)).length===1)
   return signalPartner('trump','这手得拿下来！',plain,6);
  if(whole?.name==='对子')return signalPartner('needPair','先帮我抢回牌权！',plain||blast,7);
  return signalPartner('help','靠你了，帮我顶一下！',plain||blast,7)
 }
 if(whole){
  const feed=moves.find(m=>m.name===whole.name&&Ddz.beats(whole,m));
  if(whole.name==='对子')return signalPartner('needPair','找机会让我先出！',null,8);
  if(feed||!lead)return signalPartner('give','把牌权给我，我能走！',feed,8)
 }
 if(mine.length<=4)return signalPartner('cover','你先走，我掩护你！',plain,9);
 if(bombRanks(hand).size)signalPartner('guard','放心出，我能兜底！',null,12)
}
