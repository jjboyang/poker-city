async ()=>{
 const check=(ok,label)=>{if(!ok)throw Error(label+' / '+phase)};
 const step=()=>{const f=callback;callback=null;f()};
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
 marker.cancel();
 return '3 points, seat pause/resume, chat close and order';
}
