function classicArt(canvas,lineup){
let t=0,g=canvas.getContext('2d');
const pi=Math.PI,abs=Math.abs,sin=Math.sin,cos=Math.cos,mix=(a,b,f)=>a+(b-a)*f,cl=f=>Math.min(1,Math.max(f,0)),p=(a,b,s=t)=>cl((s-a)/(b-a)),sm=v=>v*v*(3-v*2),e=(a,b,s=t)=>sm(p(a,b,s)),q=(a,b,s=t)=>1-(1-p(a,b,s))**3,arc=f=>sin(f*pi),pop=f=>1+2.1*(f-1)**3+1.1*(f-1)**2,windowT=(a,b,d=.18)=>e(a,a+d)*(1-e(b-d,b));
const font='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC","Noto Sans CJK JP",sans-serif',serif='"DejaVu Serif","Georgia","Times New Roman",serif',cnserif='"Noto Serif CJK SC"';
function local(x,y,f,sx=1,sy=sx,a=0){g.save();g.translate(x,y);if(a)g.rotate(a);g.scale(sx,sy);f();g.restore()}
function fade(a,f){if(a<=.001)return;g.save();g.globalAlpha*=cl(a);f();g.restore()}
function surface(w,h,f){const prev=g,im=createCanvas(w,h);g=im.getContext('2d');g.imageSmoothingQuality='high';f();g=prev;return im}
function gr(x,y,u,v,...c){let a=g.createLinearGradient(x,y,u,v);c.forEach((b,i)=>a.addColorStop(i/(c.length-1),b));return a}
const V=(y,b,...c)=>gr(0,y,0,b,...c);
function halo(x,y,r,color){let j=g.createRadialGradient(x,y,0,x,y,r);j.addColorStop(0,color);j.addColorStop(1,color.slice(0,7)+'00');g.fillStyle=j;g.fillRect(x-r,y-r,2*r,2*r)}
function shadow(col='#0f13317a',blur=9,dy=4,dx=0){g.shadowColor=col;g.shadowBlur=blur;g.shadowOffsetY=dy;g.shadowOffsetX=dx}
function off(){g.shadowColor='transparent';g.shadowBlur=g.shadowOffsetY=g.shadowOffsetX=0}
function fill(b,l,d=2){if(b){g.fillStyle=b;g.fill()}if(l){g.lineWidth=d;g.strokeStyle=l;g.stroke()}}
function box(x,y,w,h,r,b,l,d){g.beginPath();g.roundRect(x,y,w,h,r);fill(b,l,d)}
function ball(x,y,r,b,l,d){g.beginPath();g.arc(x,y,r,0,2*pi);fill(b,l,d)}
function path(a,b,l,d){g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));fill(b,l,d)}
function txt(str,x,y,size,o={}){g.save();g.font=(o.bold===false?'':'bold ')+size+'px '+(o.face||font);g.textBaseline='alphabetic';g.textAlign=o.align||'center';const m=g.measureText(str),v=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;g.translate(x,y);if(o.skew)g.transform(1,0,o.skew,1,0,0);if(o.width)g.scale(o.width/m.width,o.height?o.height/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent):1);g.lineJoin='round';if(o.sh!==false)shadow(o.sh||'#141e4394',o.blur??4,o.dy??2);if(o.stroke){g.strokeStyle=o.stroke;g.lineWidth=o.sw||3;g.strokeText(str,0,v);off()}g.fillStyle=Array.isArray(o.c)?V(-size*.42,size*.42,...o.c):o.c||'#fff';g.fillText(str,0,v);g.restore()}
const gold=['#fffcdd','#ffeb88','#ffc247','#ffec79'];
function sparkle(x,y,s,a=1){fade(a,()=>local(x,y,()=>{halo(0,0,2.5,'#ffcb50a0');path([[0,-1.5],[.19,-.25],[1,0],[.18,.2],[0,1.5],[-.18,.2],[-1,0],[-.19,-.25]],'#fffef0')},s))}
function sparkles(x,y,r,n,f){for(let i=0;i<n;i++){const a=i*2.4,d=r*(.5+.5*((i*17)%23)/23),v=(f+i*.618)%1;sparkle(x+d*cos(a),y+d*.77*sin(a)-v*32,3+sin(i*13)*2+4*arc(v),arc(v)**2)}}
function line(x,y,w,col='#fff4ce'){const f=gr(x-w/2,0,x+w/2,0,col+'00',col,col+'00');box(x-w/2,y-1,w,2,1,f)}
function atlasClip(x,y,sx,sy,sw,sh,dw=sw,dh=sh,r=0){g.save();if(r){box(x,y,dw,dh,r);g.clip()}g.drawImage(atlas,sx,sy,sw,sh,x,y,dw,dh);g.restore()}
const tiles={},people=[{name:'我',s:[32,760,110,79],x:84,y:782},{name:'小蓝',s:[32,244,111,82],x:84,y:287},{name:nm[3],s:[1423,104,56,56],x:1388,y:127},{name:'小金',s:[1531,242,111,84],x:1517,y:287}];
function back(x,y,w,angle=0,scale=1,drop=true){local(x,y,()=>{if(drop)shadow('#0b173577',w*.08,w*.04);g.drawImage(deckback,-w*.5,-w*.7,w,w*1.4);off()},1,scale,angle)}
function button(label,x,y,w,h,col='blue',press=0){const pal={blue:['#b5efff','#69c3fa','#297bdb','#1851ad','#2b5188'],warm:['#fff1a9','#ffd95d','#ffa122','#f47613','#ab4c05'],quiet:['#dfedff','#b8cee7','#7698c3','#5275ab','#395483'],aqua:['#b8ffff','#74e7f6','#34b8da','#188cb9','#19618c'],dim:['#dcdde2','#c4c9d1','#a2a9b5','#818a9c','#626b7f']}[col];local(x,y,()=>{const r=h*.45;shadow('#1a234958',7,5);box(-w/2,-h/2+4,w,h,r,pal[4]);off();box(-w/2,-h/2,w,h,r,V(-h/2,h/2,...pal.slice(0,4)),pal[4],1.8);box(2-w/2,2-h/2,w-4,h-4,r-2,null,pal[0],2.4);box(10-w/2,5-h/2,w-20,h*.32,h*.13,V(-h/2,-h*.14,'#ffffff62','#ffffff03'));txt(label,0,-1,Math.round(h*.457),{c:col==='dim'?'#eeeef0':'white',stroke:pal[4],sw:2.3,sh:pal[4],dy:2,blur:3})},1-press*.06)}
function face(i,x,y,d,active=0,unknown=0,role=''){
 const b=i<2,m=people[i],large=d>140;
 local(x,y,()=>{
  const r=d*.104;
  if(active>0){fade(active,()=>{shadow('#ffbb21',15,0);box(-d*.5-3,-d*.5-3,d+6,d+6,r+3,'#ffad12','#ffde63',3);off()})}
  shadow('#11173286',d*.067,d*.038);box(-d/2,-d/2,d,d,r,b?'#1659b6':'#a82130');off();
  g.save();box(-d/2,-d/2,d,d,r);g.clip();
  box(-d/2,-d/2,d,d,0,b?'#397cc4':'#b8414c');
  if(!unknown){let [u,v,a,c]=m.s;
   const j=[0,1,3,2][i], crop=[[42,6,452,337],[603,141,452,339],[1112,141,471,352],[1696,6,462,344]][j];
   local(0,0,()=>g.drawImage(faces,...crop,-d*.466,-d*.48,d*.932,d*.68),j===1||j===2?-1:1,1)
  }else{
    box(-d*.5,-d*.5,d,d,0,V(-d*.5,d*.5,'#746980','#534961'));
    let yy=sin(5*t+i)*2;ball(0,-d*.191+yy,d*.157,'#ded3e155');
    box(-d*.31,d*.015+yy,d*.62,d*.48,d*.22,'#ded3e155');
    txt('?',0,-d*.111+yy,d*.36,{face:serif,c:'#fceffe',sh:'#4f415088'})
  }
  const name=unknown?'待匹配':m.name;
  box(-d*.5,d*.202,d,d*.3,0,V(d*.202,d*.5,...(unknown?['#52465c','#332f47']:b?['#1e5294','#0a3476']:['#b52b39','#871824'])));
  box(-d/2,d*.203,d,1,0,'#ffffff89');txt(name,0,d*.34,(unknown?.159:large?.19:.208)*d,{sh:'#090b35a0'});
  g.restore();
  box(-d*.487,-d*.487,d*.974,d*.974,r,null,active?'#fff4ad':unknown?'#f7d1d3b0':b?'#7be1ff':'#ff9e85',d*.034);
  box(-d*.485,-d*.485,d*.97,d*.97,r,null,unknown?'#ffffff56':'#fff',Math.max(1.1,d*.011));
  if(active){fade(active,()=>{sparkle(d*.38,-d*.46,5+2*sin(7*t));sparkle(-d*.45,d*.36,4-2*sin(7*t))})}
  if(role){const lord=role==='地主';shadow('#1520394e',3,1);box(-39,-d/2-21,78,33,14,lord?V(-d/2-22,-d/2+8,'#fff0a3','#ffb536'):b?'#234d8d':'#9a3941',lord?'#fffea0':'#cae2ff',1.5);off();txt(role,0,-d/2-5,22,{c:lord?'#782813':'#fff',sh:false})}
 })
}
function vsMark(x,y,k){local(x,y,()=>{
 const styl={face:serif,skew:-.16,width:236,sh:false};
 txt('VS',-1,6,149,{...styl,c:'#8d401b',stroke:'#7c3425',sw:8,sh:'#39253699',blur:15,dy:7});
 txt('VS',-1,2,149,{...styl,c:'#ff9d28',stroke:'#ffac3a',sw:7});
 txt('VS',0,-1,149,{...styl,c:['#fffef2','#fff19e','#ffce51','#ffefb4','#ffc35d'],stroke:'#fff5c0',sw:3.4});
 },k)}
