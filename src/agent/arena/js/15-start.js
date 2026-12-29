/*LUCKY_CARDS*/Promise.all([$('sprites'),$('cloth'),faces,$('highfive'),$('comfort')].map(i=>i.decode())).then(()=>{
 const mini=document.createElement('canvas');mini.width=218;mini.height=306;
 mini.getContext('2d').drawImage($('sprites'),666,185,109,153,0,0,218,306);deckback=mini;
 root.style.setProperty('--backImage','url('+mini.toDataURL()+')');
 if(hallState.preview)previewEnd(false,hallState.preview);
 else if(!lucky.resume()){lucky.start(false);match()}
 requestAnimationFrame(tick)
}).catch(err=>{console.error(err);root.style.setProperty('--backImage','linear-gradient(#70ceff,#245ca8)');quick('fig');requestAnimationFrame(tick)});

