const $ = (n) => document.getElementById(n),
  v = $('lcCanvas'),
  ctx = v.getContext('2d'),
  W = 1672,
  H = 941,
  P = Math.PI,
  T = P * 2;
let c = ctx;
const s = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))),
  out = (x) => 1 - (1 - x) ** 3,
  smooth = (x) => x * x * (3 - 2 * x),
  bo = (x) => 1 + 2.45 * (x - 1) ** 3 + 1.45 * (x - 1) ** 2,
  at = (t, a, b) => smooth(s(t, a, b));
function canvas(w = W, h = H) {
  let a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  return a;
}
function paint(a, f) {
  let save = c;
  c = a.getContext('2d');
  f();
  c = save;
  return a;
}
function group(x, y, z, r, op, f) {
  if (op <= 0 || z <= 0) return;
  c.save();
  c.translate(x, y);
  c.rotate(r);
  c.scale(z, z);
  c.globalAlpha *= Math.min(1, op);
  f();
  c.restore();
}
function grad(g, st) {
  st.forEach((e, i) => (Array.isArray(e) ? g.addColorStop(...e) : g.addColorStop(i / (st.length - 1), e)));
  return g;
}
const ly = (y, h, ...st) => grad(c.createLinearGradient(0, y, 0, y + h), st),
  lx = (x, w, ...st) => grad(c.createLinearGradient(x, 0, x + w, 0), st);
