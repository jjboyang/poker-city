
'use strict';
// Three seats, ordered clockwise: player, seated Agent, opposing owner.
// Card IDs stay stable across hand sorting, selection and recorded plays.
const rank = (card        ) => card >= 52 ? card - 36 : 3 + Math.floor(card / 4);
const names = ['3','4','5','6','7','8','9','10','J','Q','K','A','2','小王','大王'];
const cardName = (card        ) => names[rank(card) - 3];
const suit = (card        ) => card >= 52 ? '' : ['♠','♥','♣','♦'][card % 4];
const cardArt = (card        ) => 'arena-card-' + (card < 10 ? '0' : '') + card;
const red = (card        ) => card === 53 || (card < 52 && card % 2 === 1);
function shuffle   (items     )      {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}
const deck = () => shuffle(Array.from({ length: 54 }, (_, i) => i));
                                                          
function groups(cards          ) {
    const piles             = Array.from({length: 18}, () => []);
    for (const c of cards) piles[rank(c)].push(c);
    return piles;
}
function classify(cards          )                   {
    const piles = groups(cards), count = cards.length;
    const ranks = piles.map((p,i) => p.length ? i : 0).filter(Boolean);
    const ofSize = (n        ) => ranks.filter(r => piles[r].length === n);
    const move = (kind        , high        )       => ({kind, high, count});
    if (!count) return;
    if (ranks.length === 1) return move(['','单张','对子','三张','炸弹'][count], ranks[0]);
    if (count === 2 && ranks[0] === 16) return move('王炸', 17);
    for (const [n, min, kind] of [[1,5,'顺子'],[2,3,'连对'],[3,2,'飞机']]         ) {
        if (ranks.length >= min && ranks[ranks.length-1] <= 14 &&
            ranks.every((r,i) => piles[r].length === n && r === ranks[0] + i)) return move(kind, ranks[ranks.length-1]);
    }
    const triple = ofSize(3), four = ofSize(4);
    if (triple.length === 1 && count === 4) return move('三带一', triple[0]);
    if (triple.length === 1 && count === 5 && ofSize(2).length === 1) return move('三带二', triple[0]);
    if (four.length === 1 && count === 6) return move('四带二', four[0]);
    if (four.length === 1 && count === 8 && ofSize(2).length === 2) return move('四带两对', four[0]);
    for (const start of triple) {
        for (let end=start+1; end<=14 && triple.includes(end); end++) {
            const span=end-start+1, rest=ranks.filter(r=>r<start || r>end);
            if (count===span*4) return move('飞机带单',end);
            if (count===span*5 && rest.length===span && rest.every(r=>piles[r].length===2)) return move('飞机带对',end);
        }
    }
}
function beats(m      , last       ) {
    if (!last) return true;
    if (m.kind === last.kind) return m.count === last.count && m.high > last.high;
    return m.kind === '王炸' || (m.kind === '炸弹' && last.kind !== '王炸');
}
                                                
