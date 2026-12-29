# 斗牌城 · 单局攻擂与 Agent 成长

[融合版试玩文件](dist/斗牌城_Agent升级与晋升.html) · [融合版源码](src/agent/) · [美术资源](assets/agent/)

在 GitHub 文件页点击 **Download raw file**，下载后可直接用浏览器打开。融合版从大厅进入，包含牌馆攻擂、幸运底牌、培养、晋升考试、见闻册、好友集、纪念册、离线见闻和守擂战报。默认使用 PLAN A，在大厅的「调试」里可以切换成长方案。

## 幸运底牌

从大厅进入「牌馆攻擂」，右上角可查看底牌档位和倒计时。青铜累计 2 局，白银、黄金各累计 3 局。胜局先完成攻击再累计进度，败局直接累计。满进度自动开奖，每档有效期 2 小时。

底部演示栏的「底牌试玩」可直接体验三连、助攻、攻击、偷袭、奇遇和到期重置。试玩不计入正式收益。正式奖励与对局金币分开记账，未结束的攻击、偷袭或奇遇会在再次进入时恢复。

## 融合版开发

使用 Python 3 标准库在仓库根目录构建。默认同时生成两个 HTML，单独更新融合版可用 `python3 build.py --target agent`，单独更新攻擂版可用 `python3 build.py --target arena`。

```sh
python3 build.py
python3 build.py --check
node tests/agent-growth.cjs
node tests/agent-settlement.cjs
node tests/agent-preview.cjs
node tests/agent-endgame.cjs
node tests/agent-lucky.cjs
```

Node.js 用例检查连续 28 局的成长提示、结算入账、调试预览、残局模拟过关，以及幸运底牌升档、攻击奖励和重新进入。生成文件由构建脚本维护，修改源文件后请一并更新对应的 `dist/` 文件。

| 功能 | 维护位置 |
| --- | --- |
| 入口与样式 | [模板](src/agent/index.template.html) 按标签引入 [样式](src/agent/styles/)，脚本按文件名顺序拼接 |
| 生活、好友与照片 | [事件](src/agent/js/02-life-events.js)、[奖励](src/agent/js/06-life.js)、[见闻册](src/agent/js/07-album.js) |
| 培养与晋升 | [培养](src/agent/js/05-training.js)、[残局](src/agent/js/09-endgame.js)、[考试](src/agent/js/10-exam.js)、[成长方案](src/agent/js/11-plans.js) |
| 战报与大厅 | [战报](src/agent/js/14-reports.js)、[大厅](src/agent/js/16-lobby.js) |
| 幸运底牌 | [活动逻辑](src/agent/arena/lucky/js/)、[样式](src/agent/arena/lucky/styles/)、[图集](assets/lucky/)、[余额与进度同步](src/agent/js/15-arena.js) |
| 攻擂结算 | [大厅接收结算](src/agent/js/15-arena.js)、[对局消息](src/agent/arena/bridge.js)、[成长信息条](src/agent/arena/settlement.css) |

融合版从 [单局攻擂源码](src/js/) 构建嵌入牌桌，复用攻擂模板、样式和素材。[融合版牌桌目录](src/agent/arena/js/) 下的同名模块优先于共享模块，仅在融合版中使用。修改这些模块对应的单局逻辑时，需同时检查两个版本。

## 单局攻擂

