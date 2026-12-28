
"use strict";
const Ddz=(()=>{
  const rank=c=>c.value<52?Math.floor(c.value/4):c.value-39;
  const signature=cards=>cards.map(rank).sort((a,b)=>a-b).join(',');
  const bombPower={炸弹:1,王炸:2};
  function beats(a,b){
    if(!b)return true;
    const diff=(bombPower[a.name]||0)-(bombPower[b.name]||0);
    return diff>0||(a.name===b.name && a.cards.length===b.cards.length && a.high>b.high);
  }
  function moves(hand,previous){
    const by=Array.from({length:15},()=>[]);
    for(const card of hand)by[rank(card)].push(card);
    const options=[], found=new Set();
    function add(name,high,cards){
      const group={name,high,cards};
      if(!beats(group,previous))return;
      group.key=signature(cards);
      if(found.has(group.key))return;
      found.add(group.key);
      // Prefer combinations that keep existing pairs, triples and bombs intact.
      const used=new Map();
      for(const c of cards)used.set(rank(c),(used.get(rank(c))||0)+1);
      group.cost=0;
      for(const [r,n] of used){
        if(by[r].length>n)group.cost+=by[r].length===4?55:by[r].length===3?6:2;
        if(r>=12)group.cost+=(r-11)*2;
      }
      options.push(group);
    }
    function wings(main,lo,hi,number,width,label){
      if(main.length+number*width>hand.length)return;
      if(previous && (previous.name!==label || previous.cards.length!==main.length+number*width))return;
      function choose(index,remaining,extra){
        if(remaining===0){add(label,hi,main.concat(extra));return;}
        for(let r=index;r<15;r++){
          if(r>=lo&&r<=hi)continue;
          const max=width===2 ? Number(by[r].length>=2) : Math.min(remaining,2,by[r].length);
          for(let n=1;n<=max;n++)choose(r+1,remaining-n,extra.concat(by[r].slice(0,n*width)));
        }
      }
      choose(0,number,[]);
    }
    for(let i=0;i<15;i++){
      const set=by[i];
      for(let n=1;n<=set.length;n++)add(['','单张','对子','三张','炸弹'][n],i,set.slice(0,n));
      if(set.length>=3){
        wings(set.slice(0,3),i,i,1,1,'三带一');
        wings(set.slice(0,3),i,i,1,2,'三带二');
      }
      if(set.length===4){
        wings(set,i,i,2,1,'四带二');
        wings(set,i,i,2,2,'四带两对');
      }
      for(let n=1;n<=3;n++){
        let cards=[];
        for(let end=i;end<12 && by[end].length>=n;end++){
          cards=by[end].slice(0,n).concat(cards);
          const length=end-i+1;
          if(length<[0,5,3,2][n])continue;
          add(['','顺子','连对','飞机'][n],end,cards);
          if(n===3){
            wings(cards,i,end,length,1,'飞机带单');
            wings(cards,i,end,length,2,'飞机带对');
          }
        }
      }
    }
    if(by[13].length&&by[14].length)add('王炸',14,[by[14][0],by[13][0]]);
    const score=m=>m.cards.length===hand.length?-1000:
      (bombPower[m.name]||0)*90 + m.cost + m.high - (previous?0:4.2*m.cards.length);
    return options.sort((a,b)=>score(a)-score(b));
  }
  function suggest(p,landlord){
    const best=p.legal[0], seat=p.turn;
    if(!best)return null;
    if(!p.lead || best.cards.length===p.hands[seat].length)return best;
    if(landlord!==seat && landlord!==p.lead.seat &&
       (p.hands[p.lead.seat].length<=3 || p.lead.high>=8 || best.high>=11 || bombPower[best.name]))return null;
    return best;
  }
  function next(p,landlord){
    p.turn=p.nextSeat[p.turn];
    prepareTurn(p,landlord);
  }
  function prepareTurn(p,landlord){
    if(p.passes===2){
      p.lead=null;p.passes=0;p.plays=[null,null,null];
    }
    p.plays[p.turn]=null;
    p.legal=moves(p.hands[p.turn],p.lead);
    p.choice=suggest(p,landlord);
  }
  function start(hands,landlord,bottom,nextSeat){
    const p={turn:landlord,nextSeat,exposed:new Set(),plays:[null,null,null],lead:null,passes:0,counts:[0,0,0],actions:0,
      hands:hands.map((h,i)=>i===landlord?h.concat(bottom).sort((a,b)=>rank(b)-rank(a)):h.slice())};
    prepareTurn(p,landlord);
    return p;
  }
  function commit(p,choice,landlord){
    const seat=p.turn;
    if(!choice&&!p.lead)throw Error('必须领出');
    p.actions++;
    p.plays[seat]=choice||{pass:true};
    p.bonus='';
    if(!choice){p.passes++;return;}
    choice.cards.forEach(c=>p.exposed.add(c.value));
    p.lead={...choice,seat};p.passes=0;p.counts[seat]++;
    p.hands[seat]=p.hands[seat].filter(c=>!choice.cards.includes(c));
    if(bombPower[choice.name])p.bonus=choice.name;
    if(!p.hands[seat].length){
      p.winner=seat===landlord?'landlord':'farmer';
      if(p.winner==='landlord' && p.counts.every((n,i)=>i===landlord||n===0))p.spring='春天';
      if(p.winner==='farmer' && p.counts[landlord]===1)p.spring='反春';
    }
  }
  return {start,next,commit,signature,moves,rank,beats};
})();
function doubleAI(cards){
  const ranks=Array(15).fill(0);
  for(const card of cards)ranks[Ddz.rank(card)]++;
  return ranks.includes(4)||ranks[14]+ranks[13]+ranks[12]>=3||
    (ranks[14]===1&&ranks[13]===1);
}