function teamName(i,f,unknown=false){
 let x=mix(i?1260:340,i?1002:598,f),y=mix(123,55,f),s=mix(1,.802,f);
 local(x,y,()=>{
   if(f<1)fade(1-f,()=>{shadow('#1f253656',9,4);box(-177,-40,354,80,27,i?gr(-177,0,177,0,'#6e2c47d8','#672439ab'):'#123d75b8',i?'#fed0cbd4':'#c6ecffd4',1.8);off()});
   const v=i?-1:1;txt(i?(unknown?'等待对手':titles[1]):'星桥牌馆',-v*56,0,38,{width:175,c:unknown?'#eadce5':'white',sh:'#13163880'});
   box(v*99-48,-20,96,40,12,i?'#7021379d':'#1a498490',i?'#ffc7bd':'#bcddff',1.7);txt(i?'守擂':'攻擂',v*99,0,28,{width:59,sh:false})
 },s)
}
function strip(f){fade(f,()=>{
 shadow('#1f284575',6,3);box(432,24,736,63,21,gr(432,0,1168,0,'#20426be9','#38466be1','#5f344ee4','#69273de8'),'#daf0ff',1.7);off();
 });if(f<1){teamName(false,f);teamName(true,f,t<2.16)}else{teamName(false,1);teamName(true,1)}
}
function softSplit(k){
 if(k<.002)return;fade(k,()=>{g.save();const f=(1-q(2.25,2.65))*1010;
 path([[0,0],[961-f,0],[639-f,900],[0,900]],gr(0,0,900,370,'#245bb679','#225dbe95','#4c8de691'));path([[1600,0],[961+f,0],[639+f,900],[1600,900]],gr(1600,0,669,370,'#bc355774','#be36517f','#d7577090'));if(f<28){fade(1-f/28,()=>{shadow('#ffdf9a',10,0);path([[961,0],[639,900]],null,'#fff3cbbe',3);off()})}g.restore()})
}
function stacked(x,y,size,angle,lift=0,n=9){
 local(x,y,()=>{g.save();shadow('#18223c5c',15,13);box(-size/2,-size*.7+lift,size,size*1.4,size*.076,'#e5e7e9');off();for(let i=n;i>0;i--){let f=i/n;box(-size/2,-size*.7+f*lift,size,size*1.4,size*.073,i%2?'#dad8e1':'#fff','#9696ae',.77)}back(0,0,size,0,1,false);g.restore()},1,1,angle)
}
function order(x,y,k){local(x,y,()=>{shadow('#23334d3d',4,2);box(-216,-26,432,52,26,'#2130529c','#e6efff87',1.3);off();
 txt('叫分顺序',-135,0,24,{c:'#e0e9fa',bold:false});box(-62,-12,1,24,0,'#f3f7f991');for(const [i,n] of lineup.map(i=>nm[i]).entries()){txt(n,-17+i*89,0,26,{c:!i?'#fff5a3':'white'});if(i<2){const u=21+i*92;path([[u-4,-8],[u+4,0],[u-4,8]],null,'#ebf2ff',2.6)}}},k)}
