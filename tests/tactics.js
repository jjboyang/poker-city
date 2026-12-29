()=>{
 const ok=(v,m)=>{if(!v)throw Error(m+' '+[phase,tactic,p?.turn,p?.choice?.name,proposal?.move?.name,lastTalk?.reply].join('/'))};
 const step=()=>{let f=callback;callback=null;f()};
 const press=k=>{const b=document.querySelector('#game [data-a="'+k+'"]');ok(b&&!b.disabled,'missing '+k);b.click()};
 const say=key=>{press('chat');ok(modal==='chat'&&freezeGame(),'panel');press('plan-'+key);ok(!modal&&!freezeGame()&&document.querySelector('.blueWords'),'no reply')};
 const into=a=>{quick(a);while(phase!=='double')step();chooseDouble(true);step()};
 const fmt=m=>m?m.name+' '+m.high:'pass';
 const grid=[];
 // 同一套农民手牌。通过正常的动作按钮和超时回调检验真实落桌结果。
 function sample(order,previous=-1,other=0){
  into('toBlue');ok(!ourLord(),'team');
  const b=blueSeat(),h=ids.indexOf(0);
  const cards=Array.from({length:54},(_,v)=>({value:v,rank:v<52?ranks[v>>2]:v===53?'大':'小',suit:v<52?suits[v%4]:'王'}));
  const hv=[0,4,8,12,16,17,20,24,25,29,33,40,41,44,45,46,47];
  const hand=hv.map(n=>cards[n]).sort(byRank);
  const outside=cards.filter(c=>!hv.includes(c.value));
  p.hands[b]=hand;p.hands[h]=outside.slice(0,17);p.hands[landlord]=outside.slice(17);
  const v=other?h:landlord;
  p.plays=[null,null,null];p.lead=null;
  if(previous>=0){
    const lt=cards[previous*4+3],m={name:'单张',seat:v,cards:[lt],high:previous};
    p.lead=m;p.plays[v]=m;p.hands[v]=p.hands[v].filter(c=>c!==lt)
  }
  p.turn=(b+2)%3;Ddz.next(p,landlord);nextTurn();ok(ids[p.turn]===1,'wrong teammate');
  const standard=fmt(p.choice);
  if(order)say(order);
  ok(phase==='play'&&!sel.size,'unexpected play');
  const before=p.hands[b].length;step();
  const done=p.plays[b];
  ok(phase==='played'&&p.hands[b].length===before-(done.cards?.length||0),'not committed');
  if(previous>=0&&!done.pass)ok(done.name==='炸弹'||done.high>previous,'illegal');
  grid.push([order,standard,done.pass?'pass':fmt(done)]);
  return done
 }
 less=true;size();
 ok(sample('single').name==='单张','single');
 ok(sample('pair').name==='对子','pair');
 ok(sample('run').name==='顺子','run');
 ok(sample('yield',3).pass,'pass when requested');
 ok(sample('rush',2,1).name==='单张','rush to finish');
 ok(sample('block',3).high===10,'high card to block');
 ok(sample('blast',3).name==='炸弹','bomb');
 ok(sample('keep',12).pass,'save bomb');
 ok(sample('keep').cards.every(c=>Ddz.rank(c)!==11),'don’t split bomb');
 into('boss');
 ok($('chatKey').hidden&&$('chatKey').disabled,'no entry as landlord');
 ok($('advice').textContent===hintIntent(firstHint()),'landlord still advised');
 const hintKey=()=>$('actions').querySelector('[data-a=hint]');
 const managedHint=()=>ok(hintKey().textContent==='提示'&&!hintKey().querySelector('.helperFace')&&!$('advice').hasChildNodes(),'managed landlord plain hint');
 ok(hintKey().querySelector('.helperFace'),'manual landlord face');
 press('auto');managedHint();
 ok(planning()&&turnTime===PREVIEW_MS&&proposal.move,'managed plan remains');
 press('auto');
 ok(!auto&&hintKey().querySelector('.helperFace')&&$('advice').querySelector('.hintSpeech'),'take back advice');
 press('hint');ok(pickedMove(),'manual hint still available');
 press('auto');ok(planning()&&$('chatKey').hidden,'delegation changed role');
 managedHint();press('hint');managedHint();const cardsEdited=[...sel].join();
 press('auto');ok(!auto&&sel.size>0&&cardsEdited===[...sel].join(),'return from delegation');
 into('blueLord');
 ok(!tactic&&!lastTalk,'new round reset');
 ok(hintKey().querySelector('.helperFace')&&$('advice').querySelector('.hintSpeech'),'blue is original landlord');
 elapsed=1800;const ms=turnTime;const cb=callback;
 say('run');ok(turnTime===ms&&elapsed===1800&&cb===callback,'timer');
 ok($('hand').querySelectorAll('.planned').length===(proposal.move?.cards.length||0),'wrong preview');
 press('hint');const keep=[...sel].join(),m=proposal.move?.key;
 say('single');ok(editing()&&keep===[...sel].join()&&proposal.move?.key===m,'edit replaced');
 for(const name of ['low','clear','take']){
  into('blueLord');say(name);
  ok(proposal.move&&p.legal.includes(proposal.move),'valid blue landlord advice');grid.push([name,fmt(p.choice),fmt(proposal.move)])
 }
 doAction('s7');ok(planning(),'need plan');const initial=proposal.move?.key;
 say('pair');ok(!!proposal.move&&proposal.move.name==='对子','natural blue');
 say('reset');ok(proposal.move?.key===initial,'blue reset');
 quick('boss');say('go');ok(!tactic&&lastTalk.words==='一起加油','greeting');
 return grid
}
