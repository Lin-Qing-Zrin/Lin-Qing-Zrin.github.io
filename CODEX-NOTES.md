# Codex 本轮改进与自检

- 分支：`codex/2026-11-27`（11 月 27 日开工，11 月 28 日完成）。
- 基线：`d5ff7ee4cafa6108ecf14ebd91b9b3d671f4d761`；main 保持在该提交。
- 已完整阅读 AGENTS.md、CODEX-BRIEF.md；本轮完成两个效果，各自独立提交。未 push、未合并，等待 review。

## 1. 节气盘日期读数

`2021bc1` — `feat: show the Shanghai calendar date on the solar dial`

- 在原有盘面说明行增加 `MM.DD` 日期，不新增装饰层或布局。
- 日期采用 Asia/Shanghai（UTC+08:00），与站点 Local / Zone 时钟一致；`time` 元素保留完整日期和可访问标签。
- 复用 initClock 的现有刷新，不增加计时器、rAF、pointermove 或入场动画。
- 范围：src/components/Dial.astro、src/layouts/Base.astro；10 行新增、1 行删除。
- 自检：本项单独构建 20 页通过；1440、390 截图已目视核对；CDP 将浏览器时区设为 America/Denver，确认日期仍与上海时区一致。两种宽度 × reduce/no-preference 四组断言通过，首页无横向溢出；Astro 页面返回后日期可用。
- 取舍：日期放在现有说明行，不跟随旋转指针运动；在移动端与 reduced-motion 下保持稳定可读。

## 2. 作品分类键盘导航与 HUD

`6a27b3a` — `feat: add keyboard category navigation with HUD feedback`

- 焦点在 /work/ 分类链接内时支持 ↑ / ↓；Home / End 到首尾，首尾不循环。
- 保留原生 Tab、Enter 和链接语义；带 Alt/Ctrl/Meta/Shift 的组合键不接管；仅收集有 href 且非 aria-disabled 的链接。
- HUD 显示焦点分类的编号 / 英文名称 / 件数。焦点离开目录时清空，页面切换后重新绑定，并用节点标记防止重复绑定。
- 通过 opacity 区分选中项，保留浏览器原生焦点轮廓。键盘反馈即时；reduced-motion 下标题和 HUD 无 transform 运动、无过渡。
- 沿用现有移动端隐藏 HUD 的设计；手机宽度仍保留焦点轮廓和全部键盘行为。
- 范围：src/layouts/Base.astro、src/styles/global.css；40 行新增、1 行删除，包含原 CSS 文件尾换行修正，低于 80 行上限。
- 自检：本项构建和最终修正后构建均为 20 页通过。CDP 真实按键覆盖方向键、首尾边界、Home/End、Tab、Enter 跳转、HUD 清理、Astro 往返后再次导航；1440/390 × reduce/no-preference 四组通过，运行时异常为 0。断言分类焦点和 HUD 的 transitionDuration 为 0s；reduce 下标题 transform 为 none。

## 共用自检与证据

- 现有 shots/audit.mjs 的九个路由在 1440 宽度检查通过；同脚本仅改设备尺寸的副本在 390 宽度通过。所有路由横向溢出为 0，控制台错误为 none。
- 首页与分类页两种宽度、两种动态偏好均有截图；分类页另补拍入场动画结束后的焦点状态并目视核对。
- `git diff --check` 通过；变更仅涉及上述三个源码文件和本说明。
- public/、src/content/、src/data/、astro.config.mjs、package.json、pnpm-lock.yaml、README、五个彩蛋逻辑均未修改；没有新依赖、新 rAF 或 pointermove 监听，没有新增 console.log。
- 构建使用现有 Node 与 pnpm，预览使用 Astro preview；编辑期间没有运行 dev server。

