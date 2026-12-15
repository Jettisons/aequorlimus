# Aequorlimus 知识库

`/kb/` 是 aequorlimus.top 的知识库：文章、网站索引、数据与查询方法。页面是纯静态文件，部署在 GitHub Pages，没有后端。

## 页面

| 文件 | 作用 |
|---|---|
| `index.html` | 知识库首页：搜索、类型/分类筛选、全部条目列表 |
| `silver-lease-rates.html` | 伦敦白银租赁利率：数据来源、近一个月 COMEX 推算值、伦敦公开报价 |
| `important-websites.html` | 《重要网站 V1.2.xlsx》说明、分类概览、原始表格下载 |
| `hs300-vs-2ndbond.html` | 沪深300全收益 vs 二级债基：ECharts 图表构建方法 + 可运行 demo |

## 数据与索引

- `data/kb-index.json`：**生成的**检索索引，前端 `assets/kb.js` 读取它。不要手改。
- `data/websites.json`：从《重要网站 V1.2.xlsx》解析出的 118 条网站记录。
- `data/hs300-vs-2ndbond.json`：图表 demo 用的数据快照，来自参考仓库（截至 2026-12-11）。
- `data/silver-lease-rates-2026-11-16_2026-12-11.csv`：白银租赁利率近一个月逐日推算值。
- `assets/silver-lease-rates-last-month.png`：白银租赁利率图表。
- `sources/important-websites-v1.2.xlsx`：原始 Excel 副本。
- `manifest.json`：文章清单（标题、分类、标签、摘要、日期）。

## 新增/更新一篇知识文章

1. 在 `kb/` 下新建 HTML，沿用现有页面的 `<article class="kb-article">` 结构。
2. 在 `manifest.json` 的 `articles` 里加一条（`id`、`file`、`title`、`category`、`tags`、`summary`、`date`）。
3. 运行索引构建：

   ```bash
   python3 kb/build_index.py
   ```

4. 本地起服务检查，再提交推送到 `main`（GitHub Pages 自动发布）：

   ```bash
   python3 -m http.server 8000
   ```

`build_index.py` 会从文章的 `<article>` 里抽取纯文本，作为搜索字段。

## 更新重要网站

先替换 `kb/sources/important-websites-v1.2.xlsx`，然后依次运行：

```bash
python3 kb/import_websites.py "kb/sources/important-websites-v1.2.xlsx"
python3 kb/build_index.py
```

`import_websites.py` 需要 `openpyxl`。如果表结构有变化，主要检查 `import_websites.py` 里对“分类标题行 / 链接行 / 备注”的解析规则。

## 检索

首页的搜索支持标题、标签、备注、网址与文章正文；`?q=`、`?kind=article|website`、`?category=美国数据` 这类参数会同步到 URL，可以直接分享筛选结果。例如：

- `/kb/?kind=website&category=美国数据`
- `/kb/?q=白银`
- `/kb/?kind=article`

## 参考与来源

- 白银租赁利率：goldsilver.ai（COMEX 推算，**不是**伦敦实际租赁利率）；伦敦报价来自公开新闻/券商周报，见文章内链接。
- 指数对比图：原页面 <https://dul30984-cpu.github.io/hs300-vs-2ndbond/>，原仓库 <https://github.com/dul30984-cpu/hs300-vs-2ndbond>。
- ECharts：Apache-2.0，文件在 `assets/echarts.min.js`。
