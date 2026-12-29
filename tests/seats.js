()=>{
 const ok=(v,msg)=>{if(!v)throw new Error(msg+' '+JSON.stringify({view,ids,phase,landlord,exchange,example}))};
 const advance=()=>{const fn=callback;callback=null;ok(fn,'missing callback');fn()};
 const until=(t,max=24)=>{while(phase!==t&&view!==t&&max-->0)advance();ok(max>=0,'waiting for '+t)};
 const visible=()=>[...$('people').children].filter(el=>!el.hidden);
 const names=()=>['home','left','right'].map(c=>$('people').querySelector('.trio.'+c+':not([hidden])').dataset.name).join('/');
 const list=h=>h.map(c=>c.value).join(',');
 const hand=()=>[...$('hand').children].map(el=>el.dataset.v).join(',');
 const inside=(e,rect=root.getBoundingClientRect())=>{const r=e.getBoundingClientRect();return r.width>0&&r.left>=rect.left-.01&&r.top>=rect.top-.01&&r.right<=rect.right+.01&&r.bottom<=rect.bottom+.01};
 const checkFrame=()=>{
  ok(!$('hud').querySelector('[data-a=auto]')&&!$('people').querySelector('.credits'),'obsolete control');
  ok(!!$('people').querySelector('[data-a=auto]')===(ids[landlord]===0),'landlord seat control');
  ok(!$('timer')||!$('actions').contains($('timer'))||$('actions').children[1]===$('timer'),'clock position');
  ok($('hand').querySelectorAll('.roleCorner').length===Number(ids[landlord]===(watch()?1:0)&&$('hand').children.length>0),'mark');
  ok(bottom.every(c=>$('hud').querySelector('[data-value="'+c.value+'"]').classList.contains('spent')===p.exposed.has(c.value)),'spent');
  if(live()||phase==='doubled')ok($('people').querySelectorAll('.doubleTag').length===(doubles||[]).filter(Boolean).length,'double marks');
  ok(visible().length===3&&$('people').querySelectorAll('.trio:not([hidden]):has(.costume)').length===3,'3 seats');
  ok($('people').querySelectorAll('.trio.land:not([hidden])').length===1&&$('people').querySelectorAll('.trio.farm:not([hidden])').length===2,'roles');
  ok($('people').querySelectorAll('.trio:not([hidden]) .role').length===0,'no labels');
  ok($('hud').querySelectorAll('.kit .tiny').length===3,'kit visible');
  ok(!/牌馆|底分|局|VS/.test($('hud').innerText),'header');
  const r=$('hud').querySelector('.kit').getBoundingClientRect(),q=root.getBoundingClientRect();
  if(!portrait)ok(Math.abs(r.left+r.width/2-q.left-q.width/2)<2,'center kit');
  for(let el of visible()){
   ok(inside(el),'out of bounds '+el.id);
   const name=el.querySelector('.who'),style=getComputedStyle(name);
   ok(inside(name)&&name.offsetTop>=el.offsetHeight&&Math.abs(name.offsetLeft*2+name.offsetWidth-el.offsetWidth)<=1,'name below frame');
   ok(style.backgroundImage==='none'&&style.backgroundColor==='rgba(0, 0, 0, 0)'&&style.color==='rgb(255, 255, 255)','name plate');
   ok(name.innerText.trim()===el.dataset.actor,'current actor name');
   const rim=getComputedStyle(el.querySelector('.box')).borderTopColor;
   ok(rim===(blue(+el.id.slice(1))?'rgb(128, 235, 255)':'rgb(255, 152, 128)'),'team color '+rim);
   const control=el.querySelector('.seatSwitch');
   if(control)ok(inside(control)&&control.offsetTop>=name.offsetTop+name.offsetHeight,'control below name');
   const tag=el.querySelector('.doubleTag'),qty=el.querySelector('.qty');
   if(tag){
    ok(inside(tag)&&tag.textContent==='倍','compact multiplier');
    const bottom=tag.offsetTop+tag.offsetHeight;
    if(el.dataset.place==='home')ok(bottom<=0&&tag.offsetLeft>el.offsetWidth/2&&tag.offsetLeft+tag.offsetWidth<=el.offsetWidth,'chip above home');
    else if(qty)ok(bottom<qty.offsetTop&&Math.abs(tag.offsetLeft+tag.offsetWidth/2-qty.offsetLeft-qty.offsetWidth/2)<=1,'chip above count');
   }
   if(el.dataset.place!=='home'&&+el.dataset.count)ok(inside(qty),'count invisible '+el.id);
   if(el.querySelector('.timerSlot'))ok(inside(el.querySelector('.timerSlot')),'timer out');
   const skins=[...el.querySelectorAll('.costume')].filter(c=>getComputedStyle(c).display!=='none');
   ok(skins.length===1&&inside(skins[0]),'costume clipping '+el.id);
   ok(!el.querySelector('.capBadge,.trim')&&skins[0].classList.contains(el.classList.contains('land')?'lordLook':'fieldLook'),'decoration');
   if(el.classList.contains('pair')){
    const sub=el.classList.contains('sub');
    ok(skins[0].classList.contains(sub?'look1':'look0'),'main actor');
    const chip=el.querySelector('.doubleTag');
    if(chip){
     const mini=el.querySelector(sub?'.ownerSkin':'.blueSkin');
     const a=mini.getBoundingClientRect(),b=chip.getBoundingClientRect();
     ok((portrait?a.bottom<=b.top:a.right<=b.left)&&inside(mini),'chip/mini collide')
    }
   }
   if(el.querySelector('.answer'))ok(inside(el.querySelector('.answer')),'answer out')
  }
 };
 let cases=[],plays=0;
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(blue(i)!==blue(j)){
  const line=[i,j,i^1];let rest=idleOf(line);
  for(let lord=0;lord<3;lord++){
   begin(6,{line,snapshot:exampleHand()});advance();
   ok(phase==='bid'&&visible().length===4,'bidding');
   const waiting=$('p'+rest).querySelector('.role.idle');
   ok(waiting?.textContent==='候场'&&waiting.querySelector('svg')&&inside(waiting),'waiting seat and icon');
   ok(!root.innerText.includes('闲家'),'outdated role');
   if(rest===0)ok($('field').textContent.includes('候场'),'waiting player copy');
   ok($('centerKit').children.length===3&&!$('centerKit').querySelector('.card'),'unrevealed');
   for(let k=0;k<lord;k++)sayBid(0);
   sayBid(3);
   ok(phase==='confirm'&&landlord===lord&&!$('centerKit').querySelector('.card'),'confirmed');
   ok($('chatKey').hidden===(line[lord]===0),'chat at confirmation');
   advance();ok(phase==='flip'&&$('centerKit').querySelectorAll('.card').length===3,'revealed');
   advance();ok(phase==='collect','collected');advance();
   ok(phase==='received'&&p.hands[lord].length===20,'20 cards');
   const after=afterPick(),before=p.hands.map(list).join('|');
   if(lord!==1){
    until('handoff');ok(ids.join()===line.join(),'no early exchange');
    transferCount(8);ok(+$('p'+line[exchange]).dataset.count===9&&+$('p'+rest).dataset.count===8,'17 counted');
    advance();ok(+$('p'+line[exchange]).dataset.count===0&&+$('p'+rest).dataset.count===17,'17 handed in');
   }
   until('double');checkFrame();
   ok(p.hands.map(list).join('|')===before,'hands changed');
   ok(ids.join()===after.join(),'exchange');ok(new Set(p.hands.flat().map(c=>c.value)).size===54,'cards');
   ok(ids.includes(0)||ids[landlord]===1,'observation');
   const local=ids.indexOf(watch()?1:0);
   ok(hand()===list(p.hands[local]),'wrong owner');
   ok(names()===[local,(local+2)%3,(local+1)%3].map(k=>nm[ids[k]]).join('/'),'bad seats');
   if(ids[landlord]===0){
    ok(!!$('p0').querySelector('.blueSkin'),'assistant');
    toggleAuto();ok(delegated()&&$('p0').classList.contains('sub')&&hand()===list(p.hands[local]),'auto double');toggleAuto();
   }
   chooseDouble(true);checkFrame();advance();checkFrame();
   const st=JSON.stringify([p.turn,p.hands,ids,mult]);
   const farmer=ids.includes(0)&&ids[landlord]!==0;
   doAction('menu');
   const control=()=>$('scrim').querySelector('[data-a=auto]');
   ok(!!control()===farmer,'menu control by role');
   if(farmer){
    ok(control().textContent.trim()==='托管'&&inside(control()),'farmer auto button');
    control().click();ok(auto&&!modal,'farmer automatic play');
    doAction('menu');
    ok(control().textContent.trim()==='接管'&&control().classList.contains('hot'),'farmer take back');
    control().click();ok(!auto&&!modal&&st===JSON.stringify([p.turn,p.hands,ids,mult]),'farmer manual play')
   }else doAction('close');
   if(ids[landlord]===0){
    const seatKey=()=>$('p0').querySelector('.seatSwitch');
    ok(seatKey().textContent==='托管'&&inside(seatKey()),'landlord auto button');
    seatKey().click();checkFrame();
    ok(seatKey().textContent==='接管'&&$('p0').classList.contains('managing'),'landlord take back');
    ok(delegated()&&$('p0').dataset.actor==='小蓝'&&$('p0').querySelector('.ownerSkin')&&$('p1').hidden,'delegated avatar');
    doAction('hint');const selected=[...sel].join();
    seatKey().click();checkFrame();ok(selected===[...sel].join(),'selection changed');ok(!delegated()&&st===JSON.stringify([p.turn,p.hands,ids,mult]),'state changed');
   }
   cases.push(line.join('')+' @'+lord+' -> '+names());
   if(lord===0||ids[landlord]===0)toggleAuto();
   until('outcome',230);
   const ourWin=historyList[0].teamGain>0;
   ok($('journey').querySelector('header strong').textContent===(ourWin?'胜利':'失败'),'local outcome');advance();
   ok(view==='result'&&$('journey').querySelector('.teamCoin').innerText===signed(historyList[0].teamGain),'teams');
   ok(historyList.length===1&&callback===null&&$('journey').querySelectorAll('.rewardLine').length===2,'single hand');
   ok(!/三局|第.*局|加赛|VS|累计|下局/.test($('journey').innerText),'extra fields in result');
   const result=historyList[0];
   ok(result.factors.reduce((n,f)=>n*f.value,1)===result.factor,'details agree with total');
   ok(result.base*result.factor*2===Math.abs(result.teamGain),'score matches factors');
   ok(historyList[0].delta.reduce((x,y)=>x+y)===0,'score mismatch');
   plays+=p.actions;
  }
 }
 for(let [a,seats] of Object.entries({blueLord:'小蓝/凌锋/小金',middle:'我/小金/小蓝',toBlue:'我/小金/小蓝',toRed:'小蓝/凌锋/小金',toMe:'我/小蓝/凌锋',boss:'我/小金/凌锋'})){
  quick(a);until('double');checkFrame();ok(names()===seats,'recording '+a+' '+names())
 }
 doAction('threePass');until('double',50);ok(forcedLord&&high()===1,'forced');
 doAction('s3');checkFrame();doAction('s7');checkFrame();doAction('s8');checkFrame();
 doAction('match');ok(view==='classic','intro');advance();ok(phase==='deal'&&ids.join()==='2,0,3','initial placement');advance();advance();ok(phase==='bid'&&player()===0,'interactive');
 doAction('bid3');until('double');doAction('no');advance();ok(myMove(),'play my turn');doAction('hint');doAction('send');ok(p.actions===1,'play');
 return {cases,plays,viewport:[innerWidth,innerHeight]}
}
