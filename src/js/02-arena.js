const icons={
 wait:'<path d="M5 3h14M5 21h14M7 3v3q0 2 5 6 5-4 5-6V3M7 21v-3q0-2 5-6 5 4 5 6v3"/><path d="M9 18.5 12 16l3 2.5Z" fill="currentColor" stroke="none"/>',
 cup:'<path d="M7 3h10v6a5 5 0 01-10 0zM7 5H3q0 7 6 7M17 5h4q0 7-6 7M12 14v5m-5 2h10m-8-1h6"/>',
 sparklet:'<path d="M2 12 12 6l10 6-10 6ZM3 16l9 5 9-5M5 8l7-4 7 4"/>',
 sparkle:'<path d="m11 3 2.4 7L20 12l-6.6 2.4L11 21l-2.4-6.6L2 12 8.6 10zM19 2v5m-2.5-2.5h5"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 eye:'<path d="M1 12Q12 -4 23 12Q12 28 1 12Z"/><circle cx="12" cy="12" r="3.4"/>',
 human:'<circle cx="12" cy="7.8" r="4.3"/><path d="M4 21v-1.4a8.6 6 0 0 1 16 0V21"/>',
 bot:'<rect x="3" y="6" width="18" height="14" rx="5"/><path d="M12 3v3M8 12v2m8-2v2M1 12v2m22-2v2"/>',
 play:'<path d="M6 3L21 12 6 21Z" fill="currentColor"/>',
 pause:'<path stroke-width="5" d="M7 4v16m10-16v16"/>',
 again:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',
 full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 arrow:'<path d="m8 4 8 8-8 8"/>'
};
function icon(k,n=26){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>'}
function back(){
 return '<div class="side reverse"><svg viewBox="0 0 122 173"><rect x="6" y="6" width="110" height="161" rx="6" stroke="#edd393" stroke-width="1.6" fill="none"/><path fill="#ffdf94" d="M61 53C53 65 32 73 32 89C32 105 51 111 58 98L52 115H70L64 98C71 111 90 105 90 89C90 73 69 65 61 53ZM61 17l5 6-5 6-5-6ZM61 144l5 6-5 6-5-6Z"/></svg></div>'
}
const ranks=['3','4','5','6','7','8','9','10','J','Q','K','A','2'],suits=['♣','♦','♠','♥'];
// Static court. Draw once to keep the play surface quiet between turns.
function drawArena(){
 const ctx=document.getElementById('arena').getContext('2d');
 const w=1600,h=900;
 function band(y,col){const g=ctx.createLinearGradient(0,y,0,900);col.forEach(([p,c])=>g.addColorStop(p,c));ctx.fillStyle=g;ctx.fillRect(0,y,w,900-y)}
 function halo(x,y,rx,ry,c){
  ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
  let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 band(0,[[0,'#020a20'],[.24,'#0d2457'],[.32,'#091730'],[1,'#030815']])
 let seed=28663;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const curve=(x,y,b)=>y+b*((x-800)/800)**2;
 function strip(y,b,d,depth,fill){
  ctx.beginPath();ctx.moveTo(0,y+b);ctx.quadraticCurveTo(800,y-b,1600,y+b);ctx.lineTo(1600,y+d+depth);ctx.quadraticCurveTo(800,y+d-depth,0,y+d+depth);ctx.closePath();ctx.fillStyle=fill;ctx.fill();
 }
 function lit(x,y,ww,hh,c,blur=0,angle=0){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.shadowColor=c;ctx.shadowBlur=blur;ctx.fillStyle=c;ctx.fillRect(-ww/2,-hh/2,ww,hh);ctx.restore()}
 strip(210,-133,47,-37,'#101f3b');strip(209,-138,7,-136,'#263557');
 strip(221,-119,20,-83,'#050e23');strip(246,-80,20,-54,'#071733');
 for(let i=0;i<1800;i++){
  let x=rnd()*1600,y=curve(x,239,-102)+rnd()*(20+Math.abs(x-800)*.025);
  lit(x,y,rnd()*5,1.6,rnd()>.46?'#5385bb29':'#a4c6ff29')
 }
 for(let x=0;x<=1600;x+=80){
  const f=(x-800)/800,y=curve(x,225,-126),s=.55+.67*Math.abs(f);
  if(x%160===0)halo(x,y,100*s,39*s,x<900?'#659eff90':'#ede3ff86');
  for(let k=-3;k<=3;k++)lit(x+k*9*s,y-k*3.1*f*s,6*s,4*s,'#daedff',9,-f*.34)
 }
 strip(252,-66,8,-57,'#16294d');strip(256,-59,3,-59,'#34538e');strip(266,-42,22,7,'#071127');
 let mix=ctx.createLinearGradient(0,0,1600,0);for(const [n,c] of [[0,'#138cff'],[.43,'#1675e6'],[.5,'#5690df'],[.57,'#d73848'],[1,'#f0153e']])mix.addColorStop(n,c)
 ctx.shadowBlur=12;ctx.shadowColor='#4284ff';strip(267,-44,2,-43,mix);ctx.shadowBlur=0;
 band(274,[[0,'#172c55'],[.24,'#10244d'],[.7,'#091635'],[1,'#030b1d']]);
 strip(273,9,2,12,'#366bb0a6');strip(273,11,29,54,'#0b1b38');
 for(let s of [0,1]){
  ctx.save();if(s){ctx.translate(1600,0);ctx.scale(-1,1)}
  let primary=s?'#ff344f':'#078cff',soft=s?'#fd153755':'#1474ff67';
  halo(86,454,557,359,soft);halo(140,593,394,96,soft);
  for(let j=0;j<4;j++){
   ctx.beginPath();ctx.moveTo(0,309+j*42);ctx.quadraticCurveTo(181,282+j*24,615,275+j*4);ctx.strokeStyle=j===1?primary:'#08172c99';ctx.lineWidth=j===1?3:2;ctx.shadowColor=primary;ctx.shadowBlur=j===1?15:0;ctx.stroke()
  }
  ctx.shadowBlur=0;
  for(let j=0;j<5;j++){
   ctx.beginPath();ctx.moveTo(710-j*48,291);ctx.lineTo(541-450*j,900);ctx.strokeStyle='#040d2269';ctx.lineWidth=2;ctx.stroke();
  }
  for(const y of [405,633]){
   lit(71,y,258,3,primary,20,-.33);lit(40,y+11,140,2,'#f2faff',7,-.33);halo(98,y,180,33,soft)
  }
  for(let k=0;k<45;k++){let x=rnd()*650;lit(x,curve(x,262,-42),rnd()*23,1.5,k%3?primary:'#fff1ca',8,(800-x)*.00015)}
  ctx.restore()
 }
 halo(800,254,433,112,'#176ff857');halo(800,469,640,247,'#2443a72b');halo(800,880,870,271,'#000415bf');
 for(let k=0;k<8500;k++)lit(rnd()*1600,292+rnd()*600,rnd()*10,1,rnd()<.5?'#c6eeff05':'#00000006')
}
drawArena()
