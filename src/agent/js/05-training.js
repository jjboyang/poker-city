let allocation=null;

const traitValue=i=>base[i]+career.spent[i];
function beginTraits(){
 if(screen!=='home'||allocation||points()<=0||(dialog&&dialog!=='success'))return;
 if(dialog)closeBox();
 allocation=traits.map(()=>0);
 $('panel').innerHTML=profile();
}
function adjustTrait(i,d){
 if(screen!=='home'||dialog||!allocation||!traits[i])return;
 const next=allocation;
 if(d>0?(sum(next)>=points()||traitValue(i)+next[i]>=limits[i]):!next[i])return;
 next[i]+=d;

 $('panel').innerHTML=profile(null,i);
}
function endTraits(apply){
 if(!allocation||dialog||screen!=='home'||(apply&&!sum(allocation)))return;
 const delta=allocation;
 if(apply){
  tick();
  career.spent=career.spent.map((n,i)=>n+delta[i]);
 }
 allocation=null;
 $('panel').innerHTML=profile(apply?delta:null);
}
function insignia(i){
 const id='sig'+i;
 const shapes=[
 '<g fill="none" stroke-width="2.9"><path d="M25 2v4M3 25h4m36 0h4M9 9l3 3m29-3-3 3"/></g><path d="M19 38c-1-6-8-7-8-16a14 14 0 0 1 28 0c0 9-7 10-8 16Z"/><path d="M24 38l-2-14c-.6-4-6 0-2 2h10c4-2-.4-6-2-2l-2 14M19 34h12" fill="none" stroke="#705f5c" stroke-width="1.6"/><path d="M19 41h12m-11 3h10m-7 3h4" stroke-width="2.1"/>',
 '<path d="M25 44C21 40 4 29 4 17 4 4 19 3 25 13 31 3 46 4 46 17c0 12-17 23-21 27Z"/>',
 '<path d="M29 3 12 28h11l-4 19 18-27H26ZM10 12 1 25h6L5 33l10-14H9Zm34 11-9 13h5l-2 8 11-15h-6Z"/>',
 '<path d="M24 23Q7 22 7 13Q7 8 12 8Q12 2 18 3Q25 3 24 23ZM26 23Q25 3 33 3Q39 3 38 9Q44 8 44 14Q44 22 26 23ZM24 25Q7 24 7 33Q7 39 13 38Q13 44 18 44Q25 44 24 25ZM26 25Q26 44 33 44Q39 44 38 38Q44 39 44 33Q44 25 26 25Z"/><path d="M25 24q-2 18 4 23" fill="none" stroke-width="2.2"/><circle cx="25" cy="24" r="3.2"/>',
 '<path d="M9 2h8l4 12h-7Zm12 0h8l-1 12h-6Zm12 0h8l-5 12h-7Z"/><circle cx="25" cy="32" r="15.5"/><path d="m25 20 3 8 9 .6-7 5.4 2.5 9-7.5-5.3-7 5 2-9-7-5.5 9-.5Z" fill="#17345e" stroke="none"/>',
 '<g fill="none" stroke-width="4"><path d="M4 10h22m16 0h5M4 25h4m16 0h23M4 40h22m16 0h5"/></g><g fill="#fff" stroke="#305d96" stroke-width="1.6"><circle cx="34" cy="10" r="6.5"/><circle cx="16" cy="25" r="6.5"/><circle cx="34" cy="40" r="6.5"/></g>',
 '<g stroke="#995713" stroke-linejoin="round" stroke-width="1.45"><path d="M18 23 1 11q1 18 18 22L4 24q5 10 14 12M32 23l17-12q-1 18-18 22l15-9q-5 10-14 12"/><path d="M25 4 41 25 25 46 9 25Z"/><path d="m12 28 13-11 13 11-3 4-10-8-10 8Z" fill="#fff8bd"/><path d="m18 37 7-6 7 6-7 5Z" fill="#fffad3"/></g>'
 ];
 return `<svg aria-hidden="true" class="sigil sig${i}" viewBox="0 0 50 50">
 <defs><linearGradient id="${id}" x1=".3" x2=".5" y2="1"><stop stop-color="#fffdf0"/><stop offset=".42" stop-color="${i===5?'#ffffff':'#ffeab0'}"/><stop offset="1" stop-color="${i===5?'#c4eaff':'#e7ac5f'}"/></linearGradient></defs>
 <g fill="url(#${id})" stroke="url(#${id})" stroke-linecap="round" stroke-linejoin="round">${shapes[i]}</g></svg>`
}

