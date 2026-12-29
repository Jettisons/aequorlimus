# DESIGN.md — Aequorlimus 设计规范

> 版本：v1.0（2026-12-27）
> 适用项目：`aequorlimus.top` 全站（首页、`/kb/`、`/food/`、`/macro/`，纯静态 HTML/CSS/JS）
> 开发规范：仓库根目录 `AGENTS.md`（提交前必须过 `tools/design_lint.py` 与 `tools/design_shots.sh`）
> 设计体系：**IBM Carbon Design System**（2x Grid + Productive Type Set），品牌色沿用「潮间带」
> Design Tokens 唯一来源：`assets/tokens.css`
> 配套 Skill：`~/.openclaw/workspace/skills/frontend-design-system/SKILL.md`

---

## 1. 选型结论

**选择 IBM Carbon Design System 作为本项目的基础设计体系。**

| 候选体系 | 与本项目的匹配度 | 结论 |
| --- | --- | --- |
| Apple HIG | 面向 App/系统控件，强依赖 SF 字体与平台规范；对纯静态内容站可迁移规则少 | 不采用 |
| Material Design 3 | 强调表达性色彩/大圆角/动态，容易盖过「潮间带」克制编辑感；Web 组件依赖较重 | 不采用 |
| Microsoft Fluent 2 | 面向跨平台应用与 Fluent UI 组件，产品化框架绑定强 | 不采用 |
| **IBM Carbon** | **2x Grid 8px 基础单位、清晰的 productive/expressive 字阶、克制的层级（少阴影、靠留白与分隔线分层）、无障碍与内容密度规则最完整**；纯 CSS 即可落地，零 JS 依赖，适配静态站与严格 CSP | **采用** |
| Atlassian Design System | 面向协作型产品界面，内容型站点可借鉴但公开 token 文档较少 | 不采用 |
| Ant Design | 面向后台/admin 的高密度组件体系，与编辑型知识库气质不符 | 不采用 |

**项目定位**：个人知识库 + 精选资料索引；读者是来查资料、读长文、看图表的人，不是来完成任务的 App 用户。
**技术栈**：静态 HTML5 + 手写 CSS + 原生 JS（本地 ECharts）；无构建工具、无外部 CDN；ECS 上 CSP 为 `script-src 'self'`，页面需离线可用。
**结论**：需要「内容优先、节奏稳定、层级克制、可纯 CSS 落地」的规范 → Carbon 最贴合。

---

## 2. 栅格与布局（Carbon 2x Grid）

- **基础单位**：8px mini unit；所有列宽、间距、组件尺寸都是 2/4/8 的倍数。
- **栅格**：**16 列**，常规最大内容宽 **1120px**（`--size-page`），数据密集页可使用 **1440px**（`--size-page-wide`）；桌面端沟槽 **32px**（`--grid-gutter`），≤672px 时沟槽 16px。
- **页面边距**：`--page-margin: clamp(16px, 3.2vw, 40px)`，移动端最小 16px。
- **内容宽度令牌**：
  - 页面容器 `--size-page: 1120px`
  - 宽屏数据容器 `--size-page-wide: 1440px`（`/macro/` 周期图谱）
  - 文章正文 `--size-reading: 780px`（居中）
  - 搜索框 `--size-search: 760px`
  - 摘要行宽 `--size-summary: 82ch`
  - 导语 `--size-lede: 40em`；首页导语 `--size-lede-home: 32em`
- **对齐规则**：
  - 同一页面只使用「居中容器」或「左对齐单栏」，不混用。
  - 所有块级内容沿同一个左边界对齐；卡片内文字左对齐，不居中。
  - 数字列（日期、金额）使用 `font-variant-numeric: tabular-nums`。
  - 文本最大行宽不超过 `--size-summary`（82ch）。
  - 不允许负 margin 或绝对定位做「视觉对齐」；需要错位时用栅格列偏移。

---

## 3. 间距刻度（Spacing Scale）

Carbon spacing scale，全部通过 `--space-*` token 使用，**禁止写裸数值**：

