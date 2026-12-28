async ()=>{
 const check=(ok,label)=>{if(!ok)throw Error(label+' / '+phase)};
 const step=()=>{const f=callback;callback=null;f()};
 // 等底牌资源就绪后，在同一帧内模拟换座与开关弹层。
 for(let i=0;i<240&&!$('lcEntry').querySelector('canvas');i++)await new Promise(requestAnimationFrame);
 check($('lcEntry').querySelector('canvas'),'lucky assets missing');
 quick('blueLord');
 step();step();step();
 check(phase==='confirm'&&bids[0]===1&&bids[1]===3&&ids[1]===1,'blue second bid');
 check(turnTime===1200&&$('p1').querySelector('.answer')?.textContent==='3 分','read 3 points');
 while(phase!=='enter')step();
 const seat=$('p1'),travel=seat.getAnimations().find(a=>a.effect.getTiming().duration===765);
 check(travel,'seat movement missing');
 travel.currentTime=300;
 $('chatKey').click();
 check(modal==='chat'&&travel.playState==='paused','pause seat');
 $('scrim').querySelector('[data-a="close"]').click();
 check(travel.playState==='running'&&travel.currentTime>=299,'resume seat');
 const pulse=$('lcEntry').animate([{opacity:0.8},{opacity:1}],{duration:1000});
 $('lcEntry').click();
 check(modal==='lucky'&&travel.playState==='paused','lucky must pause seat');
 check(pulse.playState==='running','table paused lucky animation');
 doAction('close');
 check(!modal&&travel.playState==='running'&&travel.currentTime>=299,'resume seat after lucky');
 pulse.cancel();
 travel.finish();
 // A filled animation must also remain finished across chat close and tactical orders.
 const marker=seat.animate([{opacity:0},{opacity:1}],{duration:400,fill:'both'});
 marker.finish();
 step();
 const rect=()=>[...$('people').querySelectorAll('.trio:not([hidden])')].map(el=>{
   const r=el.getBoundingClientRect();return [r.left,r.top]
 });
 const origin=JSON.stringify(rect());
 for(const key of ['close','plan-reset']){
  $('chatKey').click();
  check(modal==='chat'&&marker.playState==='finished','finished animation paused');
  $('scrim').querySelector('[data-a="'+key+'"]').click();
  check(!modal&&marker.playState==='finished','finished animation replayed');
  check(JSON.stringify(rect())===origin&&travel.playState==='finished','avatar jumped');
 }
 $('lcEntry').click();
 doAction('close');
 check(!modal&&marker.playState==='finished'&&travel.playState==='finished','lucky replayed finished animation');
 check(JSON.stringify(rect())===origin,'avatar jumped after lucky');
 marker.cancel();
 return '3 points, seat pause/resume, chat close and order, lucky overlay isolation';
}
