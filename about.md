# NoTuring_Steve 的个人页面
### 我觉得没有人会想要看这个
<https://nts-official.github.io/>

以前是 11 个手写 HTML：每发一篇文章都要复制一遍 header/nav/footer、手动往列表页插卡片、
手动把最新一篇同步到首页，导航里的相对路径还抄错了好几处（`blog/index.html` 里写
`blog/index.html`、`about/index.html`，从 `blog/` 下点全是 404）。

现在改成 **Astro** 静态生成：内容与模板分离，列表页和首页自动生成，**博客的文章网址保持不变**。

站点全部页面共用一套设计体系（`public/assets/style/*.css`），
统一由 `src/layouts/BaseLayout.astro` 提供页头、导航与页脚。

| | 页面 | 样式 |
| --- | --- | --- |
| 博客 | 首页 / 动态列表 / 文章 / 关于 / 理念 / 404 | `public/assets/style/main.css`、`about.css` 等 |
| 项目 | `/projects/neolectrum`、`/projects/illusion`、`/projects/mcee`、`/projects/ezminecraftlauncher` | `public/assets/style/project.css` |

## 日常使用

```bash
npm install          # 首次
npm run dev          # 本地预览 http://localhost:4321
npm run build        # 产物输出到 dist/
npm run preview      # 预览 dist/ 的构建结果
```

## 发一篇文章

```bash
npm run new "文章标题" -- --tags "Kotlin,Neoforge"
```

会在 `src/content/blog/<年份>/` 下按序号生成一个文件，例如 `src/content/blog/2026/8.md`。
打开它，填好两处内容即可：

```html
---
{
  "title": "文章标题",
  "pubDate": "2026-05-10",
  "excerpt": "显示在列表页和首页的摘要。<br><span style=\"color: #2563eb;\"><a href=\"...\">链接</a></span>",
  "tags": ["Kotlin", "Neoforge"],
  "deprecated": false
}
---
<p>正文写这里，可以直接内嵌 HTML。</p>
```

| 字段 | 说明 |
| --- | --- |
| `title` | 标题。`deprecated: true` 时列表页会自动加 `[Deprecated]` 前缀，且不出现在首页 |
| `pubDate` | 发布日期，列表按它倒序排列 |
| `updatedDate` | 可选，填了文章页会多显示"🔄 更新于 …" |
| `excerpt` | 摘要，**必填**，允许内嵌行内 HTML |
| `tags` | 标签数组 |
| `permalink` | 可选，显式指定该文的输出路径（默认按文件名推导） |

要点：

- **frontmatter 用 JSON 而不是 YAML**。JSON 是 YAML 的子集，所以标题/摘要里的引号、冒号、反斜杠都不用手工转义——这原本是这个项目最容易踩的坑。
- **正文是 `.md`**，但里面直接写 HTML 完全可以。文件名决定网址：`2026/8.md` → `/blog/2026/8.html`。
- 新建脚本分配文件名时会同时检查 `.md` 和 `.html`，并以 `flag:'wx'` 写入，**不会覆盖已有文章**。
- 发布 = `git push` 到 `personal` 分支，GitHub Actions 自动构建部署。

## 项目页

三个项目页都在 `src/pages/projects/<name>/index.astro`，共用 `public/assets/style/project.css`，
并复用 `BaseLayout`。首页的项目卡片数据在 `src/pages/index.astro` 顶部的 `projects` 数组里，
加项目要同时在那里加一条。

| 项目 | 网址 | 资料来源 |
| --- | --- | --- |
| Neolectrum | `/projects/neolectrum` | 仓库 `NTS-Official/wgpu-mc-neo` |
| Illusion | `/projects/illusion` | 仓库 `NTS-Official/Illusion` 的 `docs/README_ZH.md` 与开发日志 |
| Minecraft Earth Engine | `/projects/mcee` | 本地仓库 `D:/Projects/MinecraftMod/MinecraftEarthEngine/docs/`；仓库私有，页面不含源码链接 |
| EzMinecraftLauncher | `/projects/ezminecraftlauncher` | 仓库 `NTS-Official/EzMinecraftLauncher` 的 README 与 `docs/overview.md` |

MCEE 目前极早期（只打通 8192 格高度原型），页面按这个状态如实描述，不写不存在的公开仓库链接。

## 为什么博客文章网址没变

旧网址是 `/blog/2026/6.html` 这种带 `.html` 的形式。Astro 的 `build.format` 默认是 `'directory'`，
会把页面输出成 `6.html/index.html`，把所有既有链接打断，所以 `astro.config.mjs` 里设成：

```js
build: { format: 'preserve' }   // 保留 .html 扩展名；index.astro 仍输出 index.html
trailingSlash: 'ignore'         // 页面间混用 index.html 与 2026/6.html 两种链接
```

