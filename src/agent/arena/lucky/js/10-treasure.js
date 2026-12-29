function initSpoils(z){
  const strike=z.kind==='strike',hold=z.kind==='hold',person=users8[z.owner],cap=strike?0:hold?limit8(z):z.unit*4;
  const readout=document.createElement('output');
  readout.id='owner8';
  readout.style.cssText='position:absolute;inset:0 auto auto 0;overflow:hidden;clip-path:inset(50%);width:1px;height:1px;padding:0;border:none;pointer-events:none;white-space:nowrap;animation:none';
  readout.setAttribute('aria-live','off');
  mask.appendChild(readout);
  if(strike) v.setAttribute('aria-label',z.action+person[1]+'牌馆 · '+person[0]+' ID '+person[2]);
  else v.setAttribute('aria-label',person[0]+'的牌馆，ID '+person[2]+'。最高可偷 '+cap+' 金币。'+(hold?'按住偷取，松手躲避。':'选三个宝箱，遇守卫立即结束。'));
  const house=person[0]+'的牌馆';
  const h=spoils={strike,hold,person,house,cap,readout,capLabel:strike?'最高可得':'最高可偷',caption:strike?'已获赏金':hold?'袋中金币':'已偷取',base:z.total||0,
    volleys:[],flight:[],lastGain:0,numberAt:-3,before:0, mood:'',moodAt:0, flash:-10,
    portrait:paint(canvas(228,228),()=>{
      rr(0,0,228,228,0,ly(0,228,'hsl('+person[3]+' 62% 54%)','#142456'));
      const crop=[[1668,0,499],[1098,125,478],[19,0,489],[575,116,483]][z.owner%4];
      c.drawImage(faces,...crop,crop[2],0,0,228,228);
    })};
  h.bar=paint(canvas(720,142),()=>{
    c.lineJoin='round'; c.lineCap='round';
    // 上层固定显示馆主和开局金额，不随取走的金币变化。
    rr(73,17,607,110,35,'#020e28c9');
    rr(71,11,607,110,34,ly(11,112,'#fff8bf','#ffce65','#cf8435','#ffeeb5'),2,'#8e5727');
    rr(75,15,599,102,30,ly(15,102,'#326498','#17386b','#102349','#122951'),2,'#fffff5');
    rr(82,21,585,90,25,ly(21,88,'#143567','#0d214b','#112c54'),1.5,'#3774bc');
    path('M123 18H637Q672 19 670 46Q475 62 135 54Z',ly(17,39,'#85cdff40','#96f6ff00'));
    path('M374 33V99',null,2,ly(33,66,'#ffc44d00','#ddd8ae','#ffc44d00'));
    path('M374 60l5 6 -5 6 -5 -6Z','#ffe8ad');
    label(house,258,46,34,'#fff3ce','#06142c',950,4);
    label('ID '+person[2],258,86,25,'#c5e5ff',null,700);

    c.drawImage(token[0],534,42,48,48);

  });
  h.tray=paint(canvas(480,120),()=>{
    const band='M16 11L464 11Q449 11 436 41L419 76Q412 91 385 91H95Q68 91 61 76L44 41Q31 11 16 11Z';
    path(band,ly(16,77,'#70e6ff','#1578e6','#1251a8','#123471'),8,'#061b49');
    path(band,ly(19,73,'#1677dc','#1885ef','#145cc6','#0e3c99'),3,'#82ddff');
    path('M43 22H437L427 45Q242 69 53 45Z',ly(21,36,'#c8ffff4a','#afe9ff00'));
    path('M94 85H385',null,2,lx(94,291,'#60f4ff00','#a4ffff','#60f4ff00'));
    for (const j of [-1,1])group(240+j*157,55,1,0,1,()=>path('M0 -6L5 0 0 6 -5 0Z','#80ddff'));
    label(h.caption,h.strike?161:168,54,32,'#f2fcff','#083375',900,5);
  });
}
function markAnger(x,y,size,ts){
  group(x,y,size,.22*Math.sin(15*ts),1,()=>{
    halo(0,0,64,64,'#ff2306',.83);
    c.lineCap='round';
    for(const w of [14,9])for(let j=0;j<4;j++) group(0,0,1,j*P/2,1,()=>{
      path('M-24 -6 Q-7 -6 -6 -24',null,w,w===14?'#fff7cc':'#fc2645');
    });
  });
}
function sweatMark(x,y,k){
  group(x,y+20*k,1-.21*k,.3,1-.62*k,()=>{
    path('M0 -21C-4 -12 -15 -3 -14 6C-12 26 13 25 14 6 Q13 -4 0 -21Z',ly(-23,40,'#dbfdff','#47d7ff','#1d79ff'),3,'#e8fdff');
    el(-6,5,3.2,5,'#fff');
  });
}
function raidPortrait(h,x,y,scale,time){
  const age=time-h.moodAt, on=!reduced;
  const mood=h.mood, angry=mood==='angry', hot=mood==='shock', sweat=mood==='sweat';
  const j=on?Math.exp(-6*age):0;
  const wobble=(angry?7*Math.sin(36*age):sweat?3*Math.sin(31*age):0)*j;
  const pop=on?Math.sin(P*s(age,0,.205))*(hot?.21:angry?.14:sweat?.08:0):0;
  const rim=h.blocked?'#72dcff':angry?'#ff4330':hot?'#ffd047':sweat?'#49cbff':'#ffbc52';
  group(x+wobble,y,scale*(1+pop),angry?.123*j*Math.sin(53*age):hot?-.10*j:0,1,()=>{
    halo(0,0,107,103,rim,h.mood==='calm'?.21:.72);
    rr(-60,-56,120,120,32,'#060b27cc');
    rr(-60,-60,120,120,31,ly(-60,120,'#ffffce',rim,angry?'#ee4530':'#be7430','#fff1a0'),2,'#fff2c4');
    rr(-54,-54,108,108,25,'#09163a',1.5,'#6f330a');
    c.save();
    rr(-51,-51,102,102,23,'#10183b'); c.clip();
    const mag=1+(hot?.12:angry?.1:0);
    c.drawImage(h.portrait,-51*mag,-51*mag,102*mag,102*mag);
    if(angry)rr(-52,-52,104,104,0,ly(-52,104,'#ff28187a','#ff531300'));
    c.restore();
    path('M-51 -38Q-48 -54 -29 -55H11',null,3,'#ffffeb');
    if(sweat){
      const k=on?(age*1.66)%1:.35;
      sweatMark(-50,-23,k);
      group(-36,-1,.67,0,1,()=>sweatMark(-44,-16,(k+.49)%1));
    } else if(angry) {
      markAnger(-44,-33,.93,on?age:0);
      if(on)markAnger(42,-34,.57,age+.4);
    } else if(hot) {
      group(-61,-27,1,-.19,1,()=>{
        label('!!',0,0,52,'#f46a09','#632108',1000,10);
        label('!!',0,-4,52,'#ffdb19','#fffabc',1000,4);
      });
      spark(48,-37,21+13*(on?Math.sin(20*age):0));
      spark(-42,48,17);
    }
  });
}
function lootCoin(x,y,d,p,i,alpha){
  group(x,y,1,.15*Math.sin(p*9+i),alpha,()=>{
    const face=.18+.82*Math.abs(Math.cos(2.5*P*p+i*.95));
    c.scale(face,1);
    c.drawImage(token[0],-d/2,-d/2,d,d);
    if(face>.9)spark(-.28*d,-.24*d,d*.24);
  });
}
// 金币在起点弹起，随后沿弧线收束到计数器的金币槽。返还时沿反方向落进箱子。
function flyLoot(a,b,p,i,kind){
  if(p<=0||p>=1||reduced)return;
  const box=kind==='box',back=kind==='back';
  const dx=b.x-a.x,dy=b.y-a.y;
  const spread=Math.sin(i*2.377+.32),sway=Math.cos(i*4.7);
  function point(u){
    const pull=box?s(u,.14,1)**1.68:back?u**1.63:u**1.16;
    const lift=Math.sin(P*u);
    const x=a.x+dx*pull+(box?182*spread:back?106*spread:-44+36*spread)*lift;
    const y=a.y+dy*pull - (box?103+49*sway:back?20+23*sway:64+19*sway)*lift;
    return [x,y];
  }
  const [x,y]=point(p),[px,py]=point(Math.max(0,p-.096));
  const size=(box?53:back?39:36)*(1+.33*Math.sin(P*p)-.45*p);
  const opacity=at(p,0,.08)*(1-at(p,.92,1));
  group(x,y,1,Math.atan2(y-py,x-px),opacity,()=>{
    const w=Math.max(5,Math.hypot(x-px,y-py)*1.25);
    path('M0 -9L-'+w+' 0L0 9Z',lx(-w,w,'#ffd74900','#fff4a2cf'));
    halo(-7,0,size*.91,size*.74,'#ffae02',.34);
  });
  lootCoin(x,y,size,p,i,opacity);
  if(!(i%2))spark(px,py,13*opacity);
}
function lootPop(x,y,age,power){
  if(reduced||age<0||age>.27)return;
  const k=age/.27;
  halo(x,y,76,62,'#ffed5c',power*(1-k));
  el(x,y,21+22*k,21+22*k,null,3*(1-k)+.1,'rgba(255,246,157,'+power*(1-k)+')');
  for(let i=0;i<6;i++){
    const a=T*i/6+.4;
    spark(x+Math.cos(a)*(26+25*k),y+Math.sin(a)*(21+23*k),power*(1-k)*16);
  }
}
// 数字只翻动发生变化的位。金额在每个采样点取自当前展示值，绝不反向回写结算。
function lootDigits(value,x,y,size,h,now,fall,final,space=0){
  const a=''+value, before=''+h.before;
  const u= reduced||final||a.length!==before.length ? 1:out(s(now-h.numberAt,0,fall?.039:.056));
  const ink=fall&&!final?['#ffe7d3','#ffb49a','#ff6759']:['#ffffe7','#ffe879','#ffb624'];
  c.save();
  c.font='1000 '+size+'px Arial';
  const cell=c.measureText('8').width+space,w=cell*a.length;
  rr(x-w*.5-10,y-size*.49,w+20,size*1.07,0,null);c.clip();
  function stamp(d,cx,cy){
    label(d,cx,cy+.055*size,size,fall&&!final?'#a52127':'#aa510e','#462015',1000,size*.11);
    label(d,cx,cy,size,ly(cy-size*.4,size*.82,...ink),'#69280d',1000,size*.043);
  }
  for(let k=0;k<a.length;k++){
    const cx=x+cell*(k+.5-a.length*.5),prev=before[k+before.length-a.length];
    if(u<1&&prev&&prev!==a[k]) {
      const jump=size*(fall?-1:1);
      stamp(prev,cx,y-u*jump);
      stamp(a[k],cx,y+(1-u)*jump);
    }else stamp(a[k],cx,y);
  }
  c.restore();
}
function drawSpoils(data) {
  const h=spoils;
  const {now,value,alert,angry,finish,loss}=data;
  const full=h.strike ? data.face==='shock' : value>=h.cap;
  const mood=data.face || (angry?'angry':full?'shock':value*2>=h.cap?'sweat':'calm');
  if(h.mood!==mood){h.mood=mood;h.moodAt=now;}
  if(value!==h.lastGain){
    h.before=h.lastGain;
    h.lastGain=value;h.numberAt=now;
  }
  const perfect=data.perfect;
  const closing=finish>=0;
  const u=closing?(reduced?1:at(finish,0,payout8.glide/1000)):0;
  const appear=reduced?1:at(data.intro,.485,.685);
  const down=14*(1-u)-32*(1-appear),visible=1-at(u,0,.54);
  const pop=reduced?0:Math.sin(P*s(now-h.flash,0,.138))*(h.hold?.082:.13);
  const mid=closing&&u>.45;
  const moodLabel={calm:'平静',sweat:'冒汗',shock:'震惊',angry:'生气',guard:'防住'}[mood];
  const headline=h.strike ? data.summary : '从'+h.house+'偷得';
  const say=mid?(perfect?'完美偷袭，':'')+headline+' '+value+' 金币':h.house+' ID '+h.person[2]+' '+h.capLabel+' '+h.cap+' '+h.caption+' '+value;
  if(h.readout.textContent!==say)h.readout.textContent=say;
  if(h.readout.dataset.mood!==moodLabel)h.readout.dataset.mood=moodLabel;
  if(!appear)return;
  if(u>0) {
    rr(0,0,W,H,0,'rgba(3,8,30,'+(.69*u)+')');
    halo(836,446,449,310,'#05081e',.86*u);
    halo(836,538,285,103,loss?'#f55c34':'#ffb41d',.22*u);
  }
  if(perfect) perfectShow(perfect.open,perfect.age,finish,u);
  const x=lootTarget.x;
  group(0,down,1,0,appear,()=>{
    group(0,-20*u,1,0,visible,()=>{
      if(alert){
        const k=reduced?.55:.64+.25*Math.cos(now*29);
        halo(834,161,300,99,loss?'#ff3b15':'#ffc01a',k);
        
      }
      c.drawImage(h.tray,596,104);
      if(alert){
        path('M633 128L656 179Q663 195 695 195H977Q1009 195 1016 179L1039 128',null,5,loss?'#ff6931':'#ffc646');
      }
      c.drawImage(h.bar,476,2);
      label(h.capLabel,938,68,29,'#dbeeff','#071731',800,3);
      label(String(h.cap),1095,68,h.cap>99?41:46,ly(49,35,'#fffbd6','#ffe788','#ffbd3f'),'#351928',1000,5);
    });
    const px=perfect ? mix5(551,672,u)-167*Math.sin(u*P) : mix5(551,836,out(u));
    const py=mix5(67,perfect ? 718 : 277,u)-29*Math.sin(u*P);
    raidPortrait(h,px,py,perfect ? 1-.29*u : 1+.33*u,closing?now-Math.max(0,finish-payout8.glide/1000):now);
    if(h.blocked)group(px,py,1+.33*u,0,1,()=>strikeShield(data.age));
    const captionAlpha=at(u,.70,1);
    if(perfect && captionAlpha>0)group(881,718,1,0,captionAlpha,()=>{
      label(headline,0,0,36,'#fff6da','#0d1733',850,6);
    });
    if(!perfect && captionAlpha>0)group(836,404-170*(1-u),1,0,captionAlpha,()=>{
      label(headline,0,0,45,'#fff6da','#0d1733',950,8);
      if(data.message)label(data.message,0,237,36,'#ffca93','#0a1132',850,5);
    });
    const countScale=1+pop*(1-u);
    const ty=mix5(159,perfect?571:523,u);
    const sz=mix5(51,121,u);
    const space=perfect ? 7*u : 0;
    const textWidth=(''+value).length*(.557*121+space);
    const numX=mix5(936,931,u),coinX=mix5(x,836-textWidth/2-(perfect?49:42),u);
    const dia=mix5(50,102,u)*(1+pop);
    group(coinX,ty,1,0,1,()=>{
      halo(0,0,dia*.89,dia*.85,'#ffbb26',.26+pop*2);
      c.drawImage(token[0],-dia/2,-dia/2,dia,dia);
      if(u<.1&&!loss)lootPop(0,0,now-h.flash,h.hold||h.strike ? .72 : 1);
    });
    group(numX,ty,countScale,0,1,()=>{
      if(u>.78)group(-textWidth/2-40,2,1,0,captionAlpha,()=>{
        label('+',0,0,92,'#ffe074','#562303',1000,7);
      });
      lootDigits(value,0,0,sz,h,now,loss,mid,space);
    });
    if(u>.85) spark(925+textWidth/2,perfect?529:481,19*captionAlpha);
    if(full&&!angry&&!reduced){
      const burst=s(now-h.moodAt,0,.49);
      for(let i=0;i<12;i++){
        const a=i*T/12;
        spark(px+(82+57*burst)*Math.cos(a),py+(79+48*burst)*Math.sin(a),24*(1-burst));
      }
    }
  });
}
// 完美偷袭只检查三个不同的金币箱。收益完全沿用原来的开箱计算。
function perfectBoxes(z) {
  return z.kind==='box' && z.done && z.opened.length===3 && new Set(z.opened).size===3 &&
    z.opened.every(n=>n!==z.guard && n!==z.empty);
}
function previewPerfect() {
  const idle=[240,480,800][tier8];
  picks={kind:'box',showcase:true,tier:tier8,owner:1+3*tier8,idle,unit:idle/16,
    opened:[],guard:0,empty:2,vault:false,total:0,done:false};
  raidView();
}
function revealChest(z,n) {
  if(n<0 || n>=5 || z.done || z.opened.includes(n)) return;
  if(!z.firstAt) z.firstAt=Date.now();
  z.opened.push(n);
  const unit=z.unit || 15;
  z.gain=(n===z.guard || n===z.empty) ? 0 : z.total===2*unit ? 2*unit : unit;
  z.total+=z.gain;
  z.done=n===z.guard || z.opened.length===3;
  if(!z.showcase) {
    state.coins+=z.gain;
    if(z.done) saveRaid8(z,n===z.guard,z.total);
    save();
  }
  raidView(n);
  if(!z.showcase){refresh();line();}
}
function chestResultTime(z) {
  return perfectBoxes(picks) ? (reduced ? .50 : 1.02) : z.gain ? .86 : .68;
}
// 三颗星在箱盖内点亮，然后跟随各自箱位飞到同一块结算画面。
let victoryStarArt;
function prizeStar() {
  if(victoryStarArt) return victoryStarArt;
  victoryStarArt=paint(canvas(240,240),()=>{
    c.translate(120,119);
    c.lineJoin='round';
    const pts=Array.from({length:10},(_,i)=>{
      const a=i*P/5, scale=i%2?52:100;
      return [Math.sin(a)*scale,-Math.cos(a)*scale];
    });
    const shape='M'+pts.map(p=>p.join(' ')).join('L')+'Z';
    group(0,6,1,0,1,()=>path(shape,'#c35b0a',13,'#6b3412'));
    group(0,5,1,0,1,()=>path(shape,'#d77509',9,'#e78314'));
    path(shape,ly(-99,195,'#fffadd','#fffab4','#ffcd44','#ffef99'),10,'#ffef99');
    path(shape,ly(-97,179,'#fffde5','#ffc535','#ff9406','#ffde65'),4,'#ffffeb');
    const fills=['#ffd337','#fff5a4','#ffcc27','#f89c03','#ffbf15','#f07b00','#ffa310','#fff18d','#ffdc32','#ffffcc'];
    group(0,0,.88,0,1,()=>{
      pts.forEach(([x,y],i)=>{
        const p=pts[(i+1)%10];
        path('M0 -1L'+x+' '+y+'L'+p.join(' ')+'Z',fills[i],1.5,fills[i]);
      });
    });
    halo(0,-12,48,43,'#ffffbb',.61);
    path('M-80 -24L-37 -31L-16 -65L-32 -26Z','#ffffef');
  });
  return victoryStarArt;
}
function treasureHalo(k){
  if(!k)return;
  halo(0,-48,233,207,'#ffb018',.88*k);
  halo(0,-63,170,137,'#fff5a3',.62*k);
  group(0,-19,1,0,.73*k,()=>{
    for(let j=-2;j<=2;j++)group(0,0,1,j*.47,1,()=>{
      path('M-8 0L-31 -200L33 -200L6 0Z',ly(-202,180,'#ffe17e00','#ffdd64ac'));
    });
  });
}
function goldSprig(dir) {
  group(836+dir*287,406,1,0,1,()=>{
    c.scale(dir,1);
    path('M8 46Q85 37 106 -58',null,3,'#ffd172');
    for(let j=0;j<6;j++){
      const t=j/6;
      const x=9+151*t-54*t*t,y=46-18*t-86*t*t;
      group(x,y,1-t*.16,.01-t*1.02,1,()=>{
        path('M0 0Q11 -27 32 -27Q25 -5 0 0Z',ly(-28,30,'#fff9c2','#ffc141','#cd6810'));
        path('M6 1Q30 19 52 4Q32 -5 6 1Z',ly(-2,15,'#fffad0','#ffc73e','#c76b18'));
      });
    }
  });
}
function perfectShow(open,age,finish,u) {
  const still=reduced;
  const clock=still ? 1.85 : age;
  const glow=still?u:at(finish,.015,.37);
  const stage=still?u:bo(s(finish,.31,.61));
  const head=still?u:at(finish,.31,.52);
  if(glow>0)group(836,384,1,0,glow,()=>{
    halo(0,32,711,452,'#052365',.91);
    halo(0,-81,456,284,'#ffac17',.46);
    for(let i=0;i<22;i++)group(0,0,1,i*T/22+.076*clock,.57,()=>{
      const len=i%2 ? 476 : 610;
      path('M0 0L-45 -'+len+'L52 -'+len+'Z',ly(-len,len,'#fff1cf00','#ffcf5725','#ffd26884'));
    });
    for(let j=0;j<30;j++){
      const a=j*2.399, r=329+(j*47%279);
      const px=r*Math.sin(a), py=r*.63*Math.cos(a)-12*Math.sin(clock*2+a);
      if(Math.abs(px)<278 && py>-104)continue;
      const k=(Math.cos(j*8+clock*3)+1)/2;
      if(j%4===0)spark(px,py,8+14*k);
      else el(px,py,1+2*k,1+2*k,j%2?'#ffe789':'#aff7ff');
    }
  });
  const order=open.slice().sort((a,b)=>chests5[a][0]-chests5[b][0]);
  order.forEach((n,i)=>{
    const [x,y]=chests5[n],dir=i-1;
    const appear=still?1:s(clock,.215+.045*i,.525+.045*i);
    if(!appear)return;
    const travel=still?u:at(finish,-.13+Math.abs(dir)*.035,.35+(!dir ? .055 : 0));
    const arrive=still?0:Math.sin(P*s(finish,.30+.045*(1-Math.abs(dir)),.54+.045*(1-Math.abs(dir))));
    const radius=(dir?67:93), size=mix5(43*bo(appear),radius,travel)*(1+.115*arrive);
    const tx=836+dir*164,ty=dir?229:182;
    const sx=x,sy=y-26-65*out(appear);
    const loc=v=>[mix5(sx,tx,v)+dir*68*Math.sin(v*P),mix5(sy,ty,v)-Math.sin(v*P)*(dir?80:43)];
    const [ax,ay]=loc(travel);
    if(travel>0 && travel<1 && !still){
      for(let m=1;m<12;m++){
        const [bx,by]=loc(Math.max(0,travel-.017*m));
        halo(bx,by,49-3*m,41-2*m,'#ffcb40',.53*(1-m/12)*Math.sin(travel*P));
      }
    }
    group(ax,ay,1,dir*.18*travel+Math.sin(P*travel)*(dir||1)*.28,at(appear,0,.55),()=>{
      halo(0,0,size*1.94,size*1.84,'#ffae00',.58+.37*arrive);
      c.drawImage(prizeStar(),-size*1.2,-size*1.2,2.4*size,2.4*size);
      spark(-size*.64,-size*.29,size*(.21+.19*Math.abs(Math.sin(clock*3+i))+arrive*.24));
    });
  });
  if(head>0)group(836,401+18*(1-head),.88+.12*stage,0,head,()=>{
    c.translate(-836,-401);
    for(const dir of [-1,1])goldSprig(dir);
    const size=118;
    // 给汉字的内白和描边留出空间，各端不依赖字距属性。
    const stamp=(offset,fill,line,w)=>Array.from('完美偷袭').forEach((ch,i)=>{
      label(ch,(i-1.5)*134,offset,size,fill,line,800,w);
    });
    group(836,396,1,0,1,()=>{
      c.transform(1,0,-.112,1,0,0);
      stamp(8,'#98500d','#081939',12);
      stamp(5,'#cd7117','#8c4310',5);
      stamp(0,ly(-58,118,'#ffffff','#fff6c6','#ffdb73','#ffae25','#ffdf7d'),'#fffac6',1.35);
      if(!still && finish<1.13){
        const p=s(finish,.53,1.13),x=-348+705*p;
        stamp(0,lx(x-54,108,'#ffffff00','#ffffffe0','#ffffff00'),null);
        spark(x,Math.sin(2*P*p)*30,24*Math.sin(P*p));
      }
    });
    rr(492,481,688,3,0,lx(492,688,'#ffbd3000','#ffcf62','#fff7ac','#ffcf62','#ffbd3000'));
    spark(836,482,15);
  });
}

