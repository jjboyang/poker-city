let source;
function actTile(id){
 if(!['ready','play'].includes(phase)||game.done)return;
 const t=game.belt.find(z=>z.id===id);if(!t)return;
 if(phase==='ready'){
  skipIntro();phase='play';$('tail').textContent='补错扣 1 秒';
  last=performance.now();raf=requestAnimationFrame(frame)
 }
 const [x,y]=pos(tiles.get(t.id));source={t,x,y};
 if(!game.wanted(t))fly(t,x,y,x+24,y-126,'off');
 game.swipe(id);draw();hud();
 if(game.done)finish()
}
function cancelGrab(){
 if(!grab)return;
 const tile=tiles.get(grab.id);tile?.classList.remove('grab');grab=null;
 if(game)game.held=null;
 clearTimeout(timers.get('grip'))
}

function local(e){
 const r=board.getBoundingClientRect();
 return vertical?[(e.clientY-r.top)/scale,(r.right-e.clientX)/scale]:[(e.clientX-r.left)/scale,(e.clientY-r.top)/scale]
}
function bind(){
 const lane=$('belt');
 lane.oncontextmenu=e=>e.preventDefault();
 function choose(e){
  const exact=e.target.closest('.tile');
  if(exact)return exact;
  const [x,y]=local(e);
  if(y<477||y>696)return;
  let near,dist=88;
  for(const t of game.belt){
   const d=Math.abs(x-t.x/990*W);
   if(d<dist){near=tiles.get(t.id);dist=d}
  }
  return near
 }
 lane.onpointerdown=e=>{
  if(grab||e.button!==0||!['ready','play'].includes(phase))return;
  const n=choose(e);if(!n)return;
  const [x,y]=local(e),id=+n.dataset.id;
  grab={id,x,y,node:n,p:e.pointerId,at:performance.now(),left:pos(n)[0]-61.5};
  game.held=id;
  try{lane.setPointerCapture(e.pointerId)}catch{}
  n.classList.add('grab');e.preventDefault();warm();
  later('grip',1250,()=>{cancelGrab();draw()})
 };
 function track(e,end){
  if(!grab||e.pointerId!==grab.p)return;
  const {x,y,id,at}=grab,[a,b]=local(e),dx=a-x,dy=y-b;
  const threshold=Math.min(22,13/scale);
  if(dy>=threshold&&dy>=Math.abs(dx)*.45){
   cancelGrab();actTile(id);return
  }
  if(end){
   const tap=Math.hypot(dx,dy)<Math.min(20,10/scale)&&performance.now()-at<520;
   const flick=dy>Math.min(10,6/scale)&&dy>Math.abs(dx)*.56;
   cancelGrab();
   if(tap||flick)actTile(id);else draw();
   return
  }
  grab.node.style.transform='translate3d('+(grab.left+Math.max(-33,Math.min(33,dx)))+'px,'+Math.max(-32,Math.min(28,-dy))+'px,0)'
 }
 lane.onpointermove=e=>track(e,false);lane.onpointerup=e=>track(e,true);
 lane.onpointercancel=e=>{if(grab?.p===e.pointerId){cancelGrab();draw()}};
 lane.onlostpointercapture=e=>{if(e.target===lane)lane.onpointercancel(e)};
 lane.onclick=e=>{const n=e.target.closest('.tile');if(n&&e.detail===0&&!e.pointerType)actTile(+n.dataset.id)}
}

function popup(title,body,actions,cl=''){
 modal.innerHTML='<div role="dialog" aria-modal="true" aria-label="'+title+'" class="glass popup '+cl+'"><h2 class="headline">'+title+'</h2>'+body+'<div class="actions">'+actions+'</div></div>';
 modal.hidden=false;scene.inert=true
}
function pause(type='pause'){
 if(!modal.hidden||phase==='done'||phase==='ending')return;
 pauseFrom=phase;phase='pause';cancelGrab();cancelAnimationFrame(raf);
 if(type==='help')popup('牌型速识规则','<p>30 秒内达到 900 分即可通过</p>'+rules()+'<p class="note">顺子 120 分　连对 140 分　飞机 160 分　炸弹 180 分</p><p>点按也能补牌，补错扣 1 秒。<br>漏牌或补错会断连，万能球能量保留。<br>万能球优先补高分牌型，使用后重新充能。</p>',btn('resume',pauseFrom==='hall'?'知道了':'继续考试'));
 else if(type==='leave')popup('返回考官页？','<p>离开后，本局分数将清空。</p>',btn('home','返回考官页','cta blue')+btn('resume','继续考试'));
 else popup('考试暂停','<p>当前 '+game.score+' 分　·　剩余 '+Math.ceil(game.time)+' 秒</p>',btn('home','返回考官页','cta blue')+btn('resume','继续考试'))
}
function resume(){
 if(phase!=='pause')return;
 modal.hidden=true;scene.inert=false;phase=pauseFrom;
 if(game)draw();if(phase==='play'){last=performance.now();raf=requestAnimationFrame(frame)}
}
function finish(){
 if(phase!=='play')return;
 phase='ending';cancelAnimationFrame(raf);cancelGrab();hud();
 later('settle',690,()=>{
  phase='done';const ok=game.score>=goal;
  beep(ok?740:345,.22,ok?1450:181);
  parent.postMessage({channel:'blue-speed',type:'finish',score:game.score,hits:game.hits,best:game.best,wilds:game.wilds},'*')
 })
}
board.addEventListener('click',e=>{
 const el=e.target.closest('[data-fn]');if(!el||!modal.hidden&&!modal.contains(el))return;
 const key=el.dataset.fn;
 if(key==='power'){warm();usePower();return}
 if(key==='sound'){
  modeSound=!modeSound;el.innerHTML=icon(modeSound?'volume':'mute');el.setAttribute('aria-label',modeSound?'关闭音效':'开启音效');warm();beep();return
 }
 warm();
 if(key==='start'||key==='home'){
  scene.inert=false;beep(410,.09,620);if(key==='home')hall();else start()
 }else if(key==='resume')resume();else pause(key)
});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(phase==='pause')resume();else if(phase==='play'||phase==='ready')pause()}});
const away=()=>{if(phase==='play')pause()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)away()});addEventListener('blur',away);

// Decode the table, examiner and all three robot poses before dealing.
async function prepareExam(){
 const css=getComputedStyle(document.documentElement);
 await Promise.all(['field','ribbon','xu','hold','sort','play'].map(key=>{
  const img=new Image();
  const url=css.getPropertyValue('--'+key).trim().match(/^url\((["']?)(data:image\/.+?)\1\)$/);
  if(!url)throw new Error('缺少速识素材 '+key);
  img.src=url[2];
  return img.decode()
 }));
 start();
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  parent.postMessage({channel:'blue-speed',type:'ready'},'*')
 }))
}
prepareExam().catch(err=>{
 console.error('牌型速识初始化失败',err);
 parent.postMessage({channel:'blue-speed',type:'failed'},'*')
});