function profile(saved=null,changed=-1){
 const left=points()-(allocation?sum(allocation):0);
 const cells=traits.map((name,i)=>{
 const n=allocation?.[i]||0, value=traitValue(i)+n;
 const minus=allocation?btn('less'+i,'−','traitAdjust down',!n,'aria-label="减少'+name+'"'):'';
 const plus=allocation?btn('plus'+i,'+','traitAdjust up',left===0||value>=limits[i],'aria-label="增加'+name+'"'):'';
 return `<div class="miniTrait${allocation?' editing':''}${n?' previewing':''}${saved?.[i]||changed===i?' changed':''}">
 ${insignia(i)}<span class="traitLabel">${name}</span>
 <div class="inlineCount">${minus}<b aria-live="polite">${value}</b>${plus}</div>
 <div aria-hidden="true" class="gauge"><i style="width:${value/limits[i]*100}%"></i></div></div>`
 }).join('');
 const action=!full()?(inB()?btn('raidH',hallGlyph('hand')+'去攻擂'):btn('train',insignia(6)+'升级培养')):master()?btn('life','查看见闻'):btn('examInfo','晋升考试');
 const state=points()?`<span class="pointBank" role="status">可用特质点：<b>${left}</b></span>`:'<span class="doneMark">✓ 已分配</span>';
 return frame+`<div class="overview">
 <section class="pane radarBlock" aria-label="牌风画像"><div class="band"><span class="heading"><i class="target"></i>牌风画像</span><span class="stream">稳健算牌流</span></div>${radar()}</section>
 <div class="profileRule" aria-hidden="true"><i>✦</i></div><div class="pane traitBlock">
  <div class="band">${btn('odds',insignia(4)+'Agent 特质','heading traitHelp',false,'aria-label="查看伙伴特质说明"')}${state}</div>
  <div class="traitGrid">${cells}</div>
  <span class="screenReader" role="status">${saved?'特质分配已完成':''}</span>
 </div>
 ${allocation?act(btn('cancelPoints','取消','cta blue'),btn('commit','确认分配','cta',!sum(allocation))):points()?act(btn('allocate',insignia(5)+'分配特质','cta blue'),action):act(action)}
 </div>`
}