| Token | 值 | 典型用途 |
| --- | --- | --- |
| `--space-01` | 2px | 徽标内边距、标签下边线 |
| `--space-02` | 4px | 图标与文字、元信息行内 |
| `--space-03` | 8px | 按钮内边距、列表项内小间隔 |
| `--space-04` | 12px | 输入框内边距、表格单元格 |
| `--space-05` | 16px | 组件内边距、移动端边距、段落间 |
| `--space-06` | 24px | 区块内间距、列表项上下 |
| `--space-07` | 32px | 区块间距、桌面沟槽 |
| `--space-08` | 40px | 页面外边距上限、章节前距 |
| `--space-09` | 48px | 大区块间隔 |
| `--space-10` | 64px | 页面顶部留白 |
| `--space-11` | 80px | 展示区间隔 |
| `--space-12` | 96px | 首页大留白上限 |
| `--space-13` | 160px | 仅首页 hero 上边距上限 |

规则：
1. 只用上表的值；不允许 7/10/14/17/18/22/26px 一类「近似值」。
2. 间距只写在容器 padding / margin / gap 上，不写在元素宽高上。
3. 相邻组件优先用 `gap`，避免用 margin 叠加。
4. 文字块与控件之间用 `--space-04`/`--space-05`；区块间用 `--space-06`–`--space-08`。

---

## 4. 字体与层级（Typography）

- **字体栈**（不加载外部字体，满足 CSP/离线；Carbon 的 IBM Plex 不引入）：
  - 正文/界面：`--font-sans`（system UI + PingFang SC / Noto Sans CJK）
  - 展示/标题：`--font-display`（Helvetica Neue / Segoe UI / Arial）
  - 等宽：`--font-mono`
- **字阶**（Carbon productive + 本站编辑型扩展）：

| Token | 字号 | 字重 | 行高 | 用途 |
| --- | --- | --- | --- | --- |
| `--font-size-12` | 12px | 400/500 | 1.7 | 元信息、表头、脚注、标签 |
| `--font-size-14` | 14px | 400 | 1.7 | 列表摘要、表格正文、脚注链接 |
| `--font-size-16` | 16px | 400 | 1.7 | 正文（默认）、导语 |
| `--font-size-18` | 18px | 600 | 1.45 | 列表标题、小节标题 |
| `--font-size-24` | 24px | 600 | 1.3 | 文章 H2 |
| `--font-size-32` | 32px | 700 | 1.2 | 大标题备用 |
| `--font-size-page-title` | clamp(30–48px) | 700 | 1.12 | 文章页 H1 |
| `--font-size-display-lg` | clamp(42–88px) | 700 | 1.02 | KB 首页 H1 |
| `--font-size-display-xl` | clamp(44–150px) | 700 | 0.92 | 站点首页 H1（唯一超大展示） |

- **行高令牌**：`--line-height-tight(1.02)` / `heading(1.12)` / `snug(1.3)` / `title(1.45)` / `body(1.7)`。
- **字距令牌**：展示标题 `--tracking-tight(-.04em)`，文章 H1 `--tracking-snug(-.03em)`，小标题 `--tracking-heading(-.02em)`，表头 `--tracking-wide(.04em)`。
- **层级规则**：
  - 每页只有一个 H1；H2 用于章节，H3 用于子项，不跳级。
  - 不靠颜色堆层级：默认文字色只有 `--color-text` 与 `--color-text-secondary`，强调色仅用于链接 hover、当前导航、关键标记。
  - 正文行高固定 1.7（中文长文阅读），标题类不继承 1.7。

---

## 5. 色彩（Color）

「潮间带」低饱和纸感色板，以中性灰绿为主，强调色少量使用：

