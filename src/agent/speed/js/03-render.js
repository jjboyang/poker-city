const $=id=>document.getElementById(id), board=$('game'),scene=$('scene'),fx=$('fx'),modal=$('modal');
const goal=lessons[0].stars[1];
let game,phase='hall',pauseFrom='',seed,scale,vertical,W,grab,raf,last=0,round=0,modeSound=true,audio,awardAt=0;
const tiles=new Map(),slots=[0,0],timers=new Map();
let examSize=/*EXAM_SIZE*/null;
addEventListener('message',e=>{
 if(e.source!==parent||e.data?.channel!=='speed-size')return;
 const {w,h}=e.data;
 if(w>0&&h>0&&Number.isFinite(w)&&Number.isFinite(h)){examSize={w,h};fit()}
});
function fit(){
 const innerWidth=examSize?.w||window.innerWidth,innerHeight=examSize?.h||window.innerHeight;
 board.style.left=innerWidth/2+'px';board.style.top=innerHeight/2+'px';
 vertical=innerHeight>innerWidth;
 const w=vertical?innerHeight:innerWidth,h=vertical?innerWidth:innerHeight;
 W=Math.round(Math.min(1650,Math.max(1344,756*w/h)));scale=Math.min(w/W,h/756);
 board.style.width=W+'px';board.style.setProperty('--extra',(W-1344)+'px');
 board.style.transform='translate(-50%,-50%) '+(vertical?'rotate(90deg) ':'')+'scale('+scale+')';
 if(grab)cancelGrab();
 if(game&&$('belt'))draw();
}
function pos(el){
 const b=el.getBoundingClientRect(),p=board.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
 return vertical?[(y-p.top)/scale,(p.right-x)/scale]:[(x-p.left)/scale,(y-p.top)/scale]
}
addEventListener('resize',fit);fit();
const icon=k=>'<svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({
 up:'<path d="M16 28V4M5 15 16 4l11 11" stroke-width="5"/>',
 clock:'<path d="M13 3h6m-3 0v4m9 3 2-2"/><circle cx="16" cy="19" r="11"/><path d="M16 12v7l4 2"/>',
 pause:'<path d="M10 6v20M22 6v20" stroke-width="6"/>',
 volume:'<path d="M3 12h6l7-6v20l-7-6H3z" fill="currentColor"/><path d="M21 11q5 5 0 10M25 6q10 10 0 20"/>',
 mute:'<path d="M3 12h6l7-6v20l-7-6H3z" fill="currentColor"/><path d="m22 12 7 8m0-8-7 8"/>'
})[k]+'</svg>';
function btn(action,text,cl='cta',aria=''){return '<button data-fn="'+action+'" class="'+cl+'" '+(aria?'aria-label="'+aria+'"':'')+'>'+text+'</button>'}
function face(card){return raidPrinter.examFace(card,'card',true)}
const ball='<span class="orb"><i>♠</i><em>✦</em></span>';
function nav(hall){
 return '<div class="nav cultivation"><div class="title">'+(hall?'棋牌学院':btn('leave','<i></i>','navBack','返回考官页')+(/*PREVIEW*/false?'考试试玩':'晋升考试'))+btn('help','i','navInfo','规则说明')+'<span class="sub">'+(hall?'见习牌手考核':'考生 · 小蓝')+'</span></div><div class="row">'+btn('sound',icon(modeSound?'volume':'mute'),'ctrl',modeSound?'关闭音效':'开启音效')+(hall?'':btn('pause',icon('pause')+'暂停','ctrl'))+'</div></div>'
}
function rules(){return '<div class="rules"><div class="rule"><i class="ico">?</i><b>看牌型</b>许宁出两手牌，各缺一张。</div><div class="rule"><i class="ico">'+icon('up')+'</i><b>上划补牌</b>找到缺牌交给小蓝，杂牌让它滑走。</div><div class="rule"><i class="ico">♠</i><b>万能球</b>凑成 3 手，点万能球补牌得双倍分。</div></div>'}
function later(name,ms,f){
 clearTimeout(timers.get(name));
 const key=round;
 timers.set(name,setTimeout(()=>{timers.delete(name);if(key===round)f()},ms))
}
function clean(){
 cancelAnimationFrame(raf);round++;grab=null;fx.replaceChildren();tiles.clear();slots.fill(0);
 timers.forEach(clearTimeout);timers.clear();modal.hidden=true;modal.innerHTML='';pauseFrom='';awardAt=0
}
function hall(){clean();game=null;phase='hall';parent.postMessage({channel:'blue-speed',type:'exit'},'*')}
function layout(){
 return '<div class="matchDesk endDesk" id="desk"><div class="felt"><span>♠</span></div>'+nav(false)+'<div class="endSeal"><i>♠</i> 牌型速识 <i>♠</i></div>'+
 '<div id="notice" aria-live="polite"></div><div class="hud"><div class="timer seal">'+icon('clock')+'<b id="time">30</b><span id="penalty" role="status"></span></div>'+
 '<div class="score" id="score"><b id="points">0</b><div class="track"><i id="fill"></i></div><span id="target">达标 '+goal+'</span></div></div>'+
 '<div class="actor"><div id="robot" class="robot"></div><div class="name">小蓝<i>考生</i></div></div>'+
 '<div class="actor npc" id="xu"><div class="portrait"></div><div class="poseDeal"></div><span id="palm"></span><div id="prompt"></div><div class="name">许宁<i>考官</i></div></div>'+
 '<div class="hands"><div class="slot" id="s0"></div><div class="slot" id="s1"></div><div id="deals"></div></div>'+
 '<div class="centerline"><div class="chain"><span>连击 <b id="combo">0</b></span>'+
 '<button class="power" id="power" data-fn="power" aria-label="万能球"><span id="pips">'+('<i class="pip"></i>'.repeat(3))+'</span><span class="orb" id="gem"><i>♠</i><em>✦</em></span><span id="chargeTxt">万能球</span><b>×2</b></button></div></div>'+
 '<div class="rail" id="belt"></div><div class="strip"><div class="total" id="hits"></div><b>'+icon('up')+'上划或点按补牌</b><div class="hint" id="tail"></div></div><div class="vignette"></div></div>'
}
function pose(k){
 const n=$('robot');if(!n)return;
 const [x,y,a]=({hold:[139,108,-6],sort:[143,114,6],play:[148,106,-6]})[k];
 n.style.setProperty('--a','var(--'+k+')');
 n.innerHTML='<svg viewBox="0 0 320 320"><g transform="translate('+x+' '+y+') rotate('+a+')" style="filter:drop-shadow(0 0 4px cyan)" fill="#94ffff">'+(k==='play'?'<path d="M-18 1q5-11 11 0M4 1q5-11 11 0" fill="none" stroke="#aeffff" stroke-width="4" stroke-linecap="round"/>':'<ellipse cx="-12" cy="-2" rx="3.5" ry="7"/><ellipse cx="10" cy="-2" rx="3.5" ry="7"/>')+'</g></svg>';
 n.classList.toggle('shot',k==='play')
}
function hand(i,h=game.hands[i],filled=false){
 const box=$('s'+i),over=h.cards.length===6?26:h.cards.length===5?12:2;
 box.classList.toggle('lit',filled);box.style.setProperty('--overlap',over+'px');
 box.innerHTML='<h3>'+h.kind+'<small>+'+h.base+'</small></h3><div class="lineup">'+h.cards.map((c,j)=>{
  const element=!filled&&h.hole===j?'<span class="hole">?</span>':face(c);
  const from=(h.cards.length-1)/2-j;
  const vars='--fan:'+(from*(75-over))+'px;--turn:'+(-from*6)+'deg;--delay:'+(j*12)+'ms;';
  return element.includes('style="')?element.replace('style="','style="'+vars):element.replace('<span ','<span style="'+vars+'" ')
 }).join('')+'</div>'
}
function warm(){
 if(!modeSound)return;
 try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
function beep(f=660,d=.11,end=f*1.4){
 if(!modeSound||!audio||audio.state!=='running')return;
 const t=audio.currentTime,o=audio.createOscillator(),v=audio.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.09,t+.009);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(audio.destination);o.start(t);o.stop(t+d+.01)
}
function start(s){
 clean();seed=s??Math.floor(Math.random()*4294967296);phase='ready';
 game=new CourseGame(courseRandom(seed));scene.innerHTML=layout();pose('hold');hand(0);hand(1);
 penalties=0;prevSecond=30;prevCombo=0;game.hit=hit;game.feedback=feedback;
 game.pending=t=>game.hands.some((h,i)=>slots[i]&&h.need===rank(t.card));
 draw();hud();bind();$('tail').textContent='首次补牌后计时';
 intro()
}
let prevSecond,prevCombo,penalties=0;
function hud(){
 
 const g=game,n=Math.ceil(g.time);
 $('time').textContent=n+'s';$('time').parentNode.classList.toggle('danger',n<=5&&n>0);
 $('desk').classList.toggle('urgent',n<=5&&n>0);
 if(prevSecond!==n&&n<=5&&n>0){
  $('time').animate([{transform:'scale(1.3)'},{transform:'scale(1)'}],{duration:300});
  beep(n<=3?855:625,.085,450);
 }
 prevSecond=n;
 $('points').textContent=g.score;$('fill').style.width=Math.min(100,g.score/goal*100)+'%';
 $('combo').textContent=g.streak;
 if(g.streak!==prevCombo&&g.streak>0)$('combo').animate([{scale:1.6,color:'#fff'},{scale:1}],{duration:270});
 prevCombo=g.streak;
 const full=g.charge===3;
 $('power').classList.toggle('full',full);
 $('power').setAttribute('aria-label',full?'使用万能球，本手得分翻倍':'万能球，已充能 '+g.charge+' / 3');
 $('chargeTxt').textContent=full?'点击使用':'万能球';
 [...$('pips').children].forEach((e,i)=>e.classList.toggle('on',i<g.charge));
 $('hits').textContent='已凑成 '+g.hits+' 手';
 if(g.score>=goal&&!awardAt){
   awardAt=g.score;$('score').classList.add('passed');$('target').textContent='已达标 ✓';banner('已达标，继续冲分！','#97ffca');
   $('score').animate([{filter:'brightness(1.8)'},{filter:'none'}],{duration:520})
 }
}