function book(i){return '<span aria-hidden="true" class="loot loot'+(i+3)+'"></span>'}
// The three item buttons share a perspective, with individual bindings and ornamentation.
function paintedBook(i,namespace='bk'){
 const [leaf,ink,shade,shine,ribbon,lining]=[
  ['#57ae3c','#143b2b','#20632e','#b2ec6c','#c9f123','#7c990c'],
  ['#2d8bd8','#102f55','#16418c','#70deff','#35f4ff','#048cb8'],
  ['#ad39c7','#471557','#671888','#f18bf8','#ff71aa','#c4215a']
 ][i];
 const id=namespace+i, col=n=>'url(#'+id+n+')';
 const grad=(n,colors,xy='x2="0.2" y2="1"')=>`<linearGradient id="${id+n}" ${xy}>${colors.map((c,j)=>`<stop offset="${j/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 const gold=col('g'),metal=col('m'),line='#7e4016',dark='#472144';
 const corners=`<path d="M48 .5H64Q72 .5 72 8V22H66L62 18V11L58 8H51L48 6Z" fill="${gold}" stroke="${line}" stroke-width="1.3"/><path d="M50 2H64Q70 2 70 9L70 17" fill="none" stroke="#fff6bc" stroke-width="2"/><path d="M62 12L68 7L69 21L64 18Z" fill="#fff2ac" opacity=".5"/>`;
 const bands=[8,60].map(y=>`<g transform="translate(-2 ${y})"><path d="M3 0Q-3 1-1 14Q5 10 14 12L16 1Z" fill="${metal}" stroke="${line}" stroke-width="1.6"/><path d="M1 4L13 3" stroke="#fff5b0" stroke-width="2"/></g>`).join('');
 const decor=i===2?`<path fill="${gold}" stroke="${line}" stroke-width="1.5" d="M25 19L20 9L30 13L37 3L44 13L54 9L50 19L38 17Z"/>
 <path d="M28 20Q38 17 48 20" stroke="#ffed92" stroke-width="2" fill="none"/>
 <path d="M6 0L0 5V64L5 73H11L8 65V6L11 0Z" fill="${metal}" stroke="${line}"/>
 <g transform="translate(72 78) rotate(180)">${corners}</g>
 <path d="M15 37L19 41L15 45L11 41ZM60 37L64 41L60 45L56 41Z" fill="#ffdf68" stroke="#983b1c"/>`:'';
 return `<svg class="manual" viewBox="0 0 122 122" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <defs>
 ${grad('g',['#fffcca','#ffe070','#ffbd38','#ce6d19','#ffdf74'])}
 ${grad('m',['#b56121','#ffdd79','#fff6b4','#f4b334','#9b4816'],'x2="1" y2=".1"')}
 ${grad('leather',[shine,leaf,leaf,shade],'x2=".85" y2="1"')}
 ${grad('spine',[shade,leaf,shine,leaf,ink],'x2="1" y2="0"')}
 ${grad('paper',['#754025','#ffe6a3','#f9c36e','#b96229','#733216'],'x2=".1" y2="1"')}
 ${grad('mark',[lining,ribbon,ribbon,lining],'x2="1" y2=".1"')}
 ${grad('suit',['#fff9b3','#ffdf67','#ffbd37','#de7720'])}
 </defs>
 <g stroke-linecap="round" stroke-linejoin="round" transform="translate(5 5)">
 <path d="M5 75L40 19L104 26Q112 28 108 38L78 101Q75 108 68 106L12 95Q3 93 5 75Z" fill="${shade}" stroke="${ink}" stroke-width="3"/>
 <path d="M70 91L100 26L106 29L76 98L69 102Z" fill="#cd7f36" stroke="${line}" stroke-width="2"/>
 <path d="M10 75L72 87L71 102L10 91Q4 86 10 75Z" fill="${col('paper')}" stroke="#734124" stroke-width="2"/>
 <path d="M15 81L69 91M13 85L65 95M15 89L69 99" stroke="#7a3a16" stroke-width="1" opacity=".48"/>
 <path d="M73 90L101 31M74 94L103 31" stroke="#f6cd7b" opacity=".8"/>
 <path d="M3 73L32 10Q35 2 45 5L49 9L17 75Q5 75 11 94Q-2 88 3 73Z" fill="${col('spine')}" stroke="${ink}" stroke-width="2"/>
 <path d="M18 81L34 84L26 108L21 101L10 104Z" fill="${col('mark')}" stroke="${ink}" stroke-width="1.7"/><path d="M19 84L14 100" stroke="#fff" opacity=".5"/>
 <g transform="matrix(.97 .18 -.418 .886 36 4)">
 <rect x="0" y="3" width="72" height="78" rx="7" fill="${shade}" stroke="${ink}" stroke-width="3"/>
 <rect width="72" height="77" rx="7" fill="${col('leather')}" stroke="${ink}" stroke-width="2.2"/>
 <rect x="3" y="3" width="66" height="69" rx="5" fill="none" stroke="${shine}" opacity=".84" stroke-width="1.6"/>
 <path d="M7 2H11V74H6Q-1 73 1 68V8Q1 2 7 2Z" fill="${col('spine')}"/>
 <path d="M11 2V73" stroke="${ink}" opacity=".7" stroke-width="1.6"/>
 <rect x="15" y="7" width="51" height="61" rx="5" fill="none" stroke="${i===2?'#ffca54':shine}" stroke-width="1.45" stroke-dasharray="${i===2?'none':'3 3'}"/>
 ${i?corners+'<g transform="translate(0 77) scale(1 -1)">'+corners+'</g>':''}
 ${decor}
 ${i?bands:''}
 </g>
 ${i===1?`<path d="M90 48L98 50L88 72L80 69Z" stroke="${ink}" stroke-width="2" fill="${shade}"/><path d="M89 45L78 43Q75 42 73 47L69 57L82 60L86 53L78 52" stroke="#65371b" stroke-width="5" fill="none"/><path d="M89 45L78 43Q75 42 73 47L69 57L82 60L86 53" stroke="#ffda77" stroke-width="3" fill="none"/>`:''}
 <g transform="translate(${i===2?54:53} ${i===2?50:47}) rotate(11) skewX(-10) scale(${i===0?.92:1})">
 <path d="M0-19C-6-12-20-5-20 4C-20 15-9 17-4 11L-8 19H8L4 11C12 18 21 12 20 4C20-5 6-12 0-19Z" fill="${gold}" stroke="#853c13" stroke-width="2.2"/>
 <path d="M0-17Q-16-5-17 2C-19 11-8 15-2 7L-6 16H6L2 7C8 15 19 10 17 2Q16-6 0-17" fill="${col('suit')}" stroke="#fff19b" stroke-width="1.5"/>
 <path d="M-14 3Q-9-4 0-13" stroke="#ffffdd" stroke-width="2.7" fill="none" opacity=".83"/>
 ${i===2?`<path d="M0-9L8 0L0 8L-8 0Z" fill="#22ebf7" stroke="#884626" stroke-width="2"/><path d="M-6 0L0-7L5 0L0-2Z" fill="white"/>`:''}
 </g></g></svg>`
}
function mat(i,p){
 const n=bag[i],stock=career.books[i],blocked=n>=stock||sizes[i]>p.left;
 const stars='<span class="stars" aria-hidden="true">'+('<i></i>'.repeat(i+2))+'</span>';
 const name='牌谱经验书·'+labels[i]+'，每本 '+fmt(sizes[i])+' 经验，库存 '+stock+' 本，已选 '+n+' 本';
 const image='<span class="illumination">'+paintedBook(i)+'</span>'+stars+'<b class="available">'+stock+'</b>';
 const remove=n?btn('book-'+i,'<i></i>','subtract',false,'aria-label="减少'+labels[i]+'牌谱"')+'<span class="qty">'+n+'</span>':'';
 return '<div class="tile volume'+i+(n?' picked':'')+'">'+btn('book+'+i,image,'cover',blocked,'aria-label="'+name+'"')+remove+'</div>';
}