证据保存在仓库外：`F:\codex\前端UI\outputs\portfolio-review-2026-11-27\`。

| 文件 | 用途 |
| --- | --- |
| build-final.txt | 最终 20 页构建日志 |
| date-checks.json | 第一项四组日期断言 |
| interaction-checks.json | 最终四组交互、日期和异常结果 |
| audit-1440.txt / audit-390.txt | 九路由溢出与控制台检查 |
| date-home-1440.png / date-home-390.png | 第一项桌面与手机完整页面截图 |
| home-1440-reduce.png / home-390-reduce.png | 最终首页静态模式截图 |
| work-1440-reduce.png / work-390-reduce.png | 分类焦点静态模式截图 |
| work-settled-1440.png / work-settled-390.png | 正常模式入场结束后截图 |
| verify.mjs | 无依赖 CDP 交互复测脚本 |

复现构建：

```powershell
cd F:\deepseek\test2\portfolio
$env:PATH = 'F:\deepseek\test2\.tooling;' + $env:PATH
& 'F:\deepseek\test2\.tooling\node.exe' 'C:\Users\liuqi\AppData\Roaming\npm\node_modules\pnpm\bin\pnpm.cjs' run build
```

复现交互需要本机静态预览 4321 端口、隔离的 Chromium CDP 9222 端口；运行证据目录下 verify.mjs。不要同时运行其它切换标签页的审计：第一次并行复测曾因测试标签页后台化触发浏览器 Document hidden 的 View Transition 错误。独占前台后全部通过。脚本等待实际初始化，并使用 clientWidth 排除系统滚动条宽度。

## 已有问题与验证边界

- 原代码并非文档描述的单一 rAF：Base 的 Lenis、Dial 与首页效果均存在独立循环；本轮未新增或重构它们。
- 原节气名称基于固定月日表，且盘面使用浏览器本地日期；原首页 Solar term 事件与 Astro 路由生命周期存在读数不同步迹象（盘面“小雪”，数据行“小满”）。本轮只增加明确的 UTC+08 日期读数，没有改动原节气算法、旋转逻辑和事件链。
- 全站 reduced-motion 的旧逻辑未做全面重构；验证结论限于本轮新增功能静止且可用，不代表全站所有历史动效已完成审计。
- 九路由脚本仅等待固定 1.7 秒，旧桌面日志的首页时钟曾尚为占位符；最终功能测试等待初始化后日期/时钟链路可用。
- 未做真机或真人测试；没有访问线上部署或触发发布。

本说明另作 docs 提交，便于两个效果分别 revert。停止在当前分支，交由站长 review。

---

# 2026-11-30：立体旋转星图接入真实站点（本次交接）

## 分支与交付状态

- 项目：`F:\deepseek\test2\portfolio`。
- 分支：`codex/2026-11-30`；本次基线：`760bd7d`。
- 用户已明确允许本次真实组件替换超过「每个效果 80 行」，并要求直接接入网站。
- 用户最新决定：交给 DeepSeek 检查后上传。因此本次仅保留本地提交，未合并 main、未 push、未部署。
- 上方 11 月 27 日记录为历史记录，不是本次基线或验证结果。

## 本次提交

1. `e390ab0` — `feat: integrate spatial work constellations into the homepage`
   - 替换首页已存在的 StarPlate，实现三组倾斜轨道、透视深度、作品星宿和缓慢自转；不展示作品预览图片。
   - 滚动星图、点星位、前后按钮或方向键可选择作品；选中后停转，文字入口跳到现有作品分类页。
   - 使用现有 `src/data/atlas.ts` 四条作品，日期明确显示为「素材记录」，星位注明艺术化编排，不冒充创作日期或真实天象。
   - 新增 `star-plate.js`，挂入 Base 现有 frame；Astro 切页时清理监听和观察器。没有新增 rAF 或 pointermove。
   - 保留小满入口至 About，并调用现有 dsFound('pin') 记账；其余彩蛋逻辑未修改。
   - 尊重系统 prefers-reduced-motion，同时提供组件内静态模式开关；系统减少动态时不允许手动强制开启。
   - 更新 UTC+08 日期与当日节气读数，首页读数保持同步。节气采用 2026 日期级表，非分钟级天文历算；其他年份显示「待更新」。
2. `c4713a4` — `feat: share the spatial atlas across the full-page view`
   - `/atlas/` 改为复用同一 StarPlate，删除旧页面重复绘制和交互实现，首页与完整页统一维护。
   - 页面保留作品入口及艺术化星位说明。
3. 本说明单独作为 docs 提交，提交号见 `git log -1`。

## 本次自检

- 最终生产构建通过：21 页（当前基线已含 atlas），命令如下。
- 浏览器实际核对首页和 `/atlas/` 的 1440 与 390 宽度截图；这两个页面的横向溢出均为 0。
- 首页自转的 transform 随时间变化；星图内部滚动可切换作品，检查时页面本身未被滚动劫持。
- Home / 方向键、前后按钮、静态模式、作品链接实际操作通过。静态模式两次读取 transform 相同，选中光环 transitionDuration 为 0s。
- 作品入口跳转 `/work/ui/` 正常；小满入口跳转 `/about/` 正常；返回首页后再次选择作品正常，DOM 中为 1 个组件、4 个作品节点。
- 使用浏览器工具复核 audit.mjs 相同的九条路径，各在 1440 / 390 两种宽度检查横向溢出，18 项均为 0；当前采集到的 console error 为 0。另单独检查 `/atlas/`。
- 本轮没有直接运行旧 CDP audit.mjs / shot.mjs，使用浏览器工具操作、读取 DOM 和截图目视检查；截图在会话工具结果内，未另存磁盘。
- `git diff --check` 通过；与基线比较，public/、src/content/、src/data/、astro.config.mjs、package.json、pnpm-lock.yaml 均无变更；未增加依赖、未换配色、未改 README。
- 动画帧只更新 transform / opacity；布局尺寸仅在 resize 时计算。沿用现有字体和颜色变量。

## 请 DeepSeek 重点复核

- 系统级 prefers-reduced-motion 的媒体查询事件分支已静态检查；本轮浏览器验证用了组件内静态开关，未实际切换操作系统设置。请补充系统 reduce / no-preference 测试。
- 九路由检查为加载后 DOM 与错误采集，不替代全站长时间动效或性能审计；未重构全站既有循环和历史动效。
- 请在真机复核局部原生滚动手感和较低性能设备帧率。
- 星图日期来自现有素材记录。若以后补真实创作日期，请由内容维护者确认后更新 `src/data/atlas.ts`；本次没有改动内容数据。
- 浏览器小满入口已验证跳转；彩蛋存储进度未单独断言。
- 当前节气表只覆盖 2026，跨年后应维护或改用经核对的数据方案。

## 本地检查方法

```powershell
cd F:\deepseek\test2\portfolio
& 'C:\Program Files\Git\cmd\git.exe' status --short --branch
& 'C:\Program Files\Git\cmd\git.exe' log --oneline 760bd7d..codex/2026-11-30
& 'C:\Program Files\Git\cmd\git.exe' diff 760bd7d..codex/2026-11-30
& 'F:\deepseek\test2\.tooling\node.exe' node_modules/astro/astro.js build
& 'F:\deepseek\test2\.tooling\node.exe' node_modules/astro/astro.js preview --host 127.0.0.1 --port 4321
```

预览首页：`http://127.0.0.1:4321/`；完整星图：`http://127.0.0.1:4321/atlas/`。
本次结束时静态 preview 已在 4321 运行，无需重复启动；它不是 dev server。
请先检查本地分支，再由站长与 DeepSeek 决定合并和上传。

