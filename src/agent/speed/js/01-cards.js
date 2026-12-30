
/*RAID_PRINTER*/

// Three seats, ordered clockwise: player, seated Agent, opposing owner.
// Card IDs stay stable across hand sorting, selection and recorded plays.
const rank = (card) => card >= 52 ? card - 36 : 3 + Math.floor(card / 4);
const names = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2', '小王', '大王'];
const cardName = (card) => names[rank(card) - 3];
const suit = (card) => card >= 52 ? '' : ['♠', '♥', '♣', '♦'][card % 4];
const red = (card) => card === 53 || (card < 52 && card % 2 === 1);
function shuffle(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}
const deck = () => shuffle(Array.from({ length: 54 }, (_, i) => i));
function groups(cards) {
    const piles = Array.from({ length: 18 }, () => []);
    for (const c of cards)
        piles[rank(c)].push(c);
    return piles;
}
function classify(cards) {
    const piles = groups(cards), count = cards.length;
    const ranks = piles.map((p, i) => p.length ? i : 0).filter(Boolean);
    const ofSize = (n) => ranks.filter(r => piles[r].length === n);
    const move = (kind, high) => ({ kind, high, count });
    if (!count)
        return;
    if (ranks.length === 1)
        return move(['', '单张', '对子', '三张', '炸弹'][count], ranks[0]);
    if (count === 2 && ranks[0] === 16)
        return move('王炸', 17);
    for (const [n, min, kind] of [[1, 5, '顺子'], [2, 3, '连对'], [3, 2, '飞机']]) {
        if (ranks.length >= min && ranks[ranks.length - 1] <= 14 &&
            ranks.every((r, i) => piles[r].length === n && r === ranks[0] + i))
            return move(kind, ranks[ranks.length - 1]);
    }
    const triple = ofSize(3), four = ofSize(4);
    if (triple.length === 1 && count === 4)
        return move('三带一', triple[0]);
    if (triple.length === 1 && count === 5 && ofSize(2).length === 1)
        return move('三带二', triple[0]);
    if (four.length === 1 && count === 6)
        return move('四带二', four[0]);
    if (four.length === 1 && count === 8 && ofSize(2).length === 2)
        return move('四带两对', four[0]);
    for (const start of triple) {
        for (let end = start + 1; end <= 14 && triple.includes(end); end++) {
            const span = end - start + 1, rest = ranks.filter(r => r < start || r > end);
            if (count === span * 4)
                return move('飞机带单', end);
            if (count === span * 5 && rest.length === span && rest.every(r => piles[r].length === 2))
                return move('飞机带对', end);
        }
    }
}
function courseRandom(seed) {
    return () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
    };
}
