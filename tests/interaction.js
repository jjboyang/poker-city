async ()=>{
 const ok=(v,msg)=>{if(!v)throw Error(example+' '+msg)};
 const step=()=>{const f=callback;callback=null;f()};
 const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
 const seats=()=>$('people').querySelectorAll('.dsSeat:not([hidden])');
 const pose=()=>JSON.stringify([...seats()].map(el=>[el.id,el.getBoundingClientRect(),...[...el.querySelectorAll('.pairSkin,.outfit')].map(part=>part.getBoundingClientRect())]));
 const press=a=>document.querySelector('#game button[data-a="'+a+'"]:not(:disabled)').click();
 let checked=0;
 for(const scene of ['boss','middle','blueLord']){
  quick(scene);
  for(let n=0;n<24&&phase!=='double';n++)step();
  ok(phase==='double','double stage missing');
  chooseDouble(true);step();
  const arrivals=[...seats()].flatMap(el=>el.getAnimations()).filter(a=>a.effect.getTiming().duration===765);
  ok(arrivals.length||scene==='boss','missing seat transition '+ids);
  // 保留真实的换位动画，把它们推进至结束，随后走与点击聊天相同的事件路径。
  for(const a of $('people').getAnimations({subtree:true}))if(Number.isFinite(a.effect.getComputedTiming().endTime))a.finish();
  await frame();
  let settled=pose();
  const check=async label=>{
   for(let i=0;i<3;i++){
    await frame();
    ok(pose()===settled,label+' moved a seat');
    ok(arrivals.every(a=>a.playState!=='running'),label+' replayed seat transition')
   }
   checked++
  };
  if(scene==='boss'){
   ok(!$('chatKey').offsetWidth&&$('chatKey').disabled,'landlord chat visible');
   doAction('chat');ok(!modal,'chat from hidden control');await check('landlord controls')
  }else{
   $('chatKey').click();ok(modal==='chat','chat not open');await check('open');
   press('close');await check('dismiss');
   $('chatKey').click();press('plan-pair');ok(!modal&&$('bubble').querySelector('.blueWords'),'reply missing');await check('reply')
  }
  press('menu');press('close');await check('settings');
  doAction('pause');doAction('pause');await check('resume');
  press('cardCount');await check('recorder');
  Object.defineProperty(document,'hidden',{configurable:true,value:true});
  document.dispatchEvent(new Event('visibilitychange'));await frame();
  delete document.hidden;
  document.dispatchEvent(new Event('visibilitychange'));await check('return to page');
  if(scene==='boss'){
   press('auto');
   const swap=$('p0').querySelector('.blueSkin').getAnimations().find(a=>a.effect.getTiming().duration===475);
   ok(swap,'missing takeover animation');
   await frame();press('menu');await frame();
   ok(swap.playState==='paused','handoff should pause during menu');
   press('close');await swap.finished;await frame();settled=pose();ok($('chatKey').hidden&&$('chatKey').disabled,'managed landlord chat');press('menu');press('close');await check('handoff end')
  }
 }
 return checked+' stable seat checks'
}
