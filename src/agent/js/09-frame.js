// Keep the previous scene painted while the sandbox parses its inline assets.
// Opacity keeps the frame sized so canvas layout and animation frames can run.
function mountDesk(frame,fit,leave){
 frame.style.opacity='0';
 frame.style.pointerEvents='none';
 frame.inert=true;
 $('game').inert=true;
 frame.addEventListener('load',fit);
 frame.loadTimer=setTimeout(()=>deskStatus(frame,'failed',leave),15000);
 document.body.appendChild(frame)
}
function deskStatus(frame,status,leave){
 if(status!=='ready'&&status!=='failed')return false;
 if(frame.style.opacity!=='0')return true;
 clearTimeout(frame.loadTimer);
 if(status==='failed'){
  leave();
  toast('资源加载失败，请重新进入');
  return true
 }
 closeBox();
 frame.style.opacity='';
 frame.style.pointerEvents='';
 frame.inert=false;
 frame.focus();
 return true
}
