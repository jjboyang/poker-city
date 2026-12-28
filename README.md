# 斗牌城 · 单局攻擂

[下载离线原型](https://raw.githubusercontent.com/jjboyang/poker-city/main/dist/斗牌城_固定座位与闲家接牌.html) · [美术资源目录](assets/) · [交互源码](src/) · [回归测试](tests/)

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

构建时按文件名前缀顺序拼接 `src/styles/` 和 `src/js/`。脚本共用同一个作用域。模板和样式中的 `{{asset:相对路径}}` 从 `assets/` 读取原图并嵌入页面。

## 回归测试

使用 Playwright 在浏览器离线模式下检查横竖屏的 24 种席位组合、发牌节奏、战术指令、记牌器和队伍结算。

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/run.py
```

可选环境变量 `CHROMIUM_PATH` 用于指定已有的 Chromium 可执行文件。
