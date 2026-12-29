// 同一套识别图案供头像和单局结算使用。
const ornaments=`<svg aria-hidden="true" width="0" height="0" style="position:absolute;pointer-events:none">
 <defs>
 <linearGradient id="goldEdge" x2=".3" y2="1"><stop stop-color="#fff9b8"/><stop offset=".24" stop-color="#ffdb56"/><stop offset=".58" stop-color="#fe9218"/><stop offset=".84" stop-color="#ffd055"/><stop offset="1" stop-color="#ffad16"/></linearGradient>
 <linearGradient id="robe" x1=".15" x2=".83" y2=".45"><stop stop-color="#ff9360"/><stop offset=".32" stop-color="#ff4233"/><stop offset=".78" stop-color="#c81620"/><stop offset="1" stop-color="#7b1320"/></linearGradient>
 <linearGradient id="velvet" x2=".95" y2=".25"><stop stop-color="#2e1328"/><stop offset=".28" stop-color="#615075"/><stop offset=".6" stop-color="#292043"/><stop offset="1" stop-color="#140e24"/></linearGradient>
 <radialGradient id="jade" cx=".3" cy=".22" r=".76"><stop stop-color="#e0ffff"/><stop offset=".33" stop-color="#35ffcd"/><stop offset="1" stop-color="#119478"/></radialGradient>
 <linearGradient id="straw" x1=".12" x2=".8" y2=".7"><stop stop-color="#fff9be"/><stop offset=".33" stop-color="#ffe377"/><stop offset=".75" stop-color="#efa137"/><stop offset="1" stop-color="#ae5619"/></linearGradient>
 </defs></svg>`;
document.body.insertAdjacentHTML('afterbegin',ornaments);
function dressed(id,boss){
 return '<i aria-hidden="true" class="costume look'+id+(boss?' lordLook':' fieldLook')+'"></i>'
}
// 先显示原头像，再让光线从衣领扫到帽顶。角色动画与发牌共用暂停和倍速。
function changeLook(el,delay=0){
 if(reduced)return;
 const boss=el.classList.contains('land'),old=el.querySelector('.photo .portrait'),dress=el.querySelector('.outfit');
 if(!old||!dress)return;
 const duration=boss?800:540;
 const line=document.createElement('span');
 line.className='wardrobeLight';dress.appendChild(line);
 motion(el.querySelector('.box'),[{scale:1},{scale:boss?1.075:1.035,offset:.31},{scale:.99,offset:.8},{scale:1}],duration,delay,'ease-in-out');
 // 光带、衣服和原头像按相同进度衔接，避免光线扫过时短暂露出空白。
 const height=dress.offsetHeight;
 const seam=old.parentElement.offsetTop+old.parentElement.parentElement.clientTop+old.offsetTop-dress.offsetTop;
 const sy=Math.abs(new DOMMatrixReadOnly(getComputedStyle(old).transform).d)||1;
 const start=.12,end=.61;
 const at=(frac)=>start+(end-start)*frac;
 const cut=progress=>'inset(0 0 calc(100% - '+((height*(1-progress)-seam+4)/sy)+'px) 0)';
 motion(old,[{opacity:1,clipPath:cut(0)},{opacity:1,clipPath:cut(0),offset:start},{opacity:1,clipPath:cut(.56),offset:at(.56)},{opacity:0,clipPath:cut(.81),offset:at(.81)},{opacity:0,clipPath:cut(.81)}],duration,delay,'linear');
 motion(dress.querySelector('.costume'),[
   {clipPath:'inset(100% 0 0 0)',opacity:0,translate:'0 0'},
   {clipPath:'inset(100% 0 0 0)',opacity:1,translate:'0 0',offset:start},
   {clipPath:'inset(0% 0 0 0)',opacity:1,translate:'0 0',offset:end},
   {clipPath:'inset(0% 0 0 0)',opacity:1,translate:'0 2px',offset:.78},
   {clipPath:'inset(0% 0 0 0)',opacity:1,translate:'0 0'}
 ],duration,delay,'linear');
 motion(line,[{opacity:0,translate:'0 '+(height-2)+'px'},{opacity:0,translate:'0 '+(height-2)+'px',offset:start},
   {opacity:1,translate:'0 '+(height*.84-2)+'px',offset:at(.16)},{opacity:.96,translate:'0 '+(height*.28-2)+'px',offset:at(.72)},
   {opacity:.52,translate:'0 -2px',offset:end},{opacity:0,translate:'0 -14px',offset:.73},{opacity:0,translate:'0 -14px'}],
 duration,delay,'linear').onfinish=()=>line.remove();
 if(boss){
  pulseAt(+el.id.slice(1),delay+260);
  for(let j=0;j<5;j++){
   const star=document.createElement('i');star.className='twinkle';dress.appendChild(star);
   star.style.cssText='left:'+[-2,97,11,87,56][j]+'%;top:'+ [44,33,9,65,0][j]+'%';
   motion(star,[{opacity:0,scale:0,rotate:'-40deg'},{opacity:1,scale:1,offset:.36},{opacity:0,scale:.3,rotate:'40deg',translate:'0 -16px'}],340,delay+214+58*j).onfinish=()=>star.remove()
  }
 }
}
// 四人阶段锚点固定。三人阶段由本地手牌的逻辑席位决定左右两家。
const seated=()=>!!p&&!inOrder();
function seatOf(id){
 if(!seated())return ['home','top','left','right'][id];
 const home=ids.indexOf(watch()?1:0),k=ids.indexOf(id);
 return k<0?'out':['home','right','left'][(k-home+3)%3]
}
const anchors={home:posCache[0],top:posCache[1],left:posCache[2],right:posCache[3]};
function portraitCenter(id){return (anchors[seatOf(id)]||posCache[id]).slice(0,2)}
// 桌面牌位以 1600 × 900 为基准。左右两家从牌数旁往内铺，本方牌底距手牌 34。
function tableZone(k,count){
 const place=seatOf(ids[k]),home=place==='home';
 // 三个座位共用牌面。两侧留出一个张数框的间距，长牌型只收紧牌距。
 const cw=110,ch=150,edge=280,room=1600-edge*2-28;
 // 对面空着或只出了短牌时，长牌组可向桌心延伸。保留对面的倒计时和「不出」位置。
 const other=p.plays.find((_,i)=>i!==k&&seatOf(ids[i])!=='home');
 const reserve=Math.max(130,Math.min(room/2,cw+((other?.cards?.length||1)-1)*59));
 const available=home?1232:room-reserve;
 const step=count<=1?cw:Math.min(59,Math.floor((available-cw)/(count-1)));
 const w=count?cw+(count-1)*step:116,h=count?ch:54;
 const cx=home?800:place==='left'?edge+w/2:1600-edge-w/2;
 return {place,cx,cy:home?512:269,w,h,step,cw,ch}
}

