function openRaid() {
  const session = state.raidSession;
  if (!session) return;
  clearTimeout(delayed);
  picks = session.board;
  if (!picks.kind) {
    picks.kind = 'box';
    picks.owner = 0;
    picks.idle = (picks.unit || 15) * 16;
  }
  picks.started = true;
  save();
  refresh();
  if (picks.kind === 'hold') beginHold8();
  else raidView();
}
let sneak = null;
const chests5 = [
  [329, 390], [836, 390], [1343, 390],
  [563, 680], [1109, 680],
];
// 共用一套箱体和锁牌，箱盖围绕后铰链转动。箱底和接触阴影留在原处。
const treasureAtlas = new Image();
treasureAtlas.src = '{{asset:lucky/chests.webp}}';
const finishes = new Map();
function woodFinish(tier) {
  if (tier === 0) return treasureAtlas;
  if (finishes.has(tier)) return finishes.get(tier);
  const sheet = canvas(treasureAtlas.width, treasureAtlas.height);
  const g = sheet.getContext('2d');
  g.drawImage(treasureAtlas, 0, 0);
  // 木纹沿用同一明暗关系，档位只影响红漆，不染金币、金边和锁扣。
  const pixels = g.getImageData(0,0,sheet.width,sheet.height), buf = pixels.data;
  const [r,g1,b] = [[0,0,0],[.05,.47,1],[1,.32,-.06],[.52,.15,1]][tier];
  for (let i=0; i<buf.length; i+=4) {
    if (!buf[i+3]) continue;
    const red=buf[i], green=buf[i+1], blue=buf[i+2];
    const sat=red-blue;
    if(sat < 9 || red <= green) continue;
    const k = at((red-green)/sat,.49,.73)*at(sat,9,36);
    if(!k) continue;
    buf[i] += ((blue+sat*r)-red)*k;
    buf[i+1] += ((blue+sat*g1)-green)*k;
    buf[i+2] += sat*b*k;
  }
  g.putImageData(pixels,0,0);
  finishes.set(tier,sheet);
  return sheet;
}
function boxArt5(f, coins=false, tier=0, shine=0) {
  const sheet=woodFinish(tier);
  const part=(mid,start,end,top,bottom)=>{
    if(bottom-top>.01)c.drawImage(sheet,mid-280,start,560,end-start,-140,top,280,bottom-top);
  };
  // 关箱、掀盖、开箱三种视角的锁扣和底座共用一条基线。
  if(f<=0){
    part(316,136,548,-106,100);
    if(shine>0) spark(-86,-80,shine*15);
    return;
  }
  const hinge=-39;
  part(coins ? 931:316,917,1195,hinge,100);
  if(f<1){
    const lip=5-44*s(f,0,.32);
    const roof=-106-58*f;
    if(f<.32){
      part(316,136,377,roof,lip);
    }else{
      const sweep=s(f,.32,1);
      const crown=hinge-90*sweep;
      const mid=at(sweep,.18,.73);
      part(931,94,248,roof,crown);
      part(931,248,310,crown,hinge+.5);
      group(0,0,1,0,mid,()=>part(316,650,919,roof,hinge+.5));
    }
    // 搭扣固定于下半箱，起盖时不随上盖漂移。
    if(f<.32)c.drawImage(sheet,251,358,130,124,-32.5,5,65,62);
  } else part(316,650,919,-164,hinge+.5);
  if(coins){
    const reveal=at(f,.32,.85);
    group(0,0,1,0,reveal,()=>{
      part(931,886,1029,-54.5,17);
      halo(0,-34,128,63,'#ffb628',.22);
      if(shine>0)spark(42,-47,13*shine);
    });
  }
}
// 空箱只透出空的绒面内衬。开盖带起浅色尘团，散去后留下一点暗部。
function emptyChest(phase,age) {
  if (phase<.5) return;
  group(0,-16,1,0,at(phase,.5,1),()=>{
    el(0,7,79,6,'#0a0e223b');
    el(0,6,58,4,'#080d242e');
  });
  if(reduced || age<.16 || age>=.82) return;
  const u=s(age,.16,.82);
  for (let i=0;i<3;i++) {
    const side=[-1,1,.18][i];
    const q=s(u,.085*i,.88+.06*i), p=out(q);
    const a=at(q,0,.16)*(1-at(q,.26,1));
    if(!a)continue;
    const x=side*(13+53*p), y=-10-([58,49,83][i])*p-16*q;
    group(x,y,(.42+.70*p)*(i===2 ? .69 : 1),side*(-.16+.4*q),a,()=>{
      const shade=ly(-21,36,'#f0f3ffdb','#d1dceec6','#b9c5da7c');
      path('M-19 10C-33 8 -30 -9 -17 -9C-13 -26 11 -21 12 -8C30 -11 32 10 17 11Z',shade);
      path('M-15 -10 Q-9 -21 2 -15',null,2,'#ffffffc2');
    });
  }
  for (let j=0;j<7;j++){
    const q=s(u,.03*(j%4),.81+.06*(j%4)), k=1-at(q,.25,1);
    const dx=(j%2?1:-1)*(12+((j*31)%84)*out(q));
    const dy=-15-(54+(j*19)%64)*q+31*q*q;
    if(q>0 && k>0) el(dx,dy,(2+j%3)*k,(2+j%3)*k,'#dce7efb8');
  }
}
function raidView(n = -1) {
  if (n >= 0) {
    if (!sneak) return;
    const hit = n !== picks.guard && n !== picks.empty;
    sneak.active = n;
    sneak.at = sneak.time;
    sneak.gain = hit ? picks.gain : 0;
    if (sneak.gain) chestBurst(n, sneak.time, sneak.gain);
    return;
  }
  beginRaidStage('raid');
  const serial = runId;
  sneak = { time: reduced || picks.opened.length ? 1 : 0, active: -1, at: -10, gain: 0, last: 0, exit: null };
  Promise.all([boot,artReady]).then(() => {
    if (serial !== runId) return;
    bakeScene();
    function raidFrame(now) {
      if (serial !== runId || mode !== 'raid') return;
      let z = sneak;
      if (z.last) z.time += Math.min(0.085, (now - z.last) / 1000);
      z.last = now;
      clockTime = now / 1000;
      const t=z.time;
      // 固定开箱顺序的演示独立于随机试玩和正式存档。
      if(picks.showcase && !picks.done && t>=1.06+picks.opened.length*.92)
        revealChest(picks,[3,4,1][picks.opened.length]);
      const d=t-z.at, j=z.active;
      const perfect=perfectBoxes(picks);
      const resultAt=chestResultTime(z);
      if (picks.done && d >= resultAt+rest8()/1000 && z.exit === null) z.exit = t;
      if (z.exit !== null && fadeRaid8(t*1000,z.exit*1000)) return;
      raidStage(t, zoom => {
        const guard = picks.guard === j;
        group(836, 470, 1.03 + zoom, 0, 1, () => {
          c.translate(-836, -470);
          c.drawImage(scenery, 0, 0, W, H);
          rr(0, 0, W, H, 0, ly(0, H, '#001339bf', '#16235d97', '#151c5599', '#0d113caa'));
          // 警示只在守卫和馆主头像上显示。
        });
        if (!reduced) glints(836,416,765,312,t,8);
        for (let i = 0; i < 5; i++) {
          const [x, y] = chests5[i], opened = picks.opened.includes(i);
          const age = i===j && !reduced ? d : 6;
          const empty = i===picks.empty, alarm = i===picks.guard;
          const n = opened ? at(age,.04,.265) : 0;
          const scale=(i>2 ? 1.075:1) * (reduced?1:bo(s(t,.31+i*.045,.61+i*.045)));
          const punch = opened ? .035*Math.sin(P*s(age,0,.09))-.035*Math.sin(P*s(age,.09,.27)) : 0;
          const twinkle = reduced ? 0 : Math.pow(Math.max(0,Math.cos(2.35*t - 1.26*i)),10);
          const warm=perfect ? (reduced ? 1 : at(d,.17,.34)*(1-at(d,1,1.38))) : 0;
          const lift=perfect && opened && !reduced ? .048*Math.sin(P*s(d,.20,.53)) : 0;
          group(x,y,scale*(1+lift),0,opened?1:1-.63*warm,()=>{
            if(opened)treasureHalo(warm);
            halo(0,91,177,39,'#0c0c2b',.74);
            el(0,92,114,12,'#11081e45');
            if(!opened)halo(0,-3,168,128,'#ffac31',.16);
            group(0,94,1,0,1,()=>{
              c.scale(1+punch,1-punch);
              c.translate(0,-94);
              boxArt5(n,!empty && !alarm,picks.vault?3:picks.tier,twinkle);
              if(warm && opened && !reduced) {
                spark(-109,-15,29*warm);
                spark(102,14,24*warm);
              }
            });
            if (opened && alarm) {
              const peek=at(age,.09,.27)*(1-at(age,.50,.84));
              group(0,-36-32*peek,.89*bo(s(age,.09,.28)),0,peek,()=>{
                halo(0,0,128,117,'#ff423b',.68);
                jet(0,0,1,-.14,1);
                label('!',94,-45,78,'#ffda46','#bc2320',1000,8);
              });
            } else if(opened && empty) {
              emptyChest(n,age);
            }
          });
        }
        if(!picks.done) chestPrompt(t);
        boxSpoils(t, d, guard, resultAt);
      });
      requestAnimationFrame(raidFrame);
    }
    requestAnimationFrame(raidFrame);
  });
}
function raidTap(x, y) {
  if (!sneak || sneak.exit !== null) return;
  const t = sneak.time;
  if (picks.done && t - sneak.at > chestResultTime(sneak) + .52) {
    sneak.exit = t;
    return;
  }
  if (t < 0.49 || picks.done || t - sneak.at < 0.51) return;
  if(picks.showcase) return;
  const n = chests5.findIndex(([cx, cy]) => Math.abs(cx - x) <= 195 && Math.abs(cy - y) <= 153);
  if (n >= 0) handle('lcPick' + n);
}
