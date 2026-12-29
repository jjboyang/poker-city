// 幸运底牌。计数、奖励与演出分开，回放只读本次快照。
const entry = $('lcEntry'),
  bank = $('lcBank'),
  mask = $('lcMask'),
  pane = $('lcPane'),
  keyName = 'dp-lucky-arena-1228-v1';

const initState = () => ({
  cardUnit: 5,
  history: [],
  reserves: {},
  rivals: {},
  tier: 0,
  goal: 2,
  pts: 0,
  loss: 0,
  end: Date.now() + protectionMs,
  coins: 0,
  shield: 0,
  hammers: 0,
  autoHit: false,
  autoGold: 0,
  raidSession: null,
  cards: 0,
  encounter: null,
  insight: 0,
  shopLevel: 1,
  buildEnd: 0,
  boostEnd: 0,
  shopAt: Date.now(),
  takings: 0,
  visitors: 0,
  album: 0,
  firstWin: false,
  ward: 0,
  pending: null,
  ticket: 0,
  fame: 1690,
  plays: 0,
  miss: 0,
  hp: [3, 3, 3],
  last: null,
});
let live = initState(),
  demo = null,
  state = live,
  rev = false,
  previewing = false,
  mode = '',
  selected = -1,
  tokenUrl = [],
  cardsUrl = [],
  runId = 0,
  boot,
  delayed = 0,
  lastScore = null;
try {
  const old = JSON.parse(localStorage.getItem(keyName) || '{}');
  Object.assign(live, old);
  profileFame = live.fame;
  if (old.cardUnit !== 5) {
    live.cards = Math.max(0, Math.floor(Number(live.cards) || 0)) * 60;
    const score = (live.raidSession || live.pending || live.encounter)?.score;
    if (score?.before) score.before.cards = (score.before.cards || 0) * 60;
    for (const result of new Set([live.last, score?.result])) {
      if (result?.item === 3) {
        result.qty *= 60;
        result.credited = result.qty;
        result.prize = '加速卡 +' + result.qty;
      }
    }
    live.cardUnit = 5;
    if (old.cards || old.last || score) localStorage.setItem(keyName, JSON.stringify(live));
  }
} catch {}
// 兼容旧版已结算的存档，原有活动进度及余额保留。
for (const k of ['shield', 'hammers']) live[k] = Math.min(LIMIT, Math.max(0, Math.floor(Number(live[k]) || 0)));
delete live.raid;
if (live.pending && live.pending.bounty == null) {
  const p = live.pending;
  p.bounty = 20;
  p.legacy = true;
  p.multi = 1;
  p.lv = 1;
  p.manual = true;
  if (p.score?.result?.item === 6 && !p.record) live.hammers = Math.min(LIMIT, live.hammers + 1);
  if (p.record) {
    p.record.bounty = 20;
    p.record.spent = false;
  }
}
const save = () => {
  if (state === live)
    try {
      localStorage.setItem(keyName, JSON.stringify(live));
    } catch {}
};
const opened = () => !mask.hidden;
const names = ['青铜', '白银', '黄金'],
  itemsName = ['金币', '蓝盾', '偷袭', '建筑加速卡', '幸运奇遇', '小蓝', '金锤', '挑战次数', '宝箱', '牌馆', '来客'];
const pic = (id, w = 0) =>
  '<img alt="' +
  itemsName[id] +
  '" src="' +
  tokenUrl[id] +
  '" ' +
  (w ? 'style="width:' + w + 'px;height:' + w + 'px"' : '') +
  '>';
const tierPic = (i, w) =>
  '<img src="' + cardsUrl[i] + '" alt="' + names[i] + '" style="width:' + w + 'px;height:auto">';
const fmtTime = (end) => {
  let n = Math.max(0, Math.ceil((end - Date.now()) / 1000));
  return [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60].map((a) => String(a).padStart(2, '0')).join(':');
};
const level = () => Math.min(5, 1 + Math.floor((state.plays + state.insight) / 5));
const helpRate = (loss) => [0.1, 0.2, 0.35, 0.6][loss];
const assistGold = (lv) => 2 * (lv - 1),
  doublePct = (lv) => 5 * (lv - 1);
const rand = (n) => Math.floor(Math.random() * n),
  choose = (arr) => arr[rand(arr.length)];
// 三档共享绝对截止时间。切场、补点、回放和刷新都不会延长有效期。
function expire(now = Date.now(), z = state) {
  if (!z || z.pending) return false; // 攻击结束后，先按完局快照结算，再核对当前时间。
  const end = Number(z.end);
  if (Number.isFinite(end) && end > now) return false;
  if (!(end > 0 && Number.isFinite(end)) && z.tier === 0) {
    // 旧版青铜没有计时。迁移时保留已有进度，首次启动两小时计时。
    z.end = now + protectionMs;
  } else {
    if (z === live) starDrop = z.tier > 0;
    // 离线跨过多个周期也沿用原截止点，避免重开页面就重新计时。
    const elapsed = Number.isFinite(end) && end > 0 ? (now - end) % protectionMs : 0;
    Object.assign(z, {tier: 0, goal: 2, pts: 0, loss: 0, miss: 0, end: now + protectionMs - elapsed});
  }
  if (z === live) save();
  return true;
}
// 本地对手资料。对局、回放与复仇共用玩家索引，偷袭独立匹配。