---

# 2026-11-30 第二轮：英文主字、下滑翻展、拖动惯性

## 状态与授权

- 当前分支：`codex/2026-11-30-motion`，基线为 DeepSeek 已合并审查的 `c79caf6`。没有回退上一轮审查修正。
- 用户确认：手机标题分两行「Tupo_ / Xiaoman」，下方小字「小满」；手机首屏不显示星图，下滑入场；鼠标/手指拖动，松手惯性并续接自转。
- 只在本地完成，未 push、未合并 main；继续交给用户与 DeepSeek review。

## 每个效果一个提交

| 提交 | Before | After | 原因 |
| --- | --- | --- | --- |
| `2029c65` — `feat: lead the homepage with the Tupo_Xiaoman wordmark` | 大字为小满，Tupo_ 是小标签 | 桌面大字 Tupo_Xiaoman；手机分两行，小满变为下方署名；手机介绍区占满首屏 | 建立英文名字主层级，给后续星图留出独立出场位置 |
| `c0acafb` — `feat: unfold the star atlas when it enters the viewport` | 紧凑星图只淡入并叠蓝色脉冲 | 三维空间从倾斜折叠状态翻展、归位，约 680ms，结束后自转 | 通过空间运动表现层次；取消旧 1.5 秒闪光与 1.1 秒淡入 |
| `be85a3a` — `feat: drag work constellations with momentum and resumed orbit` | 星图依赖自动旋转和按钮 | 横拖直接旋转；松手速度衰减，沿释放方向衔接慢速自转；点击与拖动分离 | 增加可操纵性并避免释放后突然停止或反转 |

