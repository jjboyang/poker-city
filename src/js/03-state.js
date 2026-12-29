const $=id=>document.getElementById(id),root=$('game'),nm=['我','小蓝','小金','凌锋'],art=['me','pal','foe','cap'];
const blue=i=>i<2,team=i=>blue(i)?'blue':'red',suit=i=>blue(i)?'♠':'♦',rndName=i=>i===0?'你':nm[i],num=v=>v.toLocaleString('en-US');

const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let matchId=0,round=1,points,opening,snapshot,phase,ids,hands,bottom,bids,slot,landlord,exchange,p,doubles,mult,flipped=false,sel=new Set(),hint=0,advice=null,auto=false,rate=1,sound=false,theme=0,cardSkin=0,hold=false,modal='',less=false,manual=true,turnTime=0,elapsed=0,callback=null,moveDrag,viewScale=1,portrait=false,historyList=[],toastT,chatT,botHand=false,oldTs=performance.now();
const crest=()=>'<span class="crest"><i class="artmark"></i></span>',face=i=>'<span class="head '+team(i)+'"><i class="portrait '+art[i]+'"></i></span>';
const btn=(a,t,c='',disabled=false,extra='')=>'<button class="'+c+'" data-a="'+a+'" '+(disabled?'disabled ':'')+extra+'>'+t+'</button>';
const action=(a,t,c='',d=false)=>btn(a,t,'action '+c,d),minor=(a,t,c='')=>btn(a,t,'minor '+c);
const clock=()=>'<div class="clock" id="timer">15</div>',order=['首叫','次叫','末叫'];
const byRank=(a,b)=>b.value-a.value,red=c=>c.suit==='♦'||c.suit==='♥'||c.value===53;
const high=()=>Math.max(0,...bids),live=()=>['play','played'].includes(phase);
// ids 固定本局席位与积分归属。托管只交换出场人，整局都用原来的手牌与轮次。
const watch=()=>!ids.includes(0);
const delegated=()=>!!p&&auto&&ids[landlord]===0;
const actorAt=k=>delegated()&&k===landlord?1:ids[k];
const player=()=>live()?actorAt(p.turn):phase==='bid'?ids[slot]:phase==='double'&&!watch()?0:-1;
const PREVIEW_MS=5000,PARTNER_MS=15000;
let proposal=null,feedback=[],sharedMs=null;
let passesInRow=0,threePassDemo=false,forcedLord=false;
const watchingBlue=()=>delegated()||!!p&&watch()&&ids[landlord]===1;
const blueTurn=()=>watchingBlue()&&phase==='play'&&player()===1;
// 没有合法跟牌时才跳过提示。有牌可出的主动让牌仍允许玩家调整。
const mustPass=()=>!!p?.lead&&!p.legal.length;
const editing=()=>blueTurn()&&proposal?.mode==='edit';
const planning=()=>blueTurn()&&proposal?.mode==='show';
const canPick=()=>myMove()||blueTurn()&&!!proposal;
const cardName=m=>{
 if(!m)return '不出';
 const val=r=>r===13?'小王':r===14?'大王':ranks[r];
 if(m.name==='单张')return val(m.high);
 if(m.name==='对子')return '对 '+val(m.high);
 if(m.name==='三张')return '三张 '+val(m.high);
 if(m.name==='炸弹')return val(m.high)+' 炸弹';
 if(m.name==='顺子')return val(m.high-m.cards.length+1)+' 到 '+val(m.high)+' 的顺子';
 return m.name
};
function sayPlan(){
 if(!proposal)return '';
 if(editing())return '<div>这手听你的！</div><small id="pickHelp"></small>';
 const m=proposal.move;
 if(!m)return '<div>这手我想先让过</div>';
 const intent=m.cards.length===p.hands[p.turn].length?'我能走了！':bomb(m)?'这手我来炸！':p.lead?'这手我来接！':'我想先这么出。';
 return '<div>'+intent+'</div>'
}
function refreshCorrection(){
 const msg=$('pickHelp');
 if(!editing()||!msg)return;
 const m=pickedMove(),invalid=sel.size>0&&!m;
 msg.classList.toggle('warn',invalid);
 msg.textContent=invalid?(p.lead?'需要压过'+cardName(p.lead):'这些牌不能一起出'):
  m?'已选 '+cardName(m):'重新选牌，超时按原计划出牌'
}
function propose(deal,original=p.choice){
 if(mustPass())return move(null);
 sharedMs??=PARTNER_MS;
 proposal={mode:'show',move:blueChoice(original),base:original};
 // 预选与改牌共用同一时钟和超时回调。没有确认就执行原计划。
 schedule(Math.min(PREVIEW_MS,sharedMs),()=>move(proposal.move));
 render({deal});
 if(proposal.move)ping(626,.08)
}
function guideBlue(touched){
 if(!planning())return;
 const original=proposal.move;
 // 点新牌直接替换预选。点已提起的牌则只放下点中的那张。
 const chosen=original?.cards.map(c=>c.value)||[];
 sel=new Set(chosen.includes(touched)?chosen:[]);
 proposal.mode='edit';
 turnTime=sharedMs; // 保留 elapsed，连续点牌、提示都不能续时。
 moveDrag=null;
 actors();renderBench();timing()
}
function playDecision(chosen){
 if(!canPick()||(!chosen&&!p.lead))return;
 if(blueTurn()&&chosen?.key!==proposal.move?.key){
  const original=proposal.move;
  feedback.push({round,action:p.actions,lead:p.lead?cardName(p.lead):'领出',before:cardName(original),after:cardName(chosen),
   hand:p.hands[p.turn].map(c=>c.value),remaining:p.hands.map(h=>h.length),
   proposal:original?.key??'pass',choice:chosen?.key??'pass',leadKey:p.lead?.key??null,mult})
 }
 move(chosen)
}
function showFeedback(){
 const review=view==='result';
 if(!watchingBlue()&&!review)return;
 const items=feedback.slice().reverse().map(f=>`<div class="decision"><small>${shortRound(f.round)} · ${f.lead==='领出'?'先出':('跟'+f.lead)}</small><span>${f.before}</span>${icon('arrow',24)}<strong>${f.after}</strong></div>`).join('');
 dialog('feedback','和小蓝的配合','<p class="feedbackIntro">'+(items?'本场主动改牌 '+feedback.length+' 次':'小蓝预选时，直接点牌、滑选或点「提示」就能帮它改牌。')+'</p><div class="feedbackList">'+items+'</div><div class="row">'+action('close',review?'返回结算':'继续对局','cool')+'</div>')
}
const posCache=[[86,734,1],[1125,86,1],[86,300,1],[1514,300,1]];
const chips=['首叫','次叫','末叫','候场'];
const handMid=827;
let example='',classical=true,scripted=false;
let matchedLine=[2,0,3];
const inOrder=()=>['deal','bid','redeal','confirm','flip','collect','received','handoff'].includes(phase);
const showingKit=()=>['bid','redeal','confirm','flip','collect'].includes(phase);
const sealed=()=>['deal','bid','redeal','confirm'].includes(phase);
const currentList=()=>ids;
const fullOrder=line=>line.concat(idleOf(line));
const afterPick=()=>exchange<0?ids.slice():ids.map((id,s)=>s===exchange?idleOf(ids):id);
const roleFor=id=>{
 const s=currentList().indexOf(id);
 if(sealed())return chips[s<0?3:s];
 if(inOrder()){
   if(s<0)return '候场';
   if(exchange>=0&&s===exchange)return '交牌';
 }
 return s<0?'观战':s===landlord?'地主':'农民'
};
