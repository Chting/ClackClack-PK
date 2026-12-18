# Clack Clack · 换班对决

**11 只猫，一个工位。** 布偶猫来换班，遇上刚坐下的黄粽子，只有 24% 的机会抢到键盘。等黄粽子上满 8 小时再来，布偶猫就稳拿工位了。

[下载最新版](https://github.com/Chting/ClackClack-PK/releases/latest) · [观看 23 秒演示](https://github.com/Chting/ClackClack-PK/releases/download/v0.2.44-pk.2/Shift-Duel-Demo.mp4) · [提交问题](https://github.com/Chting/ClackClack-PK/issues) · [原项目](https://github.com/Chingyim/Clack-Clack)

| 黄粽子刚上班 | 黄粽子已上满 8 小时 |
|:---:|:---:|
| ![布偶猫挑战黄粽子，预计胜率 24%](docs/challenge.jpg) | ![布偶猫接班，黄粽子向右离开](docs/handover.jpg) |

本项目基于 **[Chingyim / Clack-Clack](https://github.com/Chingyim/Clack-Clack) 0.2.44** 制作。感谢原作者创作的猫咪、键鼠同步桌宠和换班动画。这里是独立维护的非官方改版，仓库收录换班对决的代码、测试和打包脚本。原作及其素材归原作者所有。

## 下载与使用

| 平台 | 下载 0.2.44-pk.2 | 使用方法 |
|---|---|---|
| Windows 10 / 11 x64 | [安装版 EXE](https://github.com/Chting/ClackClack-PK/releases/download/v0.2.44-pk.2/ClackClack-PK-0.2.44-pk.2-Win10-11-x64-setup.exe) | 运行安装向导，从开始菜单启动。缺少 WebView2 时，向导会询问是否联网补装。 |
| Windows 10 / 11 x64 | [免安装版 ZIP](https://github.com/Chting/ClackClack-PK/releases/download/v0.2.44-pk.2/ClackClack-PK-0.2.44-pk.2-Win10-11-x64-portable.zip) | 完整解压，保留同目录下的 DLL，运行 `clack-clack.exe`。需已安装 WebView2。 |
| macOS 12+ · Apple 芯片 | [Mac 版 ZIP](https://github.com/Chting/ClackClack-PK/releases/download/v0.2.44-pk.2/ClackClack-PK-0.2.44-pk.2-macOS-arm64.zip) | 解压，将「Clack Clack 换班对决」拖到「应用程序」。键鼠同步可能需要单独授予输入监控权限。 |

建议先退出原版。换班对决版使用独立的设置和进度。Windows 版没有商业代码签名，Mac 版使用本地签名，未经 Apple 公证。可用 [SHA-256 校验清单](https://github.com/Chting/ClackClack-PK/releases/download/v0.2.44-pk.2/SHA256SUMS.txt) 核对下载文件。

右键点击猫咪或托盘图标，选「换班」并指定挑战者。也可以在「设置 → 通用 → 外观与动效」里打开自动换班，看看谁能守住工位。

## 这版改了什么

- **换班有输赢。** 两只猫对峙时，画面显示挑战者的预计胜率。新猫赢了，原猫从右边离开。新猫输了，就从左边退场，原猫回到键盘前继续上班。
- **每班单独计时。** 设置里能看到当前猫咪的战力、在岗时长和连守次数。手动换班和自动换班使用同一套规则，守班成功后菜单和设置会同步回原猫。
- **两个独立开关。** 关闭「换班动画」会跳过动画，胜负照常结算。关闭「换班对决」即可直接指定下一只猫。
- **简化设置页。** 移除「请作者喝咖啡」页面和赞赏二维码。「关于 → 下载与反馈」可直接打开本仓库、Releases 和 Issues。定制版更新从本项目的 Releases 获取。

## 战斗规则

### 11 只猫的基础战力

| 猫咪 | 战力 | 猫咪 | 战力 |
|---|---:|---|---:|
| 豹猫 | 98 | 狸花猫 | 95 |
| 黄粽子（重装坦克） | 90 | 黑猫 | 88 |
| 奶牛猫 | 85 | 暹罗猫 | 82 |
| 三花猫 | 78 | 白猫 | 75 |
| 蓝猫 | 72 | 蓝白猫 | 72 |
| 布偶猫 | 65 | | |

战力是本项目的玩法设定。改名不会改变战力。选择正在上班的同一只猫不会触发对决。

### 越战越累，满班必下

1. **基础胜率。** 刚上班、尚未迎战时，同战力双方各有 50% 的胜算。战力越高越占优势，低战力的猫也有机会赢。
2. **工时疲劳。** 在岗时间越长，守住工位的概率越低。应用打开时按经过时间计时，隐藏、暂停和电脑睡眠也计入。退出期间不累计，重启会恢复已保存的进度。
3. **连战消耗。** 每守住一次，普通猫下次的守班概率在相同工时和对手下乘以 0.84。黄粽子是重装坦克，这个系数为 0.89，体力消耗得更慢。换个挑战者也不会清除疲劳。
4. **满 8 小时。** 以对峙结束时为准，满 8 小时后，下一只前来挑战的猫必胜。没人来接班时，原猫会继续等候。
5. **交接成功。** 新猫的在岗时间和连守次数从零开始。挑战失败时，原猫继续计时，连守次数加一。

**布偶猫挑战黄粽子时的接班概率**（四舍五入）

| 黄粽子已在岗 | 未迎战 | 连守 3 次 | 连守 5 次 |
|---|---:|---:|---:|
| 刚上班 | 24% | 46% | 58% |
| 4 小时 | 48% | 64% | 71% |
| 6 小时 | 71% | 80% | 84% |
| 8 小时 | 100% | 100% | 100% |

<details>
<summary>查看胜率公式</summary>

设在岗猫战力为 D，挑战者战力为 A，当前在岗小时数为 h，连守次数为 n。黄粽子的体力系数 k 为 0.89，其他猫为 0.84。

```text
基础接班概率 p = 1 / (1 + 10 ^ ((D - A) / 50))
未满 8 小时的接班概率 = 1 - (1 - p) × (1 - (h / 8) ^ 1.65) × k ^ n
满 8 小时的接班概率 = 100%
```

画面先显示预计胜率，实际按对峙结束时的工时结算。计算逻辑见 [rules.mjs](rules.mjs)。

</details>

## 测试与构建

使用 Node.js 24 执行 `node --test duel.test.mjs`，无需 npm 依赖。测试覆盖 110 种有方向的不同猫咪对阵、连战疲劳、8 小时边界、快速换猫和重启恢复。

构建需使用[原版 0.2.44](https://github.com/Chingyim/Clack-Clack/releases/tag/v0.2.44) 对应平台的发行文件。脚本会先校验原文件摘要，版本不符或目标已存在时停止。macOS 可在仓库根目录执行以下命令，Windows 请参阅 [Windows 构建说明](windows/README.md)。

```sh
node build.mjs '/Applications/Clack Clack.app' '../Clack Clack 换班对决.app'
```

[反馈问题](https://github.com/Chting/ClackClack-PK/issues/new)时，请写明操作系统、应用版本、在岗猫和挑战者，以及能复现问题的操作步骤。
