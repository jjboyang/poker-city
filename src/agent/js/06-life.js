let journal=[];const friends=[{key:'prism',owner:'林岚'},{key:'racer',owner:'小栗'},{key:'clover',owner:'团子'}];
const rewardLabels={blueXP:'小蓝经验',small:'牌谱经验书·小',medium:'牌谱经验书·中',coins:'金币',skin:'牌局皮肤碎片',shield:'护盾保护卡',cat:'招财猫碎片',...Object.fromEntries(friends.map(f=>[f.key,f.owner+'好友度']))};
const emptyRewards=()=>Object.fromEntries(Object.keys(rewardLabels).map(k=>[k,0]));
let pending=emptyRewards(),received=emptyRewards(),mind=city.newMind(),hours=0,spentEnergy=0,resting=false,claimedThrough=0,viewLog='recent';
const currentEnergy=()=>Math.max(0,stats(career.lv).energy-spentEnergy);
const positive=pool=>Object.entries(pool).filter(([,v])=>v>0);
function clearEarnings(){pending=emptyRewards();received=emptyRewards();mind=city.newMind();claimedThrough=0;viewLog='recent'}
function syncEnergy(){
 const o=$('liveEnergy');if(o)o.textContent=currentEnergy();
 const st=$('liveState');if(st)st.textContent=resting?'休息中':'自主活动中';
}
function cityContext(){
 const w=career.spent.slice(0,3).map(x=>5+x);
 return {friends,bonds:received,odds:w.map(x=>x/sum(w)),luck:Math.min(.25,.1+career.spent[3]*.025),skin:received.skin+pending.skin>=5,full:inB(),random:Math.random}
}
function rewardFor(m){
 const r=m.story.reward;
 if(!r)return null;
 if(r.id==='growth')return {key:r.message?'medium':'small',count:1};
 if(r.id==='bonds')return {key:m.friend.key,count:r.count};
 return {key:r.id,count:r.count}
}
// Offline receipts stay separate from ordinary journal loot until either claim button settles them.
const sleepUnit=3600000,awayCap=12,awayKey='dp-life-v36:'+ (globalThis.location?.pathname||'local');
let hiddenAt=0,autoWelcome=false,awaySource='',awayHours=4;
const awayList=()=>career.awayRows||[];
const awayBalance=()=>awayList().length;
function stashLife(){
 try{
  if(!globalThis.localStorage)return;
  rememberPlan();
  localStorage.setItem(awayKey,JSON.stringify({mode,plans,at:hiddenAt||Date.now()}))
 }catch{}
}
function welcomeBack(at){
 const now=Date.now(),delta=Math.max(0,now-at),periods=Math.floor(delta/sleepUnit);
 if(periods){
  const n=Math.min(periods,Math.max(0,awayCap-awayBalance()));
  // Remove time outside the storage window. No one gets extra rolls for reopening a full page.
  career.started+=delta-n*sleepUnit;
  if(n){generateAway(n);autoWelcome=true}
  else autoWelcome=!!awayBalance();
 }
 stashLife()
}
function bootLife(){
 mode='A';freshPlan();
 try{
  const saved=JSON.parse(globalThis.localStorage?.getItem(awayKey)||'null');
  if(saved?.plans&&Number.isFinite(saved.at)){
   // New sessions start on A. Keep the other plan available under Debug.
   Object.assign(plans,saved.plans);
   if(plans.A?.career?.album)({career,bag,pending,received,mind,hours,spentEnergy,resting,claimedThrough,viewLog,lifeOffset,journal,batch,lastRun,venue}=plans[mode]);
   welcomeBack(saved.at)
  }
 }catch{}
 go('lobby')
}
function sleepLife(){
 if(!hiddenAt){tick();hiddenAt=Date.now();stashLife()}
}
function wakeLife(){
 if(!hiddenAt||document.hidden)return;
 const prior=hiddenAt;hiddenAt=0;welcomeBack(prior);
 if(autoWelcome&&screen==='lobby'&&!dialog&&!harvest)drawLobby()
}
addEventListener('pagehide',sleepLife);
addEventListener('pageshow',wakeLife);
addEventListener('visibilitychange',()=>document.hidden?sleepLife():wakeLife());
function offSample(index,xp){
 const data=[
  ['练习算牌','复盘了昨天那场险胜',0,inB()?(xp?{key:'blueXP',count:xp}:null):{key:'small',count:1}],
  ['招待牌客','老客人带了新朋友来',2,{key:'coins',count:600}],
  ['拜访林岚','一起切磋了一局残局',1,{key:'prism',count:15}],
  ['逛中央广场','在喷泉旁发现了碎片',2,{key:'cat',count:2}]
 ][index];
 const [title,detail,kind,reward]=data;
 return {kind,reward,line:title+' · '+detail,friend:kind===1?'prism':undefined,surprise:index===3,bonus:index===3?'我在中央广场找到了招财猫碎片！':''}
}
function generateAway(n,demo=false){
 const rows=career.awayRows??=[];
 n=Math.min(awayCap-rows.length,n);
 let left=inB()?Math.max(0,toCap()*perGame-rows.reduce((v,e)=>v+(e.reward?.key==='blueXP'?e.reward.count:0),0)):0;
 if(demo)lifeOffset+=n;
 let active=0;
 for(let i=0;i<n;i++){
  const sample=demo&&!resting&&currentEnergy()>=20&&active<4?offSample(active++,Math.min(left,batch*perGame)):null;
  const e=lifeHour(true,sample,left,Date.now()-(n-i-1)*sleepUnit);
  if(e.reward?.key==='blueXP')left-=e.reward.count;
  rows.push(e)
 }
 syncEnergy()
}
function beginAway(){
 if(dialog!=='trialPanel')return;
 go('lobby');
 if(!awayBalance())generateAway(awayHours,true);
 stashLife();showAway()
}
// Earlier albums applied friendship at event time, including pending offline rows.
const bondAlreadyCredited=e=>e.reward&&!e.claimBond&&friendIndex(e.reward.key)>=0;
function awayRewards(){
 const loot={};
 for(const e of awayList()){
  const r=e.reward;if(!r||e.paid||bondAlreadyCredited(e))continue;
  loot[r.key]=(loot[r.key]||0)+r.count;
 }
 if(loot.blueXP)loot.blueXP=Math.min(loot.blueXP,toCap()*perGame);
 return positive(loot)
}
function settleJournal(incDaily){
 if(harvest||!['life','offline'].includes(dialog))return;
 const welcome=dialog==='offline',rows=awayList(),before=career.gold,old=$('modal').firstElementChild;
 const totals=incDaily?{...pending}:{};
 for(const [k,n] of awayRewards())totals[k]=(totals[k]||0)+n;
 const rewards=positive(totals);
 if(!rows.length&&!rewards.length)return;
 career.awayRows=[];autoWelcome=false;
 if(incDaily){pending=emptyRewards();claimedThrough=hours}
 const paid=new Set(rows.map(e=>e.j));
 for(const e of journal)if(paid.has(e.j))e.paid=true;
 if(!rewards.length){stashLife();if(welcome&&awaySource==='life')return life();return go(screen)}
 career.gold+=totals.coins||0;career.books[0]+=totals.small||0;career.books[1]+=totals.medium||0;
 for(const [k,n] of rewards){
  if(k==='blueXP')continue;
  received[k]+=n;
  const f=friendIndex(k);
  if(f>=0&&received[k]>=giftSteps[2])addShot(6+f,friendCaptions[f])
 }
 const growth=totals.blueXP?creditB(totals.blueXP/perGame,'离线收益'):null;
 const backToLobby=welcome||!!growth;
 viewLog='recent';stashLife();
 go(backToLobby?'lobby':screen);
 showHarvest(rewards,before,old,growth||null,'',backToLobby)
}
function offToken(key,ns){
 if(key==='energy')return icon('energy');
 if(key==='small')return journalArt(...cutsLog.blue);
 return logPrize(key,ns)
}
function offCount(key,n){return (['cat','shield','small','medium','skin'].includes(key)?'×':'+')+fmt(n)}
function offName(k){return k==='blueXP'?'小蓝经验':k==='energy'?'体力':rewardLabels[k]}
function awayRecord(e,i,remain){
 const [title,detail]=e.spent?e.line.split(' · '):['充电休息',e.line];
 const r=bondAlreadyCredited(e)?null:e.reward;
 const who=friendIndex(e.friend),clock=new Date(Math.min(Date.now(),e.at)).toTimeString().slice(0,5);
 const pic=!e.spent?albumPicture(3):who>=0?albumSprite(588,[215,402,586][who],191,148):journalArt(...(e.surprise?[844,440,113,73]:e.kind===0?[844,167,108,71]:[844,257,110,72]));
 let count=r?.count||0;
 if(r?.key==='blueXP'){count=Math.min(count,remain.xp);remain.xp-=count}
 return `<article class="offRow" style="--oi:${Math.min(3,i)}"><time>${clock}</time><i class="offPin"></i><div class="offPic">${pic}</div><div class="offStory"><b>${title}${e.recovered?' <small>体力 +'+e.recovered+'</small>':''}</b><p>${detail||''}</p></div>${count?'<span class="offAmount" aria-label="'+offName(r.key)+' '+count+'"><i>'+offToken(r.key,'o'+i)+'</i>'+offCount(r.key,count)+'</span>':''}</article>`
}
function showAway(source='lobby'){
 if(!awayBalance()||harvest)return;
 const rows=awayList(),n=rows.length,remain={xp:toCap()*perGame},totals=awayRewards(),rare=rows.find(e=>e.surprise&&e.reward&&!['coins','prism','racer','clover'].includes(e.reward.key));
 const items=['cat','shield','skin','coins','medium','small','blueXP','prism','racer','clover'];
 const highlight=rare?.reward.key;
 const order=k=>k===highlight?-1:items.indexOf(k);
 const list=totals.sort(([a],[b])=>order(a)-order(b));
 const cards=list.map(([k,v],i)=>btn('offTip'+k,`<i>${offToken(k,'off'+i)}</i><strong>${offCount(k,v)}</strong>${k===highlight?'<em>惊喜</em>':''}`,'offItem'+(highlight===k?' shinyGift':''),false,'aria-label="'+offName(k)+' '+v+'" style="--oi:'+i+'"')).join('');
 const lines=[rare?.bonus,rows.find(e=>e.friend)?.friend&&'和朋友聊起牌局，时间过得真快！',rows.some(e=>e.spent&&e.kind===0)&&'我又想通了一手牌，下次一起试试吧！',rows.some(e=>e.spent)&&'今天又有新故事，快来听听吧！'].filter(Boolean);
 if(!lines.length)lines.push('我刚刚补了会儿电，等你一起打牌！');
 const say=lines.map(s=>'你回来啦！'+s);
 const pay=awayRewards().length>0;
 awaySource=source;dialog='offline';autoWelcome=false;$('scene').inert=true;
 $('modal').innerHTML=`<div class="shade offScreen"><section class="offPage" role="dialog" aria-modal="true" aria-label="离线见闻">
 <aside><div class="offHero">${journalArt(0,0,652,775)}<i></i></div>${btn('offVoice',say[0],'offVoice')}<div class="offBase">${journalArt(0,821,652,120)}</div></aside>
 <div class="offPanel"><header>${journalArt(698,81,74,52)}<h2>离线见闻</h2><div class="offTime"><span>${journalGlyph('time')}${String(n).padStart(2,'0')}:00 / 12:00</span><div><i style="width:${n/awayCap*100}%"></i></div></div>${btn('close','×','offX',false,'aria-label="关闭离线见闻"')}</header>
 <div class="offPaper"><section class="offList" tabindex="0" aria-label="离线活动记录" style="--visible:${Math.min(n,4)}">${rows.map((e,i)=>awayRecord(e,i,remain)).join('')}</section>
 <div class="offRule">本次收获</div>
 <div class="offItems" style="--os:${Math.min(126,Math.floor(640/Math.max(1,list.length)))}px">${cards||'<span>'+(rows.every(e=>!e.spent)?'休息恢复了 '+rows.reduce((a,e)=>a+e.recovered,0)+' 点体力':'小蓝把今天的故事写进了见闻册。')+'</span>'}</div>
 ${btn('takeB',pay?'一键领取':'收下见闻','offClaim')}
 </div></div></section></div>`;
 let idx=0;
 const voice=$('modal').querySelector('.offVoice');
 if(voice)voice.onclick=()=>{voice.textContent=say[++idx%say.length]}
}
function leaveAway(){
 if(awaySource==='life')return life();
 closeBox();if(screen==='lobby')drawLobby()
}
function offTiming(){
 return '<div class="offTiming">'+[1,4,8,12].map(n=>btn('offSpan'+n,n+' 小时','offSpan',false,'aria-pressed="'+(awayHours===n)+'"')).join('')+'</div>'
}
function offDebug(){
 if(!extraTrials)return '';
 return '<div class="offDebug">'+(awayBalance()?'尚有 '+awayBalance()+' 小时离线见闻':offTiming())+btn('offNow',awayBalance()?'查看离线见闻':'模拟离线','quickGame')+'</div>'
}

