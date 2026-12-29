const hallState=/*HALL_STATE*/null;
if(hallState.quiet)document.body.classList.add('stillH');
let paidRounds=0,saveSeq=0;
const cardStore={
 getItem(key){return hallState.cache[key]??null},
 setItem(key,value){
  if(hallState.cache[key]===value)return;
  if(key==='dp-lucky-arena-1228-v1')hallState.gold=JSON.parse(value).coins;
  hallState.cache[key]=value;
  notifyHall('cards',{seq:++saveSeq,key,value});
 }
};
function notifyHall(action,extra={}){
 parent.postMessage({channel:'hall-raid',action,...extra},'*')
}
function reportToHall(r){
 if(practice||r.posted)return;
 r.posted=true;paidRecord=r;
 r.teamGain=Math.max(-hallState.gold,r.teamGain);
 r.fame=Math.max(-hallState.fame,r.fame);
 hallState.gold+=r.teamGain;hallState.fame+=r.fame;
 notifyHall('settle',{round:++paidRounds,gold:r.teamGain});
 lucky.alignWallet();
}
function roundRise(r){
 if(!r||(!r.ready&&(!Number.isInteger(r.start)||!Number.isInteger(r.lv)||r.lv<=r.start)))return '';
 const desc=r.ready?'小蓝可升级':'小蓝升级，从 Lv.'+r.start+' 升至 Lv.'+r.lv;
 const levels=r.ready?'':`<span class="change">Lv.${r.start}<svg viewBox="0 0 40 26" aria-hidden="true"><path d="M4 13H35M25 3L36 13 25 23" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><b class="target">Lv.${r.lv}</b></span>`;
 return `<div class="levelRibbon" role="status" aria-label="${desc}">
 <i class="glint"></i><i class="rays"></i>
 <svg class="upMark" viewBox="0 0 44 48" aria-hidden="true">
 <defs><linearGradient id="levelEnamel" x2="0" y2="1"><stop stop-color="var(--shine)"/><stop offset=".42" stop-color="var(--light)"/><stop offset="1" stop-color="var(--line)"/></linearGradient></defs>
 <path d="M4 28L22 14L40 28V40L22 27L4 40Z" fill="var(--accent)" stroke="var(--deep)" stroke-width="2" stroke-linejoin="round"/>
 <path d="M4 16L22 2L40 16V27L22 14L4 27Z M4 30L22 17L40 30V41L22 28L4 41Z" fill="url(#levelEnamel)" stroke="var(--deep)" stroke-width="2.2" stroke-linejoin="round"/>
 <path d="M6 17L22 5L38 17M6 31L22 20L38 31" stroke="#fff9d7" fill="none" stroke-width="2"/>
 </svg><span>${r.ready?'小蓝可升级':'小蓝升级'}</span>${levels}<i class="rays"></i></div>`
}
// Link the receipt to the exact round, even if the result is mounted before the parent replies.
let paidRecord=null;
addEventListener('message',event=>{
 const d=event.data,r=paidRecord;
 if(event.source!==parent||d?.channel!=='hall-level'||!r||d.round!==paidRounds||r.growth||practice)return;
 if(hallState.books){
  if(!d.ready||r.teamGain<=0)return;
  r.growth={ready:true}
 }else{
 if(!Number.isInteger(d.start)||!Number.isInteger(d.lv)||d.lv<=d.start)return;
 r.growth={start:d.start,lv:d.lv};
 }
 lucky.rememberGrowth(r);
 if((view==='outcome'||view==='result')&&historyList.at(-1)===r)showRoundRise(r)
});
function showRoundRise(r){
 const report=$('journey').querySelector('.teamEnd .reportBlock');
 if(report&&r.growth&&!report.querySelector('.levelRibbon'))report.insertAdjacentHTML('beforeend',roundRise(r.growth))
}
function roundNote(r){
 if(r.preview)return hallState.books?'胜利预览 · 不计收益':'模拟 '+r.preview+' 局 · 末局结算';
 if(practice)return '演示场 · 不计收益';
 return hallState.books&&r.teamGain>0?'中牌谱 +1':''
}
function requestExit(){
 if(view==='result'||view==='classic'||view==='home')return notifyHall('return');
 dialog('exitRaid','退出攻擂？','<p>本局尚未结束，退出后不会获得或扣除奖励。</p><div class="row">'+minor('leaveHall','退出攻擂')+action('close','继续对局','hot')+'</div>')
}
function allowMatch(){
 if(hallState.gold>=2400)return true;
 dialog('emptyWallet','金币不足','<p>攻擂需要至少 2,400 金币，请先返回牌馆领取收益。</p><div class="row">'+action('leaveHall','返回牌馆','hot')+'</div>',false);
 return false
}

