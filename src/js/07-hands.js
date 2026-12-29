// 仅供「同侧出牌」演示。按实际牌序还原两位农民的留牌，小金接着出。
const sideExample={
 kitty:[25,9,49],
 hand:[45,42,38,36,34,30,22,17,16,11,2],
 moves:[[10],null,null,[20,25,28,32,37,40,44],null,null,[21,24,29,33,39],null,null,
        [0,1,3,9,8],[4,5,6,26,27],null,null,[13],[19]]
};
function cardsFor(scene){
 const deck=Array.from({length:54},(_,v)=>({value:v,rank:v<52?ranks[v>>2]:v===53?'大':'小',suit:v<52?suits[v%4]:'王'}));
 let seed=54329+scene;
 function shuffle(){
 for(let k=deck.length-1;k>0;k--){seed=seed*16807%2147483647;const j=Math.floor((scene===6?Math.random():seed/2147483647)*(k+1));[deck[k],deck[j]]=[deck[j],deck[k]]}
 }
 const take=vs=>vs.map(v=>{const k=deck.findIndex(c=>c.value===v);if(k<0)throw Error('重复的牌');return deck.splice(k,1)[0]});
 let h=[[],[],[]],low;
 if(scene===8){
  const {kitty,hand,moves}=sideExample;
  low=take(kitty);
  const used=seat=>moves.flatMap((m,i)=>m&&(1+i)%3===seat?m:[]);
  h[1]=take([...used(1),35].filter(v=>!kitty.includes(v)));
  h[2]=take([...hand,...used(2)]);
  h[0]=take(used(0))
 }else if(scene===7){
  low=take([12,35,42]);
  h[1]=take([50,47,44,37,36,30,31,25,22,23,18,11,5,4,2,10,8]);
  h[2]=take([17,16]);h[0]=take([26,27])
 }else if(scene!==6){
  low=take([12,35,41]);
  if(ids.includes(0)){
   const fixed=[50,47,44,42,37,32,30,31,27,24,22,21,16,14,11,4,1];
   if([0,3].includes(scene))fixed[13]=36;
   h[ids.indexOf(0)]=take(fixed);
   h[1]=take([26,25])
  }
 }
 shuffle();if(!low)low=deck.splice(0,3);
 h.forEach(set=>{set.push(...deck.splice(0,17-set.length));set.sort(byRank)});
 return {hands:h,bottom:low}
}
function mini(c,vert=false){let j=c.value>51;return '<span class="tiny '+(red(c)?'heart':'')+'">'+c.rank+(vert?'<br>':'')+(j?'王':c.suit)+'</span>'}
function card(c,n,kind='show'){
 const j=c.value>51,own=kind==='hand',t=own?'button':'div';
 return '<'+t+' data-v="'+c.value+'" data-suit="'+c.suit+'" class="card '+(j?'joker ':'')+(red(c)?'heart ':'')+'" style="--k:'+n+'" '+(own?'aria-label="'+c.rank+c.suit+'" aria-pressed="false"':'')+'>' + (!j&&(own||kind==='table')?printedFace(c):'<span class="id"><span class="rank '+(c.rank==='10'?'ten':'')+'">'+(j?(kind==='dense'?c.rank+'王':'JOKER'):c.rank)+'</span><span class="pip">'+(j?'♛':c.suit)+'</span></span>')+'</'+t+'>'
}

function pickedMove(){
 if(planning())return proposal.move;
 if(!canPick()||!sel.size)return null;
 const mine=p.hands[p.turn].filter(c=>sel.has(c.value)),key=Ddz.signature(mine);
 const m=p.legal.find(m=>m.key===key);
 return m&&{...m,cards:mine}
}
function paintSelection(){
 const cards=[...$('hand').children];
 const plannedSet=new Set(planning()?proposal.move?.cards.map(c=>c.value):[]);
 cards.forEach(el=>{
  const v=+el.dataset.v,pick=sel.has(v),planned=plannedSet.has(v);
  el.classList.toggle('raised',pick||planned);
  el.classList.toggle('planned',planned);
  el.classList.toggle('picked',pick);
  el.setAttribute('aria-pressed',String(pick||planned))
 });
 const send=$('actions').querySelector('[data-a="send"]');if(send)send.disabled=!pickedMove();
 if(editing())refreshCorrection()
}
function makeAdvice(){
 if(!myMove()||landlord!==p.turn||mustPass())return null;
 if(tactic)return {move:blueChoice()};
 let list=p.hands[p.turn],m=p.choice;
 const lead=p.lead;
 if(!lead&&list.length===20){
   const straight=p.legal.find(v=>v.name==='顺子'&&v.high===4&&v.cards.length===5&&v.cost===0);
   if(straight)m=straight
 }
 if(!m)return null;
 if(lead&&bomb(m)&&m.cards.length!==list.length&&p.hands[lead.seat].length>3)return {move:null};
 return {move:m}
}

// 截取几种残局，演示也走真实的出牌、跟牌、超时及结算流程。
const teamDemos=[
 ['bombDemo','炸弹翻倍 · 6 倍到 12 倍'],['askBomb','小蓝提醒 · 出炸'],
 ['askTake','小蓝提醒 · 接牌'],['askPair','小蓝提醒 · 送对子'],['keyDemo','小蓝提醒 · 关键牌']
];
const isTeamDemo=id=>teamDemos.some(([name])=>name===id);
function teamSnapshot(id){
 const mine=[51,44,39,36,32,26,25,16,11,8,7];
 const other=[48,42,38,34,31,17,12];
 const blue=[45,37,33,29,28,19,15,6];
 const four=[20,21,22,23];
 const samples={
  bombDemo:[mine,other.concat(four),blue],
  askBomb:[mine,[40,41,42,48,31,17,12],four.concat(blue)],
  askTake:[mine,other,blue],
  askPair:[mine,other,[40,41]],
  keyDemo:[[45,39,36,32,...four,16,11,8],[48,49,12],[37,33,29,28,19,15,6]]
 };
 const pool=exampleHand(),deck=pool.hands.flat().concat(pool.bottom).sort((a,b)=>a.value-b.value);
 const hands=samples[id].map(values=>values.map(n=>deck[n]).sort(byRank));
 return {hands,bottom:hands[1].splice(0,3)}
}
function startTeamDemo(id){
 practice=true;
 bids=[1,3,null];landlord=1;
 initTable();applyDoubles([false,true,false]);
 const stillInHand=new Set(p.hands.flat().map(c=>c.value));
 for(let v=0;v<54;v++)if(!stillInHand.has(v))p.exposed.add(v);
 p.counts=[3,4,3];p.actions=16;
 const lead=id==='askTake'||id==='askPair'?0:1;
 p.turn=(lead+2)%3;Ddz.next(p,landlord);
 if(id==='askPair')return nextTurn();
 const opening={bombDemo:[20,21,22,23],askBomb:[40,41],askTake:[8],keyDemo:[48,49]}[id];
 const cards=p.hands[lead].filter(c=>opening.includes(c.value));
 const m=p.legal.find(m=>m.key===Ddz.signature(cards));
 if(!m)throw Error('演示出牌不存在');
 if(id==='askTake'||id==='keyDemo'){
  commitPlay(m);Ddz.next(p,landlord);
  phase='play';return move(null)
 }
 phase='play';render();
 schedule(720,()=>move(m))
}
