# OhMyOption 官网（ohmyoption-pages）

OhMyOption 的对外官网、隐私政策与支持页，纯静态站点。本仓库是站点的**唯一源码**（`kvker/ohmyoption-pages`，本地 `ohmyoption--acw/projects/pages`）。

## 当前部署

| 入口 | 内容 | 托管 |
|---|---|---|
| <https://kvker.github.io/ohmyoption-pages/> | 中文站 | 本仓库根目录，GitHub Pages |
| <https://ohmyoption.wubantu.cn/> | 中文站（国内） | sh，`deploy/deploy.sh` |

> 1.2.0 起拆分中英双语：中文站继续留在 `wubantu.cn`，英文站计划走 Cloudflare Pages + `ohmyoption.dirtyrabbit.work`。

## 结构

```text
.
├── index.html          # 首页
├── privacy.html        # 隐私政策（App Store 隐私 URL）
├── support.html        # 支持页（App Store 支持 URL）
├── 404.html
├── robots.txt
├── favicon.png / apple-touch-icon.png
├── assets/             # style.css、app.js、img 截图（WebP 1280/640）
├── .nojekyll
└── deploy/             # 中文站部署到 sh
    ├── compose.yaml
    ├── nginx.conf
    └── deploy.sh
```

## 本地预览

```bash
cd projects/pages
python3 -m http.server 8911
# 打开 http://127.0.0.1:8911/
```

## 部署中文站

```bash
./projects/pages/deploy/deploy.sh          # 目标主机默认 sh，可 HOST=xxx 覆盖
```

脚本把仓库根目录同步到 `/srv/apps/ohmyoption-web/site`，更新 compose 与 nginx 配置，重启容器并检查 `127.0.0.1:8086`；同步时排除 `.git`、`deploy/`、`README.md`。

## 约定

- 站内资源和页面链接一律用相对路径，保证 GitHub Pages 子路径与自定义域名根路径都能工作。
- `privacy.html` / `support.html` 的文件名不能改，App Store 的 URL 指向它们。
- canonical / og 目前指向 `https://kvker.github.io/ohmyoption-pages/`；接入 `ohmyoption.dirtyrabbit.work` 后按域名调整。
- 文案与截图来源是 `ohmyoption--acw/projects/client/AppStore/`，改产品文案时两边同步。