class RaidHand {
    hands            ;
    bottom          ;
    history         = [];
    turn        ;
    last       ;
    lastSeat = -1;
    winner = -1;
    constructor(cards          , landlord        ) { this.landlord=landlord;
        this.hands = [0,1,2].map(i=>cards.slice(i*17,i*17+17));
        this.bottom = cards.slice(51);
        this.hands[landlord].push(...this.bottom);
        this.hands.forEach(h=>h.sort((a,b)=>b-a));
        this.turn = landlord;
    }
    play(cards          )          {
        const hand = this.hands[this.turn];
        if (this.winner >= 0 || new Set(cards).size !== cards.length || cards.some(c=>!hand.includes(c))) return false;
        if (cards.length) {
            const move = classify(cards);
            if (!move || !beats(move,this.last)) return false;
            this.last = move;
            this.lastSeat = this.turn;
            this.hands[this.turn] = hand.filter(c=>!cards.includes(c));
            if (this.hands[this.turn].length === 0) this.winner = this.turn;
        } else if (!this.last) return false;
        this.history.push({seat:this.turn,cards:cards.slice()});
        this.turn = (this.turn+1)%3;
        if (this.lastSeat === this.turn) this.last = undefined;
        return true;
    }
    suggest(guardTier = 0, leadCost                       , moveCost                                    ,allLegal=false)           {
        const hand = this.hands[this.turn], last = this.last;
        const finish = classify(hand);
        if (finish && beats(finish,last)) return hand.slice();
        const followingPartner = !!last && this.turn !== this.landlord && this.lastSeat !== this.landlord;
        const landlordNext = (this.turn + 1) % 3 === this.landlord;
        const partnerNearFinish = followingPartner && this.hands[this.lastSeat].length <= 3;
        const piles = groups(hand), options                                  = [];
        const add = (cards          ) => {
            const m = classify(cards);
            if (!m || !beats(m,last)) return;
            // Follow with the cheapest legal combination; lead a longer low sequence.
            const breaksBomb = cards.some(c=>piles[rank(c)].length===4 && cards.filter(x=>rank(x)===rank(c)).length<4);
            if (followingPartner && !allLegal) {
                if (partnerNearFinish || breaksBomb || m.kind==='炸弹' || m.kind==='王炸') return;
                const rest = hand.filter(c=>!cards.includes(c));
                const setsUpFinish = !!classify(rest);
                const inexpensiveCover = landlordNext && last .high < 13 && m.high <= 14 &&
                    cards.every(c=>piles[rank(c)].every(held=>cards.includes(held)));
                if (!setsUpFinish && !inexpensiveCover) return;
            }
            const score = (m.kind==='王炸'?110:m.kind==='炸弹'?90:0) + (breaksBomb?45:0) +
                m.high - (last?0:cards.length*3) + (!last && leadCost ? leadCost(Math.min(3,cards.length)-1) : 0);
            options.push({cards,score:score+(moveCost?moveCost(cards,m):0)});
        };
        // Consider legal wings when following a four-of-a-kind or a plane.
        // Choose loose low cards first to leave pairs and bombs intact.
        const addWings = (body         , start       , end       , wings       , pairs        ) => {
            const side = piles.filter((pile,r)=>pile.length && (r<start || r>end))
                .sort((a,b)=>a.length-b.length || rank(a[0])-rank(b[0]));
            const extras = pairs ? side.filter(p=>p.length>=2).slice(0,wings).flatMap(p=>p.slice(0,2))
                                 : side.flat().slice(0,wings);
            if (extras.length===wings*(pairs?2:1)) add(body.concat(extras));
        };
        for (let r=3;r<=17;r++) {
            const pile=piles[r];
            for(let n=1;n<=pile.length;n++) add(pile.slice(0,n));
            if(pile.length===4 && (last?.kind==='四带二' || last?.kind==='四带两对'))
                addWings(pile,r,r,2,last.kind==='四带两对');
            if(pile.length>=3) for(let wing=3;wing<=17;wing++) {
                if(wing===r) continue;
                for(const n of [1,2]) if(piles[wing].length>=n) add(pile.slice(0,3).concat(piles[wing].slice(0,n)));
            }
            for(const n of [1,2,3]) {
                const run         =[];
                for(let end=r;end<=14 && piles[end].length>=n;end++) {
                    run.push(...piles[end].slice(0,n));
                    if(end-r+1 >= (n===1?5:n===2?3:2)) add(run.slice());
                    if(n===3 && end>r && (last?.kind==='飞机带单' || last?.kind==='飞机带对'))
                        addWings(run,r,end,end-r+1,last.kind==='飞机带对');
                }
            }
        }
        if(piles[16].length&&piles[17].length) add([52,53]);
        options.sort((a,b)=>a.score-b.score);
        const choice=options[0];
        if(!choice) return [];
        if(!allLegal && last && choice.score>=90 && hand.length>8 &&
           this.hands.every((h,i)=>((i===this.landlord)===(this.turn===this.landlord)) || h.length>(guardTier>=6?9:6))) return [];
        return choice.cards;
    }
}



                    
                                                                               
                                                                                     
                                                     
 
// Index is the rank awarded on success. The two poses share a collar anchor.
const examiners                    =[
    {name:'许宁',role:'见习助教',tags:['先出单张','大牌慢出'],line:'别紧张，先跟我打一局。',advice:'我喜欢先出单张。接手后打对子，让搭档也有机会出牌。',
     art:'exam-xuning',cuts:[562,1047,1672,796,1427],top:219,height:581,face:[777,353,248],tip:[-102,-19]},
    {name:'苏禾',role:'基础课导师',tags:['小牌起手','单张试探'],line:'别急着把大牌都用掉。',advice:'她常从小单张起手。留住大单张，接手后打长牌。',
     art:'exam-faculty',cuts:[95,535,1190,320,955],top:0,height:435,face:[316,122,209],tip:[-133,-17]},
    {name:'陆驰',role:'速攻教练',tags:['长顺抢跑','连对施压'],line:'跟得上我的节奏吗？',advice:'他爱用长牌抢跑。拿回牌权后，换成他难接的牌型。',
     art:'exam-faculty',cuts:[75,531,1196,315,951],top:441,height:410,face:[304,540,197],tip:[-151,-14]},
    {name:'莱昂',role:'战术教授',tags:['保护对子','残局留炸'],line:'残局差一步，可赢不了我。',advice:'他会保留炸弹。先用大牌逼他交炸，再送搭档走。',
     art:'exam-leon',cuts:[42,935,2030,468,1668],top:0,height:602,face:[456,151,300],tip:[-159,-19]},
    {name:'顾澜',role:'学院院长',tags:['封堵报单','两手收官'],line:'你的下一手，我也算了。',advice:'她会封堵报单。搭档剩一张时，抢回牌权再送小单。',
     art:'exam-faculty',cuts:[65,529,1201,315,950],top:858,height:430,face:[311,958,196],tip:[-146,-20]},
];

