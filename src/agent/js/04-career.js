const cap=1000; const $=id=>document.getElementById(id);
for(const k of Object.keys(art))if(k!=='faculty'&&!k.startsWith('hub'))$('game').style.setProperty('--'+k,'url("'+art[k]+'")');
function fit(){
 const upright=innerHeight>innerWidth*1.25;
 const width=upright?innerHeight:innerWidth,height=upright?innerWidth:innerHeight;
 const wide=Math.min(1740,Math.max(1344,Math.round(756*width/height))),s=Math.min(width/wide,height/756);
 $('game').style.width=wide+'px';
 $('game').style.setProperty('--extra',(wide-1344)+'px');
 $('game').style.transform='translate(-50%,-50%) '+(upright?'rotate(90deg) ':'')+'scale('+s+')'
}
addEventListener('resize',fit);fit();
const ranks=['见习牌手','新秀牌手','进阶牌手','精英牌手','大师牌手'],sizes=[100,500,2000],labels=['小','中','大'],traits=['智力','情感','活力','幸运'],base=[28,24,31,9],limits=[40,40,40,15],promotionReward={gems:3,traits:3};
const initial=()=>({rank:2,lv:27,xp:300,gold:12860,gems:36,books:[24,16,10],raids:3,promotions:0,spent:[0,0,0,0],started:Date.now()});
let career=initial(),bag=[0,0,0],exam=null,screen='home',pick=[],auto=false,fast=false,timer,tt,dialog='',lifeOffset=0;
const targetRank=()=>career.rank+1,master=()=>career.rank===4,limit=()=>10*(career.rank+1),full=()=>career.lv===limit(),eligible=t=>t===targetRank()&&!master()&&full()&&career.raids>=3;
function save(){stashLife()}
const sum=a=>a.reduce((a,b)=>a+b,0),fmt=n=>n.toLocaleString('en-US'),points=()=>2+career.promotions*promotionReward.traits-sum(career.spent);
function stats(l){let energy=100+l*2;return {skill:100+l*4,energy,hours:Math.floor(energy/20)}}
function plan(){
 const exp=bag.reduce((a,n,i)=>a+n*sizes[i],0),lv=career.lv+Math.floor((career.xp+exp)/1000),xp=(career.xp+exp)%1000;
 return {exp,lv,xp,cost:exp/5,left:(limit()-lv)*1000-xp};
}
const path={skill:'M4 7h19v23H4z M19 5l8-3 8 23-8 3z',energy:'M18 1 5 21h10l-3 14 18-22H19l4-12z',life:'M4 6h12l2 3 2-3h12v25H20l-2 2-2-2H4z',star:'M18 1l5 11 12 1-9 9 2 12-10-6-11 6 3-12-9-9 12-1z'};
function icon(k){if(art[k])return '<img class="icon" alt="" src="'+art[k]+'">';return '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="'+path[k]+'" fill="'+(k==='energy'?'#7dffc4':k==='skill'?'#87dfff':'#ffe595')+'"/>'+(k==='skill'?'<path d="M13 11Q2 21 12 20L10 24H16L14 20Q24 21 13 11" fill="#144377"/>':k==='life'?'<path stroke="#3c5887" stroke-width="2.5" d="M18 10v21M7 13h7m-7 6h7m8-6h7m-7 6h7"/>':'')+'</svg>'}
function btn(id,label,cls='cta',off=false,extra=''){return '<button class="'+cls+'" data-act="'+id+'" '+(off?'disabled ':'')+extra+'>'+label+'</button>'}
const act=(...buttons)=>'<div class="actions">'+buttons.join('')+'</div>',info=(a,b)=>'<div class="split"><span>'+a+'</span><b class="gold">'+b+'</b></div>';
function toast(t){$('toast').textContent=t;$('toast').style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>$('toast').style.opacity=0,2150)}
// 共用弹窗框架。粒子和高光跟随当前弹窗销毁，不参与奖励结算。
const arrowMark='<svg class="riseMark" viewBox="0 0 52 34" aria-hidden="true"><path d="M3 17H44M32 4l14 13-14 13" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
const portraitMini=(npc=false)=>npc&&exam.target===2?'<i class="palPic luFace" aria-hidden="true"></i>':'<i aria-hidden="true" class="palPic"'+(npc?' style="background-image:var(--p'+exam.target+');background-size:cover;background-position:50% 10%"':'')+'></i>';
function sparkleRing(){
 return '<div class="trails" aria-hidden="true">'+Array.from({length:22},(_,i)=>{
 const a=Math.PI*i/11,d=185+(i*137%163);
 return '<i style="--endX:'+Math.round(Math.cos(a)*d)+'px;--endY:'+Math.round(Math.sin(a)*d*.53)+'px;--wait:'+(80+i*37%250)+'ms;--dot:'+(8+i*7%15)+'px"></i>'
 }).join('')+'</div>'
}
function achievement(key){
 return '<div class="crest" aria-hidden="true"><div class="dawn"></div>'+sparkleRing()+'<div class="crestArt">'+(key==='up'?portraitMini()+'<i class="upWing">'+insignia(6)+'</i>':rewardSprite('winged',15,4,614,351))+'</div></div>'
}
function show(key,title,content,actions,shine=false){
 const big=key==='up'||key==='success';
 const glyph=big?'':({result:shine?hallGlyph('pass'):hallGlyph('hand'),pause:hallGlyph('hand'),reset:journalGlyph('time'),sources:journalGlyph('log'),traits:insignia(4),skill:icon('skill'),info:journalGlyph('log')})[key]||'';
 dialog=key;
 $('scene').inert=true;$('modal').innerHTML=`<div class="shade logShade"><section role="dialog" aria-modal="true" aria-label="${title}" class="lifePopup cityBox ${key==='sources'?'booksHelp':key==='info'?'playHelp':key} ${big?'grand':''}">
 ${journalTrim}${big?achievement(key):''}<h2>${glyph}${title}</h2>${content}${actions}</section></div>`;
 if(!big||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 const box=$('modal').querySelector?.('.grand');
 if(!box||!globalThis.requestAnimationFrame)return;
 const numbers=[...box.querySelectorAll('[data-count]')].map(el=>[el,+el.dataset.count,+el.textContent]);
 if(!numbers.length)return;
 const begin=performance.now()+210;
 function count(now){
   if(!box.isConnected)return;
   const t=Math.max(0,Math.min(1,(now-begin)/480));
   numbers.forEach(([el,from,to])=>el.textContent=Math.round(from+(to-from)*(1-(1-t)**2)));
   if(t<1)requestAnimationFrame(count)
 }
 requestAnimationFrame(count)
}
function levelSuccess(old,next,a,b){
 const canTest=full()&&!master();
 const rows=[['skill','牌技',a.skill,b.skill],['energy','体力上限',a.energy,b.energy]].map(([id,name,start,end])=>
 `<div class="growthLine">${icon(id)}<strong>${name}</strong><span>${start}</span>${arrowMark}<b data-count="${start}">${end}</b><em>+${end-start}</em></div>`).join('');
 const note=canTest?'已达到等级上限，通过考试即可晋升为<b>'+ranks[targetRank()]+'</b>。':full()?'小蓝已经满级啦！':'距 Lv.'+limit()+' 还差 '+fmt((limit()-next)*1000-career.xp)+' 经验';
 show('up','升级成功',`<div class="promotionPath"><span>Lv.${old}</span>${arrowMark}<strong>Lv.<b data-count="${old}">${next}</b></strong></div>
 <div class="growthReport">${rows}</div><p class="subNote">${note}</p>`,
 canTest?act(btn('close','稍后再考','cta blue'),btn('examInfo','前往晋升考试')):act(btn(full()?'back':'close',full()?'返回档案':'继续培养')))
}
function promotionSuccess(old,report){
 const record=report?`<div class="passReport" aria-label="牌型速识成绩">
 <div>牌型速识<strong><b data-count="0">${report.score}</b> 分</strong></div>
 <div>成功判定<strong>${report.hits} 次</strong></div>
 <div>最高连击<strong>${report.best} 次</strong></div>
 <div>万能球<strong>${report.wilds} 次</strong></div></div>`:'';

 show('success','晋升成功',`<div class="promotionPath"><span>${ranks[career.rank-1]}</span>${arrowMark}<strong>${ranks[career.rank]}</strong></div>
 ${record}<div class="awardCaption" role="status">已获得</div>${prizes(old+10,true)}`,
 act(btn('lobbyH','返回牌馆','cta blue'),btn('allocate',insignia(5)+'分配特质')))
}
function prizes(capLv,large=false){
 const items=[['等级上限','Lv.'+capLv],['特质点','+'+promotionReward.traits],['钻石','+'+promotionReward.gems]];
 return '<div class="cityPrizes">'+items.map(([label,count],i)=>
 btn('award'+i,'<i class="giftFace"><i class="loot loot'+i+'"></i></i><b>'+count+'</b>'+(large?'<span>'+label+'</span>':''),'cityPrize gift'+i,false,'aria-label="'+label+' '+count+'"')
 ).join('')+'</div>'
}
function result(){
 if(exam?.raid)return settleRaid();
 const win=exam.simulated||exam.hand.winner!==2,passed=exam.wins===2,over=exam.over;
 if(passed&&!exam.preview)return promote();
 const title=passed?'考试通过':over?'本次考试未通过':win?'我方拿下一局':'考官拿下一局';
 const score=`<div class="examScore">${portraitMini()}<strong>我方</strong><div><b class="${win?'won':''}">${exam.wins}</b><span>∶</span><b class="${win?'':'won'}">${exam.losses}</b></div><strong>考官</strong>${portraitMini(true)}</div>`;
 const line=(exam.simulated?'模拟通关，我方获得两胜。':['你','小蓝',exam.examiner.name][exam.hand.winner]+'率先出完手牌。')+(exam.preview?(over?'本次试玩不影响档案。':'再赢 '+(2-exam.wins)+' 局即可通过。'):over?(inB()?'对局经验和等级不受影响。':'等级和牌谱不受影响。'):'再赢 '+(2-exam.wins)+' 局即可晋升。');
 const advice=passed?'':'<div class="hintStrip">'+hallGlyph('lens')+'<div><strong>小蓝的观察</strong><p>'+exam.examiner.advice+'</p></div></div>';
 show('result',title,score+'<p class="subNote">'+line+'</p>'+advice,exam.preview&&over?previewActions(false):over?act(btn('back','返回档案','cta blue'),btn('start','再次挑战')):act(btn('next','开始下一局')),passed)
}
function helpRows(rows){
 return '<div class="helpLines">'+rows.map(([i,h,d])=>'<div>'+i+'<div><strong>'+h+'</strong><p>'+d+'</p></div></div>').join('')+'</div>'
}
function guide(title,body,key='info'){show(key,title,body,act(btn('close','知道了')))}
function sources(){
 const books=sizes.map((s,i)=>`<div class="sourceVolume v${i}">${paintedBook(i,'helpBook')}<div><div class="stars">${'<i></i>'.repeat(i+2)}</div>+${fmt(s)} 经验</div></div>`).join('');
 guide('牌谱经验书','<div class="helpBooks">'+books+'</div>'+helpRows([
  [hallGlyph('hand'),'斗地主攻擂','翻开攻擂中的幸运底牌，有机会获得牌谱经验书。'],
  [journalGlyph('log'),'自主日程','小蓝复盘时可能带回经验书，在「见闻册」领取。'],
  [icon('star'),'特殊事件','完成斗牌城的特殊事件任务，有机会获得经验书。']
 ]),'sources')
}
function traitDetails(){
 const cards=traits.map((name,i)=>'<div>'+insignia(i)+'<div><strong>'+name+'</strong><p>'+['倾向于学习与切磋','倾向于交友与收集','倾向于经营与委托','更容易遇到惊喜'][i]+'</p></div></div>').join('');
 guide('伙伴特质','<div class="traitTips">'+cards+'</div><p class="subNote">每次晋升获得 <b>'+promotionReward.traits+' 点</b>，未用的点数可以保留。<br>减号只能退回本次新增的点数，确认后不可撤销。</p>','traits')
}
function playTips(){
 guide('小蓝的牌手生涯',helpRows([
  inB()?[hallGlyph('hand'),'去攻擂','每局获得 100 经验，任务和离线守擂也能获得经验。满 1,000 自动升级。']:[paintedBook(1,'tutor'),'升级培养','点选牌谱或一键放满，每 100 经验消耗 20 金币。'],
  [hallGlyph('swords'),'职业晋升','新秀考牌型速识，精英考残局对弈。进阶和大师考组队实战，三局两胜。'],
  [insignia(4),'分配特质','初始 2 点，晋升再得 3 点。用加减号调整后确认。']
 ])+'<p class="subNote">试玩进度会保存在当前浏览器。</p>')
}

function closeBox(){$('scene').inert=false;dialog='';$('modal').innerHTML=''}
let hallFrom='home';
const axes=['激进','算牌','防守','配合','控场'], axisValues=[49,72,78,79,69];
function radar(){
 const pos=(i,r)=>[180+Math.sin(i*2*Math.PI/5)*r,126-Math.cos(i*2*Math.PI/5)*r].map(v=>Math.round(v*10)/10);
 const pts=arr=>arr.map((r,i)=>pos(i,r*.9).join(',')).join(' ');
 const shape=pts(axisValues);
 return `<svg class="radar" viewBox="0 0 360 226" role="img" aria-label="牌风雷达图，${axes.map((n,i)=>n+axisValues[i]).join('，')}">
 <defs>
 <linearGradient id="aqua" x2=".85" y2=".85"><stop stop-color="#80c4ff" stop-opacity=".42"/><stop offset=".58" stop-color="#5cdaff" stop-opacity=".38"/><stop offset="1" stop-color="#f5f090" stop-opacity=".49"/></linearGradient>
 <radialGradient id="shinePoint"><stop stop-color="#fff"/><stop offset=".3" stop-color="#fffad4"/><stop offset=".4" stop-color="#ffee9a" stop-opacity=".58"/><stop offset="1" stop-color="#ffe47b" stop-opacity="0"/></radialGradient>
 </defs>
 ${[100,75,50,25].map(r=>`<polygon points="${pts(axes.map(()=>r))}" fill="#a6dafa" fill-opacity=".064" stroke="#c9eaff" stroke-width="${r===100?1.35:1}" stroke-opacity="${r===100?.65:.36}"/>`).join('')}
 ${axes.map((t,i)=>`<path d="M180 126 L${pos(i,90).join(' ')}" stroke="#b6dcfe" stroke-width="1" stroke-opacity=".43"/>`).join('')}
 <polygon points="${shape}" fill="url(#aqua)" stroke="#ffdc69" stroke-opacity=".15" stroke-width="7"/>
 <polygon points="${shape}" fill="none" stroke="#fff2b1" stroke-width="2.6" stroke-linejoin="round" style="filter:drop-shadow(0 0 4px #ffd559aa)"/>
 ${axes.map((n,i)=>{let [x,y]=pos(i,axisValues[i]*.9);let [u,v]=[[180,16],[296,95],[261,207],[99,207],[64,95]][i];return `<circle cx="${x}" cy="${y}" r="9.5" fill="url(#shinePoint)"/><text x="${u}" y="${v}" fill="#f4faff" dominant-baseline="central" text-anchor="middle">${n}</text>`}).join('')}
 </svg>`;
}
function header(title){
 if(screen==='hall')return `<div class="nav cultivation"><div class="title">${btn('back','<i></i>','navBack',false,'aria-label="返回"')}${speedPreview?'考试试玩':'职业晋升'}<span class="sub">棋牌学院 · ${ranks[hallTarget()]}考核</span></div><div class="row">${speedPreview?'':debugButton()}<span class="pill money">${icon('gem')}${fmt(career.gems)}</span><span class="pill money">${icon('coin')}${fmt(career.gold)}</span></div></div>`;
 return cultivationHeader()
}
function hero(){
 const s=stats(career.lv);
 const rankLabel=`<i class="shield r${career.rank}"></i>${ranks[career.rank]}`;
 const brief=`<div class="summary${inB()?' autoProfile':''}">
 ${inB()?'<div class="profileEarn" role="status"><span></span><strong></strong></div>':''}
 <div class="levelstrip"><strong>Lv.${career.lv} <small>/ ${limit()}</small></strong><div class="track"><i style="width:${full()?100:career.xp/10}%"></i></div><small>${full()?(master()?'已满级':'可晋升'):(career.xp+' / 1,000')}</small></div>
 <div class="pair">${btn('skill',icon('skill')+'牌技 <b>'+s.skill+'</b><i class="tip">i</i>','basic')}${btn('energy',icon('energy')+'体力 <b id="liveEnergy">'+currentEnergy()+'</b><small>/ '+s.energy+'</small><i class="tip">i</i>','basic')}</div>
 </div>`;
 return `<div class="bg"></div><div class="nameplate"><b>小蓝</b>${master()?'<div class="careerTag">'+rankLabel+'</div>':btn('examInfo',rankLabel,'careerTag',false,'aria-label="查看'+ranks[targetRank()]+'晋升条件"')}</div>
 ${btn('talk','','hero',false,'aria-label="和小蓝说话"')}
 <div class="sparkCluster"><i>✦</i><i>✦</i><i>✦</i><i>✦</i></div>
 ${brief}`
}
