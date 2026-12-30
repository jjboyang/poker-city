const lessons = [{title:'牌型速识',stars:[120,900,2400]}];
const values = { '顺子': 120, '连对': 140, '飞机': 160, '炸弹': 180 };
function exercise(ranks, hole) {
    const cards = ranks.map((v, i) => (v - 3) * 4 + (i % 4));
    const kind = classify(cards)?.kind;
    if (!kind || !values[kind] || new Set(cards).size !== cards.length)
        throw Error('课题牌型无效');
    return { cards, hole, need: ranks[hole], kind, base: values[kind] };
}
function newHand(type, n, offset) {
    if (type === 0)
        return exercise([n, n, n, n], 3);
    if (type === 1)
        return exercise([n, n + 1, n + 2, n + 3, n + 4], 1 + offset % 3);
    if (type === 2)
        return exercise([n, n, n + 1, n + 1, n + 2, n + 2], offset % 6);
    return exercise([n, n, n, n + 1, n + 1, n + 1], offset % 6);
}
const starCount = (mode, points) => lessons[mode].stars.filter(t => points >= t).length;
const beltStart = 990, beltEnd = -40;
class LessonRound {
    constructor() {
        this.time = 30;
        this.score = 0;
    }
    get done() { return this.time <= 0; }
    get stars() { return starCount(this.mode, this.score); }
}
class CourseGame extends LessonRound {
    get speed() { return 126 + (30 - this.time) * 2.9; }
    target(mult) { return mult > 1 && this.hands[1].base > this.hands[0].base ? 1 : 0; }
    constructor(random = Math.random) {
        super();
        this.random = random;
        this.mode = 0;
        this.streak = 0;
        this.best = 0;
        this.hits = 0;
        this.wilds = 0;
        this.charge = 0;
        this.held = null;
        this.hands = [newHand(0, 12, 0), newHand(1, 5, 2)];
        this.belt = [];
        this.serial = 0;
        // The feeder has its own clock. Grabbing the last card cannot speed up the next deal.
        this.nextX = 66;
        this.spacing = 132;
        this.deal = 0;
        for (const rank of [3, 8, 10, 12, 4, 6, 9, 11]) {
            this.addTile(this.nextX, rank);
            this.nextX += this.spacing;
        }
    }
    pick(n) { return Math.floor(this.random() * n); }
    replace(index) {
        const old = this.hands[index], other = this.hands[1 - index];
        const type = (++this.deal + 1) % 4;
        for (let i = 0; i < 24; i++) {
            const h = newHand(type, 3 + this.pick([13, 8, 10, 11][type]), this.pick(6));
            if (h.need !== other.need && h.need !== old.need && !h.cards.some(c => other.cards.some(o => rank(o) === rank(c)))
                && !this.belt.some(t => !t.wild && h.cards.includes(t.card) && h.cards[h.hole] !== t.card)) {
                this.hands[index] = h;
                return;
            }
        }
        for (let r = 3; r <= 15; r++)
            if (!other.cards.some(c => rank(c) === r) && !this.belt.some(t => rank(t.card) === r)) {
                this.hands[index] = newHand(0, r, 0);
                return;
            }
    }
    fire(mult, index, exact) {
        // A precision card fills the left exercise. A wildcard chooses the harder hand.
        const slot = index ?? this.target(mult);
        const hand = this.hands[slot];
        if (exact !== undefined)
            hand.cards[hand.hole] = exact;
        const result = { hand, index: slot, mult, value: hand.base * mult,
            source: mult === 1 ? '补牌' : '万能球' };
        this.score += result.value;
        this.hits++;
        if (mult > 1)
            this.wilds++;
        if (!this.bestHit || result.value > this.bestHit.value)
            this.bestHit = result;
        this.replace(slot);
        this.hit?.(result);
    }
    addTile(x, r) {
        const id = ++this.serial;
        // Never show the same physical card twice. If both gaps are on the belt,
        // alternate with other ranks so reading the hands still matters.
        const free = this.hands.filter(h => !this.belt.some(t => !t.wild && rank(t.card) === h.need));
        if (!r && free.length && (id % 3 === 0 || (id % 3 === 2 && !this.belt.some(t => this.wanted(t)))))
            r = free[Math.floor(id / 3) % free.length].need;
        const hand = this.hands.find(h => h.need === r);
        let card = hand?.cards[hand.hole];
        if (card === undefined) {
            const available = Array.from({ length: 52 }, (_, i) => i).filter(c => !this.hands.some(h => h.need === rank(c) || h.cards.includes(c)) &&
                !this.belt.some(t => !t.wild && t.card === c));
            const matches = r ? available.filter(c => rank(c) === r) : available;
            card = matches[this.pick(matches.length)];
        }
        this.belt.push({ id, x, card, wild: false });
    }
    wanted(t) { return t.wild || this.hands.some(h => h.need === rank(t.card)); }
    swipe(id) {
        if (this.done)
            return;
        const i = this.belt.findIndex(t => t.id === id);
        if (i < 0)
            return;
        const t = this.belt.splice(i, 1)[0];
        if (!this.wanted(t)) {
            this.streak = 0;
            this.time = Math.max(0, this.time - 1);
            this.feedback?.('junk',t);
            return;
        }
        this.fire(1,this.hands.findIndex(h => h.need === rank(t.card)),t.card);
        this.best = Math.max(++this.streak,this.best);
        if (this.charge < 3 && ++this.charge === 3) this.feedback?.('gold');
    }
    useOrb(){
        if (this.done || this.charge < 3) return;
        this.charge = 0;
        this.fire(2);
    }
    tick(dt) {
        if (this.done || !Number.isFinite(dt) || dt <= 0)
            return;
        dt = Math.min(dt, this.time);
        for (const t of this.belt)
            t.x -= dt * this.speed;
        for (const gone of this.belt.slice()) {
            if (gone.x >= beltEnd || gone.id === this.held) continue;
            this.belt.splice(this.belt.indexOf(gone),1);
            if (this.wanted(gone) && !this.pending?.(gone)) {
                this.streak = 0;
                this.feedback?.('pass',gone);
            }
        }
        this.nextX -= dt * this.speed;
        while (this.nextX <= beltStart) {
            this.addTile(this.nextX);
            this.nextX += this.spacing;
        }
        this.time = Math.max(0, this.time - dt);
        if (this.time < 1e-6)
            this.time = 0;
    }
}
