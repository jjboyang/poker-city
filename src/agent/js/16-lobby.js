// Lobby chatter is cosmetic. It never advances the clock or changes rewards.
const smallTalk=[
 ['搭档，靠近点儿。','我有一手好牌！'],
 ['你一来，','我就想摸两张牌。'],
 ['今天换你洗牌吧，','我总把两张王洗一块儿。'],
 ['我练了半天扑克脸，','一见你就露馅了。'],
 ['猜猜我藏了几张牌？','不许偷看我的袖口！'],
 ['别挠啦，搭档！','牌都快掉了。'],
 ['我给你留了个座，','还是靠窗的那个。'],
 ['要是我只剩一张牌，','你会给我递几呀？'],
 ['刚才飞过一只海鸥，','差点叼走我的红桃A。'],
 ['搭档，你笑什么？','我脸上沾了花瓣？'],
 ['我数到第三遍了，','这副牌真没少。'],
 ['嘘……我在听。','有人在牌馆里洗牌！']
];
const recentTalk=[];
function chooseTalk(){
 const pool=resting?[
  ['我正充着电呢，','陪我坐一会儿吧。'],
  ['刚才梦见一手好牌，','再让我眯一小会儿。'],
  ['等我充满电，','咱们去海边走走。'],
  ['我没睡着，','只是在心里数牌。'],
  ['充电的时候，','我也听得见你哦。']
 ]:smallTalk.slice();
 if(!resting){
  if(eligible(targetRank()))pool.push(['搭档，考试那天，','你会陪我去吧？']);
  if(unreadShots())pool.push(['我拍了新照片，','猜猜这回拍到了谁？']);
  if(venue.bank>0)pool.push(['听见叮当声了吗？','招财猫又攒了点钱。']);
  if(readyFriends())pool.push(['有朋友送来礼物啦，','咱们一起拆吧！']);
 }
 const choices=pool.filter(([first])=>!recentTalk.includes(first));
 const line=choices[Math.floor(Math.random()*choices.length)];
 recentTalk.push(line[0]);if(recentTalk.length>3)recentTalk.shift();
 return line
}
let speechTimer,poseTimer;
function hideTalk(){
 clearTimeout(speechTimer);clearTimeout(poseTimer);
 const pal=$('scene').querySelector?.('.hPal');
 pal?.querySelector?.('.palTalk')?.remove();
 pal?.classList?.remove('palHello')
}
function greetPal(){
 const pal=$('scene').querySelector('.hPal');
 if(!pal||dialog||screen!=='lobby')return;
 const old=pal.querySelector('.palTalk'),quiet=lowFX();
 const lines=chooseTalk(),bubble=document.createElement('div');
 bubble.className='palTalk'+(quiet?' still':old?' swap':'');
 bubble.setAttribute('role','status');
 bubble.innerHTML=`<div class="palWords"><svg viewBox="0 0 354 142" preserveAspectRatio="none" class="palCloud" aria-hidden="true">
 <defs>
  <linearGradient id="skyEnamel" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".48" stop-color="#fffefd"/><stop offset="1" stop-color="#d9f2ff"/></linearGradient>
  <linearGradient id="skyRim" x2="0.13" y2="1"><stop stop-color="#f7ffff"/><stop offset=".5" stop-color="#afe9ff"/><stop offset="1" stop-color="#55a2de"/></linearGradient>
  <path id="helloContour" d="M84 5 Q180 1 296 6 C331 7 347 19 349 53 Q351 70 349 87 C347 118 330 131 296 132 Q195 137 79 132 Q45 131 34 108 Q19 116 3 111 Q-1 109 4 107 Q22 101 27 85 C25 74 25 59 27 47 Q32 7 84 5Z"/>
 </defs>
 <use href="#helloContour" transform="translate(0 5)" fill="#2375b9" stroke="#21578e" stroke-width="3"/>
 <use href="#helloContour" fill="url(#skyEnamel)" stroke="url(#skyRim)" stroke-width="4.5"/>
 <path d="M50 34 Q62 13 94 14 M337 66 Q340 116 301 120" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>
</svg>
<svg viewBox="0 0 86 84" class="palDeck" aria-hidden="true">
 <defs>
  <linearGradient id="talkBack" x2=".25" y2="1"><stop stop-color="#51c7ff"/><stop offset=".42" stop-color="#2266cd"/><stop offset="1" stop-color="#103e83"/></linearGradient>
  <linearGradient id="talkGold" x2=".34" y2="1"><stop stop-color="#fffeda"/><stop offset=".48" stop-color="#ffe678"/><stop offset="1" stop-color="#ffab23"/></linearGradient>
 </defs>
 <g transform="rotate(-26 40 62)">
  <rect x="17" y="13" width="40" height="53" rx="7" fill="#c28328" stroke="#4f699a" stroke-width="2"/>
  <rect x="17" y="10" width="40" height="53" rx="7" fill="#fffcdf" stroke="url(#talkGold)" stroke-width="3"/>
  <path d="M27 32C17 25 23 17 27 22C32 16 37 25 27 32Z" fill="#ff5450"/>
 </g>
 <g transform="rotate(12 46 45)">
  <rect x="26" y="16" width="44" height="57" rx="8" fill="#ac5c1e" stroke="#184b82" stroke-width="2"/>
  <rect x="26" y="13" width="44" height="57" rx="8" fill="url(#talkBack)" stroke="url(#talkGold)" stroke-width="4"/>
  <path d="M48 25 C45 31 33 36 33 44 C33 52 42 54 47 49 L42 58 H54 L49 49 C55 54 63 52 63 44 C63 36 52 31 48 25Z" fill="url(#talkGold)" stroke="#864810" stroke-width="1.5"/>
  <path d="M38 41 L48 30" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
 </g>
</svg>
<span></span><i class="palGlimmer" aria-hidden="true"></i></div>`;
 bubble.querySelector('span').textContent=lines.join('\n');
 clearTimeout(speechTimer);
 if(old)old.replaceWith(bubble);else pal.appendChild(bubble);
 if(!quiet&&!pal.classList.contains('palHello')&&!pal.querySelector('.lvStage')){
  pal.classList.add('palHello');
  clearTimeout(poseTimer);poseTimer=setTimeout(()=>pal.classList.remove('palHello'),550)
 }
 speechTimer=setTimeout(()=>{
  if(!bubble.isConnected)return;
  if(quiet){bubble.remove();return}
  bubble.classList.add('leave');
  speechTimer=setTimeout(()=>bubble.remove(),245)
 },3600+Math.max(0,lines.join('').length-16)*85)
}

