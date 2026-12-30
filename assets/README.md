# 原型图片目录

融合版使用 [成长与考试素材](agent/) 和 [幸运底牌素材](lucky/) 中的 WebP。共享原图如有改动，需同步更新 [融合版攻擂图集](agent/arena/) 下同名的 WebP，保持尺寸与切图坐标。扑克牌由 SVG 生成，无需单张 PNG。

## 单局攻擂原图

下列 7 张图片与第 6 版离线原型内的图片逐字节一致。点击文件名查看原图。替换图集时保留透明通道、画布尺寸和格子顺序，或同步调整取图坐标。

## 角色

| 预览 | 原图 | 用途 |
| --- | --- | --- |
| <img src="characters/role-costumes.png" width="240" alt="地主和农民换装图集"> | [role-costumes.png](characters/role-costumes.png) · 1774 × 887 | 上排地主，下排农民。每排从左到右为我、小蓝、小金、凌锋 |
| <img src="characters/portraits.webp" width="240" alt="四人基础形象"> | [portraits.webp](characters/portraits.webp) · 2172 × 724 | 默认形象、叫分头像和小助手 |
| <img src="characters/landlord-mark.png" width="76" alt="统一地主图案"> | [landlord-mark.png](characters/landlord-mark.png) · 1214 × 1295 | 地主手牌和出牌右上角共用的透明标记，显示大小与透明度由样式控制 |

## 匹配与结算

| 预览 | 原图 | 用途 |
| --- | --- | --- |
| <img src="match/arena-atlas.png" width="220" alt="攻擂场景图集"> | [arena-atlas.png](match/arena-atlas.png) · 1671 × 941 | 阵营旗帜、徽章等界面元素 |
| <img src="match/scenes.webp" width="145" alt="匹配和胜负场景"> | [scenes.webp](match/scenes.webp) · 1182 × 1330 | 场景背景、胜利和失败插图 |

## 牌桌

| 预览 | 原图 | 用途 |
| --- | --- | --- |
| <img src="table/cloth.png" width="220" alt="蓝色牌桌"> | [cloth.png](table/cloth.png) · 1673 × 940 | 局内桌面和入场背景 |
| <img src="table/card-atlas.png" width="220" alt="牌背及桌面素材"> | [card-atlas.png](table/card-atlas.png) · 1673 × 940 | 蓝色牌背取自左上角坐标 (666, 185) 的 109 × 153 区域 |

牌面点数、花色、按钮、倒计时和部分图标由 [脚本](../src/js/) 与 [样式](../src/styles/) 绘制。换装动作和托管切换也由源码控制。替换素材后回到仓库根目录执行 `python build.py` 重新生成 HTML。
