# 斗牌城 · 单局攻擂

[下载离线原型](dist/斗牌城_固定座位与闲家接牌.html) · [美术资源目录](assets/) · [交互源码](src/) · [回归测试](tests/)

本仓库从第 6 版开始管理「固定座位与闲家接牌」原型。下载 [dist 目录](dist/) 中的 HTML 文件，用浏览器打开即可离线体验。若进入 GitHub 文件页，点击 **Download raw file** 保存。无需启动服务器。

## 体验路径

从「匹配入场」开始完整对局，也可用底部「演示场景」直接检查以下环节。

| 选择场景 | 重点观察 |
| --- | --- |
| 我首叫、我次叫、我末叫 | 叫分顺序变化时，本方手牌位保持在左下角 |
| 小蓝接牌、我接牌 | 亮底、收牌、闲家交接手牌与换位 |
| 我当地主 · 托管、小蓝当地主 | 身份换装、头像主次切换、加倍与手动接管 |
| 农民出牌、帮小蓝改牌 | 右侧战术聊天、先提示再提牌、手动调整出牌 |
| 结算 · 我方胜利或失败 | 先展示胜负，再展示两队名望和金币 |

小蓝使用本地出牌规则。点右侧聊天按钮可以指定牌型或改变打法。指定牌型在执行一次或无法再组成时清除，持续策略可通过「自由出牌」重置。手动出牌时保留玩家已选的牌。原型里的名望和金币用于演示。

## 幸运底牌

- 点「匹配入场」打正式局。胜局先攻建筑，败局直接累计。首轮两局开奖，此后每三局开奖。战报中的复仇也走相同的单局结算。
- 点「底牌试玩」可直接触发散牌补对、金锤助攻、护盾溢出、加速卡、偷袭等。进入「分档与奇遇」切换档位，进入「偷袭对比」切换长按和宝箱。试玩奖励与正式仓库分开。
- 页面内的对手、收益和来袭由本地模拟。战报中的模拟来袭用于验证正式复仇。使用同一浏览器打开同一路径的 HTML 保留进度。存档键为 `dp-lucky-arena-1228-v1`，不会读取旧文件里的个人存档。

## 修改与打包

使用 Python 3.9 或更高版本，在仓库根目录运行。构建只用标准库。

```sh
python build.py
python build.py --check
```

第一条命令生成单文件 HTML，第二条命令验证它与源码及图片逐字节一致。提交改动时同步提交 `dist/` 中的生成文件。

| 要改的内容 | 文件 |
| --- | --- |
| 页面结构和图片引用 | [页面模板](src/index.template.html) |
| 牌型、合法出牌和胜负 | [规则](src/js/01-rules.js) |
| 座位、头像和换装动画 | [座位逻辑](src/js/04-seats.js)、[身份样式](src/styles/07-costumes.css) |
| 手牌、记牌器和底牌标记 | [牌面](src/js/06-cards.js)、[发牌与牌面样式](src/styles/05-deal-and-cards.css) |
| 发牌、翻底停顿、交接和托管 | [牌桌流程](src/js/09-table-flow.js)，开头的 `pace` 以毫秒为单位 |
| 小蓝的建议和实际选牌 | [提示](src/js/05-hints.js)、[战术](src/js/12-tactics.js)、[对话样式](src/styles/08-chat.css) |
| 匹配和队伍结算 | [匹配流程](src/js/10-match.js)、[结果与原型控制](src/js/11-results.js)、[入场绘制](src/js/14-intro.js) |
| 幸运底牌的数值、奖池与发奖 | [配置](src/lucky/00-config.js)、[奖励](src/lucky/04-rewards.js) |
| 幸运底牌与单局结算的对接 | [牌桌接口](src/lucky/14-bridge.js)、[界面](src/lucky/07-ui.js)、[样式](src/styles/10-lucky-table.css) |
| 攻击、长按偷袭、选宝箱 | [攻击](src/lucky/09-attack.js)、[长按](src/lucky/10-hold.js)、[宝箱](src/lucky/11-chests.js) |
| 牌馆、加速与奇遇 | [经营](src/lucky/05-shop.js)、[事件](src/lucky/06-events.js)、[图片](assets/lucky/) |

构建时按文件名前缀顺序拼接 `src/styles/` 和 `src/js/`。幸运底牌的脚本按文件名前缀从 `src/lucky/` 单独拼接，使用私有作用域。牌桌通过 `lucky.settle` 传入结果，通过 `lucky.presentRound` 展示，回放不重复结算。模板和样式中的 `{{asset:相对路径}}` 从 `assets/` 读取原图并嵌入页面。

## 回归测试

使用 Playwright 在浏览器离线模式下检查横竖屏的 24 种席位组合、发牌节奏、战术指令、记牌器和队伍结算。[幸运底牌用例](tests/lucky.js) 覆盖连续开奖、回放、建筑加速、奇遇、试玩隔离及定向复仇。

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/run.py
```

可选环境变量 `CHROMIUM_PATH` 用于指定已有的 Chromium 可执行文件。