function hubAction(id){
 if(id==='raidH'&&screen==='home'&&inB()&&!dialog&&!allocation)go('lobby');
 if(id==='leave'&&exam?.raid){clearTimeout(timer);show('pause','退出本局攻擂？','<p>退出后不扣除金币和名望。</p>',act(btn('lobbyH','退出对局','cta blue'),btn('close','继续对局')));return true}
 if(id==='close'&&screen==='lobby'&&!harvest&&!['lifeGuide','lifeLoot'].includes(dialog)){closeBox();drawLobby();return true}
 if(id==='againH'){exam=null;go('lobby');enterArena();return true}
 if(id==='lobbyH'){exam=null;go('lobby');return true}
 if(screen!=='lobby')return false;
 switch(id){
 case 'greetH':greetPal();break;
 case 'profileH':go('home');break;
 case 'nextH':if(eligible(targetRank())){hallFrom='home';go('hall')}else go(inB()||full()?'home':'train');break;
 case 'manageH':counter();break;
 case 'fixH':{
  if(dialog!=='hBox'||venue.hp===1000)break;
  const price=(1000-venue.hp)*5;
  if(career.gold<price)break;
  tick();earn();career.gold-=price;venue.hp=1000;render();counter();toast('耐久已修满 · 金币 −'+price);break}
 case 'cashH':{
  if(!venue.bank||dialog!=='hBox')break;
  const cash=venue.bank;career.gold+=cash;venue.bank=0;go('lobby');
  const wallet=document.getElementById("balanceH");wallet?.animate?.([{color:'#ffdf83',transform:'scale(1.2)'},{color:'#fff',transform:'scale(1)'}],{duration:520});
  toast('金币 +'+fmt(cash));break}
 case 'walletH':show('hBox','我的资产',`<div class="hTotals"><span>${icon('gem')}钻石 ${fmt(career.gems)}</span><span>${icon('coin')}金币 ${fmt(career.gold)}</span></div><p class="subNote">通过职业晋升获得钻石。牌馆经营和攻擂都能赚取金币。</p>`,act(backHub(),btn('manageH','牌馆经营')));break;
 
 case 'configH':show('hBox','试玩设置',btn('close','×','abClose dismissSettings',false,'aria-label="关闭设置"')+'<p>两个方案的试玩进度分别保存在本机。</p>',act(btn('reset','重置试玩','cta blue')));break;
 case 'packH':inB()?inventoryB():pack();break;
 case 'logH':historyHub();break;
 case 'raidH':enterArena();break;
 default:return false
 }
 return true
}
const atlasStyles=document.createElement('style');
atlasStyles.textContent='.hBackdrop{background-image:linear-gradient(#11244442,transparent 17%,transparent 77%,#19284b49 85%,#142244b5),url("'+art.hubBackdrop+'");background-size:cover;background-position:center 21%}.vArt{background-image:url("'+art.hubSet+'")}.hItem{background-image:url("'+art.hubItems+'");background-size:300% 200%;background-repeat:no-repeat}.hMap{background-image:url("'+art.hubMap+'")}'+hosts.map(h=>'.host_'+h.asset+'{background-image:url("'+art['rival'+h.asset]+'")}').join('');
document.head.appendChild(atlasStyles);
function drawLobby(){
 incoming();
 tick();earn();
 const scene=$('scene'),pool=positive(pending).length||awayBalance()||readyFriends()||unreadShots();
 scene.dataset.screen='lobby';
 const ready=eligible(targetRank()),manual=!inB()&&!full(),next=ready?'晋升考试':manual?'升级培养':'培养';
 const shortcut=(id,label,idx,badge='',caption=label)=>hubBtn(id,label,'hQuick',hMark(idx)+'<b>'+caption+'</b>'+badge);
 scene.innerHTML=`<main class="homeCity" aria-label="我的牌馆">
 <div class="hBackdrop"></div>
 <div class="hTop">
 ${hubBtn('manageH','牌馆经营','hOwner',`<i class="hAvatar"></i><span>我的牌馆 ${arrowH}<small><i class="hRank"></i>名望 <b>${fmt(venue.fame)}</b></small></span>${venue.bank?dotH:""}`)}
 <div class="hWallet">${debugButton()}
 ${hubBtn('walletH','钻石','pill money',icon('gem')+fmt(career.gems))}
 ${hubBtn('walletH','金币','pill money',icon('coin')+'<span id="balanceH">'+fmt(career.gold)+'</span>')}
 ${hubBtn('configH','设置','hGear','<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="gearLight" x2="0" y2="1"><stop stop-color="#fffef5"/><stop offset="1" stop-color="#ffcf78"/></linearGradient></defs><path fill-rule="evenodd" fill="url(#gearLight)" stroke="#fff2c4" stroke-width="1.8" stroke-linejoin="round" d="M20 3h8l1.2 5 4 1.8 4.7-2.6 5.1 5.7-2.9 4.5 1.4 3.4 4.5 1.4v6.5l-5 1.4-1.6 3.6 2.6 4.1-5.5 5.1-4.2-2.7-3.6 1.3-1 4.2h-7.5l-1.4-4.8-3.7-1.5-4.2 2.5-5.2-5.2 2.5-4.4-1.6-3.7-4.6-1.2v-7l4.9-1.3 1.6-3.5-2.6-4.4 5.4-5.1 4.3 2.7 3.2-1.3z M32 24a8 8 0 1 0-16 0 8 8 0 0 0 16 0Z"/></svg>')}
 </div></div>
 ${hubBtn('manageH','进入牌馆','hDoor','')}
 <div class="hPal"><div class="hitXP"></div>
 ${hubBtn('greetH','和小蓝聊天','hModel','<i></i>')}
 </div>
 <div class="hBottom">
 <nav class="hTools" aria-label="常用功能">
 ${shortcut('packH','背包',2)}
 ${shortcut(ready?'nextH':'profileH',ready?next:'培养',ready?6:5,ready||(!manual&&points())?dotH:'',ready?'晋升':'培养')}
 ${shortcut('life','见闻册',1,pool?dotH:'','见闻册')}
 ${shortcut('logH','战报',4,venue.seen?'':dotH)}
 </nav>
 ${hubBtn('raidH','牌馆攻擂','hRaid',hMark(3)+'<b>牌馆攻擂</b>'+arrowH)}
 </div></main>`
 if(autoWelcome&&awayBalance()&&!dialog&&!harvest){showAway();return}

}

let scenario='battle',pendingB=null;
