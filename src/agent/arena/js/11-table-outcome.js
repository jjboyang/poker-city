// 互动与结果共用同一块画布。最后一帧保留在结算卡内，不重新挂载牌桌。
let outcomeFrame=null;
function announceWinner(r){
 const win=r.teamGain>0;
 if(win && lucky.startReward(r,'live'))return;
 // 未开奖的牌局保留原安慰互动。要开奖时，先只画互动，不挂载任何结算元素。
 if(!win && lucky.hasDraw(r)){
   showFlow('outcome','<section class="comfortOnly"><canvas id="reel" width="1600" height="900"></canvas></section>');
   root.classList.remove('inFlow');
   outcomeFrame=TableOutcome.start($('reel').parentNode,false,2840);
   paintOutcome(reduced?1300:0);
   schedule(reduced?260:1650,()=>lucky.startReward(r,'live'));
   return
 }
 showFlow('outcome',resultMarkup(r));
 if(r.growth)showRoundRise(r);
 root.classList.remove('inFlow');
 const team=$('reel').parentNode, time=win?2590:2840;
 team.inert=true;
 outcomeFrame=TableOutcome.start(team,win,time);
 const reveal=()=>{
  paintOutcome(time);
  revealResult(team,r)
 };
 if(r.preview)return reveal();
 paintOutcome(reduced?time:0);
 schedule(reduced?350:time,reveal)
}
function revealResult(team,r,completed=false){
 // 先完成主线互动、释放牌桌，再交给幸运底牌。领奖与重绘仍是两个步骤。
 for(const el of team.querySelectorAll('header,.rewardLine,.roundStats,.endButtons,.summaryCard'))el.removeAttribute('style');
 team.inert=false;
 view='result';$('journey').dataset.step=view;
 outcomeFrame=null;drawDock();
 const note=roundNote(r);
 if(note){
  const pill=document.createElement('span');
  pill.className='hallPayout';pill.textContent=note;
  team.appendChild(pill);
 }
 if(!completed)lucky.presentRound(r)
}
// 试玩和断线恢复没有出牌现场，直接复用主线互动的收尾帧。
function resultPage(r,restoring=false){
 if(lucky.startReward(r,restoring?'resume':'trial'))return;
 showFlow('result',resultMarkup(r));
 if(r.growth)showRoundRise(r);
 root.classList.remove('inFlow');
 const team=$('reel').parentNode,win=r.teamGain>0,time=win?2590:2840;
 TableOutcome.draw(TableOutcome.start(team,win,time,true),time);
 revealResult(team,r)
}
function paintOutcome(now){if(outcomeFrame)TableOutcome.draw(outcomeFrame,now)}
const TableOutcome=(()=>{
 const pi=Math.PI,cl=x=>Math.min(1,Math.max(0,x)),part=(x,a,b)=>cl((x-a)/(b-a));
 const ease=x=>x*x*(3-2*x),out=x=>1-(1-x)**3;
 const rnd=i=>{const x=Math.sin(673.91*(i+7))*5014.81;return x-Math.floor(x)};
 const range=(t,a,b,c,d)=>part(t,a,b)*(1-part(t,c,d));
 function surface(w,h){
  const s=document.createElement('canvas');s.width=w;s.height=h;return s
 }
 function layer(g,x,y,a,angle,fn){
  if(a<=0)return;
  g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha*=cl(a);fn();g.restore()
 }
 function stops(v,c){c.forEach((n,i)=>v.addColorStop(i/(c.length-1),n));return v}
 function shine(g,x,y,r,c){
  if(r<=0)return;
  const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c);v.addColorStop(.46,c.slice(0,7)+'48');v.addColorStop(1,c.slice(0,7)+'00');
  g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function star(g,x,y,r){
  g.fillStyle='#fffde9';g.beginPath();g.moveTo(x,y-r);
  for(const [dx,dy] of [[.12,-.12],[.79,0],[.12,.12],[0,1],[-.12,.12],[-.79,0],[-.12,-.12]])g.lineTo(x+r*dx,y+r*dy);
  g.fill()
 }

 function makeTitle(win){
  const s=surface(780,382),g=s.getContext('2d');
  const label=win?'胜利':'失败';
  g.transform(1,0,-.09,1,409,185);
  g.font='900 290px "Noto Serif CJK SC","STKaiti","KaiTi","Songti SC","Microsoft YaHei",serif';
  g.textAlign='center';g.lineJoin='round';
  const m=g.measureText(label),y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
  function metal(offset,w,colors){
   const c=stops(g.createLinearGradient(0,-144,0,153),colors);
   g.strokeStyle=g.fillStyle=c;g.lineWidth=w;
   g.strokeText(label,0,y+offset);g.fillText(label,0,y+offset)
  }
  metal(11,22,win?['#612d12','#582406']:['#123664','#071938']);
  metal(8,17,win?['#ffc844','#af460b','#f6a521']:['#234975','#4b7baf','#1c3967']);
  metal(-1,17,win?['#fffade','#ffce46','#fff4a9']:['#ffffff','#afd3ff','#ffffff']);
  metal(1,13,win?['#f19e19','#be5703','#d38515']:['#5784bc','#244b81','#507fba']);
  metal(0,8,win?['#ffde65','#fffff3','#ffe478','#ffac25','#fff6ae']:['#e1fbff','#ffffff','#daefff','#82b6ee','#deefff']);
  return s
 }
 function start(team,win,time,settled=false){
  const src=$(win?'highfive':'comfort'),w=src.naturalWidth/2,h=src.naturalHeight/2;
  const frames=Array.from({length:4},(_,i)=>{
   const pic=surface(w,h),g=pic.getContext('2d');
   g.drawImage(src,(i%2)*w,Math.floor(i/2)*h,w,h,0,0,w,h);
   g.globalCompositeOperation='destination-in';
   g.fillStyle=stops(g.createLinearGradient(0,h*.715,0,h*.944),['#fff','#ffffffdb','#ffffff00']);
   g.fillRect(0,0,w,h);
   return pic
  });
  // 本家打完时让出下方出牌区。两侧的长牌组用到桌心时，人物改在牌与手牌之间互动。
  const seat=settled?'home':seatOf(ids[p.turn]),home=seat==='home';
  const longSide=!home&&p.lead.cards.length>2;
  const leftShift=seat==='right'&&!longSide?155:0;
  const prior=settled?[]:$('field').querySelectorAll('.tablePlay:not(.latest)');
  return {home,longSide,leftShift,prior,g:$('reel').getContext('2d'),team,win,time,frames,s:makeTitle(win),
   cardTop:team.querySelector('.summaryCard')?.offsetTop ?? 125,
   card:team.querySelector('.summaryCard')||document.createElement('div'),header:team.querySelector('header')||document.createElement('div'),
   rows:[...team.querySelectorAll('.rewardLine,.roundStats,.endButtons')]}
 }
 function fireworks(g,t,x,y){
  const u=part(t,0,520);
  if(u<=0||u===1)return;
  layer(g,x,y,1-u,0,()=>{
   g.globalCompositeOperation='lighter';
   shine(g,0,0,235*(1-u),'#ffcb4aff');
   g.lineWidth=6*(1-u);g.strokeStyle='#ffef95';g.beginPath();g.arc(0,0,264*out(u),0,2*pi);g.stroke();
   for(let i=0;i<62;i++){
    const a=i*2.399,r=(100+285*rnd(i))*out(u);
    layer(g,Math.cos(a)*r,Math.sin(a)*r+85*u*u,1,a,()=>{
     g.fillStyle='#ffd453';g.fillRect(0,0,(8+rnd(72+i)*65)*(1-u),3)
    })
   }
  })
 }
 function motes(g,t,win){
  const u=part(t,0,1510);
  if(!u)return;
  for(let i=0;i<62;i++){
   const x=(rnd(i)*1650+91*Math.sin(i+u*3)),y=(rnd(71+i)*1100+u*(win?565:208))%1100-109;
   const size=2+7*rnd(i+13);
   layer(g,x,y,Math.min(1,u*6)*(.48+.35*Math.sin(u*5+i)),u*4+i,()=>{
    if(win&&i%3===0){
     g.scale(.7+Math.cos(7*u+i)*.43,1);
     g.fillStyle=stops(g.createLinearGradient(0,-14,0,14),['#d26900','#fff69a','#fca618']);g.fillRect(-size,-size*1.65,size*2,size*3.3)
    }else if(win)star(g,0,0,size);
    else{g.fillStyle='#a1d9ff';g.beginPath();g.ellipse(0,0,size*.32,size*.64,.5,0,2*pi);g.fill()}
   })
  }
 }
 function draw(state,ms){
  const {g,win,time,s,frames,team,card,header,rows,home,longSide,leftShift,prior}=state;
  const t=Math.min(ms,time);
  const stop=win?1530:1780;
  const during=(a,b)=>ease(part(t,a,b));
  const entrance=out(part(t,0,310)),hit=win?590:745;
  const gather=during(stop,stop+680),open=during(stop+170,stop+800);
  const word=part(t,hit+188,hit+538);
  const k=t<(win?373:433)?0:t<hit?1:t<(win?1080:1260)?2:3;
  const response=Math.sin(pi*part(t,hit,hit+280));
  // 只作局部提亮。到卡片展开时才让桌布进一步变暗。
  team.style.backgroundColor='rgba(3,14,38,'+(.22*entrance+.44*open)+')';
  for(const el of prior)el.style.opacity=1-entrance;
  card.style.opacity=during(stop+212,stop+495);
  card.style.clipPath=open>=1?'none':'inset('+(20*(1-open))+'% '+(70*(1-open))+'% '+(20*(1-open))+'% '+(12*(1-open))+'% round 31px)';
  header.style.opacity=during(stop+513,stop+775);
  rows.forEach((el,i)=>{
   const delay=stop+501+i*88,u=part(t,delay,delay+265);
   el.style.opacity=ease(u);
   el.style.transform='translateY('+(1-out(u))*23+'px)';
  });
  g.clearRect(0,0,1600,900);
  const float=(win?-12:6)*response+(win?-7:4)*Math.sin(pi*part(t,1050,stop));
  const show=out(word);
  const focus=longSide?480:home?267:351;
  const size=longSide?267:home?353:437;
  const startX=home?798-show*133:812-(117+leftShift)*show;
  const x=348+(startX-348)*(1-gather);
  // 幸运底牌结算比普通结算多一行，人物、标题和裁切区一起落到结算卡。
  const dy=state.cardTop-125;
  const y=400+dy*gather+(focus-400)*(1-gather)+26*(1-entrance)-10*Math.sin(pi*gather)+float;
  const d=585+(size-585)*(1-gather)-43*(1-entrance)+(win?12:-3)*response;
  const cx=x+d*(win?.578-.5:.456-.5),cy=y+d*(win?.304-.5:.514-.5);
  layer(g,x,y,entrance,0,()=>{
   layer(g,0,16,.82*(1-open),0,()=>{
    g.scale(1.16,.91);shine(g,0,0,262,win?'#ffe28994':'#9bcfff99')
   });
   layer(g,0,d*.415,.67*(1-gather),0,()=>{
    g.scale(1,.115);
    g.fillStyle=stops(g.createRadialGradient(0,0,0,0,0,203),['#051c42be','#0723557c','#07163900']);
    g.fillRect(-204,-204,408,408);
   });
   g.save();
   if(gather>.87){
    g.beginPath();g.roundRect(83-x,128+dy-y,1434,546,28);g.clip()
   }
   g.shadowColor='#0115335c';g.shadowBlur=14;g.shadowOffsetY=9;
   g.drawImage(frames[k],-d*.5,-d*.5,d,d);g.restore();
  });
  if(win)layer(g,cx,cy,1,0,()=>{g.scale(.45,.45);fireworks(g,t-hit,0,0)});
  else layer(g,cx,cy,range(t,hit,hit+120,hit+170,hit+594)*.66,0,()=>{
   shine(g,0,0,60,'#f9e9a199');star(g,0,0,9)
  });
  layer(g,800,focus,(1-open)*.94,0,()=>{
   g.scale(.62,.64);g.translate(-800,-450);motes(g,t-hit+65,win)
  });
  if(word>0){
   const z=.292+((longSide?.11:win?.188:.162)+(win?.08:-.045)*(1-show))*(1-gather);
   const tx=1063-(home?68:longSide?65:leftShift)*(1-gather);
   const ty=203+dy*gather+(focus-203)*(1-gather)+25*(1-show);
   layer(g,tx,ty,ease(part(word,0,.7)),0,()=>{
    g.scale(z,z);
    g.shadowColor=win?'#54270299':'#061d4199';g.shadowBlur=12;g.shadowOffsetY=6;
    g.drawImage(s,-390,-191);g.shadowColor='transparent';
    for(const side of [-1,1]){
     layer(g,0,204,(1-gather)*show,0,()=>{
      g.scale(side,1);const tone=win?'#ffd576':'#b4daff';
      g.fillStyle=stops(g.createLinearGradient(24,0,262,0),[tone,tone+'00']);g.fillRect(24,0,250,4);
      g.rotate(pi/4);g.fillStyle=tone;g.fillRect(-9,-9,18,18)
     })
    }
    if(win){const u=Math.sin(pi*part(t,850,1550));star(g,214,128,29*u);star(g,-210,-120,24*u)}
   })
  }
 }
 return {start,draw}
})();
