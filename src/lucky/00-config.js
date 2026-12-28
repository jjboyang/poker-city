// 与 1223 对齐。下标按青铜、白银、黄金排列，时间以毫秒计。
const LIMIT = 3,
  BOUNTY = [10, 20, 40, 60, 100],
  HAMMER_RATE = 3;
const SPEED_MS = 5000,
  cardGifts = [60, 180, 360];
const floors = [15, 30, 50],
  pairs = [23, 45, 75],
  protectionMs = 7200000;
const oddsSingle = [0.5, 0.4, 0.3],
  oddsTriple = [0.1, 0.15, 0.2];
// 每项 5%   0 金币，1 蓝盾，2 偷袭，3 加速，4 奇遇，6 金锤
const rewardPools = {
  win: [0, 0, 0, 0, 0, 6, 6, 6, 6, 1, 2, 2, 2, 2, 4, 4, 4, 4, 3, 3],
  loss: [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 4, 4, 4, 4, 3, 3],
};