function draw(){
 for(const [id,n]of tiles)if(!game.belt.some(t=>t.id===id)){
  if(grab?.id===id)cancelGrab();n.remove();tiles.delete(id)
 }
 for(const t of game.belt){
  let n=tiles.get(t.id);
  if(!n){
   n=document.createElement('button');n.className='tile';n.dataset.id=t.id;tiles.set(t.id,n);$('belt').append(n)
  }
  if(!n.rendered){
   n.rendered=true;n.innerHTML=face(t.card);
   n.setAttribute('aria-label',suit(t.card)+cardName(t.card))
  }
  const glow=phase==='ready'&&rank(t.card)===8;
  if(glow&&!n.classList.contains('guideGlow')){n.classList.add('guideGlow');n.insertAdjacentHTML('beforeend',icon('up'))}
  if(!glow&&n.classList.contains('guideGlow')){n.classList.remove('guideGlow');n.querySelector(':scope > svg')?.remove()}
  if(grab?.id!==t.id)n.style.transform='translate3d('+(t.x/990*W-61.5)+'px,0,0)'
 }
}
function frame(now){
 if(phase!=='play')return;
 let dt=Math.max(0,(now-last)/1000);last=now;
 const sec=Math.ceil(game.time),old=game.streak;
 game.tick(dt);draw();if(sec!==Math.ceil(game.time)||old!==game.streak)hud();
 if(game.done)return finish();
 raf=requestAnimationFrame(frame)
}