- 第一项删除了只适用于旧中文大字的填墨监听与飞向导航脚本，避免文字副本错误、旧循环与新标题冲突；其他 Practice 等交互未动。
- 第二项只有第一次进入可视区触发；等待原 preloader 结束，键盘聚焦直接展开；最终拖动提交中补充了帧内可视位置检查，修正部分手机尺寸下 IntersectionObserver 阈值未及时触发的问题。
- 第三项保留按钮、方向键、作品链接与小满入口；暂停/选择作品保持停止，开始主动横拖退出选择，松手回到自转。
- 7px 横向阈值区分点击与拖动；竖向意图与 `touch-action:pan-y` 保留页面原生滚动；捕获指针后可拖出盘面，取消、失焦和离屏不延续惯性。
- 拖动复用 Base 原有 pointermove 的转发，不新建 pointermove 监听；入场、惯性与自转均挂入已有 frame。Astro 切页由既有 destroy 清理监听与观察器。
- 沿用原配色、字体、作品星位与内容数据；所有新增连续动画只修改 transform/opacity。保留已有 2026 日期级节气逻辑，本轮没有扩展历法范围。

## 本轮自检

- 最终 Astro 生产构建：21 页通过。命令仍为 `F:\deepseek\test2\.tooling\node.exe node_modules/astro/astro.js build`。
- 1440×950 桌面首页与 390×844 手机首页、完整 `/atlas/` 页面截图均已在浏览器工具中目视核对；桌面主字与星图不重叠，手机首次进入星图顶端在 888px（视口高 844px）。
- 手机尺寸实际下滑：星图在不点击的情况下从未入场变为 entered=true、opacity=1，并继续旋转。首次阈值故障已修正并复测。
- 鼠标真实拖动：释放时 dragging=false、coasting=true；后续 coasting=false 而投影 transform 继续变化，确认惯性衰减后恢复自转。390 宽度下横拖不改变页面纵向位置；滚轮向下仍可正常滚动页面。
- 组件静态开关：两次读取 transform 完全相同，光环 transitionDuration 为 0s；静态时前后按钮可选中作品。
- ArrowRight 可选择第一件作品；实际作品链接可进入 `/work/ui/`；首页、作品页、完整星图页往返可用，组件实例在 DOM 中没有重复。
- 首页额外检查 320、768、1024、1440 四种宽度，横向溢出均为 0。
- 对 audit.mjs 的九条路径用浏览器工具进行 1440/390 宽度检查，共 18 项横向溢出均为 0；采集到的 console error 为 0。
- `git diff --check c79caf6` 通过。与基线比较 public/、src/content/、src/data/、astro.config.mjs、package.json、pnpm-lock.yaml 均无变更。未添加依赖、console.log 或新的 rAF。

## 验证边界与交接

- 本轮检查使用浏览器工具，截图在会话结果中，未另存文件；没有直接运行旧 CDP 截图/审计脚本。九路由检查为加载后快照，不是全站长时间性能测试。
- 手机尺寸与鼠标手势已测；没有真实手机触摸硬件，需补 iOS/Android 真机的横拖与竖划方向判定测试。
- 系统 prefers-reduced-motion 分支已检查：直接展开，禁用自转/惯性，静态开关不能覆盖系统 reduce；浏览器实测使用组件内静态开关，未切换操作系统设置。全站历史动效不在本轮重构范围。
- 本次没有更改站头、站点 title 或 About 里的身份称呼；用户本次指定的是首页主字与下方署名。
- 本地预览：`http://127.0.0.1:4321/`，完整星图：`http://127.0.0.1:4321/atlas/`。本轮启动的 Astro preview 正在 4321 运行，原有 4415 preview 未停止。编辑时没有运行 Astro dev。