| Token | 值 | 用途 |
| --- | --- | --- |
| `--color-bg` | `#E9EEEB` | 页面底色（纸） |
| `--color-bg-subtle` | `#F2F6F4` | code/pre/提示块底色 |
| `--color-surface` | `rgba(255,255,255,.34)` | 搜索框表面 |
| `--color-surface-strong` | `rgba(255,255,255,.22)` | 图表容器表面 |
| `--color-text` | `#0E2624` | 主文字（墨） |
| `--color-text-secondary` | `#4E6A66` | 辅助文字 |
| `--color-accent` | `#B8432A` | 强调/悬停/当前项（朱） |
| `--color-border` | `rgba(14,38,36,.16)` | 分隔线/描边 |
| `--color-border-strong` | `rgba(14,38,36,.32)` | hover 描边 |
| `--color-selection` | `rgba(184,67,42,.16)` | 文本选中 |
| `--color-focus-ring` | `rgba(184,67,42,.12)` | 聚焦光晕 |

规则：
- 强调色（朱红）面积不超过单屏的 5%；只用于交互与状态，不用于大面积背景。
- 禁止新增未登记的颜色；透明度必须来自 token。
- 对比度：正文 ≥ 4.5:1；辅助文字 ≥ 4.5:1（`#4E6A66` on `#E9EEEB` ≈ 5.6:1）。
- 聚焦态统一 `outline: 2px solid var(--color-accent); outline-offset: 3px`，输入框用 `--shadow-focus-ring`。

---

## 6. 圆角与阴影（Radius / Elevation）

- **Radius**：`--radius-xs:2` 只用于聚焦框；`--radius-sm:4` 小按钮、行内代码、标签；`--radius-md:8` 搜索框、卡片、代码块、图片、图表容器；`--radius-lg:12` 仅大容器备用；`--radius-pill:999px` 仅 chip/标签。**禁止 6/7/10/14 等中间值。**
- **Elevation**：Carbon 主张用「分层 + 留白 + 分隔线」而不是阴影。
  - `--shadow-0`: none（默认；页面 90% 元素无阴影）
  - `--shadow-1`: `0 1px 2px rgba(14,38,36,.08)`（悬浮/浮层）
  - `--shadow-2`: `0 2px 6px rgba(14,38,36,.12)`（模态/下拉）
  - 输入框聚焦用 `--shadow-focus-ring`
- 禁止彩色阴影、大面积模糊阴影、多层叠加阴影。

---

## 7. 留白原则

1. **内容优先**：留白服务于阅读节奏，不为了「高级感」堆空白。
2. **垂直节奏**：h2 上间距 > 下间距（`--space-07` vs `--space-04`），让标题贴近其正文。
3. **页面呼吸**：首页 hero 上留白用 `clamp(--space-08, 11vh, --space-13)`，KB 页用 `--space-06` 起。
4. **分组靠分隔线**：全站只用 1px `--color-border` 分隔线，不额外加背景块。
5. **移动端收紧一档**：边距 `16px`，标题与正文间距降到 `--space-04`。
6. 同一屏最多一个视觉焦点（首页是 hero 字，文章页是 H1 或图表）。

---

## 8. 响应式断点（Carbon Breakpoints）

| 名称 | Token | 宽度 | 行为 |
| --- | --- | --- | --- |
| sm | `--bp-sm` | 320px | 最小支持宽度；单列 |
| md | `--bp-md` | 672px | 主断点：页边距收紧、图表高度 480→360、导航换行、顶栏顶对齐 |
| lg | `--bp-lg` | 1056px | 桌面完整布局（16 列、32px 沟槽） |
| xlg | `--bp-xlg` | 1312px | 宽屏，数据密集页可使用 `--size-page-wide: 1440px` |
| max | `--bp-max` | 1584px | Carbon 最大栅格宽（本站内容不扩展到） |

- 采用 **desktop-first 的 max-width 媒体查询**（现有 CSS 约定），统一使用 672px 单断点；新增复杂布局才使用 1056px。
- 移动端不得横向滚动；表格放进 `.table-wrap` 内滚动；图片 `max-width:100%`。
- 可点击目标最小 44px（`--size-touch`）；SSR 静态站按钮高度用 `--size-control-sm/md/lg`（32/40/48）。

---

## 9. 组件对齐规则（摘要）

