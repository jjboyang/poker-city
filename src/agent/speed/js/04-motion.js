const flying=[null,null];
let lastIssue=null;
function clearDeal(i){
 for(const key of ['cast','land','reveal']){
  clearTimeout(timers.get(key+i));timers.delete(key+i)
 }
 flying[i]?.remove();flying[i]=null;
 const slot=$('s'+i);slot.classList.remove('covered');slot.classList.remove('spread')
}
function announce(line,ms){
 const bubble=$('prompt');
 bubble.textContent=line;
 bubble.getAnimations().forEach(a=>a.cancel());
 if(!reduced?.matches)bubble.animate([{opacity:0,transform:'translateY(7px) scale(.86)'},{opacity:1,transform:'translateY(-2px) scale(1.04)',offset:.72},{transform:'none'}],{duration:190});
 later('quiet',ms,()=>{bubble.textContent=''})
}
function toss(i,duration){
 if(reduced?.matches)return;
 const [x,y]=pos($('palm')),[cx,cy]=pos($('deals')),[a,b]=pos($('s'+i));
 const card=document.createElement('span');
 card.className='dealBack';card.innerHTML='<i>♠</i>';
 card.style.cssText='left:calc(50% + '+(x-cx-29)+'px);top:calc(50% + '+(y-cy-41)+'px)';
 $('deals').append(card);flying[i]=card;
 const displacement=a-x,dy=b+8-y;
 const state=(offset,dist,h,rot,tilt,k,opacity=1)=>({offset,opacity,transform:'translate('+dist+'px,'+h+'px) rotate('+rot+'deg) rotateY('+tilt+'deg) scale('+k+')'});
 const motion=card.animate([state(0,0,0,28,0,.54,.25),
   state(.17,displacement*.11,8,12,-12,.72),
   state(.58,displacement*.71,i?12:42,-10,-9,.86),
   state(.87,displacement*.99,dy+4,0,0,1.22),
   state(1,displacement,dy,0,88,1.29,0)],{duration,fill:'both',easing:'linear'});
 motion.onfinish=()=>{card.remove();if(flying[i]===card)flying[i]=null}
}
function deal(i,opening=false){
 const box=$('s'+i),name=game.hands[i].kind;
 const span=opening?(i===0?410:340):230;
 if(opening){
  if(i===0)announce('炸弹、顺子，选一手！',2050)
 }else{
  const now=performance.now(),pair=lastIssue&&lastIssue.i!==i&&now-lastIssue.at<480;
  const line=({顺子:'来一手顺子！',连对:'这次凑连对！',飞机:'试试飞机！',炸弹:'来个炸弹！'})[name];
  if(pair){
   const l=game.hands[0].kind,r=game.hands[1].kind;
   announce(l===r?'两手都是'+l+'！':l+'、'+r+'，选一手！',1370)
  }else announce(line||'请补齐这手牌！',1250);
  lastIssue={i,at:now}
 }
 $('xu').classList.add('played');
 later('restXu',span+110,()=>$('xu').classList.remove('played'));
 later('cast'+i,opening?95:45,()=>{
  toss(i,span);
  if(!modal.hidden)return;
  if(game.time>5)beep(345,.065,205)
 });
}
function reveal(i){
 const box=$('s'+i);
 box.classList.remove('covered');box.classList.add('spread');
 later('reveal'+i,325,()=>box.classList.remove('spread'))
}
function intro(){
 flying.fill(null);lastIssue=null;
 if(reduced?.matches){announce('炸弹、顺子，选一手！',2050);return}
 for(const i of [0,1])$('s'+i).classList.add('covered');
 const current=round;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(round!==current||phase!=='ready'){for(const i of [0,1])clearDeal(i);return}
  deal(0,true);later('land0',495,()=>reveal(0));
  later('intro',400,()=>deal(1,true));later('land1',835,()=>reveal(1))
 }))
}
function skipIntro(){
 clearTimeout(timers.get('intro'));
 for(let i=0;i<2;i++)clearDeal(i)
}
function feedback(kind,t){
 if(kind==='gold'){
  const el=$('gem');el.animate([{scale:.9},{scale:1.22,offset:.55},{scale:1}],{duration:470});
  const [a,b]=pos($('gem'));sparks(a,b,8);beep(800,.26,1900);return
 }
 const bad=kind==='junk';
 if(!bad&&!penalties)banner('漏了 '+cardName(t.card),'#fff6e0');
 if(bad){
  const watch=$('time').parentNode,badge=$('penalty');
  $('notice').textContent='';
  watch.classList.add('hurt');
  penalties++;
  badge.textContent='−'+penalties+' 秒';
  badge.getAnimations().forEach(a=>a.cancel());
  badge.animate([{opacity:0,transform:'translate(24px,4px) scale(.65)'},{opacity:1,transform:'translate(-4px,-2px) scale(1.17)',offset:.15},{opacity:1,transform:'none',offset:.31},{opacity:1,transform:'none',offset:.77},{opacity:0,transform:'translateY(-12px)'}],{duration:915,fill:'forwards'});
  watch.animate([{translate:'0'},{translate:'-6px'},{translate:'6px'},{translate:'-3px'},{translate:'0'}],{duration:235});
  $('time').animate([{transform:'translateY(-6px) scale(1.25)'},{transform:'translateY(3px) scale(.93)'},{transform:'none'}],{duration:290});
  later('clock',460,()=>watch.classList.remove('hurt'));
  later('penalty',920,()=>{badge.textContent='';penalties=0});
  beep(250,.18,106)
 }
}
function usePower(){
 if(!game||!['ready','play'].includes(phase)||grab||game.done)return;
 if(game.charge<3){banner('再凑 '+(3-game.charge)+' 手点亮万能球');return}
 const [x,y]=pos($('gem'));source={t:{wild:true},x,y};
 game.useOrb();hud()
}
