# Tupo_小满

个人作品集，收录影像、游戏、三维和设计作品，也记录一些还在进行中的项目。

线上地址：<https://tupo-xiaoman.github.io/>　仓库：<https://github.com/Tupo-Xiaoman/Tupo-Xiaoman.github.io>

首页是一张按日期排布的星图，也可以直接看[作品目录](https://tupo-xiaoman.github.io/work/)。自我介绍和联系方式在 About、Contact 两个页面。

技术上是 Astro 5 静态站，Lenis 负责平滑滚动，托管在 GitHub Pages。

## 本地运行

Node 22 + pnpm 10，与 Actions 里的构建环境一致。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

开发地址 `http://localhost:4321`。构建和预览：

```sh
pnpm build
pnpm preview
```

产物在 `dist/`。

## 加一件作品

- **星图**：`src/data/atlas.ts` 加一行 `{ title, short, date: 'YYYY-MM-DD', href, cat }`。没有确切日期就填当月 15 号；只想在环上留一颗星、不进右侧图例，加 `ann: false`。
- **分类与首页方向**：`src/data/categories.ts`、`src/data/practice.ts`、`src/data/tiktok.json`。
- **单件详情**：`src/content/works/*.md`，封面路径填 `/images/...`。
- **图片**：放 `public/images/` 下，代码里写 `/images/xxx.webp`。

改页面或动效之前，先看 [AGENTS.md](AGENTS.md)，颜色、字体分工、动效纪律这些都在里面。

## 部署

推到 `main` 之后，GitHub Actions 会自动构建并发布，进度看仓库的 [Actions](https://github.com/Tupo-Xiaoman/Tupo-Xiaoman.github.io/actions) 页面，配置在 [deploy.yml](.github/workflows/deploy.yml)。

看绿色的 `Deploy to GitHub Pages`。列表里那个红色的 `pages build and deployment` 是 GitHub 早年的构建任务，一直失败，不影响发布。

要撤销某次改动：`git revert <commit>` 再 push，等 Actions 跑完即可。