function level(l,c){return '<span class="level">Lv.<span class="big">'+l+'</span><small> / '+c+'</small></span>'}
function cultivationHeader(){
 const ico=(id,symbol,name)=>btn(id,symbol,'utility',false,'aria-label="'+name+'" title="'+name+'"');
 return `<div class="nav cultivation">
 <div class="title">${btn('back','<i></i>','navBack',false,'aria-label="返回"')}我的Agent${btn('guide','i','navInfo',false,'aria-label="玩法说明"')}<span class="sub">斗地主 · ${screen==='home'?'牌手档案':'升级培养'}</span></div>
 <div class="row">${debugButton()}<span class="pill money">${icon('gem')}${fmt(career.gems)}</span><span class="pill money">${icon('coin')}${fmt(career.gold)}</span>
 ${ico('reset','<svg width="24" height="24" viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-3-6L20 9M20 3V9H14" stroke="currentColor" fill="none" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg>','重置试玩')}
 ${ico('life',journalGlyph('log'),'见闻册')}</div></div>`
}
function stageGrowth(){return Math.floor((career.xp+1000*(career.lv-limit()+10))/10)}
function tableau(){
 const orbit=[[224,288,-9,'♠'],[172,312,-5,'♦'],[144,360,0,'♥'],[169,404,-16,'♣'],[261,431,-7,'♦'],[506,289,8,'♠'],[560,321,-9,'♦'],[584,368,4,'♣'],[549,417,12,'♥'],[454,426,4,'♠']];
 return `<div class="bg"></div>
 <div class="nameplate"><b>小蓝</b>${master()?'<div class="careerTag"><i class="shield r4"></i>大师牌手</div>':btn('examInfo','<i class="shield r'+career.rank+'"></i>'+ranks[career.rank],'careerTag',false,'aria-label="查看晋升条件"')}</div>
 <div class="cardArc"></div>
 ${btn('talk','','hero',false,'aria-label="和小蓝说话"')}
 <div class="orbit">${orbit.map(([x,y,r,n],i)=>`<span style="left:${x}px;top:${y}px;rotate:${r}deg;animation-delay:-${i*.36}s">${n}</span>`).join('')}</div>
 <div class="sparkCluster"><i>✦</i><i>✦</i><i>✦</i><i>✦</i></div>
`
}
const frame=`<svg class="trim" aria-hidden="true" viewBox="0 0 564 636" preserveAspectRatio="none">
 <defs><g id="angle"><path d="M1 52L6 47V19Q6 6 19 6H47L52 1H84" fill="none" stroke="#ffebbc" stroke-width="1.2"/>
 <path d="M10 10Q22 6 20 14C24 21 17 23 14 19L18 22H10L12 19Q6 22 10 10Z" fill="#ffe5a8"/></g></defs>
 <use href="#angle"/><use href="#angle" transform="translate(564 0) scale(-1 1)"/><use href="#angle" transform="translate(0 636) scale(1 -1)"/><use href="#angle" transform="translate(564 636) scale(-1 -1)"/></svg>`;
