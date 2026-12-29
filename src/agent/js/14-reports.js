const arrowH='<svg viewBox="0 0 20 30" width="17" height="25" aria-hidden="true"><path d="M4 4l11 11L4 26" stroke="currentColor" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>';
const dotH='<i class="newDot" aria-hidden="true"></i>';
const venueRate=()=>Math.floor(3600*venue.hp/1000);
function earn(){if(hours>venue.last){venue.bank=Math.min(43200,venue.bank+(hours-venue.last)*venueRate());venue.last=hours}}
// Sprite windows use the art bounds rather than the sheet cell centers.
function hMark(n){
 const [x,y,w,h]=[[31,559,449,416],[554,55,412,427],[1056,65,426,414],[1008,581,487,352],[523,584,451,358],[94,70,400,429]][n]||[];
 if(n===6)return '<i class="vArt hCrown" aria-hidden="true"></i>';
 return '<i class="vArt hit'+n+'" aria-hidden="true" style="--ratio:'+w+'/'+h+';background-size:'+153600/w+'% '+102400/h+'%;background-position:'+x*100/(1536-w)+'% '+y*100/(1024-h)+'%"></i>'
}
const backHub=()=>btn('close','返回','cta blue');
function counter(){
 tick();earn();
 const cost=(1000-venue.hp)*5;
 show('hBox','牌馆经营',`<div class="hCash"><div>${hIcon(0)}<b>${icon('coin')}${fmt(venue.bank)}</b></div>
 <div><div>牌馆耐久 <strong>${venue.hp} / 1,000</strong></div><div class="hBar"><span style="width:${venue.hp/10}%"></span></div>
 <p>每小时收益 <b>${fmt(venueRate())}</b> 金币</p>
 <p>${cost?'修满后每小时收益增至 3,600 金币':'牌馆已修缮完毕'}</p>
 ${btn('fixH',cost?icon('coin')+fmt(cost)+' 修满耐久':'耐久已满','cta blue',!cost||career.gold<cost)}</div></div>
 <p class="subNote">${career.gold<cost?'金币不足，暂时无法修缮。':'招财猫最多保管 43,200 金币。见闻册快进时同步积累。'}</p>`,act(backHub(),btn('cashH',venue.bank?'领取收益':'积累中','cta',!venue.bank)))
}
function pack(){
 const extra=['skin','shield','cat'].filter(k=>received[k]);
 const items=career.books.map((n,i)=>`<div class="hSlot">${paintedBook(i,'store')}<strong>${labels[i]}牌谱 × ${n}</strong><small>经验 +${fmt(sizes[i])}</small></div>`);
 show('hBox','我的背包',`<div class="hBag">${items.join('')}</div>`+(extra.length?`<div class="hInventory">${extra.map(k=>'<div><i>'+logPrize(k,'spare')+'</i>'+rewardLabels[k]+' × '+received[k]+'</div>').join('')}</div>`:'<p class="subNote">攻擂获胜或领取见闻册奖励，可以获得牌谱。</p>'),
 act(backHub(),btn('nextH',full()?master()?'查看档案':'晋升考试':'使用牌谱')))
}
// Incoming events only. Seeded history predates the opening bank and durability.
function welcomeReports(){
 const now=Date.now();
 return [[0,'theft',480,6],[1,'held',0,32],[2,'breach',80,78],[3,'theft',1260,187],[4,'held',0,348],[5,'breach',70,640],[1,'theft',850,1613],[0,'held',0,2880]]
 .map(([visitor,type,amount,minutes])=>({visitor,type,amount,at:now-minutes*60000}))
}
const visitors=['小栗','林岚','夜航星','团子','红桃七','阿杰'];
function incoming(){
 if(!venue.inbox){
  venue.played=!!venue.reports?.length;
  delete venue.reports;
  venue.inbox=welcomeReports();venue.seen=false
 }
 return venue.inbox
}
function simulateVisit(){
 go('lobby');tick();earn();
 const box=incoming(),i=venue.visitIndex||0,visitor=[3,4,5,1,2,0][i%6];
 let type=['theft','held','breach'][i%3],amount=0;
 if(type==='theft'){amount=Math.min(venue.bank,360);venue.bank-=amount}
 if(type==='breach'){amount=Math.min(venue.hp,60);venue.hp-=amount}
 if(!amount&&type!=='held')type=type==='theft'?'safe':'held';
 box.unshift({visitor,type,amount,at:Date.now()});
 box.length=Math.min(box.length,30);venue.visitIndex=i+1;venue.seen=false;
 drawLobby();stashLife();toast('牌馆有新战报')
}
function visitTime(at){
 const m=Math.max(0,Math.floor((Date.now()-at)/60000));
 return !m?'刚刚':m<60?m+'分钟前':m<1440?Math.floor(m/60)+'小时前':Math.floor(m/1440)+'天前'
}
function visitMark(type,i){
 if(type==='theft')return logPrize('coins','visit'+i);
 if(type!=='breach')return icon('shield');
 return `<svg viewBox="0 0 80 80" aria-hidden="true"><defs>
 <linearGradient id="steel${i}" x2=".2" y2="1"><stop stop-color="#fff"/><stop offset=".38" stop-color="#b5ebff"/><stop offset=".53" stop-color="#82b7e6"/><stop offset="1" stop-color="#48588c"/></linearGradient>
 <linearGradient id="brass${i}" x2="1" y2="1"><stop stop-color="#fff9ae"/><stop offset=".55" stop-color="#ffbd36"/><stop offset="1" stop-color="#ce5d16"/></linearGradient></defs>
 <g stroke-linejoin="round" stroke-width="2.4" transform="rotate(38 40 40)">
 <rect x="33" y="19" width="14" height="58" rx="6" stroke="#682f31" fill="#ad5030"/><path d="M36 44v27" stroke="#ed9453" stroke-linecap="round" stroke-width="4"/>
 <path d="M12 11h56v26H12z" fill="url(#steel${i})" stroke="#3e4668"/>
 <path d="M10 7h12v34H10l-5-6V13zm60 0H58v34h12l5-6V13z" fill="url(#steel${i})" stroke="#364573"/>
 <path d="M32 8h16v32H32zm-1 59h18v8H31z" fill="url(#brass${i})" stroke="#914728"/>
 <path d="M40 16l6 8-6 8-6-8z" stroke="#982923" fill="#fa5c3a"/></g></svg>`
}
function visitRow({visitor,type,at,amount},i){
 const who=visitors[visitor],n=fmt(amount);
 const [title,detail]={
  theft:['金币被偷','从招财猫里偷走了 <b>'+n+'</b> 金币'],
  held:['守擂成功','小蓝守住了牌馆，耐久未受损'],
  breach:['守擂失利','攻破了你的牌馆，耐久 <b>−'+n+'</b>'],
  safe:['偷袭未遂','没能从招财猫里偷走金币']
 }[type];
 return `<article class="visit ${type}" style="--order:${Math.min(i,4)}">
 <i class="guest guest${visitor}" aria-hidden="true"></i>
 <div class="visitCopy"><div><strong>${who}</strong><span>${title}</span></div><p>${detail}</p></div>
 <aside><i aria-hidden="true">${visitMark(type,i)}</i><time>${visitTime(at)}</time></aside></article>`
}
function historyHub(){
 const box=incoming();
 venue.seen=true;$('toast').style.opacity=0;dialog='bulletin';
 drawLobby();stashLife();$('scene').inert=true;
 $('modal').innerHTML=`<div class="shade visitShade"><section role="dialog" aria-modal="true" aria-label="牌馆战报" class="bulletin">
 <header><h2>牌馆战报</h2></header>${btn('close','×','visitClose',false,'aria-label="关闭战报"')}
 <div class="visitWell"><div class="visitList" tabindex="0">${box.length?box.map(visitRow).join(''):'<p>暂时没有人来挑战，小蓝正守着牌馆。</p>'}</div></div>
 </section></div>`
}

