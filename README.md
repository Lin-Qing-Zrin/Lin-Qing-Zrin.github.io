# Tupo_小满 — 作品集

一个自己写的个人站。近黑底，单个蓝色强调色，其余都靠字、图和一点点动静。

- 线上：<https://tupo-xiaoman.github.io>
- 技术：Astro 5 静态站，只有 `astro` 和 `lenis` 两个依赖，构建产物是纯 HTML/CSS/JS
- 设计约定写在 [AGENTS.md](AGENTS.md)，改代码前先看那份

---

## 站点里有什么

| 路由 | 内容 |
| --- | --- |
| `/` | 首屏是「创作星图」（作品按做出来的日子挂在一年的环上）+ 五个方向 + 制作流程 |
| `/atlas/` | 同一张星图的全屏版，点火入场 |
| `/work/` | 七个大类的目录 |
| `/work/tiktok/` | 47 条抖音，带筛选和查看器；`/work/tiktok/gallery/` 是平铺画布 |
| `/work/film/` | 三个 AI 影像，可直接播放 |
| `/work/{game,vfx,ui,identity,poster}/` | 各一套自己的陈列方式 |
| `/about/` | 自我介绍 + 工具图标墙 |
| `/contact/` | 邮箱、抖音、GitHub |
| `/secrets/` | 彩蛋目录（五个隐藏交互，只给提示） |

---

## 加一件作品

内容数据都在 `src/data/`，不碰页面代码：

- **星图**：`src/data/atlas.ts` 里加一行 `{ title, short, date: 'YYYY-MM-DD', href, cat }`。没有确切日期就填当月 15 号；不想在图例里出现就加 `ann: false`（只画星）。
- **分类页**：`src/data/tiktok.json`（抖音 47 条）、`src/data/practice.ts`（首页五个方向）、`src/content/works/*.md`（单件详情页）。
- **图片**：放 `public/images/` 下，代码里写 `/images/xxx.webp`。长边 1600px 内、单张 400KB 内。

---

## 本地跑

本机没有全局 node，用自带的：

```pwsh
$env:PATH = "F:\deepseek\test2\.tooling;" + $env:PATH
& "F:\deepseek\test2\.tooling\node.exe" "<pnpm 路径>" run dev     # http://localhost:4321
& "F:\deepseek\test2\.tooling\node.exe" "<pnpm 路径>" run build   # 产物在 dist/
```

> 改文件前先停 dev server，否则 Windows 会报 `ReplaceFileW EIO (Win32 32)`。

---

## 发布

```pwsh
git add -A
git commit -m "改了什么"
git push
```

推到 `main` 后 GitHub Actions 自动构建并发布，一两分钟线上更新。看 Actions 里绿色的 `Deploy to GitHub Pages`；那个红色的 `pages build and deployment` 是 GitHub 的历史遗留任务，一直失败，不影响。

要回滚：`git revert <commit>` 再 push。

---

## 结构

```
src/
  layouts/Base.astro      全站外壳：head、五层仪器、所有 init*()、唯一的帧循环
  components/             星图 StarPlate、背景 Field、节气盘 Dial、光标、HUD、页头页脚
  pages/                  首页、关于、联系、彩蛋、七个分类页
  data/                   atlas.ts / categories.ts / practice.ts / tiktok.json
  content/works/*.md      单件作品详情
  styles/global.css       全部样式与设计变量
public/                   images/ videos/ logos/
```

---

## 几个别踩的坑

- Astro 的 scoped style 只能写在 `<style>` 里，写在 `</style>` 之后会被当成正文，构建报 `Expected "}" but found ":"`
- `astro.config.mjs` 的 `build.inlineStylesheets: 'always'` 别改回 `auto`，否则换哈希时会有几十秒「HTML 在、CSS 404」的裸页
- `prefers-reduced-motion` 下所有动画必须完全静止
- 加新动画之前先想：它有没有告诉访客一件他还不知道的事