DeepSeek 可执行 `git diff c79caf6..codex/2026-11-30-motion` 审查本轮。说明独立 docs 提交，三个效果可分别检查；发布仍由用户与 DeepSeek 决定。

---

# 2026-11-30 第三轮：360° 自由旋转与浑仪分层组装

## 本轮状态与已确认设计

- 当前分支：`codex/2026-11-30-orbit360`，基线 `72999de`（上一轮英文主字、手机首屏布局和拖动惯性之后）。
- 用户要求加强入场，并支持 360° 任意方向拖动；已明确批准本次入场突破 AGENTS.md 的 700ms 上限，使用约 1.6 秒分层组装节奏。其他约束继续执行。
- 延续已确认的立体星图。选择外环近景掠入、两组内环错层翻转、作品星宿最后归位的空间组装，替代整体同时翻展；保留原有配色、星形和作品含义。没有另建 HTML 小样。
- 旋转采用无极点限制的单位四元数，不限制俯仰；横向、纵向、斜向均能连续翻转。松手后二维角速度逐渐衰减，再接入慢速自转。
- 只完成本地提交；main 仍为 `c79caf6`，没有合并、push 或部署。

## 每个效果一个提交

| 提交 | 改动 |
| --- | --- |
| `4699dfe` — `feat: enable unrestricted 3D star atlas dragging` | 新增纯数学旋转模块，替换原单轴旋转；支持全向拖动、惯性和回到自转；选中作品可从任意姿态转到正面。移除旧内部滚动选作同步，避免拖动后异步滚动清掉惯性；保留方向键和前后按钮。 |
| `7d6cc7f` — `feat: assemble the star atlas in staggered spatial layers` | 外环、内环、背景星和作品星宿分别计算入场位置与透明度，约 1.6 秒归位；首次下滑到合适位置后开始，等待既有黑场散场。加入「REPLAY · 重演」按钮；拖动或键盘聚焦可立即结束入场。 |

手机星图区域内单指用于全向旋转，图外和下方读数区域用于滚动页面；`touch-action:pinch-zoom` 保留双指缩放。界面提示已同步。桌面滚轮继续滚动页面。减少动态时直接展示完整星图，禁用入场重播、自转和惯性；按钮选作及手动旋转仍可用。

## 本轮自检

- 两个效果分别通过 Astro 生产构建，均为 21 页；`git diff --check` 通过。
- 纯旋转数学测试通过：10,000 次连续转动仍保持半径、横纵轴整圈回到原姿态、纵向拖动改变姿态、背向星位也能定位到正面、插值稳定收敛、减少动态不自转、惯性衰减后仍持续慢速自转。测试脚本在 `F:\codex\前端UI\outputs\portfolio-integration-2026-11-30\check-orbit.mjs`，不添加项目测试依赖。
- 浏览器截图核对首页和完整 `/atlas/` 在 1440×950、390×844 的布局；无横向溢出。手机首屏星图顶端仍在 888px，星宿透明度为 0，下滑后正常展开。
- 重演连续截图和 DOM 采样确认：第一组环已经出现时第二、第三组和作品节点仍透明，随后按层出现；并非只延长整体淡入。
- 真实鼠标纵向、斜向拖动均改变星图姿态；释放后 dragging=false、coasting=true。重演中立即拖动后 entered=true 且产生惯性，交互可打断动画。
- 组件静态开关下两次 transform 读取一致；重演及自转按钮禁用，前后按钮仍能选择作品，选中星位投影回到正面，作品链接仍为现有分类页。
- 九条既有审计路径分别在 390/1440 宽度进行加载后 DOM 检查，共 18 项没有横向溢出，采集的 console error 为 0；另检查完整星图页。
- 本轮仅修改 StarPlate.astro、star-plate.js、新增 star-orbit.js，以及 atlas.astro 的手势提示。未改 public/、src/content/、src/data/、astro.config.mjs、package 文件、README、配色、全站 Base 或彩蛋逻辑；没有新依赖、rAF、pointermove 监听或产品 console.log。逐帧仍只写 transform/opacity。

## 验证边界与复核方法

