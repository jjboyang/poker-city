()=>{
  less=true;size();
  const ok=(q,m)=>{if(!q)throw Error(m+' '+[phase,view,example].join('/'))};
  const step=()=>{const f=callback;callback=null;f()};
  const seek=v=>{for(let k=0;k<210&&phase!==v&&view!==v;k++)step();ok(phase===v||view===v,'seek '+v)};
  const buttons=() => [...$('actions').children].map(el=>el.id||el.dataset.a).join();
  const recordNumbers=()=>[...document.querySelectorAll('.countStrip em')].map(e=>+e.textContent).reverse();
  const recordCheck=()=>{
    for(const cell of document.querySelectorAll('.countStrip .empty')){
      ok(getComputedStyle(cell).opacity==='1'&&getComputedStyle(cell.firstElementChild).color==='rgb(255, 255, 255)','dimmed rank');
      ok(+getComputedStyle(cell.lastElementChild).opacity<1,'zero not dimmed')
    }
    const home=ids.indexOf(watch()?1:0);
    const external=p.hands.filter((_,n)=>n!==home).flat();
    const expected=Array(15).fill(0);external.forEach(c=>expected[Ddz.rank(c)]++);
    ok(expected.join()===recordNumbers().join(),'counting wrong');
    ok([...$('hud').querySelectorAll('.kit .tiny')].every(el=>el.classList.contains('spent')===!p.hands[landlord].some(c=>c.value===Number(el.dataset.value))),'spent by identity');
    ok(document.querySelectorAll('.dsSeat.trio .doubleTag').length===doubles.filter(v=>v).length,'double on correct actors');
  };
  const checkCorner=(row,isLord)=>{
    const marks=row.querySelectorAll('.roleCorner');
    ok(marks.length===Number(isLord&&!!row.children.length),'landlord mark count');
    if(marks.length){
      const tag=marks[0],card=row.lastElementChild;
      ok(tag.textContent==='地主'&&tag.parentElement===card,'last card only');
      ok(tag.offsetTop===0&&tag.offsetLeft+tag.offsetWidth===card.clientWidth,'upper right corner')
    }
  };
  const markers=()=>{
    checkCorner($('hand'),ids[landlord]<2);
    for(let i=0;i<3;i++){
      const play=$('playedAt'+i);if(play&&!p.plays[i].pass){
        checkCorner(play,i===landlord);
        ok(play.offsetHeight>=150,'small');
        const box=play.getBoundingClientRect(),stage=root.getBoundingClientRect();
        const x=(box.x+box.width/2-stage.x)/viewScale,y=(box.y+box.height/2-stage.y)/viewScale;
        if(seatOf(ids[i])==='home')ok(Math.abs(x-800)<1&&Math.abs(y-512)<1,'home');
        else ok(box.right<stage.right&&box.left>stage.left&&box.bottom<stage.top+435*viewScale,'side play')
      }
    }
  };
  let plays=0,local=0,pairCount=0;
  const waitingFor=new Set();
  for(const [name,point] of [['boss',null],['toBlue',null],['toRed',null],['toMe',null],['blueLord',0],['myLead',3],['middle',null],['myLast',3]]){
   quick(name);seek('bid');while(phase==='bid'){
    if(botHand){ok(buttons()==='bid0,timer,bid1,bid2,bid3','bid clock');sayBid(point??0)}else step()
   }
   seek('double');
   if(!watch())ok(buttons()==='no,timer,yes','double clock');
   doAction('cardCount');chooseDouble(true);step();
   for(let n=0;n<182&&!view;n++){
    recordCheck();markers();
    if(name==='blueLord'){
      ok(!$('actions').textContent.includes('和小蓝商量'),'duplicate chat over played cards');
      const chat=$('chatKey');
      ok(chat.offsetWidth>0&&chat.offsetHeight>0&&!chat.disabled,'missing right chat button');
      if(phase==='play'&&!blueTurn()){
        ok(!buttons()&&$('timer'),'opponent countdown should leave action area clear');
        if(!waitingFor.has(player())){
          const before=elapsed,turn=player();
          chat.click();
          ok(modal==='chat'&&freezeGame()&&$('scrim').querySelector('.teamTalk'),'open tactics');
          $('scrim').querySelector('[data-a="close"]').click();
          ok(!modal&&player()===turn&&elapsed===before,'resume same countdown');
          waitingFor.add(turn);
        }
      }
    }
    if(phase==='play'){
      plays++;
      if(canPick()){
       ok(buttons()===(p.lead?'skip,timer,hint,send':'hint,timer,send'),'turn clock');
       const key=$('actions').querySelector('[data-a=hint]');
       ok(!!key.querySelector('.helperFace')===(ids[landlord]<2&&!delegated())&&key.textContent==='提示','hint by role');
       if(myMove()&&p.legal.length){
         local++;const time=elapsed;
         const hint=firstHint();
         ok(sel.size===0&&!document.querySelector('.raised'),'no automatic selection');
         if(partnerCall)ok(!$('advice').textContent&&!$('bubble').querySelector('button'),'single passive cue');
         else{
          ok($('advice').innerText===hintIntent(hint)&&!/[0-9AJQK王]/.test($('advice').innerText),'tactical hint only');
          if(farmersTogether()){
           const b=$('advice').querySelector('.partnerCall').getBoundingClientRect(),seat=$('p1').getBoundingClientRect();
           ok(!$('advice').querySelector('.hintSpeech')&&seat.top>b.bottom&&seat.top-b.bottom<30*viewScale&&seat.x+seat.width/2>b.x&&seat.x+seat.width/2<b.right,'teammate anchor')
          }else{
           const b=$('advice').getBoundingClientRect(),h=$('actions').querySelector('[data-a=hint]').getBoundingClientRect();
           ok(b.x>h.x&&b.x<h.right&&b.bottom<h.y&&b.right<innerWidth&&b.top>345*viewScale,'hint anchor')
          }
         }
         doAction('hint');
         ok(!!pickedMove()&&!$('advice').textContent,'hint');
         ok(hint.cards.map(c=>c.value).join()===[...sel].join(), 'picked recommended cards');
         if(p.legal.length>1){
          const k=pickedMove().key;doAction('hint');ok(k!==pickedMove().key,'no cycle')
         }
         ok(time===elapsed,'turn time changed');
       }
       if(blueTurn())pairCount++
      }
    }
    step();
   }
   ok(view==='outcome','missing outcome');
   if(!feedback.length)feedback.push({round});
   step();
   ok(!root.querySelector('[data-a=feedback]')&&$('journey').querySelectorAll('.endButtons button').length===2,'unexpected review button');
   ok(view==='result'&&document.querySelectorAll('.rewardLine').length===2,'missing settlement');
   const won=historyList[0].teamGain>0;
   ok(document.querySelector('.teamEnd').classList.contains('won')===won,'art');
   const coins=[...document.querySelectorAll('.teamCoin,.myScore')].map(e=>Number(e.textContent.replaceAll(',','')));
   ok(coins[0]===coins[1]&&coins[0]===historyList[0].teamGain,'coins')
  }
  ok(waitingFor.has(2)&&waitingFor.has(3),'both opponent turns');
  return {plays,local,pairCount}
 }