function chestBurst(n,now,gain){
  const [x,y]=chests5[n], count=gain>picks.unit?11:7;
  // 同时保留前一箱未落地的金币，连点下一箱也不会截断已经开出的奖励。
  for(let i=0;i<count;i++){
    const portion=Math.floor((i+1)*gain/count)-Math.floor(i*gain/count);
    const start=now+.175+.16*i/(count-1);
    spoils.volleys.push({x,y:y-48,start,land:start+.343+.084*i/(count-1),portion,index:i+n*7});
  }
}
function chestPrompt(t){
  rr(580,837,512,76,38,'#061534bd',2,'#88bdff7a');
  label(picks.showcase?'自动开箱':'选一个宝箱',730,874,35,'#fff6d5','#07112a',900,4);
  for(let i=0;i<3;i++){
    const lit=i<3-picks.opened.length;
    group(895+i*68,874,.76,0,lit?1:.29,()=>{
      el(0,0,34,34,ly(-34,68,'#f1ffff','#8adaff'),3,'#fff');
      c.drawImage(token[2],-37,-37,74,74);
    });
  }
}
function boxSpoils(t,d,guard,resultAt) {
  const h=spoils;
  let amount=h.base;
  for(const q of h.volleys){
    const u=s(t,q.start,q.land);
    if(!reduced && u>0 && u<1)flyLoot(q,lootTarget,u,q.index,'box');
    if(t>=q.land){
      h.flash=Math.max(h.flash,q.land);
      amount+=q.portion*at(t,q.land,q.land+.064);
    }
  }
  const ending=picks.done && d>=resultAt;
  const value=reduced||ending ? picks.total: Math.round(amount);
  const perfect=perfectBoxes(picks) ? {open:picks.opened,age:d} : null;
  drawSpoils({intro:t,now:t,value,perfect,alert:guard&&d>.075,angry:guard&&d>.075,loss:false,finish:ending?d-resultAt:-1});
}
function holdSpoils(h,f,ms,end,gain) {
  const hud=spoils,now=(ms+end)/1000,z=h.board;
  const loss=h.done&&h.gross>z.total;
  const value=loss&&!reduced?Math.round(mix5(h.gross,z.total,at(end,65,425))):gain;
  const start=h.done?h.pauseMs / 1000:0;
  if(!reduced && !h.done){
    // 手动接管后节奏加快。松手后数字立即冻结，只让余下的金币轻轻落袋。
    if(f.working && now>=(hud.nextCoin||0)){
      hud.flight.push({born:now,index:(hud.seq=(hud.seq||0)+1)});
      hud.nextCoin=now+(f.manual?.106:.228);
    }
    hud.flight=hud.flight.filter(q=>now-q.born<.314);
    for(const q of hud.flight) {
      const u=s(now-q.born,0,.279);
      if(u>=1){hud.flash=Math.max(hud.flash,q.born+.279); continue;}
      flyLoot({x:512,y:425},lootTarget,u,q.index,'bag');
    }
  }
  if(loss && end<485 && !reduced) {
    for(let i=0;i<7;i++) {
      const u=s(end-i*22,30,343);
      flyLoot(lootTarget,{x:836,y:402},u,i,'back');
    }
  }
  drawSpoils({intro:h.intro,now,value,alert:f.warning||f.watching||h.caught,angry:h.caught,loss,
    message:h.caught?(loss?(z.skill===3?'被发现 · 保留七成':'被发现 · 保留一半'):'逃脱成功'):'',
    finish:h.done?end/1000-start:-1});
}