function textMini(c){
 return c.value>=52?'<span class="tiny isJ '+(red(c)?'heart':'')+'">'+c.rank+'<br>王</span>':mini(c,true)
}
function updateHUD(){
 const kitReady=p&&!showingKit(), playTools=seated()&&phase!=='enter';
 const control=watch()&&watchingBlue()&&!p.winner?btn('feedback',icon('record',26)+'配合记录','topKey goAuto'):'';
 const displayFactor=num(boosts[0]?.before??mult)+'倍';
 const showFactor=kitReady||['confirm','flip','collect'].includes(phase);
 const now=new Date().toTimeString().slice(0,5);
 const hud=$('hud'),old=hud.querySelector('.kit b')?.textContent;
 const html=btn('menu',icon('menu',50),'topKey plateMenu',false,'aria-label="菜单"')+recordKey()+
 (showFactor?'<div class="kit" aria-label="底牌与倍数">'+(kitReady?bottom.map(miniBottom).join(''):'')+'<b>'+displayFactor+'</b></div>':'')+
 (playTools&&control?control:'<div class="time">'+now+'</div>');
 if(hud._html!==html){
  const previous=hud.querySelector('.kit'),oldStrip=hud.querySelector('.countStrip:not(.closing)');
  const previousX=previous?.offsetLeft;
  hud.innerHTML=html;hud._html=html;
  const panel=hud.querySelector('.countStrip'),kit=hud.querySelector('.kit');
  if(kit){
   // 基于实际牌组和倍数宽度求交集，只有遮挡时才移动。
   const mid=hud.clientWidth/2;
   const intrude=panel?Math.max(0,panel.offsetLeft+panel.offsetWidth+18-(mid-kit.offsetWidth/2)):0;
   if(intrude)kit.style.left=(mid+intrude)+'px';
   if(previous&&previousX!==kit.offsetLeft)motion(kit,[{transform:'translateX('+(previousX-kit.offsetLeft)+'px)'},{transform:'none'}],225);
   const closed={clipPath:'inset(0 100% 0 0 round 10px)'},opened={clipPath:'inset(0 0% 0 0 round 10px)'};
   if(panel&&!oldStrip)motion(panel,[closed,opened],225);
   if(oldStrip&&!panel&&playTools&&!reduced){
    oldStrip.classList.add('closing');oldStrip.setAttribute('aria-hidden','true');
    hud.append(oldStrip);
    const fold=motion(oldStrip,[opened,closed],225);
    fold.onfinish=()=>oldStrip.remove()
   }
  }
  if(showFactor&&!old)motion(hud.querySelector('.kit'),[{opacity:0,transform:'translateY(-13px)'},{opacity:1,transform:'none'}],240);
  else if(kitReady&&old!==displayFactor)pulseMultiplier(kit.querySelector('b'))
 }
 $('tools').replaceChildren()
}
function pairFrame(){
 return `<div class="box"><span class="photo"></span></div>
 <span class="pairSkin ownerSkin">${dressed(0,true)}<i class="portrait me"></i></span>
 <span class="pairSkin blueSkin">${dressed(1,true)}<i class="portrait pal"></i></span>
 <span class="who"><b>我</b><b>小蓝</b></span>`
}
function seatControl(el){
 const key=el.querySelector('.seatSwitch');
 const label=auto?'接管':'托管';
 if(key.getAttribute('aria-label')!==label){
  key.innerHTML=icon(auto?'human':'bot',27)+'<b>'+label+'</b>';
  key.setAttribute('aria-label',label);
  key.title=auto?'自己接管出牌':'交给小蓝托管'
 }
 key.disabled=phase==='enter'||!!p?.winner;
 el.classList.toggle('managing',auto)
}

