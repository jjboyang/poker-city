// 牌面共用一套花色和点数基线。10 只调整宽度。
const pipShapes={
 '♥':'M24 43C21 39 2 25 2 14C2 1 18 -1 24 10C30 -1 46 1 46 14C46 25 27 39 24 43Z',
 '♦':'M24 1L46 23L24 45L2 23Z',
 '♠':'M24 1C29 8 46 18 46 29C46 39 33 42 26 33Q26 39 32 45H16Q22 39 22 33C15 42 2 39 2 29C2 18 19 8 24 1Z',
 '♣':'M22 32C20 43 1 40 1 28C1 20 8 16 16 19C6 11 14 1 24 1S42 11 32 19C40 16 47 20 47 28C47 40 28 43 26 32Q26 39 32 45H16Q22 39 22 32Z'
};
function printedFace(c){
 const pip='<svg class="suitInk" aria-hidden="true" viewBox="0 0 48 46"><path fill="currentColor" d="'+pipShapes[c.suit]+'"/></svg>';
 const width=c.rank==='10'?56:/[AKQ]/.test(c.rank)?48:/[J]/.test(c.rank)?36:40;
 return '<span class="id printed"><svg class="rankInk" preserveAspectRatio="none" aria-hidden="true" viewBox="0 0 60 70"><text fill="currentColor" x="30" y="56" text-anchor="middle" textLength="'+width+'" lengthAdjust="spacingAndGlyphs">'+c.rank+'</text></svg>'+pip+'</span>'+pip
}
function roleCorner(){
 return '<span class="roleCorner" aria-hidden="true"><b>地主</b></span>'
}
function markHand(hand,slot){
 const last=hand.lastElementChild;
 const role=slot<0||sealed()||inOrder()&&exchange===slot?'':slot===landlord?'地主':'农民';
 hand.dataset.role=role;
 for(const mark of hand.querySelectorAll('.roleCorner')){
  if(mark.parentElement!==last||role!=='地主')mark.remove()
 }
 if(last&&role==='地主'&&!last.querySelector('.roleCorner'))last.insertAdjacentHTML('beforeend',roleCorner())
}
// 记牌器仅扣除本视角已知的手牌和公开打出的牌。留在地主手中的底牌仍计入余牌。
let recorderOpen=false;
const recordGlyph='<svg width="52" height="46" viewBox="0 0 60 52" aria-hidden="true"><g transform="rotate(-14 21 26)"><rect x="7" y="6" width="29" height="39" rx="4" fill="none" stroke="currentColor" stroke-width="4"/></g><g transform="rotate(12 38 25)"><rect x="23" y="5" width="30" height="41" rx="4" fill="currentColor"/><path fill="#294d87" d="M38 12L48 25L38 38L28 25Z"/></g></svg>';
function recordKey(){
 const enabled=seated()&&phase!=='enter';
 return btn('cardCount',recordGlyph+'<b>记牌器</b>','recordKey',!enabled,'aria-pressed="'+(enabled&&recorderOpen)+'" title="记牌器"')+(enabled&&recorderOpen?recordStrip():'')
}
function recordStrip(){
 const visibleHand=p.hands[ids.indexOf(watch()?1:0)];
 const left=Array(15).fill(4);left[14]=left[13]=1;
 for(const value of p.exposed)left[Ddz.rank({value})]--;
 for(const card of visibleHand)left[Ddz.rank(card)]--;
 const keys=ranks.concat(['小王','大王']);
 return '<div class="countStrip" role="group" aria-label="其余两家未出牌数">'+left.map((n,r)=>
   '<span class="'+(n===0?'empty ':'')+(r>=13?'king':'')+'"><b>'+keys[r]+'</b><em>'+n+'</em></span>').reverse().join('')+'</div>'
}
function miniBottom(c){
 const gone=p.exposed.has(c.value);
 return textMini(c).replace('class="tiny ', 'data-value="'+c.value+'" aria-label="'+c.rank+c.suit+(gone?'已打出':'未打出')+'" class="tiny '+(gone?'spent ':''))
}
function doubleLabel(id,slot){
 if(!seated()||!doubles?.[slot]||!['doubled','play','played'].includes(phase))return '';
 return '<b class="doubleTag" aria-label="'+nm[id]+'已加倍">加倍</b>'
}