function animate(node,frames,dur,easing='ease-out'){
 fx.append(node);const a=node.animate(frames,{duration:dur,easing,fill:'forwards'});a.onfinish=()=>node.remove()
}
function sparks(x,y,n=10){
 for(let j=0;j<n;j++){
  const dot=document.createElement('i');dot.className='star';dot.textContent='✦';
  dot.style.cssText='left:'+(x-13)+'px;top:'+(y-16)+'px';
  const a=2*Math.PI*j/n,d=55+Math.random()*59;
  animate(dot,[{transform:'scale(.4)'},{opacity:1,offset:.3},{transform:'translate('+Math.cos(a)*d+'px,'+Math.sin(a)*d+'px) rotate(100deg) scale(.4)',opacity:0}],490)
 }
}
function fly(t,x,y,u,v,action){
 const el=document.createElement('div');el.className='tile';el.innerHTML=t.wild?ball:face(t.card);el.style.cssText='left:'+(x-61.5)+'px;top:'+(y-89)+'px;display:grid;place-items:center';
 const dx=u-x,dy=v-y;
 animate(el,[{transform:t.wild?'scale(.39)':'scale(1)'},{transform:'translate('+dx+'px,'+dy+'px) scale('+(action==='hit'?'.61':'.65')+') rotate('+(action==='hit'?0:25)+'deg)',opacity:action==='hit'?1:0}],action==='hit'?175:245,'cubic-bezier(.25,.65,.3,1)')
}
function hit(record){
 const {index:i,value,mult,hand:h}=record,box=$('s'+i);
 clearDeal(i);const now=performance.now()||1;
 if(slots[i]){for(const k of ["fill","release"])clearTimeout(timers.get(k+i));hand(i,h)}
 const [u,v]=pos(box.querySelector('.hole')),[a,b]=pos(box);
 const {t,x,y}=source;fly(t,x,y,u,v,'hit');
 slots[i]=now;pose('sort');beep(495,.13,740);
 later('restore',710,()=>pose('hold'));
 later('shoot',200,()=>pose('play'));
 later('fill'+i,175,()=>{
  hand(i,h,true);sparks(u,v);
  if(game.time>.55&&phase==='play')deal(i);
  const label=document.createElement('b');label.className='popval';label.style.cssText='left:'+a+'px;top:'+(b-12)+'px';label.textContent=(mult>1?'双倍 ':'')+'+'+value;
  animate(label,[{transform:'translate(-50%,0) scale(.6)'},{transform:'translate(-50%,-32px) scale(1.16)',offset:.27},{transform:'translate(-50%,-93px)',opacity:0}],730);
  beep(mult>1?1050:825,.16,1400)
 });
 later('release'+i,445,()=>{
  const copy=box.querySelector('.lineup').cloneNode(true);copy.style.cssText='position:absolute;left:'+a+'px;top:'+(b+7)+'px;--overlap:22px;animation:none';
  const [tx,ty]=pos($('points'));
  animate(copy,[{transform:'translate(-50%,-50%) scale(.96)'},{transform:'translate(calc(-50% + '+(tx-a)+'px),calc(-50% + '+(ty-b)+'px)) scale(.12)',opacity:.25}],295,'ease-in');
  slots[i]=0;hand(i);reveal(i)
 });
 later('blink',660,()=>{const [x,y]=pos($('points'));sparks(x,y,6);$('points').animate([{scale:1.2},{scale:1}],{duration:190})});
 if(mult>1){box.classList.add('super');later('super'+i,465,()=>box.classList.remove('super'))}
 else if(game.charge<3){
   const [tx,ty]=pos($('gem'));
   const mote=document.createElement('i');mote.className='mote';mote.style.cssText='left:'+(a-8)+'px;top:'+(b-8)+'px';
   animate(mote,[{opacity:0},{opacity:1,offset:.32},{transform:'translate('+((tx-a)*.45)+'px,-72px)',offset:.58},{transform:'translate('+(tx-a)+'px,'+(ty-b)+'px) scale(.5)'}],510)
 }
}
function banner(str,color='#fff0b6'){
 if(penalties)return;const node=$('notice');node.style.color=color;node.textContent=str;
 node.getAnimations().forEach(a=>a.cancel());
 node.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none',offset:.13},{opacity:1,transform:'translateY(-3px)',offset:.63},{opacity:0,transform:'translateY(-17px)'}],{duration:960,easing:'linear',fill:'forwards'});
 later('notice',965,()=>node.textContent='')
}
const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