function tick(){
 if(hiddenAt)return;
 const due=Math.floor((Date.now()-career.started)/3600000)+lifeOffset;
 while(hours<due)lifeHour(false);
 syncEnergy()
}
function lifeHour(away,sample=null,left=0,stamp=null){
 const j=++hours;
 let e;
 if(resting||currentEnergy()<20){
 const recovered=Math.min(40,spentEnergy);
 spentEnergy-=recovered;resting=spentEnergy>0;
 e={j,line:resting?'小蓝正在充电座上休息。':'体力已回满，小蓝又出发了！',spent:0,recovered,energy:currentEnergy(),reward:null}
 }else if(sample){
 spentEnergy+=20;resting=currentEnergy()<20;e={j,...sample,energy:currentEnergy(),spent:20,recovered:0};
 }else{
 const m=city.nextEvent(mind,career.started+j*3600000,cityContext());
 const reward=rewardFor(m)||((away&&inB()&&left&&m.kind===0&&!m.storyOnly)?{key:'blueXP',count:perGame}:null);
 spentEnergy+=20;resting=currentEnergy()<20;
 e={j,line:m.story.title+' · '+m.story.detail,spent:20,recovered:0,energy:currentEnergy(),reward,kind:m.kind,surprise:!!m.story.reward?.message};
 e.friend=m.friend?.key;e.bonus=m.story.reward?.message;
 }
 e.away=away;e.at=stamp??Math.min(Date.now(),career.started+j*sleepUnit);logMemory(e);
 journal.push(e);
 if(journal.length>12)journal.shift();return e
}
const cutsLog={"blue":[1162,609,98,88,"2.04% 69.32%,37.76% 3.41%,40.82% 2.27%,92.86% 17.05%,96.94% 30.68%,94.90% 39.77%,69.39% 94.32%,63.27% 96.59%,6.12% 82.95%"],"bond":[1338,619,91,76,"50.55% 96.05%,17.58% 67.11%,5.49% 48.68%,3.30% 27.63%,7.69% 14.47%,17.58% 5.26%,30.77% 2.63%,40.66% 6.58%,50.55% 15.79%,60.44% 6.58%,70.33% 2.63%,84.62% 5.26%,93.41% 15.79%,96.70% 32.89%,92.31% 50.00%,81.32% 67.11%"],"gold":[994,615,96,77,"2.08% 57.14%,9.38% 49.35%,21.88% 44.16%,21.88% 14.29%,31.25% 5.19%,45.83% 2.60%,62.50% 3.90%,73.96% 12.99%,73.96% 25.97%,87.50% 32.47%,95.83% 46.75%,96.88% 64.94%,89.58% 80.52%,78.12% 88.31%,62.50% 88.31%,51.04% 83.12%,45.83% 93.51%,27.08% 97.40%,12.50% 94.81%,2.08% 88.31%"],"cat":[427,184,211,214,"19.91% 19.63%,27.49% 4.21%,36.02% 1.40%,59.72% 11.68%,55.92% 20.56%,58.77% 28.04%,68.72% 29.91%,79.15% 21.96%,95.73% 30.37%,98.58% 37.85%,89.10% 57.94%,97.63% 61.68%,96.68% 72.90%,90.52% 79.91%,80.09% 77.10%,69.67% 96.26%,63.03% 98.60%,23.22% 82.71%,20.85% 77.57%,24.17% 70.09%,3.32% 61.68%,1.90% 56.07%,14.69% 35.51%,22.27% 42.52%,30.33% 41.12%,34.60% 32.71%,30.81% 26.17%"]};
const journalTrim='<div class="logCorners" aria-hidden="true">'+
 '<svg viewBox="0 0 86 54"><path d="M1 52L6 47V20Q6 6 20 6H47L52 1H86" fill="none" stroke="#ffebbc" stroke-width="1.4"/><path fill="#ffdfa3" stroke="#fff1cb" stroke-width=".75" d="M16 9C14 12 9 14 9 17A3.6 3.6 0 0 0 15 20L13 23H19L17 20A3.6 3.6 0 0 0 23 17C23 14 18 12 16 9Z"/></svg>'.repeat(4)+'</div>';
