# 周期图谱

https://aequorlimus.top/macro/

把流动性、周期、政策与资产价格放在同一张图上。页面不依赖实时行情，用一份静态 JSON 维护知识框架、短中长期倾向和传导链。

## 文件

- `index.html`：页面骨架
- `assets/macro.css`、`assets/macro.js`：版式、交互、筛选与详情抽屉
- `data/atlas.json`：数据源，直接编辑这一份
- `data/observations.json`：最新 PMI / CPI 等标准化观察值
- `data/liquidity.json`：全球流动性领先指标的公开数据代理与月度历史序列
- `data/atlas.js`：浏览器直接加载的副本，由脚本生成，不要手改
- `refresh_observations.py`：抓取公开数据、合并手动输入
- `refresh_liquidity.py`：抓取全球流动性分项、计算代理指数并写入 `liquidity.json`
- `build_atlas.py`：校验 JSON、合并 observations、生成 `atlas.js`

## 更新

刷新最新数据并重新构建：

```bash
python3 macro/refresh_observations.py
```

只改了观点框架、没有新数据时：

```bash
python3 macro/build_atlas.py
```

当前自动抓取覆盖：

- 中国制造业 PMI：东方财富数据中心（原始来源：国家统计局）
- 中国 CPI、PPI、M1/M2：东方财富数据中心（原始来源：国家统计局、中国人民银行）
- 美国 CPI、PPI：FRED（原始来源：U.S. BLS）
- 美联储净流动性：FRED（WALCL、TGA、ON RRP、银行准备金）
- SOFR−EFFR、OFR FSI：纽约联储、美国财政部 OFR
- 美债 10Y−2Y、10Y 实际收益率、10Y 盈亏平衡通胀：FRED / 美国财政部
- 美国未偿有息债务平均利率：U.S. Treasury Fiscal Data
- FAO 食品价格指数：联合国粮农组织 CSV
- 全球流动性领先指标（公开数据代理）：FRED（美联储 / 欧央行 / 日本央行资产负债表、美国 M2、美元指数、实际利率、2Y 美债、Baa 信用利差、NFCI、VIX、纳指）与东方财富（中国 M2 同比）

`refresh_observations.py` 默认会顺带运行 `refresh_liquidity.py`；只刷新流动性序列时可以单独运行：

```bash
python3 macro/refresh_liquidity.py
```

洪灏团队没有公开其“白线”全球流动性指标的完整成分与权重，`liquidity.json` 是按公开框架构造的透明代理，不是原版复刻。当前代理包含 11 个分项：滚动 60 个月标准化、截尾 ±2.5σ、等权合成后再做 3 个月 EMA 平滑；页面用纳指前移 3 / 6 个月作领先关系对照。

如果某个来源取数失败，脚本会保留旧值并继续重建页面。美国 ISM PMI 或其他指标可先写成一个 JSON 文件再并入：

```bash
python3 macro/refresh_observations.py --input manual-observations.json
```

手动输入文件可以是列表，或 `{"items": [...]}`；每项至少包含 `id`、`name`、`value`、`period`、`status`、`summary`、`link`。可以用 `--no-fetch` 只运行合并逻辑。

本地预览：

```bash
python3 -m http.server 8000
```

打开 `http://127.0.0.1:8000/macro/`。

## 数据字段

- `meta`：标题、更新日期、版本、边界说明、更新记录。
- `horizons`：短期、中期、长期三种窗口的判断和重点信号。
- `cycleLayers`：短周期、中周期、长周期的示意位置。
- `assets`：每项资产的 `short` / `mid` / `long` 倾向、驱动、观察指标、风险和相关节点。
- `chains`：可点击的传导链，每一步指向资产或知识点。
- `regions`：中国、美国、世界的周期位置、政策抓手和长期脉络。
- `indicatorGroups`：观察指标清单，点击条目可下钻。
- `details`：传导链节点的详细解释，支持 `body`、`watch`、`risks`、`links`。
- `observations`：由 `observations.json` 合并进来的最新观察值，页面顶部“最新数据”会显示。
- `liquidity`：由 `liquidity.json` 合并进来的全球流动性代理、分项说明、统计摘要和纳指对照序列。

## 更新建议

- 每月做一次框架复盘，更新 `meta.updated` 和 `meta.changelog`。
- 每季度重新检查 `assets` 的三个期限倾向，以及 `horizons` 里的重点信号。
- 后续若接入定时脚本，只需让脚本生成同一份 `atlas.json`，再运行 `build_atlas.py`。

页面中的方向是材料框架下的相对倾向，不是点位预测，也不是投资建议。