// 两种偷袭共用眼罩亮相、合幕、推进和退场。转场时钟独立于按住后的收益计时。
// 两种偷袭统一结算。数字先落稳，面板再平移，完整金额停留后直接溶入对局结算页。
const payout8 = { glide: 420, read: 1650, fade: 360, normal: 200, loss: 540 };
const rest8 = () => (reduced ? 0 : payout8.glide) + payout8.read;
function fadeRaid8(time, exitAt) {
  if (time < exitAt) return false;
  const k = at(time,exitAt,exitAt+payout8.fade);
  if (k >= 1) {
    if(mode==='raid' && picks?.showcase) comparison8();
    else finishFilm();
    return true;
  }
  v.style.opacity = String(1-k);
  return false;
}
function readyHint8() {
  group(836,683,1,0,1,()=>{
    label('看到',-99,0,39,'#fff6de','#081633',900,6);
    group(-21,0,1,-.14,1,()=>{
      halo(0,0,49,48,'#ff9e22',.45);
      label('!',0,1,64,'#aa4e10','#341232',1000,9);
      label('!',0,-3,64,'#ffdb32','#fff5ba',1000,3);
    });
    label('就松手',79,0,39,'#fff6de','#081633',900,6);
  });
}

const raidInDuration = .70;
function raidStage(t, drawRoom) {
  const f = reduced ? 1 : s(t, .02, raidInDuration);
  c.clearRect(0, 0, W, H);
  if (f < .5) {
    rr(0, 0, W, H, 0, 'rgba(5,12,32,' + (.68 + .23 * out(s(t, 0, .2))) + ')');
    group(836, 433, bo(s(t, 0, .26)), 0, 1, () => {
      halo(0, 0, 534, 321, '#2dafff', .9);
      spiral(0, 0, 412, t, .35, '#79ebff');
      c.drawImage(token[2], -202, -202, 404, 404);
      glints(0, 0, 273, 158, t, 18);
    });
  } else {
    const zoom = reduced ? 0 : .15 * (1 - out(s(t, .32, .91)));
    drawRoom(zoom);

  }
  if (!reduced) {
    rollIn(f);
  }
}
function beginRaidStage(kind) {
  show(kind);
  initSpoils(picks);
  // 不让上一帧的底牌或结算控件在等待贴图时透出。
  rr(0, 0, W, H, 0, '#071937');
  v.hidden = false;
  mask.style.background = 'transparent';
  mask.style.backdropFilter = 'none';
}

// 节点时间相对于手动开局或小蓝接管。按键事件也先核算上一个时间段，避免掉帧或在回头后立刻松手绕过判定。