function coin(x,y,a,k){
 const sy=cos(a),front=sy>=0;
 local(x,y,()=>{
 halo(0,0,202,'#ffdf9d8c');const r=109;
 for(let i=6;i>=1;i--)local(0,i*2.6,()=>{ball(0,0,r,i%2?'#d67d19':'#ffb33f')},1,Math.max(.05,abs(sy)));
 local(0,0,()=>{ball(0,0,r,V(-r,r,'#fffdcd','#ffbe39','#b4600d','#ffcf69'),'#fffbca',3);
 ball(0,0,r-9,V(-r,r,'#bd680c','#ffefa9','#fff8c5','#b35b08'),'#b97912',2);
 for(let i=0;i<60;i++){let aa=i*pi/30;path([[91*cos(aa),91*sin(aa)],[98*cos(aa),98*sin(aa)]],null,'#c1832c',2)}
 ball(0,0,85,front?V(-85,85,'#5faffb','#154aab','#15377d'):V(-85,85,'#ff8566','#ce344b','#8e1938'),'#fff5aa',3);
 ball(0,0,76,null,'#fff2bc9b',1.2);
 txt(t>4.61?'先':front?'后':'先',0,-1,96,{face:cnserif,sh:'#66341091',stroke:'#804717',sw:3,c:gold});
 },1,Math.max(.04,abs(sy)))
 },k)
}
function match(){
 const f=e(6.19,7.04),u=e(2.17,2.42);
 softSplit(windowT(2.21,6.89,.5)*(1-.54*e(3.68,4.1)));
 fade(1-e(1.98,2.14),()=>{
 txt('正在匹配',795,222,39,{c:'#f9fdff'});for(let i=0;i<3;i++)ball(893+i*13,233-4*sin(t*6-i),3.5,'#fff');
 const a=t*2.05;halo(796,449,255,'#bcddff62');local(800,566,()=>{g.scale(1,.18);halo(0,0,152,'#1c2b596f')});stacked(800,414+6*sin(a),145,-.3+.067*sin(a),24);sparkles(800,440,191,13,t*.43);

 });
 fade(1-e(6.15,6.72),()=>strip(0));
 const vsIn=pop(p(2.32,2.8)),vsOut=e(3.55,3.85);
 if(t>2.32&&t<3.85)fade(e(2.32,2.53)*(1-vsOut),()=>{
 halo(800,425,275,'#ffdc9cae');line(800,430,737);sparkles(800,436,310,26,t*.68);
 vsMark(792,430,(1.03-.53*vsOut)*vsIn);sparkle(902,377,8+9*arc(p(2.66,3.48)))});
 if(t>3.65&&t<6.79)fade(e(3.65,3.9)*(1-e(6.17,6.68)),()=>{
  const v=p(3.68,4.67),yf=410-187*4*v*(1-v)+5*arc(e(4.67,4.86)),z=pop(p(3.65,3.95))*(1-.37*e(6.15,6.69));
  local(800,539,()=>{g.scale(1,.15);halo(0,0,115-43*arc(v),'#1020456c')});
  coin(800,yf,pi*(blue(lineup[0])?8:7)*(v*.74+sm(v)*.26),z);
  fade(e(4.44,4.74),()=>{sparkles(800,414,203,13,t*.61);sparkle(724,339,11+3*sin(t*8));line(800,589,585,'#fff4d0');box(573,549,454,76,30,gr(573,0,1027,0,'#1d366d00','#1f3f81ed','#1d417bfa','#1f3a77e8','#1d366d00'));
   txt(titles[blue(lineup[0])?0:1]+'先叫',800,586,43,{c:gold,stroke:'#57392e',sw:3});order(800,682,1)})
 })

 for(const i of [1,3,0,2]){
  const m=[{x:86,y:769},{x:1125,y:86},{x:1514,y:300},{x:86,y:300}][i],human=i%2===0,right=i>1,X=right?1260:340,Y=human?318:609,transition=sm(cl((p(6.15,7.09)-(human?0:.11))/.89)),a=arc(transition);
  const x=mix(X,m.x,transition)+a*(i===0?-15:i===1?5:i===2?-8:8),y=mix(Y,m.y,transition)+[25,-120,38,86][i]*a,d=mix(181,132,transition);
  
  local(x,y,()=>{const scale=right?Math.max(.037,abs(1-u*2)):1;local(0,0,()=>face(i,0,0,d*(1+.045*arc(p(2.45,2.9))),0,right&&u<.5),scale,1)})
 }
 
}


const surfaceBG=document.createElement('canvas');surfaceBG.width=1600;surfaceBG.height=900;
 const layer=surfaceBG.getContext('2d');layer.filter='brightness(1.19) saturate(1.15)';layer.drawImage($('cloth'),0,0,1600,900);layer.filter='none';layer.fillStyle='#316cd244';layer.fillRect(0,0,1600,900);
return sec=>{
 t=sec;
 const bg=surfaceBG;
 g.save();g.imageSmoothingQuality='high';g.drawImage(bg,0,0,1600,900);
 match();g.restore();

}
}