function journalGlyph(type){
 const body={
 log:'<path fill="#173959" d="M3 8Q13 4 22 11Q31 4 41 8V36Q30 33 22 39Q13 33 3 36Z" stroke="#edbd67" stroke-width="2"/><path fill="#ffdf92" d="M4 5Q12 2 21 8V35Q14 29 4 32ZM23 8Q32 2 40 5V32Q31 29 23 35Z"/><path d="M4 5Q13 3 20 9M24 9Q32 3 40 5" fill="none" stroke="#ffffe5" stroke-width="2.6"/><path d="M8 13l9 2m-9 4 9 2m-9 4 7 1" stroke="#ad6b31" fill="none" stroke-width="2"/><path d="M29 5Q33 3 36 4V22L32 19L29 23Z" fill="#2586c4" stroke="#1d537a"/>',
 time:'<circle cx="22" cy="22" r="17" fill="#193962" stroke="#ffe8a5" stroke-width="3"/><path d="M22 11V22L30 26" fill="none" stroke="#ffedbd" stroke-width="3.5"/>',
 next:'<path d="M4 8 21 21 4 35ZM22 8 40 21 22 35Z" fill="#fff2bf" stroke="#ffeeaa" stroke-width="2"/>',
 rest:'<path fill="#b6deff" stroke="#effaff" stroke-width="1.6" d="M19 4a18 18 0 1 0 21 24A17 17 0 0 1 19 4Z"/><path d="m31 4 2.5 7 7 2-7 2.5-2.5 7-2.5-7-7-2Z" fill="#ffe497"/>',
 gift:'<path d="M22 15Q4 12 9 5Q15-1 22 15Q27 0 35 6Q40 13 22 15Z" fill="none" stroke="#ffe9a9" stroke-width="4"/><path d="M5 18H39V40H5Z" fill="#e5862c" stroke="#93501e"/><path d="M7 21H37V38H7Z" fill="#ffc850"/><path d="M2 14H42V23H2Z" fill="#ffeb94" stroke="#b87723"/><path fill="#eb5a43" d="M18 14H26V40H18Z"/><path stroke="#ffa97e" stroke-width="2" d="M20 16v21"/>'
 };
 return '<svg class="jIcon j'+type+'" aria-hidden="true" viewBox="0 0 44 44" stroke-linejoin="round" stroke-linecap="round">'+body[type]+'</svg>'
}
function journalArt(x,y,w,h,clip){
 return '<i class="journalArt" aria-hidden="true" style="aspect-ratio:'+w+'/'+h+';background-size:'+167200/w+'% '+94100/h+'%;background-position:'+x*100/(1672-w)+'% '+y*100/(941-h)+'%;'+(clip?'clip-path:polygon('+clip+')':'')+'"></i>'
}
function logPrize(k,ns){
 if(k==='blueXP')return xpMark();
 if(k==='shield'||k==='skin')return icon(k);
 if(k==='small'||k==='medium')return paintedBook(k==='small'?0:1,'log'+ns);
 return journalArt(...cutsLog[k==='cat'?'cat':k==='coins'?'gold':'bond'])
}
function rewardBoard(pool){
 return '<div class="prizeBoard">'+pool.map(([k,n],i)=>`<div class="logTile k${k}" style="--stagger:${i*35}ms"><div class="logArt">${logPrize(k,'tile'+i)}</div><div>${rewardLabels[k]}<b>+${fmt(n)}</b></div></div>`).join('')+'</div>'
}
// 见闻册。收藏和礼物按培养方案分开，近期见闻滚动时不回收收藏。
const photoSeries=[
 {name:'日常相片',ids:[0,1,2,3,4,5]},
 {name:'挚友合照',ids:[6,7,8],contacts:true}
];
const currentSeries=()=>photoSeries[photoPage];
const seriesFresh=s=>s.ids.some(i=>photoInfo().shots[i]?.fresh);
function turnSeries(){
 if(photoSeries.length<2)return '';
 const index=(photoPage+1)%photoSeries.length,next=photoSeries[index];
 return btn('turnAlbum',next.name+' ›'+(photoSeries.some(s=>s!==currentSeries()&&seriesFresh(s))?redMark:''),'abTurn')
}
