/*LUCKY_CARDS*/Promise.all([lucky.boot,$('sprites').decode(),$('highfive').decode(),$('comfort').decode()]).then(()=>{
 const mini=document.createElement('canvas');mini.width=218;mini.height=306;
 mini.getContext('2d').drawImage($('sprites'),666,185,109,153,0,0,218,306);deckback=mini;
 root.style.setProperty('--backImage','url('+mini.toDataURL()+')');
 if(hallState.preview)previewEnd(false,hallState.preview);
 else if(!lucky.resume()){lucky.start(false);match()}
 // Let the populated canvas and the matching overlay paint before reveal.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  notifyHall('ready');
  requestAnimationFrame(tick)
 }))
}).catch(err=>{
 console.error('攻擂初始化失败',err);
 notifyHall('failed')
});