[下载离线原型](https://raw.githubusercontent.com/jjboyang/poker-city/main/dist/斗牌城_固定座位与闲家接牌.html) · [美术资源目录](assets/) · [交互源码](src/) · [回归测试](tests/)

本仓库从第 6 版开始管理「固定座位与闲家接牌」原型。下载 [dist 目录](dist/) 中的 HTML 文件，用浏览器打开即可离线体验。若进入 GitHub 文件页，点击 **Download raw file** 保存。无需启动服务器。

## 体验路径

从「匹配入场」开始完整对局，也可用底部「演示场景」直接检查以下环节。

| 选择场景 | 重点观察 |
| --- | --- |
| 我首叫、我次叫、我末叫 | 叫分顺序变化时，本方手牌位保持在左下角 |
| 小蓝接牌、我接牌 | 候场沙漏、亮底、收牌、候场队员接牌与换位 |
| 我当地主 · 托管、小蓝当地主 | 自己当地主时可随时托管或接管，托管时「提示」按钮隐藏小蓝头像和建议气泡 |
| 农民出牌、帮小蓝改牌 | 点选战术、再次点选取消、查看头像旁的提示、手动调整出牌 |
| 炸弹翻倍 · 6 倍到 12 倍 | 炸弹打出后，金色 ×2 从桌心飞向顶部，再刷新倍数 |
| 小蓝提醒 · 出炸、接牌 | 小蓝说出这手的打算，按正常节奏出牌 |
| 小蓝提醒 · 送对子 | 自行选牌或点「提示」提起小蓝接得住的对子，点「出牌」后观察小蓝接牌 |
| 小蓝提醒 · 关键牌 | 地主报单，小蓝提醒「这时一定要炸了！」，不报牌点、不自动标牌 |
| 结算 · 我方胜利或失败 | 牌桌上击掌庆祝或拍肩安慰，动作结束后展开结算卡，点总倍数旁的「！」查看本局明细 |

叫分确定后，顶部显示开局倍数。每次加倍、炸弹、王炸、春天和反春各翻一倍。结算直接使用最终倍数。连炸时顶部按顺序更新，最后一手的倍数展示完毕后再进入胜负动画。

叫分时未上场的队员显示「候场」和沙漏图标。头像框按队伍着色，己方蓝色，对方红色。成为地主或轮到出牌时沿用队伍颜色。名字在头像下方居中显示，去掉底板。加倍后，左右两家的「倍」标签在剩余手牌数正上方，左下角本方的标签在头像右上方。本方当地主时，左上角显示搭档小头像，自己的托管或接管按钮在名字下方。

小蓝的主动提醒只显示对话气泡，表达打法，不列出手牌，也不要求回复。出牌计时照常进行，你可以直接选牌出牌。点「提示」会提起推荐的牌，再点可切换推荐。小蓝托管时仍会预选要出的牌，允许你直接调整。

我和小蓝同为农民时，小蓝的提醒和回复跟随小蓝的头像，发出的指令显示在我自己的头像上方。点右侧聊天按钮，选择指令即可生效，再次选择同一条有效指令即可取消。指定牌型在执行一次或无法再组成时清除，也可以用「自由出牌」重置。小蓝当地主时保留战术入口。自己当地主时隐藏聊天入口，仍可点「提示」和「托管」。

结算页展示我方的名望、金币、底分、总倍数和得分。总倍数旁的「！」可展开明细，再点一次、点空白处或按 Esc 收起。结算演示中，地主叫 2 分，我和凌锋分别加倍，合计 8 倍。实际牌局按每次加倍及出牌事件逐项记录。原型沿用底分 100、名望变化 ±10，单局队伍得分的绝对值为底分 × 总倍数 × 2。点击「结束攻擂」返回牌馆，点击「继续攻擂」重新匹配。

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
| 倍数飞入和顶部更新 | [倍数动效](src/js/09-boost.js)、[顶部显示](src/js/04-seats.js) |
| 小蓝的主动提醒 | [主动配合](src/js/12-partner.js)、[演示牌局](src/js/07-hands.js) |
| 小蓝的建议和实际选牌 | [提示](src/js/05-hints.js)、[战术](src/js/12-tactics.js)、[对话样式](src/styles/08-chat.css) |
| 匹配和队伍结算 | [匹配流程](src/js/10-match.js)、[结果与原型控制](src/js/11-results.js)、[桌面互动](src/js/11-table-outcome.js)、[入场绘制](src/js/14-intro.js) |

构建时按文件名前缀顺序拼接 `src/styles/` 和 `src/js/`。脚本共用同一个作用域。模板和样式中的 `{{asset:相对路径}}` 从 `assets/` 读取原图并嵌入页面。

## 回归测试

使用 Playwright 在浏览器离线模式下检查横竖屏的 24 种席位组合、发牌节奏、头像气泡、战术指令、记牌器、胜负结算和倍数明细。

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/run.py
```

可选环境变量 `CHROMIUM_PATH` 用于指定已有的 Chromium 可执行文件。