function actors(){
 const line=ids,cur=player(),trio=seated();
 for(let id=0;id<4;id++){
  const el=$('p'+id),place=seatOf(id),s=line.indexOf(id),rest=s<0;
  el.dataset.place=place;el.hidden=place==='out';
  if(el.hidden){
   el.replaceChildren();el._html='';el.dataset.count='0';el.removeAttribute('aria-label');
   el.dataset.role='';el.style.cssText='';continue
  }
  const [x,y]=portraitCenter(id),role=roleFor(id),boss=role==='地主',farm=role==='农民';
  // 本方地主共用一个主副头像框，牌权和计分仍按实际地主处理。
  const pair=trio&&boss&&place==='home',sub=pair&&watchingBlue(),actor=sub?1:id;
  const on=(phase==='bid'||phase==='play')&&cur===actor||phase==='double'&&id===0&&!watch()||phase==='confirm'&&boss;
  let answer='',time=false;
  const count=rest||phase==='deal'?0:p?p.hands[s].length:hands[s].length+(boss?3:0);
  if(['bid','confirm','redeal'].includes(phase)&&!rest){
    if(bids[s]!==null)answer=bids[s]?bids[s]+' 分':'不叫';
    else if(on&&id!==0)time=true
  }
  else if(phase==='double'&&!rest&&(id!==0||auto))answer='加倍中';
  else if(phase==='play'&&on&&place!=='home')time=true;
  el.className=['dsSeat',team(id),trio?'trio':'four',place,boss?'land':farm?'farm':'',pair?'pair':'',sub?'sub':'',on?'active':''].join(' ');
  el.style.cssText='left:'+x+'px;top:'+y+'px';
  el.dataset.name=nm[id];el.dataset.actor=nm[actor];el.dataset.role=role;el.dataset.count=count;
  el.setAttribute('aria-label',nm[id]+'，'+role+(pair?(delegated()?'，小蓝托管中':sub?'，我的小头像':'，小蓝辅助'):''));
  const identity=pair?'':(boss||farm)?'<span class="outfit">'+dressed(id,boss)+'</span>':'<span class="role '+(rest?'idle':'')+'">'+(rest?icon('wait',26):'')+role+'</span>';
  const pic=pair?pairFrame():'<div class="box"><span class="photo"><i class="portrait '+art[id]+'"></i></span></div><span class="who">'+nm[id]+'</span>';
  const localControl=pair&&id===0;
  const frame=pic+identity+(localControl?'<button type="button" class="seatSwitch" data-a="auto"></button>':'');
  if(el._html!==frame){
   const prev=el.querySelector('.role')?.textContent;
   el.innerHTML=frame+'<div class="seatStatus"></div>';el._html=frame;el._status='';
   if(prev&&prev!==role&&phase!=='deal'&&phase!=='flip')motion(el.querySelector('.role'),[{scale:'.75',opacity:.2},{scale:'1.13',offset:.6},{scale:'1',opacity:1}],350)
  }
  if(localControl)seatControl(el);
  const status=doubleLabel(id,s)+(count||phase==='handoff'&&(id===idleOf(ids)||s===exchange)?'<span class="qty">'+count+'</span>':'')+
   (time?'<div class="timerSlot">'+clock()+'</div>':'')+
   (answer?'<div class="answer '+(/不|中/.test(answer)?'mute':'')+'">'+answer+'</div>':'');
  if(status!==el._status){
   const old=el.querySelector('.answer')?.textContent;el.querySelector('.seatStatus').innerHTML=status;el._status=status;
   if(answer&&answer!==old)motion(el.querySelector('.answer'),[{scale:'1.3',opacity:.1},{scale:'1',opacity:1}],245)
  }
 }
}


let shownHint=null;
function hintButton(){
 if(!ourLord()||delegated())return action('hint','提示','cool',!p.legal.length);
 return action('hint','<span class="helperFace" aria-hidden="true"><i class="portrait pal"></i></span><span>提示</span>','cool withBlue',!p.legal.length)
}