function training(){
 const s=career,p=plan(),a=stats(s.lv),b=stats(p.lv),capLv=limit(),gain=p.lv-s.lv;
 const banner=`<div class="split trainBanner"><div class="row"><i class="manualIcon">♠</i>升级培养</div>${btn('back','<span aria-hidden="true">‹</span>返回档案','toFile')}</div>`;
 const preview=master()?'<span class="muted">最高段位</span>':btn('examInfo','晋升条件 <span aria-hidden="true">›</span>','link');
 const desc=full()?(master()?'已满级':'已达到等级上限'):gain?(p.lv===capLv?'达到等级上限':'升级后 '+p.xp+' / 1,000'):'距 Lv.'+capLv+' 还差 '+fmt((capLv-s.lv)*1000-s.xp);
 const pct=full()||gain?100:p.xp/10;
 const head=`<div class="trainHead"><div class="split">${level(s.lv,capLv)}${gain?'<b class="targetLevel">→ Lv.'+p.lv+'</b>':''}${preview}</div>
 <div class="track xp"><i class="xpPending" style="width:${pct}%"></i><i class="have" style="width:${full()?100:s.xp/10}%"></i><i class="flare" style="left:${pct}%"></i></div>
 <div class="split muted"><span>经验 ${full()?"1,000":s.xp} / 1,000 ${p.exp?'<b class="gain">+'+fmt(p.exp)+'</b>':''}</span><span>${desc}</span></div></div>`;
 function stat(k,name,v,w){
  return btn(k,icon(k)+name+'<span class="score"><b>'+v+'</b>'+(gain?'<span>➜</span><b class="green">'+w+'</b>':'')+'</span><span class="tip">i</span>','line')
 }
 const rows='<div class="stats">'+stat('skill','牌技',a.skill,b.skill)+stat('energy','体力上限',a.energy,b.energy)+'</div>';

 const chooser=`<div class="selector"><div class="split bookTitle"><span class="row"><h3>选择牌谱经验书</h3>${btn('sources','<span>i</span>','ask',false,'aria-label="查看牌谱经验书来源"')}</span>${btn('clear','清空选择','link',!p.exp)}</div>
 <div class="books">${sizes.map((_,i)=>mat(i,p)).join('')}</div></div>`;
 const footer=`<div class="footer"><div class="cost split"><span>已选 <b>${sum(bag)}</b> 本</span><span class="row">消耗金币 ${icon('coin')}<b>${fmt(p.cost)}</b></span></div>
 ${act(btn('fill','一键放满','cta blue',!p.left),btn('upgrade','升级','cta',!p.exp))}</div>`;
 return frame+banner+'<div class="trainData">'+head+rows+'</div>'+chooser+footer
}
function repaintBooks(last,focus=-1){
 render();
 const panel=$('panel');
 if(!panel.querySelector||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 const bar=panel.querySelector('.xpPending');
 if(!bar)return;
 const end=bar.style.width;
 const transition={duration:300,easing:'cubic-bezier(.22,.75,.16,1)'};
 bar.animate?.([{width:last},{width:end}],transition);
 panel.querySelector('.flare')?.animate?.([{left:last},{left:end}],transition);
 for(const [i,tile] of Array.from(panel.querySelectorAll('.tile')).entries()){
  if(focus!==i&&(focus!==-1||!bag[i]))continue;
  const opt={duration:315,delay:focus===-1?i*48:0,easing:'cubic-bezier(.22,.75,.16,1)'};
  tile.querySelector('.manual').animate?.([{transform:'none'},{transform:'translateY(-2px) rotate(-3deg) scale(1.05)',offset:.42},{transform:'none'}],opt);
  tile.querySelector('.qty')?.animate?.([{transform:'scale(.82)'},{transform:'scale(1.1)'},{transform:'scale(1)'}],opt)
 }
}

function xpWidth(){return $('panel').querySelector?.('.xpPending')?.style.width||'0%'}


function render(){
 if(screen==='lobby')return drawLobby();
 if(screen==='table')return table();
 let hall=screen==='hall',title=hall?'晋升考试':screen==='train'?'斗地主 · 升级培养':'牌手档案';
 let staticArt=hall?hallArt():screen==='train'?tableau():hero();
 if($('scene').dataset.screen!==screen){$('scene').innerHTML=staticArt+(screen==='train'?cultivationHeader():header(title))+'<section id="panel" class="panel"></section>';$('scene').dataset.screen=screen}
 $('panel').innerHTML=hall?hallBody():screen==='train'?training():profile();
}
function go(where){clearTimeout(timer);closeBox();$('toast').style.opacity=0;screen=where;$('scene').dataset.screen='';render()}
function addBook(i,d){
 if(screen!=='train'||full()||!sizes[i])return;
 if(bag[i]+d<0||bag[i]+d>career.books[i])return toast('这本牌谱已经用完了');
 if(d>0&&plan().left<sizes[i])return toast('经验会超出上限，试试小牌谱或一键放满');
 const last=xpWidth();bag[i]+=d;repaintBooks(last,i);
}
function fill(){
 const last=xpWidth();
 let left=(limit()-career.lv)*1000-career.xp;bag=[0,0,0];
 for(let i=2;i>=0;i--){bag[i]=Math.min(career.books[i],Math.floor(left/sizes[i]));left-=bag[i]*sizes[i]}
 repaintBooks(last);if(left)toast('已放入可用牌谱，点击问号查看来源')
}
function upgrade(){
 let p=plan();if(!p.exp||p.left<0||bag.some((x,i)=>x<0||x>career.books[i]))return;
 if(career.gold<p.cost)return toast('金币不足，可通过攻擂或完成委托获取');
 const old=career.lv,a=stats(old),b=stats(p.lv);career.gold-=p.cost;career.books=career.books.map((v,i)=>v-bag[i]);career.lv=p.lv;career.xp=p.xp;bag=[0,0,0];go(full()?'home':'train');
 if(old===p.lv)return toast('经验 +'+p.exp+'，还差 '+(1000-p.xp)+' 经验升级');
 levelSuccess(old,p.lv,a,b)

}
