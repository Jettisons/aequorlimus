# AGENTS.md — aequorlimus 仓库开发规范

> 给本地 codex / 任何自动化代理 / 未来的自己：改这个仓库前先读这份、`DESIGN.md`、`assets/tokens.css`。
> 目标：一次做对，不再需要 Kiko 事后"整理"。

## 1. 开始前

```bash
git fetch origin main
git status            # 必须干净，且 main 与 origin/main 对齐；落后先 pull --rebase
git log --oneline -5  # 看最近别人合入了什么，别重造已有页面/导航/目录
```

- 仓库里**已有**的目录：`kb/`、`food/`、`macro/`、`assets/`、`icons/`。新增功能前先看是否已存在同类实现。
- 一次只改一个主题；不要把无关文件格式重排。

## 2. 样式硬规则（design lint 会强制）

唯一 token 来源：`assets/tokens.css`。规则细节见 `DESIGN.md`。

- **禁止裸值**：CSS/HTML 里的颜色（hex/rgb/rgba）、间距（margin/padding/gap）、圆角、字号、阴影、宽高，一律 `var(--*)`。
  - 例外只有：`1px` 发丝线边框；-media query 条件里的 px；`tokens.css` 自身的定义。
  - 需要半透明色用 `color-mix(in srgb, var(--color-text) 60%, transparent)`，不要写 rgba。
- **禁止 inline style**（`style="..."`）；一律 class + token。
- **不新增色板**：只用"潮间带"现有 `--color-*`。
- **缺 token 怎么办**：先往 `assets/tokens.css` 对应分组加语义化 token（并同步 `DESIGN.md` 的说明），再在页面里用；不要在页面里留裸值。
- **字号**：用 `--font-size-*`；流体标题只用 `--font-size-display-lg / display-xl / page-title`。
- **阴影**：只用 `--shadow-0/1/2`；优先靠留白/分隔线分层。
- **圆角**：只用 `--radius-xs/sm/md/lg/pill`。
- **每个新 HTML 页面**必须在页面 CSS 之前引入：
  `<link rel="stylesheet" href="/assets/tokens.css">`
- 改过 CSS/JS 后把 HTML 里的 `?v=N` 加一（缓存刷新）。
- **子页建议**：保留页面自己的局部变量 `:root { --paper: var(--color-bg); ... }` 做别名没问题，但值必须指向全局 token 或用 color-mix 派生。

## 3. 结构一致性

- 新增板块时，首页 `index.html` 三处都要加：header 导航、footer 链接、时间线对应行；`kb/index.html` 的 nav 也要加。参考已有 "美食" "周期图谱"。
- 新知识库文章：放 `kb/<id>.html`，并更新 `kb/manifest.json`（`python3 kb/build_index.py`）。
- 复用已有资源（tokens.css、kb 索引、图标），不要复制一份自己的。
- **不要删除已有页面/目录/图片**；不确定先问。
- 生成物不要手改：`macro/data/atlas.js` 由 `macro/build_atlas.py` 生成；改完 `atlas.json` 要重跑构建。

## 4. 提交前必须验证

```bash
python3 tools/design_lint.py .          # 必须 PASS（exit 0），不允许屏蔽/忽略规则
python3 -m py_compile <改过的 .py>
node --check <改过的 .js>
```

**截图自检**（改过任何 HTML/CSS）：
```bash
bash tools/design_shots.sh . /tmp/design-shots   # 生成各页 1280×900 与 390×844 截图
```
逐张检查并用工具看图：对齐（同栏左边界）、留白（h2 上>下）、层级（每屏一个焦点）、移动端无横向滚动/可点目标够大。有问题先修再提交。

## 5. Git 与部署

- 分支开发 + PR 到 `main`；或小改动单 commit。提交信息：`type(scope): 概要`（feat/fix/style/content/chore）。
- 提交说明里写清：改了什么、验证结果（lint/截图）。**不要声称没跑过的检查**。
- 不提交：`__pycache__/`、`*.pyc`、`.DS_Store`、任何密钥/token/密码/内网地址。
- **新增文件/目录必须提交进 git**；禁止只放在服务器 `/var/www/html`（仓库和服务器会漂移）。
- 部署只由 ECS 侧执行：`git pull` 后按变更文件同步到 `/var/www/html`，**禁止 rsync --delete** 整目录覆盖；改 nginx/证书属于运维单独授权。
- 改完线上后 `curl` 验证 200 和内容为新版。

## 6. 交付

最终说明给 3 件事：改了什么文件、lint/截图/语法检查结果、是否需要上线同步。