// Adjust only the ordering of legal landlord moves. No access to farmers' card faces.
function examinerPlay(h         ,target       ){
    // Keep the existing four instructors at the same difficulty as before.
    const level=target-1;
    const own=h.hands[h.landlord],lead=!h.last,near=Math.min(h.hands[0].length,h.hands[1].length);
    const counts=Array        (18).fill(0);
    for(const c of own)counts[rank(c)]++;
    // Xu Ning leads low singles during the opening and saves high cards when following.
    if(target===0){
        if(!lead&&own.length>=10&&h.last .kind==='单张'&&h.last .high>=13&&near>2)return [];
        return h.suggest(4,undefined,(_,m)=>lead&&own.length>=8?(m.count-1)*4:0);
    }
    // Leon would rather pass a harmless single than break a pair or spend his last stopper.
    // A close finish always takes priority, and he never passes on his lead.
    if(level===2&&!lead&&h.last .kind==='单张'&&near>=5&&own.length>=7){
        const affordable=own.some(c=>counts[rank(c)]===1&&rank(c)>h.last .high&&rank(c)<15);
        if(!affordable)return [];
    }
    // Count only public discards and our own cards. Unknown cards stay pooled.
    const unknown=Array        (18).fill(4);
    unknown[16]=unknown[17]=1;
    if(level===3){
        for(const c of own)unknown[rank(c)]--;
        for(const turn of h.history)for(const c of turn.cards)unknown[rank(c)]--;
    }
    return h.suggest(5+level,undefined,(cards,m)=>{
        if(level===0)return lead&&own.length>=11?(m.count-1)*2.7:0;
        if(level===1){
            if(lead&&['顺子','连对','飞机'].includes(m.kind))return -12;
            if(lead&&m.count>=3&&own.length>10)return -1.3*m.high;
            // He attacks with a high single early, leaving small cards for later.
            return !lead&&own.length>10&&m.kind==='单张'?-1.25*m.high:0;
        }
        const bomb=m.kind==='王炸'||m.kind==='炸弹';
        const closing=own.length-cards.length<=12&&!!classify(own.filter(c=>!cards.includes(c)));
        const split=cards.some(c=>cards.filter(v=>rank(v)===rank(c)).length<counts[rank(c)]);
        let cost=split?(level===3?4:3):0;
        if(!bomb&&counts[16]&&counts[17]&&m.high>=16)cost+=24;
        if(bomb&&near>2&&!closing)cost+=15;

        if(level===3){
            // Seize control before the last move. Don't give a farmer an exit.
            const top=m.count<=3&&!unknown.some((n,r)=>r>m.high&&n>=m.count);
            if(closing){
                if(bomb)return -160;
                if(top)return -80;
                if(m.high>=14)cost-=26;
            }
            if(near===1&&m.count===1)cost+=top?-12:lead?24:-m.high*2;
            if(near===2&&m.count===2)cost+=top?-12:lead?16:-m.high*2;
            if(near<=2&&bomb)cost-=75;
            if(!lead&&near>2&&m.count===1&&own.length>=7&&!closing){
                // Keep the backbone of straights when choosing a single to cover.
                let run=0;
                for(let r=3;r<=14;r++){
                    run=counts[r]?run+1:0;
                    if(run>=5&&r-4<=m.high&&m.high<=r&&counts[m.high]===1){cost+=5;break;}
                }
            }
        }
        return cost;
    });
}

function awardPromotion(){career.rank++;career.promotions++;career.growth=master()?cap:0;
        career.gems+=promotionReward.gems;save();return true;}
class Exam {
    constructor(preview=false){this.preview=preview;this.target=preview?4:targetRank()}
    get examiner(){return examiners[this.target];}
    hand=new RaidHand(deck(),2);
    wins=0; losses=0;
    get over(){return this.wins===2||this.losses===2;}
    next(){
        if(this.hand.winner>=0&&!this.over)this.hand=new RaidHand(deck(),2);
    }
    step(playerCards          ){
        const h=this.hand;
        if(!this.examiner||(this.practice?(!inB()||full()):!this.preview&&!eligible(this.target))||this.over||h.winner>=0)return false;
        if(h.turn===0){
            if(!playerCards||!h.play(playerCards))return false;
        }else{
            const cards=h.turn===h.landlord?examinerPlay(h,this.target):h.suggest(this.target+3);
            if(!h.play(cards)&&!h.play(h.last?[]:h.hands[h.turn].slice(-1)))return false;
        }
        if(h.winner===h.landlord)this.losses++;
        else if(h.winner>=0)this.wins++;
        return true;
    }
    forfeit(){
        if(this.over||this.hand.winner>=0)return;
        this.hand.winner=this.hand.landlord;
        this.losses++;
    }
    promote(){
        if(this.preview||this.practice||this.wins!==2||!eligible(this.target))return false;
        return awardPromotion();
    }}
