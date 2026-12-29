function arcFrames(p0,p1,p2,p3,style){
 return Array.from({length:27},(_,i)=>{
   const t=i/26,k=1-t;
   const [x,y]=p0.map((p,j)=>p*k*k*k+3*p1[j]*t*k*k+3*p2[j]*t*t*k+p3[j]*t*t*t);
   const [more,opacity]=style(t);
   return {transform:'translate3d('+x+'px,'+y+'px,0) '+more,opacity}
 })
}
function flyEnergy(parent,from,to,delay=0,size=1){
 const layer=bit(parent,'lvFlight'),[x,y]=from,[tx,ty]=to;
 const path=style=>arcFrames(from,[Math.max(x+80,tx+157),y-115],[tx+102,ty-84],to,style);
 const gem=bit(layer,'lvXp',xpMark());
 motion(gem,path(t=>['rotate('+(-18*Math.sin(t*6.28))+'deg) scale('+(size+(1-size)*t+.05*Math.sin(t*Math.PI)-.88*t*t*t)+')',Math.min(1,(1-t)*10)]),494,delay);
 for(let j=1;j<=7;j++)motion(bit(layer,'lvSeed'),path(t=>['scale('+(1-j*.091)+')',Math.sin(t*Math.PI)]),494,delay+11*j);
 setTimeout(()=>layer.remove(),delay+600)
}
function taskGold(city,from,r){
 const wallet=city.querySelector('#balanceH'),target=stagePoint(wallet.parentElement.querySelector('img'));
 const layer=bit(city,'lvFlight'),[x,y]=from,[tx,ty]=target;
 const end=career.gold,start=performance.now()+375;
 function roll(t){
  if(!wallet.isConnected)return;
  const k=Math.max(0,Math.min(1,(t-start)/190));
  wallet.textContent=fmt(end-r.gold+Math.round(k*r.gold));
  if(k<1)requestAnimationFrame(roll)
 }
 roll(performance.now());
 for(let i=0;i<5;i++){
  const coin=bit(layer,'lvCoin',icon('coin'));
  motion(coin,arcFrames(from,[x+10*i,y-128-22*i],[tx-100,ty+60+12*i],target,t=>['rotate('+(360*t)+'deg) scale('+(1-.52*t)+')',Math.min(1,10*(1-t))]),420,28*i)
 }
 const delta=bit(layer,'lvDelta','+'+fmt(r.gold));
 delta.style.left=target[0]+49+'px';delta.style.top=target[1]+20+'px';
 motion(delta,[{opacity:0,transform:'translateY(-14px)'},{opacity:1,offset:.2},{opacity:1,offset:.73},{opacity:0,transform:'translateY(9px)'}],1050,420);
 motion(wallet.parentElement,[{scale:1},{scale:1.1,offset:.32},{scale:1}],340,410);
 setTimeout(()=>layer.remove(),1550)
}
function levelCrest(){
 const wing='<path d="M-31 -13Q-84 -6 -147 -47L-141 -22Q-137 -5 -117 0L-124 1Q-113 25 -90 25L-96 30Q-66 50 -35 34Z" fill="url(#lvGold)" stroke="#85401e" stroke-width="4" stroke-linejoin="round"/><path d="M-47 9Q-103 5 -133 -23Q-126 -4 -47 16M-50 22Q-82 24 -110 9Q-92 29 -50 28" fill="#b46922"/><path d="M-60 -4Q-106 -13 -142 -39L-135 -23Q-109 -8 -60 -4" fill="#fffbd2"/>';
 return `<svg class="lvWings" viewBox="-160 -80 320 160" aria-hidden="true"><defs>
 <linearGradient id="lvGold" x2="0" y2="1"><stop stop-color="#fffde1"/><stop stop-color="#ffe797" offset=".26"/><stop stop-color="#ffb833" offset=".54"/><stop stop-color="#ffed92" offset=".73"/><stop stop-color="#e58120" offset="1"/></linearGradient>
 <linearGradient id="lvJewel" x2=".2" y2="1"><stop stop-color="#68f7ff"/><stop offset=".48" stop-color="#207fd9"/><stop offset=".49" stop-color="#1551a3"/><stop offset="1" stop-color="#153477"/></linearGradient></defs>
 <g>${wing}</g><g transform="scale(-1 1)">${wing}</g>
 <path fill="url(#lvGold)" stroke="#874414" stroke-linejoin="round" stroke-width="4" d="M0 -69L56 -39L51 15Q47 45 0 70Q-47 45 -51 15L-56 -39Z"/>
 <path fill="url(#lvJewel)" stroke="#fff6bd" stroke-width="3" d="M0 -55L44 -31L40 13Q37 37 0 56Q-37 37 -40 13L-44 -31Z"/>
 <path d="M0 -34C-6 -23 -32 -11 -30 6C-29 21 -12 23 -5 14Q-6 26 -14 30H14Q6 26 5 14C12 23 29 21 30 6C32 -11 6 -23 0 -34Z" fill="url(#lvGold)" stroke="#774013" stroke-width="2"/></svg>`
}
function levelTicket(r){
 const capText=full()?(master()?'已满级':'可晋升'):'';
 return '<div class="lvMedal">'+levelCrest()+'</div><div class="lvRibbon">'+(r.step>1?'小蓝连升 '+r.step+' 级':'小蓝升级')+'</div>'+
 '<div class="lvNew"><span>Lv.</span><b>'+r.lv+'</b>'+(capText?'<em>'+capText+'</em>':'')+'</div>'+detailsB(r)
}
function lobbyGainB(r,origin){
 const scene=$('scene'),city=scene.querySelector('.homeCity'),pal=city?.querySelector('.hPal');
 if(!pal)return;
 const quiet=lowFX()||!pal.animate;
 if(origin&&!quiet)taskGold(city,origin[1],r);
 if(!r.step)return;
 const delay=quiet?0:origin?486:0;
 const model=pal.querySelector('.hModel i'),dest=pal.querySelector('.hitXP');
 if(origin&&!quiet)flyEnergy(city,origin[0],stagePoint(dest));
 const ticket=document.createElement('div');ticket.className='lvTicket';ticket.setAttribute('role','status');
 ticket.innerHTML=levelTicket(r);
 const wrap=bit(pal,'lvStage');wrap.removeAttribute('aria-hidden');
 wrap.appendChild(ticket);
 let poseAnimation,field;
 const cleanup=()=>{
  wrap.remove();poseAnimation?.cancel();field?.remove();
 };
 if(quiet){setTimeout(cleanup,2450);return}
 // Orchestrate at the point the XP reaches the cards. No mutation of the receipt.
 const phase=(node,frames,ms,at,ease)=>motion(node,frames,ms,delay+at,ease);
 const cue=(at,fn)=>setTimeout(()=>{
   if(!wrap.isConnected)return;
   if(dialog||document.hidden||lowFX()){cleanup();return}
   fn()
 },delay+at);
 const x=565,y=208;
 field=bit(city,'lvFocusLayer');
 motion(field,[{opacity:0},{opacity:1,offset:.19},{opacity:1,offset:.82},{opacity:0}],delay+2910).onfinish=()=>field.remove();
 const seal=bit(wrap,'lvCircle'),aura=bit(wrap,'lvAura'),flash=bit(wrap,'lvFlash');
 phase(flash,[{opacity:0,scale:.18},{opacity:1,scale:.82,offset:.23},{opacity:0,scale:1.45}],400,0);
 phase(seal,[{opacity:0,scale:.33},{opacity:1,scale:1,offset:.25},{opacity:.75,scale:1.08,offset:.61},{opacity:0,scale:1.21}],1400,40);
 phase(aura,[{opacity:0},{opacity:1,offset:.25},{opacity:.85,offset:.65},{opacity:0}],1520,0);
 // The second pose is aligned to the boots of the first, with a separate free-flying card.
 const pose=bit(wrap,'lvPose');
 poseAnimation=phase(model,[{transform:'translateY(0)'},{transform:'translateY(4px) rotate(3deg) scale(1.025,.951)',offset:.14},{opacity:1,offset:.177},{opacity:0,offset:.2},{opacity:0,offset:.79},{opacity:1,offset:.84},{transform:'rotate(-1deg)',offset:.88},{transform:'none'}],1220,0);
 phase(pose,[{opacity:0,transform:'rotate(3deg) scale(.96)'},{opacity:1,transform:'rotate(-2deg)',offset:.066},{opacity:1,transform:'rotate(.6deg)',offset:.35},{opacity:1,transform:'rotate(0deg)',offset:.86},{opacity:0,transform:'rotate(1deg)',offset:1}],806,213);
 const face=bit(wrap,'lvTrick','<div>♠</div>');
 const curve=style=>arcFrames([-4,182],[-235,-4],[317,-174],[x,y],style);
 phase(face,curve(t=>['perspective(450px) rotate('+(t*420-58)+'deg) rotateY('+(t*330)+'deg) scale('+(.56+Math.sin(t*Math.PI)*.38+t*.44)+')',Math.min(1,t*15,(1-t)*14)]),615,254);
 for(let j=0;j<11;j++)phase(bit(wrap,'lvTail'),curve(t=>['scale('+(1.3-j*.1)+')',.86*Math.sin(t*Math.PI)]),615,269+j*9);
 const sun=bit(wrap,'lvSun'),bloom=bit(wrap,'lvBloom');
 phase(sun,[{opacity:0,transform:'scale(.35) rotate(-12deg)'},{opacity:.87,transform:'scale(1) rotate(3deg)',offset:.22},{opacity:.44,offset:.68},{opacity:0,transform:'scale(1.17) rotate(22deg)'}],1620,763);
 phase(bloom,[{opacity:0,scale:.15},{opacity:1,scale:1,offset:.29},{opacity:0,scale:1.6}],465,732);
 for(let i=0;i<24;i++){
  const a=i*2.4,d=154+(i*79%145),star=bit(wrap,i%3?'lvTwinkle':'lvSuit',i%3?'':['♠','♦','♣','♥'][i/3%4]);
  const f=(k,s,opacity,offset)=>({opacity,offset,transform:'translate('+Math.cos(a)*d*k+'px,'+Math.sin(a)*d*.76*k+'px) rotate('+(i%2?1:-1)*k*40+'deg) scale('+s+')'});
  phase(star,[f(.27,0,0,0),f(.83,i%2?.76:1.12,1,.31),f(1,.62,.92,.56),f(1.08,.02,0,1)],710+i%5*126,790+(i%5)*46)
 }
 const reveal=(selector,t,from)=>phase(ticket.querySelector(selector),[{transform:from,opacity:0},{opacity:1,transform:'none'}],380,t,burstEase);
 reveal('.lvMedal',774,'scale(.16) rotate(-16deg)');
 reveal('.lvRibbon',845,'scaleX(.21)');
 reveal('.lvNew',934,'translateY(20px) scale(.36)');
 reveal('.boostB',1145,'translateY(-16px) scale(.86)');
 phase(ticket,[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-27px) scale(.93)'}],330,2680,'ease-in');
 cue(0,()=>rewardChime([837],.04));cue(850,()=>rewardChime([1175,1568],.092));
 cue(3030,cleanup)
}

