()=>{
 const hand=$('hand'),kit=$('centerKit');
 const check=(ok,msg)=>{if(!ok)throw Error(msg+' / '+phase+' / '+bottom.map(c=>c.value))};
 const near=(x,y,label)=>check(Math.abs(x-y)<.1,label+' '+x+' vs '+y);
 const step=()=>{const fn=callback;callback=null;fn()};
 // 把屏幕上的矩形还原到牌桌坐标，横屏、旋转竖屏都检查真实渲染位置。
 const rect=el=>{
  const r=el.getBoundingClientRect(),b=root.getBoundingClientRect();
  const v=portrait?[r.top-b.top,b.right-r.right,r.height,r.width]:[r.left-b.left,r.top-b.top,r.width,r.height];
  return v.map(n=>n/viewScale)
 };
 const same=(el,r,msg)=>rect(el).forEach((v,i)=>near(v,r[i],msg));
 for(const values of [[53,50,7],[40,41,42],[12,35,41]]){
  const sample=exampleHand(),pool=sample.hands.flat().concat(sample.bottom);
  const take=list=>list.map(v=>pool.splice(pool.findIndex(c=>c.value===v),1)[0]);
  const low=take(values);
  const mine=take([47,46,45,43,39,38,37,34,32,31,27,26,22,21,17,13,10]);
  begin(0,{snapshot:{bottom:low,hands:[pool.splice(0,17),pool,mine]}});
  sayBid(3);step();
  kit.getAnimations({subtree:true}).forEach(a=>a.finish());
  const original=[...hand.children],extra=[...kit.querySelectorAll('.card')];
  const start=new Map([...original,...extra].map(el=>[el,rect(el)]));
  const labels=original.map(el=>el.querySelector('.id'));
  const glyphs=labels.map(el=>rect(el.firstElementChild));
  const [,base,w,h]=start.get(original[0]);
  step();
  const animations=hand.getAnimations({subtree:true});
  check(extra.every(el=>el.getAnimations().some(a=>a.startTime!==null&&Math.abs(a.startTime-document.timeline.currentTime)<.1)),'start on collection frame');
  animations.forEach(a=>a.pause());
  const seek=ms=>animations.forEach(a=>a.currentTime=ms);
  seek(0);
  for(const [el,r] of start){
   check(el.parentElement===hand&&el.disabled,'same inactive card');
   same(el,r,'takeoff')
  }
  seek(100);
  original.forEach((el,i)=>{
   same(el,start.get(el),'original hand still');
   same(labels[i].firstElementChild,glyphs[i],'rank still')
  });
  const flightY=rect(extra[0])[1];
  for(const el of extra){
   const [,y,width]=rect(el);
   near(y,flightY,'synchronous flight');
   check(y>start.get(el)[1]&&y<base&&width>start.get(el)[2]&&width<w,'flying and growing')
  }
  seek(285);
  const midway=original.map(el=>rect(el)[0]);
  seek(525);
  const raised=new Map([...hand.children].map(el=>[el,rect(el)]));
  original.forEach((el,i)=>{
   const a=start.get(el)[0],b=raised.get(el)[0];
   if(Math.abs(a-b)>1)check((midway[i]-a)*(b-midway[i])>0,'gradual opening')
  });
  seek(895);
  for(const [el,r] of raised){
   same(el,r,'hold in position');
   near(r[1],base-(extra.includes(el)?Math.round(h*.19):0),'raised height')
  }
  seek(985);
  extra.forEach(el=>near(rect(el)[1],base-Math.round(h*.19)/2,'drop together'));
  seek(1070);step();
  for(const [el,r] of raised)same(el,[r[0],base,w,h],'vertical landing');
  check([...hand.children].every((el,i)=>+el.dataset.v===p.hands[landlord][i].value),'stable final order')
 }
 return 'ends and joker, three equal ranks, crossing paths'
}