function rr(x, y, w, h, r, color, line = 0, col = '') {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (color) {
    c.fillStyle = color;
    c.fill();
  }
  if (line) {
    c.lineWidth = line;
    c.strokeStyle = col;
    c.stroke();
  }
}
function el(x, y, w, h, cl, l = 0, col = '') {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, T);
  if (cl) {
    c.fillStyle = cl;
    c.fill();
  }
  if (l) {
    c.lineWidth = l;
    c.strokeStyle = col;
    c.stroke();
  }
}
function path(d, fill, line = 0, col = '') {
  let p = new Path2D(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (line) {
    c.strokeStyle = col;
    c.lineWidth = line;
    c.stroke(p);
  }
}
function halo(x, y, a, b, cl, op = 1) {
  group(x, y, 1, 0, op, () => {
    c.scale(a, b);
    let g = grad(c.createRadialGradient(0, 0, 0, 0, 0, 1), [cl, cl + '00']);
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
  });
}
function label(t, x, y, size, col = '#fff', stroke = '#112150', weight = 900, w = 5) {
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.font = weight + ' ' + size + 'px Arial,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
  if (stroke) {
    c.lineWidth = w;
    c.strokeStyle = stroke;
    c.strokeText(t, x, y + 2);
  }
  c.fillStyle = col;
  c.fillText(t, x, y);
  c.restore();
}
const gold = () => ly(-125, 260, '#fffec7', '#ffce39', '#ff9621', '#ffea6a', '#ffa40d'),
  silver = () => ly(-136, 270, '#ffffff', '#a3b5da', '#f7ffff', '#8290b4', '#eff6ff');
let items,
  panelArt,
  bot,
  backs = [],
  cardFronts = [],
  token = [],
  light;
const tierGap = 270, coordinates = [836 - tierGap, 836, 836 + tierGap];
function sprite(i, x, y, w) {
  c.drawImage(items, (i % 3) * 512, Math.floor(i / 3) * 512, 512, 512, x - w / 2, y - w / 2, w, w);
}
function star(x, y, r, m) {
  let pts = Array.from({ length: 10 }, (_, i) => [
    x + r * (i % 2 ? 0.48 : 1) * Math.sin((i * P) / 5),
    y - r * (i % 2 ? 0.48 : 1) * Math.cos((i * P) / 5),
  ]);
  let d = 'M' + pts.join('L') + 'Z';
  c.lineJoin = 'round';
  group(0, 6, 1, 0, 1, () => path(d, '#11123599', 8, '#01082977'));
  path(d, m, 6, '#fafcff');
  let colors = ['#eaf1fa', '#fff', 'white', '#a9afd2', '#727891', '#e6e5f5', '#8e94a8', '#fff', '#eef1ff', '#fefbff'];
  for (let i = 0; i < 10; i++)
    path(
      'M' + x + ',' + y + 'L' + pts[i] + 'L' + pts[(i + 1) % 10] + 'Z',
      grad(
        c.createLinearGradient(x, y, ...pts[i]),
        i % 2 ? ['#f8f7ff', colors[i], '#fcffff'] : ['#737789', '#9d9bb2', '#e4ebfb'],
      ),
    );
}
function layers(raidIcon) {
  panelArt = buildStage();
  // 主牌桌的四人头像图集，小蓝朝向三张底牌。
  bot = paint(canvas(484, 476), () => c.drawImage(faces, 570, 126, 484, 476, 0, 0, 484, 476));
  for (let i = 0; i < 3; i++) {
    backs.push(card(i));
    cardFronts.push(card(i, true));
  }
  for (let i = 0; i < 6; i++) {
    // 眼罩的同一张透明贴图用于滚轴、奖励、试玩入口和潜入动画。
    if (i === 2) {
      token.push(paint(canvas(448, 448), () => {
        c.imageSmoothingQuality = 'high';
        c.drawImage(raidIcon, 15, 19, 418, 418);
      }));
    } else token.push(paint(canvas(186, 186), () => sprite(i, 93, 93, 186)));
  }
  light = paint(canvas(116, 116), () => {
    halo(58, 58, 58, 58, '#ffad27', 0.85);
    path('M58 4 Q61 55 112 58 Q61 61 58 112 Q55 61 4 58 Q55 55 58 4 Z', '#ffffe2');
  });
}
function spark(x, y, r) {
  if (r > 1) c.drawImage(light, x - r, y - r, r * 2, r * 2);
}
// 激活、底牌与升档共用同一条阶段线。progress 的整数位对应已到达的档位。
function stageTrail(x, y, gap, scale, progress, t, pick = -1, arrival = 0) {
  const value = Math.max(0, Math.min(2, progress));
  const node = Math.round(value);
  const moving = value > 0 && value < 2 && !Number.isInteger(value);
  const time = reduced ? 0 : t;
  const end = (value - 1) * gap;
  group(x, y, 1, 0, 1, () => {
    // 轨道贯穿三枚徽章，只有真正升档时才改变已点亮的长度。
    group(0, 0, 1, 0, 1, () => {
      c.scale(1, scale);
      rr(-gap, -6, 2 * gap, 14, 7, '#092452', 2, '#74afeb');
      rr(-gap, -3, 2 * gap, 8, 4, ly(-3, 8, '#18386a', '#386395'));
      if (value > 0) {
        c.save();
        c.shadowColor = '#ffad27aa';
        c.shadowBlur = 9;
        rr(-gap, -5, gap * value, 12, 5, ly(-5, 12, '#fffcdc', '#ffe287', '#ffaa19', '#ffce59'));
        c.restore();
        rr(-gap, -4, gap * value, 3, 1.5, '#fff6b0');
      }
      for (const index of [0.5, 1.5]) {
        const passed = value >= index;
        group((index - 1) * gap, 1, 0.86, 0, 1, () => {
          path('M-14 0L0 -12L14 0L0 12Z', passed ? '#b8670b' : '#133d72');
          path('M-12 0L0 -10L12 0L0 10Z', passed ? '#ffdf65' : '#6a9ad0');
          path('M-12 0L0 -10L12 0L0 0Z', passed ? '#fffacd' : '#addaff');
        });
      }
      if (moving && !reduced) {
        const trail = Math.min(100, gap * value);
        rr(end - trail, -9, trail, 18, Math.min(9, trail * 0.5), lx(end - trail, trail, '#fff9bd00', '#fff99c'));
        halo(end, 0, 67, 34, '#ffb024', 0.9);
        spark(end, 0, 40);
      }
    });
    for (let i = 0; i < 3; i++) {
      const ahead = i > node,
        reached = i < node;
      const strength = smooth(Math.max(0, 1 - Math.abs(value - i)));
      const pulse = i === node && !reduced ? arrival : 0;
      const r = 31 + strength * 8 + pulse * 4;
      group((i - 1) * gap, 0, scale, 0, 1, () => {
        if (strength > 0) {
          halo(0, 0, 92, 65, '#ffb22a', strength * (0.57 + 0.07 * Math.sin(time * 3)));
          halo(0, 0, 57, 47, '#fff4ac', strength * 0.6);
        }
        if (i === pick) {
          halo(0, 0, 69, 55, '#96e9ff', 0.48);
          el(0, 0, r + 5, r + 5, null, 2, '#d5faff');
        }
        // 金属边和内圈分两层绘制。未到达的阶段保留图案颜色。
        el(0, 3, r + 1, r + 1, '#04194280');
        const ring =
          strength > 0.5
            ? ['#ffffe7', '#ffdf78', '#f8a12b', '#fff8a7']
            : reached
              ? ['#fff3c9', '#f5be5b', '#b97216', '#ffdb78']
              : ['#c3e5ff', '#829fc8', '#5075a8', '#a8c9ef'];
        el(0, 0, r, r, ly(-r, 2 * r, ...ring), 1.5, strength > 0.5 ? '#fffdd0' : '#143864');
        const inside = r - (strength > 0.5 ? 5 : 3);
        el(
          0,
          0,
          inside,
          inside,
          ly(-inside, 2 * inside, '#0a204a', '#15417a', strength > 0.5 ? '#237af1' : '#27609e'),
          1.7,
          '#082348',
        );
        el(0, 0, inside - 2, inside - 2, null, 1.3, '#83caff85');
        group(0, i === 2 ? 1 : 0, 1, 0, ahead ? 0.78 : 1, () => {
          tierMark(i, 0, 0, (inside - 2) / [64, 61, 68][i]);
        });
        if (reached) {
          group(22, 19, 1, 0, 1, () => {
            el(0, 0, 11.5, 11.5, ly(-11, 22, '#fff8a5', '#ffc537'), 1.7, '#654115');
            c.lineJoin = 'round';
            c.lineCap = 'round';
            path('M-5 0 L-1 4 L6 -4', null, 3.8, '#78400d');
          });
        }
        if (strength > 0.5) {
          spark(0.72 * r, -0.69 * r, (14 + 5 * Math.sin(time * 3.5)) * strength);
          if (pulse > 0) el(0, 0, r + 8, r + 8, null, 2, 'rgba(255,253,188,' + pulse + ')');
        }
        const tone = i === node ? '#ffeb94' : reached ? '#fff4da' : '#c4dcfa';
        label(names[i], 0, 62, 28 + 3 * strength, tone, '#0a2655', 900, 3.5);
      });
    }
  });
}
function tip(i, k) {
  if (k <= 0) return;
  let x = coordinates[i],
    dx = (1 - i) * 94;
  group(x, i === 2 ? 350 : 309, k, 0, Math.min(1, k * 2), () => {
    const a = ['#1e5395', '#0c2650'];
    let left = dx - 228;
    c.shadowColor = '#000844aa';
    c.shadowBlur = 20;
    c.shadowOffsetY = 12;
    rr(left, 18, 456, 173, 20, ly(18, 173, ...a), 3, metals[i][1]);
    c.shadowColor = 'transparent';
    path('M-19 20 L0 -2 L19 20', a[0], 3, metals[i][1]);
    group(left + 85, 106, 0.46, -0.13, 1, () => c.drawImage(backs[i], -113, -149));
    label(['青铜', '白银', '黄金'][i] + '底牌', left + 280, 61, 39, '#fff6b0', '#6c3419', 900, 4);
    c.drawImage(token[0], left + 154, 88, 48, 48);
    label('保底  ' + [15, 30, 50][i], left + 281, 112, 33, '#fff', '#2d1849', 900, 3);
    label('金币三连  +' + [45, 90, 150][i], left + 278, 156, 27, '#fff6d6', '#24124c', 700, 3);
    rr(left, 201, 456, 68, 16, '#07183cf5', 2, '#a4d3ff');
    c.drawImage(token[2], left + 14, 207, 57, 57);
    label('最高 ' + [60, 120, 200][i] + ' 金', left + 145, 235, 26);
    c.drawImage(token[3], left + 227, 207, 57, 57);
    label(cardGifts[i] + ' 张', left + 360, 235, 28);
  });
}
function meter(p, m, t) {
  group(836, 734, 1 + 0.04 * Math.sin(P * s(t, 0.15, 0.47)), 0, 1, () => {
    rr(-282, -24, 564, 48, 24, ly(-24, 48, '#03132d', '#0e3163'), 3, '#97cbfc');
    c.save();
    rr(-276, -18, 552, 36, 18);
    c.clip();
    if (p > 0) {
      rr(-276, -18, 552 * p, 36, 17, ly(-18, 36, '#a7ffe2', '#36d993', '#11a872', '#52e498'));
      for (let i = -260; i < 552 * p - 288; i += 34) path('M' + i + ' -18l-17 36h14l17 -36Z', '#ffffff1c');
    }
    c.restore();
    label(m, 0, 0, 31, '#ffffff', '#032341', 900, 4);
  });
}
let triple = false,
  clockTime = 0,
  slot = -1,
  round,
  first = [],
  ready = false;
const hit = () => (round.help ? (triple ? 2.74 : 2.1) : 1.3);
// 预拉、拨过一格、回弹锁定。手套、滑钮和滚带始终共享同一位移。
function dial(d) {
  return -0.1 * at(d, 1.97, 2.18) + 1.18 * at(d, 2.18, 2.53) - 0.1 * at(d, 2.53, 2.66) + 0.02 * at(d, 2.66, 2.74);
}
function focus(d) {
  return triple && round.help && !reduced ? at(d, 1.36, 1.78) * (1 - at(d, 2.81, 3.0)) : 0;
}
// 只在目标牌旁让出一个停靠位。中间牌的右侧净空 160px，边牌让出外侧。
const slotShift = [
  [42, 47, 50],
  [-78, -72, 67],
  [-50, -47, -42],
];
function px(i, d) {
  return 836 + (i - 1) * 243 + (slot < 0 ? 0 : slotShift[slot][i] * focus(d));
}
function triplePop(w) {
  if (!triple || reduced) return 0;
  return .082 * at(w,.17,.32) - .10 * at(w,.32,.47) + .018 * at(w,.47,.62);
}
let wealth = [];
const symbolArt = (id) => (id === 0 ? wealth[round.tier] || token[0] : token[id]);
function reel(i, d) {
  const h = focus(d),
    dir = round.dir,
    shift = dial(d),
    cell = 214 - 51 * h,
    // 抵消外框的 10% 放大，中心图案始终占 176px。相邻格只露边缘。
    diam = 176 / (1 + 0.1 * h);
  const offset = dir * shift;
  const glyph = (n) =>
    n === 0
      ? first[i]
      : n === -dir
        ? round.key
        : n === dir
          ? round.other
          : n === -2 * dir
            ? 3
            : [0, 2, 4, 3, round.won ? 6 : 1, 1][(n + 120 + i) % 6];
  c.save();
  rr(-90, -125, 180, 250, 18);
  c.clip();
  const a = Math.floor(-offset),
    speed = Math.sin(P * s(d, 2.18, 2.53));
  for (let n = a - 1; n <= a + 2; n++) {
    const y = (n + offset) * cell;
    if (Math.abs(y) > 125 + diam / 2) continue;
    const sym = glyph(n),
      b = diam / 2;
    group(0, y, 1, 0, 1, () => {
      if (n === -dir && h > 0) halo(0, 0, 104, 98, '#ffc445', h * 0.87);
      if (speed > .01) {
        const blur = 11 * speed;
        group(0, 0, 1, 0, 0.16, () => {
          c.drawImage(symbolArt(sym), -b, -b - blur, diam, diam);
          c.drawImage(symbolArt(sym), -b, -b + blur, diam, diam);
        });
      }
      c.drawImage(symbolArt(sym), -b, -b, diam, diam);
    });
  }
  if (h > 0) {
    for (const side of [-1, 1]) {
      const incoming = side === -dir;
      group(0, 0, 1, 0, h * (1 - at(d, 2.51, 2.75)), () => {
        c.scale(1, side);
        rr(-91, 81, 182, 44, 0, ly(81, 44, '#0e2a5500', incoming ? '#ef950e33' : '#14325d88'));
        rr(-90, 81, 180, 2, 0, incoming ? '#ffbc3b' : '#8397bd');
        if (incoming) {
          spark(-54, 82, 12 + 5 * Math.sin(d * 21));
          spark(46, 82, 10);
        }
      });
    }
  }
  c.restore();
}
// 仅存放试玩表现偏好。对比读取一次开奖的快照，不走抽奖和结算。
const revealKey = 'dp-lucky-lab-motion-v1';
let trialStyle = 'flip', trialSnapshot = null;
try {
  if (localStorage.getItem(revealKey) === 'slots') trialStyle = 'slots';
} catch {}
// 第一次进入试玩时可直接比较。已有试玩结果后改用最近一次的实际牌面。
const exampleDraw = {
  tier:2, next:2, won:false, kind:2, initial:[0,0,2], final:[0,0,0],
  position:2, key:0, dir:1, other:1, help:true, item:0, coins:3*floors[2], prize:''
};
const trialGlyph = (paths) => '<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.25">'+paths+'</svg>';
const motionIcons = {
  flip: trialGlyph('<path d="M9 7 5 8Q3 8.5 4 11l4 16q.5 2 3 1l6-1.5"/><rect x="12" y="3" width="16" height="21" rx="3.4"/><path d="m20 8 3.6 5.4-3.6 5.4-3.6-5.4Z" fill="currentColor" stroke="none"/>'),
  slots:trialGlyph('<rect x="2" y="5" width="28" height="22" rx="4"/><path d="M11.4 5v22M20.6 5v22M5.3 16h2.8m6.4 0h3m6.5 0h2.7" stroke-width="2.5"/>'),
  compare:trialGlyph('<path d="m22 4 6 6-6 6M4 10h24M10 16l-6 6 6 6M4 22h24"/>'),
  replay:trialGlyph('<path d="M6 12A11 11 0 1 1 5.8 21M5 5v8h8"/>'),
  back:trialGlyph('<path d="m19.5 6-10 10 10 10" stroke-width="3.2"/>')
};
function motionSwitch(){
  return '<div class="motionSwitch" role="group" aria-label="试玩开奖方式">'+
    btn('lcStyleFlip',motionIcons.flip+'翻牌','',false,'aria-pressed="'+(trialStyle==='flip')+'"')+
    btn('lcStyleSlots',motionIcons.slots+'老虎机','',false,'aria-pressed="'+(trialStyle==='slots')+'"')+'</div>';
}
function trialControls(){
  return motionSwitch()+btn('lcCompareMotion',motionIcons.compare+'同局对比','compareMotion',
    false,'title="'+(trialSnapshot?'用上次试玩的牌面对比两种演出':'用同一组示例牌对比两种演出')+'"');
}
function comparisonControls(){
  return '<div class="reviewBar" role="group" aria-label="同局对比">'+
    btn('lcBackTrial',motionIcons.back+'返回试玩','duelBack')+
    motionSwitch()+btn('lcAgain',motionIcons.replay+'重播','duelAgain')+'</div>';
}
function switchTrialStyle(style) {
  if (trialStyle === style) return;
  trialStyle=style;
  try {localStorage.setItem(revealKey,style);} catch {}
  if (mode==='duel') {
    play(round,true);
  } else {
    pane.querySelector('[data-a="lcStyleFlip"]').setAttribute('aria-pressed',String(style==='flip'));
    pane.querySelector('[data-a="lcStyleSlots"]').setAttribute('aria-pressed',String(style==='slots'));
  }
}
function trialAction(a){
  if (mode!=='duel' && mode!=='lab') return false;
  if (a==='lcStyleFlip'||a==='lcStyleSlots') {
    switchTrialStyle(a==='lcStyleSlots'?'slots':'flip');
    return true;
  }
  if (mode==='lab' && a==='lcCompareMotion') {
    play(trialSnapshot || exampleDraw,true);
    return true;
  }
  if (mode!=='duel') return false;
  if (['lcBackTrial','close','lcClose'].includes(a)) lab();
  else if (a==='lcAgain') play(round,true);
  return true;
}
// 原滚轴首抽：三列同时翻面，依次滚过 3、5、7 格。最终中心图案只取自当局首抽。
function slotBeats(){
  return {slots:true,turn:[.20,.20,.20],land:[.70,1.00,1.30],end:1.30,pair:false};
}
function spinColumn(i,d){
  const u=s(d,.245,beats.land[i]), count=3+i*2;
  const travel=(1-(1-u)**1.6)*count;
  const pool=[0,round.won ? 6 : 1,4,2,3,1];
  const speed=Math.sin(u*P);
  c.save();
  rr(-90,-125,180,250,18);c.clip();
  for(let j=Math.floor(travel)-1;j<=Math.ceil(travel)+1;j++){
    const y=(travel-j)*229;
    if(Math.abs(y)>223)continue;
    const key=j===count?first[i]:j===0?[0,2,3][i]:pool[(j+i+3)%pool.length];
    const art=symbolArt(key);
    group(0,y,1,0,1,()=>{
      c.scale(1,1+.16*speed);
      if (speed>.1){
        const opacity=c.globalAlpha;
        c.globalAlpha=opacity*.15*speed;
        for(const blur of [-18,-9,9,18])c.drawImage(art,-88,-88+blur*speed,176,176);
        c.globalAlpha=opacity*(1-.33*speed);
      }
      c.drawImage(art,-88,-88,176,176);
    });
  }
  group(0,0,1,0,1-at(u,.85,1),()=>rr(-90,-125,180,250,0,ly(-125,250,'#3265bc87','#74a7ea00','#74a7ea00','#3265bc87')));
  c.restore();
}

let skipComparison=false;
// 首抽只翻牌。前两张已经公开且相同时，第三张在牌背上多留 0.2 秒。
// 首抽之后原有助攻编排的时间原点是 1.30，单独换算，让手套和图案始终同拍。
function flipBeats(initial) {
  const pair = initial[0] === initial[1];
  const turn = [.14,.36,pair ? .78 : .58];
  const land = turn.map((a,i)=> a+(i===2 ? .28 : .25));
  const end = land[2]+.095;
  return {turn,land,end,pair};
}
let beats = flipBeats([0,1,2]);
// 用短促的纸面摩擦声和落桌声点出每张牌，跟随主游戏的音效开关。
function cardTap(strength) {
  if (!sound || reduced || document.hidden || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state==='suspended') audio.resume();
    const length=Math.ceil(audio.sampleRate*.076);
    const buffer=audio.createBuffer(1,length,audio.sampleRate);
    const a=buffer.getChannelData(0);
    let seed=839,prev=0;
    for (let i=0;i<length;i++) {
      const t=i/audio.sampleRate;
      seed=(seed*16807)%2147483647;
      const x=seed/1073741824-1;
      prev+=.31*(x-prev);
      const rasp=(x-prev)*.22*Math.exp(-t*155);
      const thud=Math.sin(t*(1320-4100*t))*Math.exp(-t*76);
      a[i]=strength*(rasp+prev*.62*Math.exp(-t*82)+thud*.4)*.14;
    }
    const src=audio.createBufferSource();
    src.buffer=buffer;src.connect(audio.destination);src.start();
  }catch{}
}
function faceArt(i,d) {
  if(beats.slots && !reduced && d<beats.land[i]){
    spinColumn(i,d);
    return;
  }
  if (reduced || !round.help || i!==slot || d<=1.30 || d>=hit()+.26) {
    const face = d>=hit() ? round.final[i] : first[i];
    c.drawImage(symbolArt(face),-88,-88,176,176);
    return;
  }
  if(triple){reel(i,d);return;}
  // 散牌补对，只拨动这一张一次。
  const shift=1.045*at(d,1.58,1.97)-.045*at(d,1.97,2.1);
  c.save();rr(-91,-125,182,250,18);c.clip();
  for(let j=0;j<2;j++){
    const y=round.dir*(shift-j)*219;
    c.drawImage(symbolArt(j?round.key:first[i]),-88,y-88,176,176);
  }
  c.restore();
}
function realCard(i,t,d) {
  const w=d-hit(), side=i-1, pick=i===slot, H=focus(d);
  const info=mode==='info', clock=info ? -1 : d-1.30+beats.end;
  const fan=1-at(clock,0,.22);
  const stop=beats.land[i], turn=at(clock,beats.turn[i],beats.slots ? .39 : stop);
  const angle=P*turn, lift=Math.sin(angle);
  const waiting=beats.pair && !reduced ? at(clock,beats.land[1]-.02,beats.land[1]+.1)*(1-at(clock,beats.turn[2],stop)) : 0;
  const poised=i===2 ? waiting : 0;
  const linked=i<2 && waiting>0 && clock>=beats.land[1]-.03;
  const lit=w>=0 && (triple || (round.kind>0 && round.final[i]===round.key));
  const assist=pick && w<0 && d>(triple?1.41:1.56);
  const glow=lit && w<2.1;
  const bounce=triplePop(w);
  const contact= reduced ? 0 : Math.sin(P*s(clock,stop-.02,stop+.115));
  const settle= reduced ? 0 : Math.sin(P*s(clock,stop+.115,stop+.218));
  const z=1+.033*contact-.009*settle+.03*lift+.018*poised+bounce
          -.085*fan*Math.abs(side)+(pick ? .10 : -.05)*H
          +(!triple && lit && !reduced ? .043*Math.sin(P*s(w,0,.28)):0);
  const x=px(i,d)-side*64*fan+side*160*bounce;
  let y=473+fan*(16*Math.abs(side)+(reduced?0:4*Math.sin(t*3+side*.6)))-10*lift-9*poised+2*contact-10*bounce;
  if(!triple && assist) y-=10*Math.sin(P*s(d,1.56,2.1));
  const rim=glow || assist || linked;
  group(x,y,z,side*.22*fan,1,()=>{
    c.save();
    const flip=Math.cos(angle), edge=Math.abs(flip);
    if (poised>0) halo(0,5,159,192,'#ffc456',.4*poised);
    if (edge<.22){
      rr(-3,-146,6,292,3,ly(-146,292,'#fbe990','#fcffff','#85afe4'));
    }
    c.transform(Math.max(.013,edge),.046*lift*flip,0,1+.014*lift,0,0);
    if(rim){
      c.shadowColor=assist?'#16cde7':linked?'#ffc352':'#ffaf16';
      c.shadowBlur=assist?21:linked?16:24;
      rr(-106,-141,212,282,28,assist?'#58eaff':'#ffbb0e',5,assist?'#d4ffff':'#ffefb1');
      c.shadowColor='transparent';
    } else {
      c.shadowColor='#00083394';
      c.shadowBlur=14+7*lift;
      c.shadowOffsetY=10+6*lift;
    }
    c.drawImage((flip>0?backs:cardFronts)[round.tier],-113,-149);
    c.shadowColor='transparent';c.shadowOffsetY=0;
    if(flip<0) faceArt(i,d);
    else if(!reduced) {
      const n=(t+.12*i)%3.4;
      if(n<.84){
        c.save();rr(-101,-136,202,272,29);c.clip();c.rotate(.38);
        const x=-300+530*n/.84;
        rr(x,-240,83,480,0,lx(x,83,'#fff0','#ffffff40','#fff0'));
        c.restore();
      }
    }
    if(lift>.01){
      const tint=flip>0?'#0c245650':'#fffaedbd';
      group(0,0,1,0,lift,()=>rr(-101,-136,202,272,22, lx(-101,202,tint,'#fff0')));
    }
    if(glow || linked){
      rr(-98,-132,196,264,23,null,glow?5:3,ly(-130,260,'#fff8b7','#ffb124','#fffdd7','#ff9718'));
    }
    c.restore();
    if(assist && !triple){
      path('M73 0L118 -26V26Z',gold(),4,'#fff3af');
      spark(101,-117,22);
    }
    if(glow || linked || contact>0) {
      const power=glow?1:linked?waiting:contact;
      spark(-94,-121,(reduced?13:16+5*Math.sin(t*10))*power);
      spark(88,125,14*power);
    }
    if(!pick && H>0) rr(-102,-136,204,272,23,'rgba(4,23,59,'+H*.21+')');
  });
}
function sourceBot(d) {
  group(430, 650, 1, -0.07 * Math.sin(P * s(d, 1.26, 1.73)), 1, () => {
    halo(0, 15, 162, 126, '#229fff', 0.6);
    c.drawImage(bot, -118, -107 - 11 * Math.sin(P * s(d, 1.26, 1.73)), 226, 222);
  });
}
function jet(x, y, r, tilt, blink) {
  group(x, y, r, tilt * 0.48, 1, () => {
    halo(-14, 64, 56, 67, '#38ecff', 0.8);
    path(
      'M-36 57L12 57Q5 88 -25 ' + (111 + 8 * Math.sin(clockTime * 43)) + 'Q-38 81 -36 57Z',
      ly(57, 62, '#edffff', '#55e2ff', '#249bff00'),
    );
    group(0, 0, 1, -0.07 * blink, 1, () => c.drawImage(bot, -103, -100, 206, 202));
  });
}
function arm(x, y, tx, ty, charge, mirror) {
  c.save();
  c.lineCap = 'round';
  let d = 'M' + x + ' ' + y + ' Q' + (x * 0.4 + tx * 0.6) + ' ' + (y + 18) + ' ' + tx + ' ' + ty;
  path(d, null, 23, '#061750');
  path(d, null, 17, '#90b3f7');
  path(d, null, 10, '#2856dd');
  group(tx, ty, 1, 0, 1, () => {
    c.scale(mirror, 1);
    if (charge) halo(0, 0, 65, 65, '#46fbff', charge);
    rr(-28, -16, 19, 34, 8, ly(-16, 34, '#ffff96', '#ffac0c', '#ad4600'), 2, '#ffeb85');
    el(-3, 0, 18, 20, ly(-18, 34, '#fff', '#abbdeb'), 2, '#172459');
    for (let j = 0; j < 3; j++)
      rr(-2, -15 + j * 10, j === 0 ? 35 : 19, 12, 6, ly(-15 + j * 10, 12, '#fff', '#cbdbff'), 1, '#8e9cc0');
    if (charge) spark(29, -10, 14 + 12 * charge);
  });
  c.restore();
}
// 机身和手套分开绘制，轨道锚在牌边，滑钮和手始终贴合。
function agent(d) {
  if (!round.help || !triple) {
    sourceBot(d);
    return;
  }
  const side = slot === 0 ? -1 : 1,
    face = -side,
    dir = round.dir;
  const fly = at(d, 1.47, 1.86),
    leave = at(d, 2.72, 2.9);
  const grip = at(d, 1.67, 1.94) * (1 - at(d, 2.7, 2.87));
  const pull = dial(d),
    brace = at(d, 1.94, 2.18) - at(d, 2.18, 2.54);
  const snap = Math.sin(P * s(d, 2.31, 2.75)),
    glide = Math.sin(P * s(d, 2.18, 2.53));
  const center = px(slot, 1.9),
    railX = center + side * 116;
  const landX = railX + side * (slot === 1 ? 80 : 90);
  const x = landX + side * (slot === 1 ? 11 : 18) * (1 - fly) + side * (4 * brace - 7 * snap);
  const y = 470 + 244 * (1 - fly) + dir * (-37 + 78 * pull) - 12 * snap + 80 * leave;
  const handY = 473 + dir * (-78 + 156 * pull);
  const body = (slot === 1 ? 0.72 : 0.78) * (0.59 + 0.41 * fly) * (1 - 0.35 * leave);
  const tilt = face * (0.26 * (1 - fly) + dir * (0.13 * brace - 0.17 * glide) - 0.14 * leave);
  const rail = at(d, 1.59, 1.83) * (1 - at(d, 2.7, 2.85));
  if (rail > 0)
    group(railX, 473, 1, 0, rail, () => {
      const t = handY - 473;
      rr(-7, -105, 14, 210, 7, '#062555', 2, '#9ceaff');
      rr(-3, -100, 6, 200, 3, '#158ad4');
      const swept = Math.max(0, pull * 156);
      if (swept) {
        const start = dir > 0 ? -78 : t;
        rr(-3, start, 6, swept, 3, '#ffe278');
        group(0, t, 1, 0, glide, () => {
          c.scale(1, dir);
          path('M-10 0 L0 -111 L10 0 Z', ly(-111, 111, '#fffca100', '#ffb90088', '#fffde8'));
          for (let j = 1; j <= 4; j++) spark(side * 12 * Math.sin(j * 9), -j * 21, 12 - j);
        });
      }
      // 指示方向只出现在滑轨上，手套发力时让出画面。
      group(0, dir * 40, 1, 0, 1 - at(d, 2.15, 2.34), () => {
        c.scale(1, dir);
        for (const gap of [-8, 7])
          group(0, gap + 5 * Math.sin(18 * d), 1, 0, 1, () => {
            path('M-10 -4 L0 4 L10 -4', null, 11, '#91500f');
            path('M-10 -4 L0 4 L10 -4', null, 6, '#fff396');
          });
      });
      halo(0, t, 41, 38, '#00dfff', 0.85);
      rr(-11, t - 17, 22, 34, 10, ly(t - 17, 34, '#ffffd6', '#ffbe31', '#ed781b'), 2, '#fff8c1');
    });
  group(x, y, 1, 0, at(d, 1.47, 1.63) * (1 - leave), () => {
    if (fly < 1) {
      for (let i = 1; i <= 5; i++) {
        const length = (1 - fly) * 122;
        spark((i % 2 ? -1 : 1) * (i * 6), 55 + (length * i) / 5, (1 - fly) * (22 - i * 2));
      }
    }
    halo(0, 26, 124 * body, 146 * body, '#218bff', 0.62);
    group(0, 0, body, tilt, 1, () => {
      c.scale(face, 1);
      jet(0, 0, 1, 0, brace);
    });
    if (grip > 0) {
      const tx = face * 49 * (1 - grip) + (railX - x) * grip;
      const ty = 20 * (1 - grip) + (handY - y) * grip;
      group(0, 0, 1, 0, Math.min(1, grip * 2), () => {
        arm(face * 33, 23, tx, ty, 0.38 * grip + 0.53 * glide, face);
        const contact = Math.sin(P * s(d, 1.88, 2.13));
        spark(tx + face * 12, ty - 14, 31 * contact);
      });
    }
  });
}
function streak(d) {
  let u = s(d, 1.32, 1.62);
  if (u <= 0 || d > 1.95) return;
  for (let j = 14; j >= 0; j--) {
    let a = u - j * 0.024;
    if (a < 0) continue;
    let dx = 836 + (slot - 1) * 243 - 511,
      x = 511 + dx * a - 46 * Math.sin(P * a),
      y = 636 - 169 * a - 42 * Math.sin(P * a);
    group(x, y, 1, 0, 1 - at(d, 1.62, 1.86), () => {
      halo(0, 0, 38 - j * 2, 29 - j, '#ffcb22', 0.86);
      spark(0, 0, j === 0 ? 34 : 11 - j * 0.55);
    });
  }
}
// 锁定时从命中牌发出光线。连线完成再统一弹起，特效收在舞台内。
function radiate(w) {
  const h = at(w, 0.06, 0.28) * (1 - at(w, 1.14, 1.66));
  if (!h) return;
  c.save();
  rr(316, 175, 1040, 669, 22);
  c.clip();
  group(836, 473, 1, 0, h, () => {
    halo(0, 0, 545, 330, '#ff9400', 0.60);
    if (reduced) return;
    for (let i = 0; i < 26; i++) {
      group(0, 0, 1, (i * T) / 26 + w * 0.29, i % 2 ? 0.6 : 0.45, () => {
        // 向上的辉光在档位线下方收住。
        const angle = (i * T) / 26 + w * .29;
        const length = Math.min((i % 3 ? 435 : 559) * (.84 + .16 * out(s(w, .11, .43))),
          200 / Math.max(.2, Math.cos(angle)));
        path('M0 0 L-58 -' + length + ' L8 -' + length + 'Z', ly(-length, length, '#ffdf6c00', '#ffdc5066', '#fff4a0'));
      });
    }
    const p = out(s(w, 0.18, 0.65));
    if (p < 1) {
      group(0, 0, 1, 0, 0.9 * (1 - p * p), () => {
        el(0, 0, 55 + p * 455, 42 + p * 172, null, 2 + 11 * (1 - p), '#ffec91');
        el(0, 0, 52 + p * 433, 40 + p * 157, null, 2, '#ffffe1');
      });
    }
  });
  c.restore();
}
function jackpot(w) {
  if (w < 0 || w > 1.76 || reduced) return;
  const source = slot < 0 ? 2 : slot;
  const x = px(source, hit() + w);
  // 一次短促的锁定光环，随助攻牌复位。
  const q = out(s(w, 0, 0.28));
  if (q < 1)
    group(x, 473, 1, 0, 1 - q, () => {
      halo(0,0,191,160,'#fff8ad',.30);
      el(0, 0, 30 + q * 150, 30 + q * 150, null, 8 - q * 6, '#fff4b6');
      for (let i = 0; i < 10; i++) {
        const a = (i * T) / 10;
        spark(Math.sin(a) * (58 + q * 113), Math.cos(a) * (58 + q * 113), 17);
      }
    });
  // 命中沿牌框下缘传递，留出完整的图案区。
  const wave=w-.035;
  if(wave>=0 && wave<.42){
    const reach=706*out(s(wave,0,.27));
    const left=Math.max(466,x-reach),right=Math.min(1206,x+reach);
    group(0,603+117*triplePop(w),1,0,1-at(wave,.22,.42),()=>{
      rr(left,-15,right-left,30,14,ly(-15,30,'#ffb40800','#ffbc408e','#ffdb5100'));
      rr(left,-3,right-left,6,3,ly(-3,6,'#ffd336','#fffde9','#ffb514'));
      spark(left,0,25);spark(right,0,25);
    });
  }
  const pulse = Math.sin(P * s(w, 0.21, 0.54));
  if (pulse > 0) {
    for (let i = -1; i <= 1; i++) {
      const cx = 836 + (243+160*triplePop(w))*i;
      halo(cx, 473, 136, 168, '#fffbe6', 0.072 * pulse);
      spark(cx - 95, 321, 32 * pulse);
      spark(cx + 108, 595, 41 * pulse);
    }
  }
  // 飞出的金币和星屑只从左右边缘喷出，避开三张图案和底部奖励数字。
  for (let j = 0; j < 18; j++) {
    const u = w - 0.22 - (j % 7) * 0.055;
    if (u <= 0 || u >= 1.12) continue;
    const side = j % 2 === 0 ? 1 : -1,
      seed = ((j * 41) % 23) / 23;
    const sx = 836 + side * (382 + (105 + 165 * seed) * u);
    const sy = 561 - (515 + 489 * seed) * u + 694 * u * u;
    const fade = at(u, 0, 0.12) * (1 - at(u, 0.68, 1.12));
    group(sx, sy, 0.58 + 0.43 * seed, u * (5 + seed * 4), fade, () => {
      if (j % 4 === 0 || j % 4 === 3) {
        c.scale(0.12 + 0.88 * Math.abs(Math.cos(u * 10 + j)), 1);
        c.drawImage(token[0], -33, -33, 66, 66);
      } else if (j % 4 === 1) spark(0, 0, 28);
      else rr(-4, -10, 8, 20, 2, j % 3 ? '#ffe474' : '#8bffff');
    });
  }
}
function tripleTitle(w) {
  const t = reduced ? 1 : s(w, 0.19, 0.48);
  if (!t) return;
  group(836, 686 + 8 * (1 - t), bo(t), 0, Math.min(t * 3, 1), () => {
    for (const dir of [-1, 1])
      group(0, 0, 1, 0, 1, () => {
        c.scale(dir, 1);
        path('M112 0 L133 -4 L246 0 L133 4 Z', lx(112, 135, '#fff3ad', '#fcb43b00'));
        path('M98 0L105 -7L112 0L105 7Z', '#ffcf5c');
        if (!reduced) spark(105, 0, 16 * Math.sin(P * s(w, 0.48, 0.89)));
      });
    arenaTitle('三连！', 9, 0, 53);
  });
}