项目页用目录形式的 `index.astro`（`projects/<name>/index.astro`），产物是
`dist/projects/<name>/index.html`，网址 `/projects/<name>`。注意 `preserve` 下带斜杠的
非 index 路由会输出成 `x/index.html`，站内链接统一不带尾斜杠。

## 目录结构

```
public/assets/               博客的静态资源，原样复制到 dist/assets/
  style/  pictures/
src/
  content.config.ts          文章 frontmatter 的 schema（zod 校验，字段写错构建即报错）
  content/blog/2026/*.md     文章正文
  layouts/BaseLayout.astro   博客 header / nav / footer 的唯一来源
  lib/posts.ts               排序、日期格式化、路径推导
  pages/
    index.astro              首页（项目卡片 + 自动取最新一篇动态）
    blog/index.astro         动态列表（自动按日期排序）
    blog/[...slug].astro     文章详情
    about/
      index.astro           关于
      philosophy/index.astro 理念（关于页卡片下方的蓝色对称入口）
    projects/
      neolectrum/index.astro Neolectrum 项目页
      illusion/index.astro   Illusion 项目页
      mcee/index.astro       Minecraft Earth Engine 项目页
      ezminecraftlauncher/
        index.astro          EzMinecraftLauncher 项目页
    404.astro                自定义 404
scripts/
  astro.mjs                  跨平台的 astro 包装器（见下）
  new-post.mjs               新建文章
.github/workflows/deploy.yml 构建并部署到 GitHub Pages
```
## scripts/astro.mjs 是干什么的

一个 20 行的包装器，把 astro 命令的环境变量处理掉：

1. npm 在 Windows 上用 `cmd` 执行 scripts，`VAR=value astro build` 这种 POSIX 前缀语法会直接报错，
   所以环境变量不能写进 `package.json` 的 scripts。用它就不需要再引入 `cross-env`。
2. Astro 遥测默认会在 workspace 之外（`%APPDATA%\astro`）建目录，在受限环境里会崩。
   包装器统一注入 `ASTRO_TELEMETRY_DISABLED=1`。
3. 用 `stdio: 'inherit'` 而不是管道，输出实时透传。


## 部署（已配置完成，这里是维护须知）

推送到 `personal` 分支即自动构建 + 部署，2026-09-26 起已验证可用（build 19s + deploy 10s）。

两个必须记住的前提：

1. **Settings → Pages → Build and deployment → Source 必须是 "GitHub Actions"。**
   如果它退回 "Deploy from a branch"，而分支根目录已经没有 `index.html`
   （旧手写页面本次迁移已删除），部署就会失效。
2. **workflow 里的分支必须与默认分支一致：本仓库默认分支是 `personal`，不是 `main`。**
   写错分支时 workflow 会静默地完全不触发（`gh run list` 里查无此 workflow）。

### 排查 startup_failure

`startup_failure` 且 **0 个 job、无日志、耗时 0s**，表示 GitHub 在启动校验阶段就拒绝了这次运行，
不是构建失败。本次迁移中踩过一次，成因是上面第 1 条 —— Pages 的 Source 处于失效状态时，
部署类 workflow 会被直接拒绝启动。

排查命令（需 gh CLI 认证）：

```bash
gh auth login
gh run list --limit 10
gh run view <run-id>                                   # 看 job 是否真的存在
gh api repos/<owner>/<repo>/actions/permissions        # allowed_actions 是否为 all
gh api repos/<owner>/<repo>/environments/github-pages/deployment-branch-policies
```

二分定位法：临时加一个只含 runs-on: ubuntu-latest + echo 的最小 workflow。
它能跑通就说明仓库/账号/触发条件都正常，问题在出故障的那个文件里。

### 已知告警（不影响运行）

actions/checkout@v4、setup-node@v4、configure-pages@v5、upload-pages-artifact@v3、
deploy-pages@v4 目前都指向 Node.js 20，GitHub 会在日志里给出弃用告警（已被强制跑在 Node 24 上）。
将来这些 action 发新版时顺手升一下即可。

## 其他已知问题

- 首页/关于页的头像用的是 raw.githubusercontent.com 上 personal 分支的图片，
  该分支若被删除头像就会挂；本地 public/assets/pictures/avatar_current.png 是另一份。
- Illusion 的 logo 来自官方仓库 `assets/logo_flat_white.jpg`（白底紫字横幅）；
  `illusion-thumb.jpg` 是从它左侧图标裁出的方形缩略图，供首页项目卡片使用。
- MCEE 没有 logo，首页用 CSS 文字徽标 `.project-logo-fallback` 占位；仓库私有，不提供源码链接。