- **顶栏**：left 品牌 / right 导航；`justify-content:space-between`；基线对齐；下边框 1px。
- **搜索框**：最大宽 760px，左对齐；圆角 `--radius-md`；内边距 `--space-04`；清除按钮绝对定位但距右边 `--space-03`。
- **筛选 chips**：`gap: --space-03`，胶囊圆角，选中态反色（墨底纸字）。
- **列表项**：上下 `--space-05`；内部 `gap: --space-02`；标题→摘要→域名按元信息、标题、摘要、来源的视觉顺序。
- **表格**：无竖线，仅行底边框；表头 12px 辅助色；单元格 padding `--space-03 --space-04`。
- **代码块/提示块**：`--color-bg-subtle` 底 + 1px 边框 + `--radius-md`；内部 padding `--space-05`。
- **按钮**：高度取 control token；次按钮透明底 + 1px 边框；主按钮用墨底纸字。
- **页脚**：顶部分隔线，链接下划线，间距 `--space-03 --space-06`。

---

## 10. Design Tokens（`assets/tokens.css`）

所有页面必须通过 `<link rel="stylesheet" href="/assets/tokens.css">` 使用本文件（KB 页面在其后再引 `assets/kb.css`）。

| 类别 | Tokens |
| --- | --- |
| 颜色 | `--color-bg` `--color-bg-subtle` `--color-surface` `--color-surface-strong` `--color-text` `--color-text-secondary` `--color-accent` `--color-border` `--color-border-strong` `--color-on-dark` `--color-selection` `--color-focus-ring` |
| 间距 | `--space-01` … `--space-13` |
| 圆角 | `--radius-none/xs/sm/md/lg/pill` |
| 字体 | `--font-sans/display/mono`；字号 `--font-size-12…88` + `display-xl/display-lg/page-title` |
| 行高/字重/字距 | `--line-height-*`、`--font-weight-*`、`--tracking-*` |
| 布局 | `--bp-*`、`--grid-*`、`--page-margin`、`--size-*` |
| 控件 | `--size-control-sm/md/lg`、`--size-touch` |
| 阴影 | `--shadow-0/1/2/focus-ring` |
| 动效 | `--duration-fast/moderate/slow/rise/rise-slow`、`--ease-standard/entrance` |

**禁止事项**
- 在页面 CSS/内联 style 中写裸色值（hex/rgb）、裸间距数值、裸圆角、裸阴影、裸字号（唯一例外：`clamp()` 展示字号必须引用上表 token）。
- 混用其它设计体系（Material 的 elevation、Fluent 的圆角、AntD 的间距）。
- 在 HTML 中写内联 `style="..."` 调整视觉（除 JS 计算的图表尺寸）。

---

## 11. 修改流程（强制）

1. **改前**：先读 `DESIGN.md` 与配套 Skill `frontend-design-system`，确认要用的 token。
2. **改动**：只通过 `assets/tokens.css` 的变量写样式；需要新 token 时先在本文件登记再添加到 `tokens.css`。
3. **自查**：跑 `python3 ~/.openclaw/workspace/skills/frontend-design-system/scripts/design_lint.py /root/aequorlimus`，裸值必须为 0。
4. **渲染验证**：本地起静态服务，分别截桌面（1280×900）与移动（390×844）截图，检查：
   - 对齐：同栏左边界一致、无溢出
   - 留白：h2 上>下、区块间距来自刻度
   - 层级：单焦点、对比度、字号不跳级
   - 移动：无横向滚动、点击目标 ≥44px
5. **自动修正**：发现问题改回 token 并重新截图，直到通过；截图存入 `/tmp/design-shots/`。
6. **发布**：按站点流程 commit → push → ECS `git pull` + `rsync`（生产发布前先与 owner 确认）。

---

## 12. 参考

- IBM Carbon Design System: https://carbondesignsystem.com （2x Grid / Spacing / Typography / Color / Elevation）
- Material Design 3: https://m3.material.io
- Apple HIG: https://developer.apple.com/design/human-interface-guidelines
- Fluent 2: https://fluent2.microsoft.design
- Atlassian Design System: https://atlassian.design
- Ant Design: https://ant.design
