const photoNames=['学院时光','海风下午茶','街角小帮手','星光好梦','海边奇遇','胜利时刻','摩天轮下','冠军搭档','四叶心愿'];
const giftSteps=[15,45,90],giftItems=[['coins',200],['skin',2],['cat',3]];
const letterLines=['下次再来海边，我请你吃草莓蛋糕！','下一场比赛，咱们还做搭档！','听说四叶草会带来好运，送给你。'];
const friendCaptions=['和林岚坐上了摩天轮，冰激凌还没吃完就到了最高处。','小栗把奖牌往我这边挪了挪。咔嚓，冠军搭档！','团子点亮四叶草灯，悄悄告诉我她许的愿望。'];
const friendIndex=k=>friends.findIndex(f=>f.key===k);
const photoInfo=()=>career.album;
const nextPresent=i=>photoInfo().taken[i];
const isGiftReady=i=>received[friends[i].key]>=giftSteps[nextPresent(i)];
const readyFriends=()=>friends.some((f,i)=>isGiftReady(i));
const unreadShots=()=>photoInfo().shots.some(x=>x?.fresh);
const albumCount=()=>photoInfo().shots.filter(Boolean).length;
let journalScroll=0,photoPage=0;
function initAlbum(){
 career.album={shots:Array(photoNames.length).fill(null),taken:[0,1,0],last:['一起在海边喝过下午茶。','一起赢过一场攻擂赛。','在广场喂过鸽子。']};
 journalScroll=photoPage=0;
 // 试玩的开场记录。过去的体力变动不重复结算。
 Object.assign(received,{prism:0,racer:45,clover:5});
 const intro=['终于找到那手残局的解法了！','林岚把最后一颗草莓留给了我。','赶在打烊前，送到了最后一份礼物！','梦里，我打出了一手漂亮的春天。'];
 for(const i of [0,3,2,1]) {
  const j=journal.length-3, line=photoNames[i]+' · '+intro[i];
  const reward=i===1?{key:'prism',count:15}:i===2?{key:'coins',count:350}:null;
  journal.push({j,line,spent:i===3?0:20,recovered:i===3?40:0,kind:i,shot:i,reward,artId:i,claimBond:i===1});
  photoInfo().shots[i]={j,at:Date.now()+j*sleepUnit,caption:intro[i],fresh:false};
 }
 pending.coins=350;pending.prism=15;claimedThrough=-4;
}
function addShot(i,caption,at=Date.now()){
 if(photoInfo().shots[i])return false;
 photoInfo().shots[i]={j:hours,at,caption,fresh:true};
 return true
}
function logMemory(e){
 const who=friendIndex(e.friend),i=e.surprise?4:e.spent?e.kind:3;
 const caption=e.line.split(' · ').pop();
 e.artId=who>=0&&!e.surprise?6+who:i;
 if(who>=0)photoInfo().last[who]=caption;
 if(e.reward){
  const {key,count}=e.reward;
  if(friendIndex(key)>=0)e.claimBond=true;
  if(!e.away)pending[key]+=count
 }
 if(addShot(i,e.surprise?e.bonus:caption,e.at))e.shot=i
}
function albumSprite(x,y,w,h){
 return '<i aria-hidden="true" class="abSprite" style="background-size:'+167200/w+'% '+94100/h+'%;background-position:'+100*x/(1672-w)+'% '+100*y/(941-h)+'%"></i>'
}
function albumPicture(i){
 const k=i%6;
 return `<i aria-hidden="true" class="abPicture ${i>=6?'abFriends':''}" style="--abY:${k>=3?85:15}%;background-position:${k%3*50}% ${k>=3?100:0}%"></i>`
}
const stampPhoto=(i)=>albumPicture(i>=6?i+3:i);
function agoAlbum(j){const n=hours-j;return !n?'刚刚':n<24?n+' 小时前':Math.floor(n/24)+' 天前'}
function albumDate(shot){return new Date(shot.at??Math.min(Date.now(),career.started+shot.j*sleepUnit)).toLocaleString('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})}
const redMark='<i class="abRed" aria-hidden="true"></i>';
function logEvent(e){
 const r=e.reward,paid=r&&(e.paid||e.j<=claimedThrough||bondAlreadyCredited(e));
 const [title,caption]=e.line.includes(' · ')?e.line.split(' · '):['充电休息',e.line];
 const energy=e.spent?'　体力 −'+e.spent:e.recovered?'　体力 +'+e.recovered:'';
 const status=paid?'已领':'';
 const prize=r?`<div class="abWin ${status?'paid':''}"><i>${logPrize(r.key,'hour'+e.j)}</i><span>${rewardLabels[r.key]}<b>+${fmt(r.count)}${status?' <small>'+status+'</small>':''}</b></span></div>`:'';
 const photo='<span class="abStamp">'+albumPicture(e.artId)+'</span>';
 const snap=e.shot==null?photo:btn('snap'+e.shot,photo+(photoInfo().shots[e.shot].fresh?redMark:''),'abSnap',false,'aria-label="查看照片 '+photoNames[e.shot]+'"');
 return `<article class="abRow">${snap}<div class="abCopy"><strong>${title}${e.surprise?'<em>惊喜</em>':''}</strong><time>${agoAlbum(e.j)}${energy}</time><p>${caption}</p></div>${prize}</article>`
}
function friendRow(f,i){
 const n=received[f.key],t=nextPresent(i),ready=isGiftReady(i),goal=giftSteps[t],done=goal===undefined;
 const present=albumSprite(...[[1350,194,151,122],[1350,397,151,114],[1350,574,151,124]][i]);
 return `<article class="abRow friendRow">
 ${btn('infoF'+i,'<span class="abStamp">'+albumSprite(588,[215,402,586][i],191,148)+'</span>','abSnap',false,'aria-label="查看'+f.owner+'的礼物"')}
 <div class="abCopy"><strong>${f.owner}<span class="abHeart">♥ <b>${n}${done||n>goal?'':' / '+goal}</b></span></strong>
 <div class="abProgress"><i style="width:${done?100:Math.min(100,n/goal*100)}%"></i></div><p>${photoInfo().last[i]}</p></div>
 ${btn((ready?'giveF':'infoF')+i,(done?'<i class="abStar">★</i>':present)+'<span>'+(ready?'收礼物':done?'挚友':'还差 '+(goal-n))+'</span>'+(ready?redMark:''),'abPresent'+(ready?' ripe':''),false,'aria-label="'+f.owner+(ready?' 收礼物':' 礼物详情')+'"')}</article>`
}
function photoGrid(){
 const {ids}=currentSeries();
 return '<div class="abGrid '+(ids.length<=3?'special':'')+'">'+ids.map(i=>{
  const name=photoNames[i],a=photoInfo().shots[i];
  const hint=i>=6?friends[i-6].owner+' · 好友度 90':i===4?'偶遇惊喜':'攻擂获胜';
  const locked=i>=6?albumSprite(588,[215,402,586][i-6],191,148):i===4?journalGlyph('gift'):'<span class="abCup">♠</span>';
  const picture=a?stampPhoto(i):'<div class="abLock">'+locked+'<span>'+hint+'</span></div>';
  return btn('snap'+i,picture+'<b>'+name+'</b>'+(a?.fresh?redMark:''),'abMount'+(a?'':' missing'),false,'aria-label="'+name+(a?'':' 解锁线索')+'"')
 }).join('')+'</div>'
}
function life(){
 tick();
 const keep=dialog==='life',restore=dialog==='lifeGuide',a=stats(career.lv),pool=positive(pending).concat(awayRewards()),recent=viewLog==='recent',contacts=viewLog==='pals';
 const tabs=['近期见闻','好友集','纪念册'].map((name,i)=>{
  const id=['recent','pals','photos'][i],on=id===viewLog,dot=[pool.length,readyFriends(),unreadShots()][i];
  return btn(id,name+(!on&&dot?redMark:''),'abTab'+(on?' chosen':''),false,'aria-pressed="'+on+'"')
 }).join('');
 const rows=recent?journal.slice().reverse().map(logEvent).join(''):contacts?friends.map(friendRow).join(''):photoGrid();
 const note=recent&&awayBalance()?btn('reopenAway','离线见闻 · '+awayBalance()+' 小时 ›','offLink'):recent?'近期见闻 <b>'+journal.length+'</b> 条':contacts?'结识好友 <b>'+friends.length+'</b> 位':currentSeries().name+' <b>'+currentSeries().ids.filter(i=>photoInfo().shots[i]).length+' / '+currentSeries().ids.length+'</b>';
 const cta=recent?btn('collect',pool.length?'一键领取':awayBalance()?'收下见闻':'已全部领取','cta',!pool.length&&!awayBalance()):contacts?btn('infoF0','礼物一览','cta blue'):currentSeries().contacts&&!currentSeries().ids.some(i=>photoInfo().shots[i])?btn('pals','查看好友集','cta blue'):btn('browseAlbum','翻看照片','cta blue');
 const jump=btn('hour',journalGlyph('next')+'1 小时','jump',false,'aria-label="+1 小时"')+btn('skip',journalGlyph('next')+'4 小时','jump',false,'aria-label="+4 小时"');
 const turn=recent||contacts?'':turnSeries();
 dialog='life';$('scene').inert=true;
 $('modal').innerHTML=`<div class="shade logShade abShade"><section role="dialog" aria-modal="true" aria-label="小蓝的见闻册" class="lifeSheet abBook${keep?' steady':''}">
 <aside><h2>${journalGlyph('log')}见闻册</h2>
 <div class="abCover">${resting?albumPicture(3):albumSprite(100,177,379,426)}<b>小蓝</b></div>
 <div class="abStatus">${resting?'休息中':'活动中'}</div>
 ${btn('lifeInfo',icon('energy')+'体力 <strong>'+currentEnergy()+' / '+a.energy+'</strong> ⓘ','abPower',false,'aria-label="体力与自主生活"')}
 <div class="abGauge"><i style="width:${100*currentEnergy()/a.energy}%"></i></div>
 <div class="fastTime">${jump}</div></aside>
 <div class="abRings" aria-hidden="true"><i></i><i></i><i></i></div>
 <section class="abRight"><nav>${tabs}${btn('close','×','abClose',false,'aria-label="关闭见闻册"')}</nav>
 <div class="abPaper" id="lifeList" tabindex="0"><div class="abLeaf">${rows}</div></div>
 <footer><span>${note}</span>${turn}${cta}</footer></section></section></div>`;
 if(restore)$('lifeList').scrollTop=journalScroll;
}

function albumDetail(title,body,more=''){
 if(dialog==='life')journalScroll=$('lifeList').scrollTop||0;
 dialog='lifeGuide';
 $('modal').innerHTML=`<div class="shade logShade abShade"><section class="lifeSheet abDetail" role="dialog" aria-modal="true" aria-label="${title}">
 <header><h2>${title}</h2>${btn('close','×','abClose',false,'aria-label="返回见闻册"')}</header>
 ${body}${more}</section></div>`
}
function viewPicture(i){
 const shot=photoInfo().shots[i];
 if(!shot){
  const clue=i===4?'小蓝自主活动时，偶遇惊喜即可收录。':i===5?'和小蓝一起在牌馆攻擂中赢得一局。':'与'+friends[i-6].owner+'的好友度达到 90，解锁专属合照。';
  return albumDetail(photoNames[i],'<div class="abClue">'+journalGlyph(i===4?'gift':'log')+'<b>收集线索</b><p>'+clue+'</p></div>',btn('close','知道了'))
 }
 shot.fresh=false;
 const book=photoInfo().shots.flatMap((a,k)=>a?[k]:[]),at=book.indexOf(i);
 if(viewLog==='photos')photoPage=Math.max(0,photoSeries.findIndex(s=>s.ids.includes(i)));
 albumDetail(photoNames[i],`<div class="abSpread"><div>${stampPhoto(i)}</div><section><time>${albumDate(shot)}</time><p>${shot.caption}</p><b>—— 小蓝</b></section></div>`,
 '<div class="abFlips">'+btn('snap'+book[(at+book.length-1)%book.length],'‹ 上一张','cta blue')+'<b>'+(at+1)+' / '+book.length+'</b>'+btn('snap'+book[(at+1)%book.length],'下一张 ›','cta blue')+'</div>')
}
function giftInfo(i){
 const f=friends[i],n=received[f.key],taken=nextPresent(i);
 const tab=friends.map((a,j)=>btn('infoF'+j,a.owner+(isGiftReady(j)?redMark:''),'abWho'+(j===i?' on':''))).join('');
 const boxes=giftSteps.map((goal,t)=>{
  const [key,count]=giftItems[t];
  return `<div class="abGift"><b>${['相识','好友','挚友'][t]} · ${goal}</b><i>${logPrize(key,'award'+t)}</i><span>${rewardLabels[key]} ×${count}</span><small>${taken>t?'已收下':n>=goal?'可领取':'还差 '+(goal-n)}</small></div>`
 }).join('');
 albumDetail('好友礼物',`<div class="abPeople">${tab}</div><div class="abGiftBody"><strong>${f.owner}　♥ 好友度 ${n}</strong><div>${boxes}</div><p>${n>=90?'已收入纪念册':'好友度达到 90，自动收录专属合照'}「${photoNames[6+i]}」</p></div>`,isGiftReady(i)?btn('giveF'+i,'收礼物'):btn('close','返回好友集','cta blue'))
}
function takePresent(i){
 if(!isGiftReady(i)||viewLog!=='pals'||harvest)return;
 const prizes=[],before=career.gold,old=$('modal').firstElementChild;
 while(isGiftReady(i)){
  const [k,n]=giftItems[nextPresent(i)];
  prizes.push([k,n]);photoInfo().taken[i]++;received[k]+=n;if(k==='coins')career.gold+=n
 }
 go(screen);
 showHarvest(prizes,before,old,null,friends[i].owner+'的礼物 · '+letterLines[i])
}
function albumAction(id){
 if(dialog!=='life'&&dialog!=='lifeGuide')return false;
 if(['pals','photos','recent'].includes(id)){
  if(id==='photos'&&viewLog!=='photos')photoPage=Math.max(0,photoSeries.findIndex(seriesFresh));
  viewLog=id;life()
 }else if(id==='turnAlbum'){photoPage=(photoPage+1)%photoSeries.length;life()}
 else if(id==='browseAlbum'){const ids=currentSeries().ids,shots=photoInfo().shots;viewPicture(ids.find(i=>shots[i]?.fresh)??ids.find(i=>shots[i])??ids[0])}
 else if(/^snap\d+$/.test(id))viewPicture(Number(id.slice(4)))
 else if(/^infoF[0-2]$/.test(id))giftInfo(+id.slice(-1))
 else if(/^giveF[0-2]$/.test(id))takePresent(+id.slice(-1))
 else return false;
 return true
}

function lifePopup(id,title,iconArt,content){
 dialog=id;
 $('scene').inert=true;$('modal').innerHTML=`<div class="shade logShade"><section role="dialog" aria-modal="true" aria-label="${title}" class="lifePopup ${id}">
 ${journalTrim}<h2>${iconArt}${title}</h2>
 ${content}${act(btn('close','知道了'))}</section></div>`
}
// State is committed once. The presentation below only uses a receipt.
let harvest=null, journalSound;
function collect(){
 if(dialog==='life')settleJournal(true)
}
function rewardChime(notes,step){
 try{
  if(!globalThis.AudioContext||document.hidden)return;
  const ac=journalSound??=new AudioContext();
  if(ac.state==='suspended')ac.resume().catch(()=>{});
  notes.forEach((freq,i)=>{
   const t=ac.currentTime+i*step;
   for(const partial of [1,2.01]){
    const bell=ac.createOscillator(),amp=ac.createGain();
    bell.frequency.value=freq*partial;bell.connect(amp).connect(ac.destination);
    amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(partial===1?.046:.01,t+.009);
    amp.gain.exponentialRampToValueAtTime(.0001,t+.42/partial);
    bell.start(t);bell.stop(t+.46)
   }
  })
 }catch{}
}
function awardSlice(x,y,w,h){
 return 'background-size:'+128000/w+'% '+92800/h+'%;background-position:'+100*x/(1280-w)+'% '+100*y/(928-h)+'%'
}
function haulMarkup(rewards,amount){
 const flash='<i class="hAtlas hGlint" style="'+awardSlice(0,754,176,172)+'"></i><i class="hAtlas hFlare" style="'+awardSlice(196,756,1024,164)+'"></i><i class="hAtlas hGlint" style="'+awardSlice(0,754,176,172)+'"></i>';
 const cards=rewards.map(([key,n],index)=>{
  const warm=['coins','skin','shield','cat'].includes(key);
  return `<div class="hGift" data-prize="${key}" style="--d:${110+index*70}ms">
  <div class="hAtlas hFace" style="${awardSlice(warm?884:660,6,216,230)}"><div class="hArt">${logPrize(key,'drop'+index)}</div>
  <strong>${key==='blueXP'?'小蓝经验':rewardLabels[key]}</strong>${flash}</div><b class="hAmount">+${fmt(n)}</b></div>`
 });
 const n=cards.length,cut=n>6?Math.ceil(n/2):n;
 const lines=[cards.slice(0,cut),cards.slice(cut)].filter(a=>a.length).map(a=>'<div class="hLine">'+a.join('')+'</div>').join('');
 return `<div class="haul${n>6?' many':''}" data-act="close" role="dialog" aria-modal="true" aria-label="获得奖励" tabindex="-1">
  <div class="haulVeil"><div class="haulRay"></div></div>
  <div class="haulStage"><div class="hAtlas hTitle" style="${awardSlice(0,574,1236,176)}">${flash}</div>
  <div class="hGroup count${n}">${lines}</div></div>
  <div class="haulHint">轻触收起</div>
  ${amount?'<div class="hPurse">'+icon('coin')+'<b></b><i></i></div>':''}</div>`
}
// Layout coordinates stay correct when the mobile stage rotates or scales.
function haulPoint(node){
 let x=node.offsetWidth/2,y=node.offsetHeight/2;
 for(let p=node;p&&p!==$('game');p=p.offsetParent){x+=p.offsetLeft;y+=p.offsetTop}
 return [x,y]
}
function showHarvest(rewards,before,old,growth=null,letter='',backToLobby=false){
 const amount=career.gold-before,root=$('modal');
 dialog='lifeLoot';$('scene').inert=true;
 root.innerHTML=haulMarkup(rewards,amount);
 if(letter)root.firstElementChild?.insertAdjacentHTML('beforeend','<div class="abLetter">'+letter+'</div>');
 const el=root.firstElementChild;
 if(!el)return;
 const reduced=lowFX()||!el.animate;
 if(reduced) el.classList.add('calmGifts');
 const wallet=el.querySelector('.hPurse'),coin=$('scene').querySelector('.hWallet [aria-label=金币],.cultivation .money:nth-child(2)');
 const state=harvest={at:performance.now(),ending:false};
 const anim=(node,frames,duration,delay=0)=>node.animate(frames,{duration,delay,fill:'both',easing:'ease-out'});
 function place(){
  if(!wallet)return;
  const [x,y]=coin?stagePoint(coin):[$('game').offsetWidth-205,40];
  wallet.style.left=x+'px';wallet.style.top=y+'px'
 }
 function finish(){
  if(harvest!==state)return;
  clearTimeout(state.timeout);clearTimeout(state.exit);cancelAnimationFrame(state.raf);
  removeEventListener('resize',place);document.removeEventListener('visibilitychange',visibility);
  harvest=null;
  if(!growth&&!backToLobby)return life();
  closeBox();
  if(growth&&!document.hidden&&screen==='lobby')lobbyGainB(growth,null)
 }
 function visibility(){if(document.hidden)finish()}
 function settle(){
  if(harvest!==state||state.ending)return;
  state.ending=true;
  if(reduced)return finish();
  state.exit=setTimeout(finish,wallet?735:295);
  const stage=el.querySelector('.haulStage');
  if(growth?.step){
   const src=el.querySelector('[data-prize="blueXP"] .hArt');
   const token=src.querySelector('.xpGem'),from=stagePoint(token);
   token.style.visibility='hidden';
   flyEnergy(el,from,stagePoint($('scene').querySelector('.hitXP')),160,1.4);
  }
  anim(stage,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-42px) scale(.92)'}],255);
  anim(el.querySelector('.haulHint'),[{opacity:1},{opacity:0}],125);
  anim(el.querySelector('.haulVeil'),[{opacity:1},{opacity:0}],wallet?295:240,growth?120:wallet?360:0);
  if(!wallet)return;
  const [x,y]=haulPoint(el.querySelector('[data-prize="coins"] .hArt'));
  const [tx,ty]=coin?stagePoint(coin.querySelector('img')):[parseFloat(wallet.style.left)-33,parseFloat(wallet.style.top)];
  for(let i=0;i<5;i++){
   const token=document.createElement('img');token.className='hFly';token.src=art.coin;token.alt='';el.appendChild(token);
   const dx=28*(i-2),dy=54+9*(i%3);
   const frame=(px,py,s,r,opacity,offset)=>({transform:'translate('+px+'px,'+py+'px) rotate('+r+'deg) scale('+s+')',opacity,offset});
   token.animate([frame(x,y,.45,0,0,0),frame(x+dx,y-dy,1,27,1,.27),
    frame(x+dx+(tx-x-dx)*.42,y+(ty-y)*.69,.79,185,1,.64),
    frame(tx,ty,.46,355,1,.94),frame(tx,ty,.14,360,0,1)],{duration:410,delay:i*34,easing:'linear',fill:'both'})
  }
  anim(wallet,[{scale:1},{scale:1.18,boxShadow:'0 0 25px #ffdc75',offset:.36},{scale:1}],305,328);
  const b=wallet.querySelector('b'),delta=wallet.querySelector('i');
  delta.textContent='+'+fmt(amount);
  anim(delta,[{opacity:0,transform:'translateY(14px)'},{opacity:1,offset:.28},{opacity:1,offset:.76},{opacity:0,transform:'translateY(-8px)'}],376,305);
  const start=performance.now()+325;
  let ding=false;
  function roll(t){
   if(harvest!==state)return;
   if(t>=start&&!ding){ding=true;rewardChime([988,1318.51],.074)}
   const f=Math.max(0,Math.min(1,(t-start)/217));
   b.textContent=fmt(before+Math.round(amount*f));if(f<1)state.raf=requestAnimationFrame(roll)
  }
  state.raf=requestAnimationFrame(roll)
 }
 state.dismiss=()=>{if(performance.now()-state.at>=420)settle()};
 state.timeout=setTimeout(settle,(letter?3150:1550)+rewards.length*150);
 document.addEventListener('visibilitychange',visibility);
 addEventListener('resize',place);
 el.focus({preventScroll:true});
 place();
 if(wallet)wallet.querySelector('b').textContent=fmt(reduced?career.gold:before);
 rewardChime([659.25,830.61,987.77,1318.51],.076);
 if(reduced)return;
 if(old){
  old.inert=true;old.setAttribute('aria-hidden','true');root.insertBefore(old,el);
  anim(old,[{opacity:1},{opacity:0}],155).onfinish=()=>old.remove()
 }
 for(let i=0;i<24;i++){
  const part=document.createElement('i');part.className='hShard';
  part.style.background=['#ffcd5e','#79dcff','#ffedaa','#ffa85f'][i%4];
  const dx=(i%2?-1:1)*(139+(i*157)%533),dy=(i*83)%452-312;
  el.insertBefore(part,el.querySelector('.haulStage'));
  anim(part,[{transform:'scale(0)',opacity:0},{transform:'translate('+dx+'px,'+dy+'px) rotate('+(i*31)+'deg)',opacity:.93,offset:.36},{transform:'translate('+dx*1.16+'px,'+(dy+310)+'px) rotate('+(i*31+224)+'deg)',opacity:0}],1130,65+i%8*48)
 }
}
function energyInfo(fromLife=false){
 tick();
 if(fromLife)journalScroll=$('lifeList')?.scrollTop||0;
 const a=stats(career.lv),b=stats(screen==='train'&&!fromLife?plan().lv:career.lv);
 const more=b.energy>a.energy?' <span class="powerRaise">→ '+b.energy+'</span>':'';
 lifePopup(fromLife?'lifeGuide':'powerGuide','体力与自主生活',icon('energy'),`
 <div class="logVitals"><div>当前体力 <b>${currentEnergy()}</b></div><div>体力上限 <b>${a.energy}${more}</b></div></div>
 <div class="powerRows">
 <section>${journalGlyph('time')}<div><strong>自主活动</strong><b>每小时消耗 20 体力</b><p>小蓝每小时记录一条见闻。有时能带回奖励，有时只有故事。</p></div></section>
 <section>${journalGlyph('rest')}<div><strong>自动休息</strong><b>每小时恢复 40 体力</b><p>体力不足 20 时开始休息，回满后继续活动。休息期间没有收益。</p></div></section>
 </div>`)
}
// Original Cocos ui/award sprite rectangles, in 1280 x 928 source pixels.
function rewardSprite(cls,x,y,w,h){
 const pos=(a,len,total)=>100*a/(total-len)+'%';
 return `<i class="${cls}" aria-hidden="true" style="background-size:${128000/w}% ${92800/h}%;background-position:${pos(x,w,1280)} ${pos(y,h,928)}"></i>`
}
let rewardHintTimer;

function describeReward(i){
 const success=dialog==='success';
 const region=(success?$('modal'):$('panel')).querySelector('.awardCaption');
 if(!region)return;
 clearTimeout(rewardHintTimer);
 const text=(success?['等级上限已提升至 Lv.'+limit(),'特质点 · 当前可分配 '+points()+' 点','钻石 · 已到账 '+promotionReward.gems+' 颗']:['等级上限<br>Lv.'+(speedPreview?20:limit()+10),'特质点<br>+'+promotionReward.traits,'钻石<br>+'+promotionReward.gems])[i];
 region.innerHTML=text;
 rewardHintTimer=setTimeout(()=>{region.textContent=success?'已获得':speedPreview?'奖励预览':'晋升奖励'},2800)
}
function badge(n){return `<span class="careerTag"><i class="shield r${n}"></i>${ranks[n]}</span>`}
