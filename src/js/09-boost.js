// 先记分，再逐次兑现到顶部。动效跟随游戏时钟，手动不限时也能飞完。
const boosts=[];
const boostPace={blast:1540,appear:150,hold:500,fly:350,pulse:360};
const flyAt=boostPace.blast+boostPace.appear+boostPace.hold;
function clearBoosts(){
 boosts.length=0;
 $('flight').querySelectorAll('.bombFx').forEach(el=>el.remove())
}
function boostTimeLeft(){
 return boosts.length?boosts.at(-1).arrival+boostPace.pulse+90:0
}
function queueBoost(label,before){
 const spring=label===p.spring;
 // 连炸时允许后一枚炸弹在上一枚数字起飞时进场，两个数字不会叠在桌心。
 const delay=Math.max(0,(boosts.at(-1)?.arrival??0)-(spring?0:boostPace.fly));
 const arrival=delay+(spring?450:flyAt+boostPace.fly);
 const item={label,before,arrival,spring};
 boosts.push(item);
 if(!spring)return launchBomb(item,delay);
 const tag=item.layer=document.createElement('div');
 tag.className='bombFx springFx';tag.innerHTML='<strong class="blastLabel gild">'+label+' ×2</strong>';
 $('flight').append(tag);
 motion(tag,[{opacity:0,scale:.5},{opacity:1,scale:1.1,offset:.32},{opacity:1,scale:1,offset:.78},{opacity:0,scale:.9}],690,delay,'ease-out','both').onfinish=()=>tag.remove()
}
function advanceBoosts(dt){
 for(const item of boosts){
  item.arrival-=dt;
  if(!item.spring&&item.arrival<=boostPace.fly){
   // 记牌器会推开底牌。追踪数字的实际中心，兼容旋转和桌面缩放。
   const rect=$('hud').querySelector('.kit b').getBoundingClientRect();
   const [x,y]=point({clientX:rect.x+rect.width/2,clientY:rect.y+rect.height/2});
   const u=1-Math.max(0,item.arrival/boostPace.fly)**1.45;
   item.token.style.transform='translate('+(x-800)*u+'px,'+(y-306)*u+'px) scale('+(1-.58*u)+')'
  }
 }
 if(boosts[0].arrival<=0){
  const done=boosts.shift();
  if(!done.spring)done.layer.remove();
  updateHUD()
 }
}
function pulseMultiplier(el){
 if(reduced)return;
 const flare=document.createElement('i');
 flare.className='factorFlash';el.append(flare);
 motion(flare,[{opacity:0,scale:'.3'},{opacity:1,scale:'1.1',offset:.25},{opacity:0,scale:'1.5'}],295,0,'ease-out').onfinish=()=>flare.remove();
 motion(el,[{scale:1},{scale:1.32,color:'#fff',textShadow:'0 0 12px #ffcb35',offset:.32},{scale:.96,offset:.76},{scale:1}],boostPace.pulse,0,'ease-out')
}
function launchBomb(item,delay){
 const layer=item.layer=document.createElement('div');
 layer.className='bombFx';
 layer.setAttribute('aria-hidden','true');
 layer.innerHTML='<div class="bombShell"><i></i></div><div class="flareCore"></div><div class="blastWave"></div>'+
  '<strong class="blastLabel gild">'+item.label+'</strong><div class="boostToken"><b class="gild">×2</b></div>';
 $('flight').append(layer);
 const token=item.token=layer.querySelector('.boostToken');
 const fx=(el,frames,ms,at,ease='ease-out')=>motion(el,frames,ms,at+delay,ease,'both');
 const {cx,cy}=tableZone(p.turn,p.lead.cards.length);
 const arc=(u,h,s,a)=>({transform:'translate('+((cx-800)*(1-u))+'px,'+((cy-306)*(1-u)-h)+'px) scale('+s+') rotate('+a+'deg)'});
 fx(layer.firstElementChild,[{...arc(0,0,.35,-84),opacity:0},{...arc(.12,43,.70,-49),opacity:1,offset:.14},
  {...arc(.56,90,1.13,-4),offset:.56},{...arc(1,0,.94,28),opacity:1,offset:.98},{...arc(1,0,1.2,30),opacity:0}],346,72,'linear');
 fx(layer.querySelector('.flareCore'),[{scale:.25,opacity:0},{scale:1,opacity:1,offset:.15},{scale:1.15,opacity:.68,offset:.48},{scale:1.4,opacity:0}],665,388);
 fx(layer.querySelector('.blastWave'),[{scale:.24,opacity:0},{scale:.44,opacity:1,offset:.1},{scale:1.25,opacity:0}],510,398);
 for(let i=0;i<32;i++){
  const puff=i<12,el=document.createElement('i'),angle=i*2.4;
  el.className=puff?'firePuff':'fireSpark';layer.prepend(el);
  const d=puff?68+(i*19)%65:140+(i*31)%148;
  const x=Math.sin(angle)*d,y=Math.cos(angle)*d*.74;
  const path=(u,s)=>({transform:'translate('+x*u+'px,'+(y*u-32*u*u)+'px) rotate('+-angle+'rad) scale('+s+')'});
  fx(el,[{...path(0,.25),opacity:0},{...path(.52,1),opacity:1,offset:.27},
   {...path(.8,puff?1.13:.8),opacity:.94,offset:.5},{...path(1,.28),opacity:0}],puff?555+i%4*78:475+i%7*68,392+i%5*14)
 }
 fx(layer.querySelector('.blastLabel'),[{opacity:0,scale:1.6},{opacity:1,scale:.93,offset:.19},
  {scale:1,offset:.29},{opacity:1,scale:1,translate:'-50% -50%',offset:.84},{opacity:0,translate:'-50% -74%',scale:.93}],1030,510,'linear');
 fx(token.firstElementChild,[{opacity:0,translate:'0 26px'},{opacity:1,translate:'0 0'}],boostPace.appear,boostPace.blast)
}