function showHand({deal=false,incoming=null,delay=0}={}){
 const hand=$('hand');
 hand.classList.toggle('freshPreview',!!(deal&&blueTurn()));
 if((watch()&&inOrder())||(phase==='handoff'&&ids[exchange]===0)){
  hand.replaceChildren();hand._id='';hand.removeAttribute('aria-label');delete hand.dataset.role;return
 }
 const owner=watch()?1:0,s=ids.indexOf(owner),list=incoming||(p?p.hands[s]:hands[s]);
 hand.setAttribute('aria-label',watchingBlue()?'小蓝的手牌':'我的手牌');
 const span=handSpan(list),id=list.map(c=>c.value).join(',')+'-'+owner;
 if(id!==hand._id||deal){
  const keep=incoming?new Map([...hand.children].map(el=>[+el.dataset.v,{el,x:el.offsetLeft+hand.offsetLeft-hand.offsetWidth/2}])):null;
  hand.style.setProperty('--span',span+'px');
  if(keep){
    const next=document.createDocumentFragment();
    list.forEach((c,i)=>{
     const prev=keep.get(c.value);
     if(prev)next.append(prev.el);
     else{const t=document.createElement('template');t.innerHTML=card(c,i,'hand');next.append(t.content)}
    });
    hand.replaceChildren(next)
  }else hand.innerHTML=list.map((c,i)=>card(c,i,'hand')).join('');
  hand._id=id;
  [...hand.children].forEach((el,i)=>{
    const prev=keep?.get(+el.dataset.v);
    el.style.setProperty('--k',i);
    if(prev){
      const dx=prev.x-(handLeft(list)+i*span);
      motion(el,[{translate:dx+'px 0'},{translate:'0 0'}],249,0,'ease-in-out')
    }else if(incoming){
      const arrival=pace.insert+bottom.indexOf(list[i])*pace.insertGap;
      motion(el,[{opacity:0},{opacity:1}],50,arrival-53,'linear');
      motion(el,[{boxShadow:'inset 0 0 0 3px #ffca38,0 0 10px #ffbf31'},{boxShadow:'inset 0 0 0 0 transparent'}],355,arrival-20,'ease-out','none')
    }else if(deal)motion(el,[{opacity:0,translate:'36px 70px',rotate:'3deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],230,delay+i*19)
  })
 }
 markHand(hand,s);
 for(const el of hand.children)el.disabled=!canPick();
 paintSelection()
}

function arrangePlays(el,z){
 const oldStep=el._step;
 if(oldStep===z.step)return;
 el._step=z.step;
 el.classList.toggle('tight',z.step<49);
 el.style.cssText=`left:${z.cx}px;top:${z.cy}px;--w:${z.w}px;--h:${z.h}px;--cw:${z.cw}px;--ch:${z.ch}px;--span:${z.step}px`;
 [...el.children].forEach((c,j)=>{
  c.style.setProperty('--dx',j*z.step+'px');
  if(oldStep){
   const i=z.place==='right'?j-el.childElementCount+1:j;
   motion(c,[{translate:i*(oldStep-z.step)+'px 0'},{translate:'0 0'}],165)
  }
 })
}
function renderPlays(){
 const box=$('field');
 if(box.firstElementChild&&!box.firstElementChild.classList.contains('tablePlay'))box.replaceChildren();
 p.plays.forEach((m,k)=>{
  let el=$('playedAt'+k);
  if(!m){if(el)el.remove();return}
  const latest=!m.pass&&p.lead?.seat===k;
  const list=m.cards||[],z=tableZone(k,list.length);
  if(el&&el._play===m){
   el.classList.toggle('latest',latest);arrangePlays(el,z);return
  }
  if(el)el.remove();
  el=document.createElement('div');el.id='playedAt'+k;el._play=m;
  el.className='tablePlay '+(m.pass?'passed':latest?'latest':'');
  el.setAttribute('aria-label',nm[actorAt(k)]+' '+(m.pass?'不出':cardName(m)));
  el.dataset.place=z.place;el.dataset.role=k===landlord?'地主':'农民';
  el.dataset.by=nm[actorAt(k)];el.dataset.seat=String(k);
  if(m.pass)el.textContent='不出';
  else{
   el.innerHTML=list.map((c,j)=>card(c,j,'table')).join('');
   if(k===landlord)el.lastElementChild.insertAdjacentHTML('beforeend',roleCorner())
  }
  arrangePlays(el,z);
  box.append(el)
 })
}

const myMove=()=>phase==='play'&&player()===0&&!auto;

const orderList=()=>{let k=p?landlord:0;return Array.from({length:3},(_,j)=>nm[actorAt((k+j)%3)]).join(' → ')};
function size(){
 let w=innerWidth,h=innerHeight;portrait=h>w*1.1;
 if(portrait)[w,h]=[h,w];
 let height=less?900:974;viewScale=Math.min(w/1600,h/height);
 $('stage').style.transform='translate(-50%, -50%) rotate('+(portrait?90:0)+'deg) scale('+viewScale+')';
 $('dock').hidden=less;$('dock').style.display=less?'none':'flex'
}
addEventListener('resize',size);size();
function point(e){
 let b=root.getBoundingClientRect();
 return portrait?[(e.clientY-b.top)/viewScale,(b.right-e.clientX)/viewScale]:[(e.clientX-b.left)/viewScale,(e.clientY-b.top)/viewScale]
}
function note(t){$('note').textContent=t;clearTimeout(toastT);toastT=setTimeout(()=>$('note').textContent='',1500)}
let audio;
function ping(freq=440,length=.08,after=0){
 if(!sound||!window.AudioContext)return;
 try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume();
 let at=audio.currentTime+after,osc=audio.createOscillator(),g=audio.createGain();
 osc.frequency.value=freq;osc.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(.045,at);g.gain.exponentialRampToValueAtTime(.00001,at+length);osc.start(at);osc.stop(at+length+.01)}catch{}
}