- 浏览器检查使用工具截图、真实鼠标操作及只读 DOM，截图在会话中；未运行旧 CDP 脚本。九路由为加载快照，不等同于长时间性能审计。
- 手机尺寸已测，真实 iOS/Android 单指拖动与双指缩放仍需真机复核。系统 prefers-reduced-motion 分支静态检查通过；实际浏览器使用组件内静态开关，未改操作系统设置。
- 本地首页：`http://127.0.0.1:4321/`；完整星图：`http://127.0.0.1:4321/atlas/`。点「REPLAY · 重演」可重复查看入场，手机请先下滑。
- 审查本轮：`git diff 72999de..codex/2026-11-30-orbit360`。审查包含上一轮主字与布局的全部未发布改动：`git diff main..codex/2026-11-30-orbit360`。
- 说明文件单独 docs 提交；停在本地等待用户和 DeepSeek review，发布仍由用户与 DeepSeek 决定。

---

# 2026-12-01：Practice 悬浮预览定位与滚轮同步修复

- 分支：`codex/2026-11-30-preview-fix`；基线 `cfbe1b5`。
- 独立工作目录：`F:\codex\前端UI\outputs\portfolio-preview-fix`。修复在真实 Astro 项目工作树中，非 HTML 小样。
- 修复提交：`76e65f8` — `fix: keep practice previews aligned with pointer and scroll`。
- 只修改 Base.astro、index.astro 和 global.css 中的 Practice 预览逻辑/样式；50 行新增、101 行删除。不更改星图、内容数据、配色、public、依赖或 astro.config.mjs。

| Before | After | Why |
| --- | --- | --- |
| 重新进入先显示旧坐标，再追赶当前鼠标；首次进入也可能先亮出未定位的框 | 每次先按当前指针定位，再淡入；外框位置直接跟手 | 消除从别处飞来的感觉 |
| 图带只由 pointermove 更新，滚轮滚动时停在旧位置 | 复用 Base 的 frame，读取当前行的视口位置，鼠标静止时滚动也持续更新图带 | 让鼠标移动与页面滚动保持一致 |
| 独立 rAF、列表 pointermove 和全局 __pracPeek 标记 | 删除独立循环及标记，页面 boot 重新绑定，切页前清理回调 | 避免返回首页失效，减少重复循环 |

## 实际验证

- 21 页生产构建通过；git diff --check 通过。
- 1440×950 浏览器实测：指针固定 (800,480)，页面 scrollY 从约 870.67 到 1050，预览框左上角始终 (613,335)，图带从 -60.36px 更新至 -513.90px。证明滚轮滚动时框不漂移、内部画面继续更新。
- 离开列表后 is-on 移除；从另一位置 (1100,650) 重新进入，预览立即定位到 (913,505)，中心误差小于 1px，没有从旧坐标插值过来。
- 点击 Game 进入分类页，再返回首页，预览重新生效；DOM 中只有一个预览实例。
- 截图核对桌面预览及 390×844 首页/作品列表；没有横向溢出。
- 九条既有审计路径在 390/1440 两种宽度检查，18 项加载后 DOM 快照无横向溢出，采集的 console error 为 0。使用浏览器工具，未运行旧 CDP 审计脚本。
- prefers-reduced-motion 和 hover:none 下 CSS 关闭悬浮预览；frame 同时检查媒体查询，不播放跟随动画，原作品链接仍可访问。本轮没有切换系统级减少动态设置或使用真机触摸，媒体查询分支为代码检查。

## 并行工作与交接

测试期间另一个工作把主目录切回 main，重建了 dist，并在 dcb2928 的账号更名提交中一起收录了未提交的三处修复。没有修改或重写该提交；为避免继续互相影响，从原基线建立此独立工作树，仅取出这三处修复，单独提交并完成验证。

主目录 `F:\deepseek\test2\portfolio` 保持在它当前的 main；本轮没有合并、push 或部署。此工作树基于上一轮星图分支，未包含另一边新账号域名等修改。仅审查本次修复可查看 `git show 76e65f8`；不要用此目录的配置覆盖主目录的新域名配置。

本次预览地址为 http://127.0.0.1:4325/ ，请向下滚到 Practice；4321 是另一目录的预览，不代表本轮修复。源码修改已完成，等待用户与 DeepSeek review。说明文件另作 docs 提交。
