()=>{
    const tested=[],eq=(x,y,k)=>{if(x!==y)throw Error(k+' '+x+' expected '+y+' '+ids.join()+':'+phase)};
    const next=()=>{const f=callback;callback=null;f()};
    const center=()=>$('centerKit');
    const val=h=>h.map(c=>c.value).join();
    const clockStep=(ms)=>{while(ms>0){const step=Math.min(ms,20);tick(oldTs+step);ms-=step}};
    manual=false;
    // 单帧调用定时器，验证动画并发时牌权、牌数和加倍选择
    const raf=requestAnimationFrame;window.requestAnimationFrame=()=>{};
    // 从整数毫秒起步，避免累积小数误差使临界帧晚一步触发。
    oldTs=0;
    for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(blue(a)!==blue(b))for(let l=0;l<3;l++){
      const line=[a,b,a^1];
      begin(6,{line,snapshot:exampleHand()});
      eq(center().children.length,0,'no kit before bid');
      eq(document.querySelectorAll('.dsSeat .qty').length,0,'no deal counts');
      if(!watch()){
        eq($('hand').children.length,17,'deal');
        eq($('hand').getAnimations({subtree:true}).filter(a=>a.effect.getTiming().duration===1700).length,17,'17 continuous');
        eq(turnTime,2070,'deal time')
      }
      next();
      eq(phase,'bid','start');
      for(let k=0;k<l;k++)sayBid(0);sayBid(3);
      eq(center().querySelectorAll('.card').length,0,'final bid');
      eq(turnTime,1200,'full bid reading time');
      clockStep(1150);
      eq(phase,'confirm','keep bid visible before reveal');
      eq($('p'+line[l]).querySelector('.answer')?.textContent,'3 分','winning bid');
      clockStep(50);
      eq(phase,'flip','reveal');
      eq([...center().children].every(c=>c.getAnimations().some(m=>m.effect.getTiming().duration===325&&m.effect.getTiming().delay===0)),true,'flip as one');
      eq(turnTime,2075,'flip plus read');
      const id=line[l],needsChoice=line.includes(0)&&afterPick().includes(0),yes=(l+a)%2===0;
      clockStep(940);eq(offered,false,'no early interruption');clockStep(70);
      eq(offered,needsChoice&&id!==0,'offer remote');
      if(offered) $('actions').querySelector('[data-a='+(yes?'yes':'no')+']').click();
      eq(phase,'flip','still reading');clockStep(1050);eq(phase,'flip','hold');
      clockStep(20);eq(phase,'collect','flying');if(id===0){
       eq(turnTime,1070,'flight, raised hold and drop');
       eq(center().childElementCount,0,'kit moved');
       eq($('hand').children.length,20,'three flying plus seventeen');
       clockStep(1060);
       eq(phase,'collect','before landing');
       eq(hands[l].length,17,'no premature deal');
       eq(p,null,'round starts only after landing');
      }else{
       eq(turnTime,620,'arrive');
      eq([...center().children].every((c,i)=>c.getAnimations().some(m=>m.effect.getTiming().duration===405&&m.effect.getTiming().delay===100*(id===3?2-i:i))),true,'stagger');
      }
      eq($('hud').querySelectorAll('.tiny').length,0,'no premature mini kit');
      if(id===0) eq(offered,false,'no controls over cards');
      clockStep(id===0?10:630);eq(phase,'received','landed');
      eq(p.hands[l].length,20,'lord cards');eq(new Set(p.hands.flat().map(c=>c.value)).size,54,'unique');
      eq($('hud').querySelectorAll('.tiny').length,3,'mini kit after receipt');
      if(id===0){
       eq(val(p.hands[l]),[...$('hand').children].map(el=>+el.dataset.v).join(),'local sort');
       eq(offered,true,'offer local');
       $('actions').querySelector('[data-a='+(yes?'yes':'no')+']').click()
      }
      if(needsChoice)eq(earlyPick,yes,'early double');
      for(let i=0;i<10&&!['double','doubled'].includes(phase);i++)next();
      eq(phase,needsChoice?'doubled':'double','skip repeat choice');
      if(needsChoice)eq(doubles[ids.indexOf(0)],yes,'apply after handoff');
      eq($('people').querySelectorAll('.trio:not([hidden])').length,3,'3 seats');
      eq(offered,false,'reset');
      tested.push({line,lineAfter:ids,l,id,early:needsChoice})
    }
    oldTs=performance.now();window.requestAnimationFrame=raf;
    return [tested.length,tested.filter(x=>x.early).length,[...new Set(tested.map(x=>x.id))]]
  }
