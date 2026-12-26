# 霓虹拳场·经典版
[English](README.md) · [操作说明](docs/CONTROLS.md) · [技术结构](docs/ARCHITECTURE.md)

**一款使用原生 JavaScript 和 HTML5 Canvas 制作的轻量复古像素格斗游戏。**

选择斗士、练习三连击，在霓虹城市中迎接挑战。与朋友共用一台电脑的键盘对战，挑战生存纪录，或前往练习场磨练连招。

![实际运行画面：霓虹天台本地双人对战](showcase/gameplay.gif)

**v1.0.0 · 无需安装 · 无需注册 · 离线游玩**

## 开始游玩
**[中文试玩](https://xixing404-pixel.github.io/neon-fist-classic/?lang=zh) · [Play in English](https://xixing404-pixel.github.io/neon-fist-classic/?lang=en)**

离线游玩时，用桌面版 Chrome 或 Edge 打开 [index.html](index.html)。也可用任意本地静态服务器打开，支持仓库子路径。添加 `?lang=zh` 或 `?lang=en` 可直接选语言；偏好与生存纪录在浏览器允许时仅保存在本地。

### 核心特点
- 六名可选斗士、一名最终对手、三个风格独立的程序化场景。
- 本地双人格斗、防御、精准格挡、能量必杀与命中确认连招。
- 程序化像素美术与 Web Audio 合成短音效，无外部素材、字体、联网 API、账号或追踪。
- 完整简体中文和英文、全屏降级、设置暂停、减少动态效果。

![中文首页](showcase/home-zh.png)
![角色选择](showcase/roster.png)
![三个原创程序化场景](showcase/arenas.png)

## 四种模式
| 模式 | 目标 |
|---|---|
| 街机 | 选择难度，依次挑战五名对手和最终对手；每场三局两胜。 |
| 本地双人 | 两名玩家共用一个键盘，三局两胜。 |
| 生存 | 连续获胜，选择生命、能量或攻击奖励，挑战本地纪录。 |
| 练习 | 无限能量、搭档选项、输入记录与连击反馈。 |

![练习场](showcase/training.png)
![生存奖励](showcase/survival.png)

[真实 K.O. 截图](showcase/versus-ko.png)

## 操作
| 动作 | 玩家 1 | 玩家 2 |
|---|---|---|
| 移动 | A / D | ← / → |
| 跳跃 / 蹲下 | W / S | ↑ / ↓ |
| 轻拳 / 重腿 | J / K | 1 / 2 |
| 能量弹 / 升龙 / 旋转 | L / W+L / S+L | 3 / ↑+3 / ↓+3 |
| 必杀（满能量） | I | 0 |

远离对方可防御，及时格挡可反击蓄能。近距离命中后 J → K → L 可以衔接三连击。H 招式表，Esc/P 暂停，P/Enter 恢复，M 音效，F 全屏，U 切换练习搭档或适用场景，R 重置练习。设置展开时战斗暂停且拦截输入；Escape 关闭，画布恢复焦点后显式恢复战斗。[完整操作说明](docs/CONTROLS.md)。

## 构建、开发与测试
游戏可独立运行；只有构建与测试需要 Node.js。
```sh
node build.cjs
```
构建将可编辑源码与双语字典内联，并校验语义键和占位符；无运行时依赖。

测试使用已有 Playwright Core 1.66.0 与 Chrome/Edge。需要时设置 `PW` 为既有模块目录，每次使用独立输出路径：
```sh
node tests/run.cjs chrome test-results/chrome
node tests/extra.cjs chrome test-results/extra-chrome.json
node tests/d2.cjs chrome test-results/d2-chrome
node tests/d3.cjs chrome test-results/d3-chrome
node tests/actual-match.cjs chrome test-results/actual-chrome
node tests/stability.cjs test-results/stability.json
```
将 `chrome` 换为 `msedge` 并更换输出路径可运行 Edge 对应测试。实战脚本按真实键盘输入适应战况；受控夹具与设备模拟另行标注。无头浏览器 rAF 频率不是物理显示帧率。

### 技术和兼容性
Canvas 2D、固定时间步、有限输入队列、基于距离的 CPU 行为、弹体扫掠、Classic 独立招式数值、程序化角色与合成音效。[技术结构](docs/ARCHITECTURE.md)。

桌面 Chrome/Edge 是主要验证目标。移动端模拟支持触屏菜单，不支持完整触屏格斗；实体手机、实体手柄、多键无冲、实际扬声器、其他浏览器引擎、屏幕阅读器及长期平衡未完成认证。Canvas 菜单读屏支持有限。

## 贡献与授权
[贡献指南](CONTRIBUTING.md) · [素材清单](ASSETS.md) · [第三方声明](THIRD_PARTY_NOTICES.md) · [许可范围](LICENSE-SCOPE.md) · [品牌说明](BRANDING.md) · [更新记录](CHANGELOG.md)

Copyright © 2026 **xixing404-pixel**。程序源码：[GPL-3.0-only](LICENSE)；清单内独立导出的展示美术：[CC BY-SA 4.0](LICENSE-ART.md)。AI 辅助开发、程序化美术及文档，不主张未确认的第三方权利。
