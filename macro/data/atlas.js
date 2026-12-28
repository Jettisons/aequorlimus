window.MACRO_ATLAS = {
  "meta": {
    "title": "经济潮汐图谱",
    "subtitle": "把流动性、周期、政策与资产价格放在同一张图上。",
    "updated": "2026-12-28",
    "version": "0.1",
    "note": "基于本地 Material 材料整理的知识框架与情景判断，不是实时行情，也不构成投资建议。",
    "changelog": [
      "2026-12-28：首版上线。整理两本主书、商品长波、沃什情景、2026 策略、英伟达、达利欧与风控材料，形成三期限、五条传导链、三类区域与资产图谱。",
      "建议更新节奏：每月一次框架复盘；季度一次资产倾向与情景置信度复核。"
    ]
  },
  "horizons": [
    {
      "id": "short",
      "label": "短期",
      "range": "0–6 个月",
      "tone": "caution",
      "summary": "流动性领先指标已经回落，估值、仓位和市场结构处在高位。主线不是简单看空，而是波动放大、风格分化、拥挤交易开始变贵。",
      "focus": "先看流动性、波动率和拥挤度；黄金与白银的调整可能尚未结束，AI 与半导体的高位波动会明显加大。",
      "signals": [
        "全球流动性",
        "2Y/10Y 美债",
        "VIX / MOVE",
        "韩国半导体",
        "人民币"
      ]
    },
    {
      "id": "mid",
      "label": "中期",
      "range": "1–3 年",
      "tone": "rotate",
      "summary": "盈利和资本开支进入验证期。通胀、长端利率与政策路径决定估值中枢，风格可能从极致成长向现金流、价值与实物资产轮动。",
      "focus": "AI 从叙事走向 ROI；中国从地产驱动转向资产重估；黄金、铜和部分农产品受财政、供给与再工业化支撑。",
      "signals": [
        "AI Capex / ROI",
        "服务业 CPI",
        "长端利率",
        "人民币与外资",
        "铜 / 油 / 农产品"
      ]
    },
    {
      "id": "long",
      "label": "长期",
      "range": "5–10 年+",
      "tone": "reshape",
      "summary": "全球从单极秩序走向多极摩擦，财政主导、产业政策和货币信用重估更常见。安全资产、关键资源与实物资产的中枢可能上移。",
      "focus": "35 年长周期顶部区域、AI 生产率与电力/铜约束、去美元化与黄金再货币化、供应链区域化。",
      "signals": [
        "35 年长周期",
        "财政赤字",
        "央行购金",
        "电力 / 铜",
        "地缘秩序"
      ]
    }
  ],
  "cycleLayers": [
    {
      "id": "kitchin",
      "label": "短周期",
      "period": "3–3.5 年 / 42 个月",
      "status": "下行 · 波动放大",
      "value": 36,
      "tone": "caution",
      "note": "库存、流动性、市场情绪和估值先转向，价格仍可能有惯性。"
    },
    {
      "id": "juglar",
      "label": "中周期",
      "period": "7–11 年",
      "status": "高位 · 结构分化",
      "value": 72,
      "tone": "warn",
      "note": "AI 资本开支仍在扩张，但传统需求和财政约束开始分化。"
    },
    {
      "id": "long",
      "label": "长周期",
      "period": "35 年 / 70 年康波",
      "status": "顶部区域",
      "value": 91,
      "tone": "danger",
      "note": "黄金与股票同涨、财政货币化与秩序摩擦，是长周期尾部的重要组合。"
    }
  ],
  "quickSignals": [
    {
      "id": "liquidity",
      "kind": "node",
      "title": "流动性",
      "status": "边际转弱",
      "tone": "caution",
      "text": "全球流动性领先指标通常领先资产价格 3–6 个月；先影响利率与美元，再传导到估值。"
    },
    {
      "id": "ai-capex",
      "kind": "node",
      "title": "AI 资本开支",
      "status": "真实但拥挤",
      "tone": "warn",
      "text": "AI 工厂从 GPU 扩散到网络、存储、光互联、电力和铜；下一阶段看订单能否变成 ROI。"
    },
    {
      "id": "china-policy",
      "kind": "node",
      "title": "中国重估",
      "status": "等待触发",
      "tone": "watch",
      "text": "人民币、居民存款迁移和低估值是长期弹药；触发点可能在汇率与外资回流。"
    },
    {
      "id": "commodities",
      "kind": "node",
      "title": "实物资产",
      "status": "长逻辑未变",
      "tone": "up",
      "text": "黄金、铜、铝与部分农产品受财政、AI 电网、供给约束和地缘风险支撑，但短期会被美元与流动性压制。"
    }
  ],
  "regions": [
    {
      "id": "china",
      "name": "中国",
      "subtitle": "从地产周期转向资产重估",
      "position": "经济仍在磨底，但资产价格的方向更取决于人民币、政策扩表和居民资产配置。地产不再像过去那样吸收新增流动性。",
      "policy": "PBOC 扩表、财政需求侧、反内卷/再通胀；中长期依靠结构性改革提升资本回报率。中国央行更决定中国经济，美联储更决定全球资产价格。",
      "signals": [
        "人民币方向",
        "10Y CGB / LPR",
        "地产销售与投资",
        "工业企业利润",
        "居民存款与南向资金"
      ],
      "assets": [
        "利率债",
        "A/H 股",
        "人民币",
        "黄金 / 铜链"
      ],
      "risks": [
        "地产修复不及预期",
        "人民币走弱",
        "AI 估值回落",
        "外部关税与制裁"
      ],
      "longView": "居民资产从房地产向金融资产迁移，叠加低证券化率、制造业竞争力和资本管制下的资金回流，中国资产存在多年重估空间；路径不会线性。",
      "detailId": "china-policy"
    },
    {
      "id": "us",
      "name": "美国",
      "subtitle": "经济韧性与资产泡沫并存",
      "position": "AI 资本开支和财政支出支撑经济，但估值、集中度、期权杠杆和被动资金把市场推向极端。基本面强，不等于价格合理。",
      "policy": "美联储在控通胀、稳流动性、稳市场之间走钢丝；财政部发债和长端利率是更硬的约束。沃什情景意味着更硬的 QT、监管放松与更少的 Fed Put。",
      "signals": [
        "2Y / 10Y / 30Y UST",
        "SOFR 与准备金",
        "服务业 CPI / PCE",
        "AI Capex / ROI",
        "VIX / MOVE 与市场宽度"
      ],
      "assets": [
        "美股 / AI",
        "美债",
        "美元",
        "黄金",
        "铜",
        "原油"
      ],
      "risks": [
        "长端利率上行",
        "AI ROI 不达标",
        "负伽马与被动资金反转",
        "地缘冲突"
      ],
      "longView": "AI 生产率可能真实提升，但收益分配、财政赤字、债务滚续与政治极化决定美元和实际利率的长期路径。",
      "detailId": "us-rates"
    },
    {
      "id": "world",
      "name": "世界",
      "subtitle": "从单极秩序走向高摩擦多极",
      "position": "1945 年后的世界秩序进入高摩擦期：贸易、技术、资本、地缘和军事竞争相互叠加，资源与安全溢价上升。",
      "policy": "关税、出口管制、资本管制、制裁、产业政策与战略储备成为常态；国际规则让位于相对实力和联盟。",
      "signals": [
        "美元信用",
        "全球贸易与运价",
        "央行购金",
        "地缘冲突",
        "商品库存",
        "全球流动性"
      ],
      "assets": [
        "黄金 / 白银",
        "铜 / 铝 / 油",
        "农产品",
        "新兴市场",
        "比特币"
      ],
      "risks": [
        "冲突升级",
        "供应链断裂",
        "资产冻结 / 制裁",
        "全球通胀反复"
      ],
      "longView": "多极秩序下，安全资产、关键资源、供应链冗余和货币信用溢价会被重新定价；黄金和白银是尾部风险的直接受益者。",
      "detailId": "geopolitics"
    }
  ],
  "assets": [
    {
      "id": "us-tech",
      "name": "美股 / AI 科技",
      "symbol": "S&P 500 · NDX",
      "category": "美国",
      "group": "权益",
      "oneLiner": "强基本面与极端估值并存；从普涨走向盈利兑现与高波动。",
      "horizons": {
        "short": {
          "stance": "volatile",
          "label": "高位拥挤",
          "note": "财报强但买方预期更高，负伽马、期权与被动资金会放大波动。"
        },
        "mid": {
          "stance": "neutral",
          "label": "盈利验证",
          "note": "AI 从叙事走向 ROI；长端利率决定估值上限。"
        },
        "long": {
          "stance": "up",
          "label": "生产率仍在",
          "note": "AI 可能是真实生产率革命，但高估值会提前透支很多年。"
        }
      },
      "drivers": [
        "AI 资本开支",
        "长端利率",
        "盈利修正",
        "市场宽度"
      ],
      "watch": [
        "云厂商 Capex",
        "英伟达与半导体订单",
        "前十大权重",
        "VIX / 单一股票波动"
      ],
      "risks": [
        "AI ROI 不达标",
        "长端利率上行",
        "被动与期权杠杆反转",
        "日元/人民币套利逆转"
      ],
      "links": [
        {
          "label": "AI 资本开支",
          "kind": "node",
          "id": "ai-capex"
        },
        {
          "label": "全球流动性",
          "kind": "node",
          "id": "liquidity"
        },
        {
          "label": "美债利率",
          "kind": "asset",
          "id": "us-rates"
        }
      ],
      "source": "2026 年中策略会、英伟达财报复盘、兴登堡报告"
    },
    {
      "id": "ai-semi",
      "name": "AI 半导体 / 存储",
      "symbol": "SOXX · NVDA 链",
      "category": "美国",
      "group": "行业",
      "oneLiner": "AI 工厂从 GPU 扩散到网络、存储、光互联与电力；周期没有消失。",
      "horizons": {
        "short": {
          "stance": "volatile",
          "label": "拥挤交易",
          "note": "财报好不等于股价强；期权定价高波动，容易 Sell the news。"
        },
        "mid": {
          "stance": "up",
          "label": "超级周期",
          "note": "韩国出口/订单/价格、存储与网络收入继续验证，但估值分母在周期高位。"
        },
        "long": {
          "stance": "up",
          "label": "基础设施",
          "note": "AI 资本开支若持续，芯片、存储、光互联和电力仍是瓶颈资产。"
        }
      },
      "drivers": [
        "AI Capex",
        "存储价格",
        "先进制程 / CoWoS",
        "网络与光互联"
      ],
      "watch": [
        "韩国半导体出口",
        "HBM / 存储价格",
        "云厂商 Capex",
        "半导体 PPI 与纳指背离"
      ],
      "risks": [
        "AI Token 价格过高",
        "云厂商砍单",
        "韩国股市与韩元背离",
        "技术路线变化"
      ],
      "links": [
        {
          "label": "英伟达",
          "kind": "node",
          "id": "nvda"
        },
        {
          "label": "AI 资本开支",
          "kind": "node",
          "id": "ai-capex"
        },
        {
          "label": "电力基础设施",
          "kind": "node",
          "id": "power"
        }
      ],
      "source": "英伟达财报复盘、2026 年中策略会"
    },
    {
      "id": "china-equity",
      "name": "中国权益",
      "symbol": "沪深 300 · 恒生科技",
      "category": "中国",
      "group": "权益",
      "oneLiner": "低估值与悲观情绪提供弹性；人民币和资金回流是重估开关。",
      "horizons": {
        "short": {
          "stance": "volatile",
          "label": "区间震荡",
          "note": "政策托底与基本面磨底并存，成交和情绪偏弱。"
        },
        "mid": {
          "stance": "up",
          "label": "修复窗口",
          "note": "若人民币升值、外资回流，估值和盈利可能同步修复。"
        },
        "long": {
          "stance": "up",
          "label": "资产重估",
          "note": "地产财富迁移、低证券化率和制造业竞争力构成长期重估空间。"
        }
      },
      "drivers": [
        "人民币",
        "PBOC 扩表",
        "工业利润",
        "南向与外资",
        "地产周期"
      ],
      "watch": [
        "USD/CNY",
        "10Y 国债收益率",
        "A 股成交与两融",
        "南向净买入",
        "工业利润与库存"
      ],
      "risks": [
        "地产拖累",
        "人民币走弱",
        "海外风险偏好下降",
        "外部关税与制裁"
      ],
      "links": [
        {
          "label": "人民币",
          "kind": "asset",
          "id": "rmb"
        },
        {
          "label": "中国政策",
          "kind": "node",
          "id": "china-policy"
        },
        {
          "label": "中国利率债",
          "kind": "asset",
          "id": "china-bonds"
        }
      ],
      "source": "2026 年中策略会、秋天的反击"
    },
    {
      "id": "us-rates",
      "name": "美国长债",
      "symbol": "TLT · 10Y–30Y UST",
      "category": "美国",
      "group": "利率",
      "oneLiner": "三十年债牛可能接近尾声；长端利率由通胀、财政和全球需求共同决定。",
      "horizons": {
        "short": {
          "stance": "down",
          "label": "债价承压",
          "note": "发债供给、通胀黏性与 QT 让长端收益率易上难下。"
        },
        "mid": {
          "stance": "volatile",
          "label": "期限溢价",
          "note": "如果通胀回落、降息打开，有交易性机会，但财政约束仍在。"
        },
        "long": {
          "stance": "down",
          "label": "长期回报受限",
          "note": "r>g>w 的三十年债牛可能反转，债券的长期配置优势下降。"
        }
      },
      "drivers": [
        "2Y 政策预期",
        "10Y/30Y 期限溢价",
        "通胀预期",
        "财政部发债",
        "外国央行需求"
      ],
      "watch": [
        "2Y / 10Y / 30Y 收益率",
        "TIPS 实际收益率",
        "MOVE 指数",
        "拍卖与外国持仓"
      ],
      "risks": [
        "通胀反弹",
        "财政赤字超预期",
        "评级与信用风险",
        "QT 过头导致回购危机"
      ],
      "links": [
        {
          "label": "流动性",
          "kind": "node",
          "id": "liquidity"
        },
        {
          "label": "美国通胀",
          "kind": "node",
          "id": "us-inflation"
        },
        {
          "label": "沃什情景",
          "kind": "node",
          "id": "warsh"
        }
      ],
      "source": "兴登堡报告、沃什政策分析、预测"
    },
    {
      "id": "china-bonds",
      "name": "中国利率债",
      "symbol": "10Y CGB",
      "category": "中国",
      "group": "利率",
      "oneLiner": "资产荒与宽货币支撑，低位震荡；风险偏好回升时可能承压。",
      "horizons": {
        "short": {
          "stance": "up",
          "label": "震荡偏强",
          "note": "经济磨底、资产荒和 PBOC 宽松，10Y 收益率低位运行。"
        },
        "mid": {
          "stance": "neutral",
          "label": "低位波动",
          "note": "取决于 PBOC 扩表、财政发力与权益风险偏好。"
        },
        "long": {
          "stance": "neutral",
          "label": "回归名义增长",
          "note": "长期中枢仍取决于名义增长、通胀和金融深化。"
        }
      },
      "drivers": [
        "PBOC 资产负债表",
        "LPR / RRR",
        "信用需求",
        "居民存款",
        "风险偏好"
      ],
      "watch": [
        "10Y 国债收益率",
        "LPR / MLF / RRR",
        "社融与信贷",
        "居民存款",
        "股市成交"
      ],
      "risks": [
        "财政大幅扩张",
        "通胀回升",
        "权益风险偏好恢复",
        "汇率压力"
      ],
      "links": [
        {
          "label": "中国政策",
          "kind": "node",
          "id": "china-policy"
        },
        {
          "label": "中国权益",
          "kind": "asset",
          "id": "china-equity"
        },
        {
          "label": "地产迁移",
          "kind": "node",
          "id": "china-property"
        }
      ],
      "source": "2026 年中策略会、被追赶的经济体"
    },
    {
      "id": "gold",
      "name": "黄金",
      "symbol": "XAU / USD",
      "category": "全球",
      "group": "避险",
      "oneLiner": "短期受实际利率和美元压制，长期是财政主导与货币信用重估的影子货币。",
      "horizons": {
        "short": {
          "stance": "volatile",
          "label": "调整未完成",
          "note": "抛物线式上涨后需要消化，$4,500 区域是材料中的观察带。"
        },
        "mid": {
          "stance": "up",
          "label": "结构性支撑",
          "note": "央行购金、财政赤字、地缘风险和通胀预期构成中期支撑。"
        },
        "long": {
          "stance": "up",
          "label": "再货币化",
          "note": "信用货币体系裂痕和尾部风险，使黄金成为终极避险资产。"
        }
      },
      "drivers": [
        "实际利率",
        "美元",
        "央行购金",
        "财政赤字",
        "地缘风险"
      ],
      "watch": [
        "10Y TIPS 实际收益率",
        "美元指数",
        "央行购金",
        "黄金/白银比",
        "实际利率与金价背离"
      ],
      "risks": [
        "实际利率大幅上行",
        "强美元",
        "央行抛售",
        "风险偏好急剧回升"
      ],
      "links": [
        {
          "label": "实际利率",
          "kind": "node",
          "id": "us-rates"
        },
        {
          "label": "白银",
          "kind": "asset",
          "id": "silver"
        },
        {
          "label": "沃什情景",
          "kind": "node",
          "id": "warsh"
        }
      ],
      "source": "2026 年中策略会、沃什政策分析、达利欧"
    },
    {
      "id": "silver",
      "name": "白银",
      "symbol": "XAG / USD",
      "category": "全球",
      "group": "商品",
      "oneLiner": "黄金的高贝塔版本，同时押注货币信用与再工业化。",
      "horizons": {
        "short": {
          "stance": "volatile",
          "label": "高贝塔调整",
          "note": "跟随黄金，但波动更大；流动性收缩时首当其冲。"
        },
        "mid": {
          "stance": "up",
          "label": "工业 + 货币",
          "note": "如果美国制造业资本开支回升，白银可能跑赢黄金，金银比下行。"
        },
        "long": {
          "stance": "up",
          "label": "再工业化",
          "note": "光伏、电子和电网需求受益于 AI 与电气化，但需要供给端配合。"
        }
      },
      "drivers": [
        "黄金",
        "光伏 / 电子需求",
        "制造业 Capex",
        "美元",
        "金银比"
      ],
      "watch": [
        "金银比",
        "光伏装机与电子订单",
        "美国制造业资本开支",
        "实际利率"
      ],
      "risks": [
        "经济衰退双重打击",
        "强美元",
        "工业需求不及预期",
        "流动性危机"
      ],
      "links": [
        {
          "label": "黄金",
          "kind": "asset",
          "id": "gold"
        },
        {
          "label": "铜",
          "kind": "asset",
          "id": "copper"
        },
        {
          "label": "沃什情景",
          "kind": "node",
          "id": "warsh"
        }
      ],
      "source": "沃什政策分析、2026 年中策略会"
    },
    {
      "id": "copper",
      "name": "铜",
      "symbol": "HG / LME Copper",
      "category": "全球",
      "group": "商品",
      "oneLiner": "AI 数据中心、电网和电气化的核心金属；与地产、传统周期拉锯。",
      "horizons": {
        "short": {
          "stance": "volatile",
          "label": "双周期拉扯",
          "note": "科技需求向上、传统需求向下；强美元和流动性收缩会压制价格。"
        },
        "mid": {
          "stance": "up",
          "label": "供给约束",
          "note": "电网重建、AI 电力和矿端供给约束支撑，波动会很大。"
        },
        "long": {
          "stance": "up",
          "label": "工业金属超级周期",
          "note": "纸币购买力下降、能源转型与 AI 基础设施推动中枢上移。"
        }
      },
      "drivers": [
        "AI 数据中心",
        "电网改造",
        "新能源",
        "地产与传统制造",
        "美元"
      ],
      "watch": [
        "铜库存与现货溢价",
        "中国地产投资",
        "电网与变压器订单",
        "美国制造业 Capex"
      ],
      "risks": [
        "全球衰退",
        "中国地产继续下行",
        "强美元",
        "矿山供给超预期"
      ],
      "links": [
        {
          "label": "AI 资本开支",
          "kind": "node",
          "id": "ai-capex"
        },
        {
          "label": "电力基础设施",
          "kind": "node",
          "id": "power"
        },
        {
          "label": "商品长波",
          "kind": "node",
          "id": "commodities"
        }
      ],
      "source": "2026 年中策略会、沃什政策分析、大宗商品的长波"
    },
    {
      "id": "oil",
      "name": "原油",
      "symbol": "Brent / WTI",
      "category": "全球",
      "group": "商品",
      "oneLiner": "短期看霍尔木兹通行与库存，长期受供给释放和能源转型约束。",
      "horizons": {
        "short": {
          "stance": "volatile",
          "label": "地缘溢价",
          "note": "实际通行、油轮、库存与设施受损比政治表态更重要。"
        },
        "mid": {
          "stance": "neutral",
          "label": "区间震荡",
          "note": "供给约束与需求韧性相互抵消；高油价会反过来压制需求。"
        },
        "long": {
          "stance": "neutral",
          "label": "中枢分歧",
          "note": "能源转型压制长期需求，但投资不足与地缘风险提供底部支撑。"
        }
      },
      "drivers": [
        "霍尔木兹通行",
        "OPEC+ / 美国页岩油",
        "全球库存",
        "美元",
        "能源转型"
      ],
      "watch": [
        "霍尔木兹油轮通行",
        "美国与全球库存",
        "中国原油进口",
        "炼厂利润",
        "航运运价"
      ],
      "risks": [
        "需求衰退",
        "供给超预期",
        "地缘冲突升级",
        "能源转型加速"
      ],
      "links": [
        {
          "label": "农产品",
          "kind": "asset",
          "id": "agri"
        },
        {
          "label": "美国通胀",
          "kind": "node",
          "id": "us-inflation"
        },
        {
          "label": "煤炭替代",
          "kind": "node",
          "id": "coal"
        }
      ],
      "source": "2026 年中策略会、沃什政策分析"
    },
    {
      "id": "usd",
      "name": "美元",
      "symbol": "DXY",
      "category": "美国",
      "group": "汇率",
      "oneLiner": "短期受流动性与利差支撑，长期受财政与信用货币体系约束。",
      "horizons": {
        "short": {
          "stance": "up",
          "label": "阶段性偏强",
          "note": "全球流动性收缩时，美元往往阶段性走强，压制非美资产。"
        },
        "mid": {
          "stance": "volatile",
          "label": "政策博弈",
          "note": "降息、财政赤字与通胀预期决定美元的中期方向。"
        },
        "long": {
          "stance": "down",
          "label": "信用弱化",
          "note": "长期看，美国相对竞争力与美元信用面临下行压力。"
        }
      },
      "drivers": [
        "美联储政策",
        "美国财政",
        "全球避险需求",
        "美元信用",
        "利差"
      ],
      "watch": [
        "DXY",
        "2Y / 10Y UST",
        "美国财政赤字",
        "央行外储与黄金",
        "跨境资金流"
      ],
      "risks": [
        "美国经济超预期",
        "美联储更鹰",
        "全球衰退避险",
        "美元信用修复"
      ],
      "links": [
        {
          "label": "全球流动性",
          "kind": "node",
          "id": "liquidity"
        },
        {
          "label": "人民币",
          "kind": "asset",
          "id": "rmb"
        },
        {
          "label": "黄金",
          "kind": "asset",
          "id": "gold"
        }
      ],
      "source": "预测、2026 年中策略会、沃什政策分析"
    },
    {
      "id": "rmb",
      "name": "人民币",
      "symbol": "USD/CNY",
      "category": "中国",
      "group": "汇率",
      "oneLiner": "中国资产定价的开关：升值可能触发结汇、外资回流与估值重估。",
      "horizons": {
        "short": {
          "stance": "neutral",
          "label": "等待方向",
          "note": "美元阶段性走强会给人民币短期压力。"
        },
        "mid": {
          "stance": "up",
          "label": "升值窗口",
          "note": "贸易顺差、海外滞留美元与低估逻辑，可能在四季度附近触发回流。"
        },
        "long": {
          "stance": "up",
          "label": "低估修复",
          "note": "长期持续创造顺差的经济体，货币长期低估并不稳定。"
        }
      },
      "drivers": [
        "贸易顺差",
        "美元",
        "结汇",
        "外资",
        "PBOC 政策"
      ],
      "watch": [
        "USD/CNY",
        "结汇意愿",
        "外资买中国资产",
        "外汇储备",
        "南向资金"
      ],
      "risks": [
        "强美元",
        "资本外流",
        "出口压力",
        "地缘摩擦"
      ],
      "links": [
        {
          "label": "中国权益",
          "kind": "asset",
          "id": "china-equity"
        },
        {
          "label": "中国政策",
          "kind": "node",
          "id": "china-policy"
        },
        {
          "label": "美元",
          "kind": "asset",
          "id": "usd"
        }
      ],
      "source": "2026 年中策略会"
    },
    {
      "id": "agri",
      "name": "农产品",
      "symbol": "小麦 · 大豆 · DBA",
      "category": "全球",
      "group": "商品",
      "oneLiner": "油价、化肥与天气共同驱动，是被低估的食品通胀变量。",
      "horizons": {
        "short": {
          "stance": "up",
          "label": "天气与化肥",
          "note": "厄尔尼诺、低库存和化肥成本可能推动小麦、大豆上涨。"
        },
        "mid": {
          "stance": "volatile",
          "label": "通胀传导",
          "note": "油价→化肥→农业产出→食品 CPI，是央行最难忽视的链条。"
        },
        "long": {
          "stance": "neutral",
          "label": "气候与人口",
          "note": "长期取决于气候、人口与农业技术，单边趋势不如能源/金属清晰。"
        }
      },
      "drivers": [
        "油价",
        "化肥价格",
        "天气 / 厄尔尼诺",
        "库存",
        "出口限制"
      ],
      "watch": [
        "小麦/大豆价格",
        "化肥价格",
        "全球库存",
        "主产区天气",
        "食品 CPI"
      ],
      "risks": [
        "丰收",
        "需求走弱",
        "油价下跌",
        "出口政策变化"
      ],
      "links": [
        {
          "label": "原油",
          "kind": "asset",
          "id": "oil"
        },
        {
          "label": "美国通胀",
          "kind": "node",
          "id": "us-inflation"
        },
        {
          "label": "商品长波",
          "kind": "node",
          "id": "commodities"
        }
      ],
      "source": "2026 年中策略会、大宗商品的长波"
    },
    {
      "id": "bitcoin",
      "name": "比特币",
      "symbol": "BTC / USD",
      "category": "全球",
      "group": "另类",
      "oneLiner": "被部分政策制定者视为数字黄金，但仍是高波动、监管敏感的尾部资产。",
      "horizons": {
        "short": {
          "stance": "volatile",
          "label": "风险偏好",
          "note": "高贝塔、高波动，流动性收缩时容易被抛售。"
        },
        "mid": {
          "stance": "up",
          "label": "数字黄金叙事",
          "note": "监管明朗化与法币不确定性，可能带来配置需求。"
        },
        "long": {
          "stance": "up",
          "label": "货币竞争",
          "note": "若数字资产被纳入储备或支付体系，长期空间打开，但路径极不确定。"
        }
      },
      "drivers": [
        "法币信用",
        "监管",
        "风险偏好",
        "美元流动性",
        "机构配置"
      ],
      "watch": [
        "监管政策",
        "ETF / 机构资金",
        "美元流动性",
        "波动率"
      ],
      "risks": [
        "监管打击",
        "流动性危机",
        "替代资产竞争",
        "高波动与杠杆清算"
      ],
      "links": [
        {
          "label": "黄金",
          "kind": "asset",
          "id": "gold"
        },
        {
          "label": "沃什情景",
          "kind": "node",
          "id": "warsh"
        },
        {
          "label": "全球流动性",
          "kind": "node",
          "id": "liquidity"
        }
      ],
      "source": "沃什政策分析、2026 年中策略会"
    },
    {
      "id": "cash",
      "name": "现金 / 短债",
      "symbol": "SHY · T-Bills",
      "category": "美国",
      "group": "防御",
      "oneLiner": "短期是期权价值，长期会被通胀侵蚀。",
      "horizons": {
        "short": {
          "stance": "up",
          "label": "收益率有吸引力",
          "note": "高利率环境下，短债提供流动性与正收益。"
        },
        "mid": {
          "stance": "neutral",
          "label": "等待机会",
          "note": "降息后收益率下降，但仍是波动市场中的缓冲。"
        },
        "long": {
          "stance": "down",
          "label": "实际回报受限",
          "note": "长期持有现金容易被通胀和货币扩张侵蚀购买力。"
        }
      },
      "drivers": [
        "政策利率",
        "通胀",
        "流动性",
        "风险偏好"
      ],
      "watch": [
        "2Y UST",
        "T-Bills 收益率",
        "CPI",
        "VIX"
      ],
      "risks": [
        "降息",
        "通胀超预期",
        "再投资风险",
        "持有成本"
      ],
      "links": [
        {
          "label": "美债利率",
          "kind": "asset",
          "id": "us-rates"
        },
        {
          "label": "全球流动性",
          "kind": "node",
          "id": "liquidity"
        }
      ],
      "source": "兴登堡报告、沃什政策分析"
    },
    {
      "id": "em",
      "name": "新兴市场",
      "symbol": "EM / 非美资产",
      "category": "全球",
      "group": "权益",
      "oneLiner": "美元、商品和中国周期共同决定；多极秩序下可能受益于去美元化。",
      "horizons": {
        "short": {
          "stance": "neutral",
          "label": "美元压制",
          "note": "强美元和全球流动性收缩会带来压力。"
        },
        "mid": {
          "stance": "up",
          "label": "商品与资本开支",
          "note": "如果美元走弱、全球 Capex 回升，EM、周期股和小盘股可能受益。"
        },
        "long": {
          "stance": "up",
          "label": "多极秩序",
          "note": "供应链区域化和去美元化可能提升部分新兴市场的相对地位。"
        }
      },
      "drivers": [
        "美元",
        "全球流动性",
        "商品",
        "中国周期",
        "资本开支回报"
      ],
      "watch": [
        "DXY",
        "EM 汇率",
        "CRB",
        "美国 EBITDA/CAPEX",
        "外资流向"
      ],
      "risks": [
        "美元走强",
        "全球衰退",
        "资本外流",
        "地缘冲突"
      ],
      "links": [
        {
          "label": "美元",
          "kind": "asset",
          "id": "usd"
        },
        {
          "label": "商品长波",
          "kind": "node",
          "id": "commodities"
        },
        {
          "label": "中国权益",
          "kind": "asset",
          "id": "china-equity"
        }
      ],
      "source": "大宗商品的长波、2026 年中策略会、达利欧"
    }
  ],
  "chains": [
    {
      "id": "liquidity-chain",
      "title": "流动性 → 利率 → 美元 → 风险资产",
      "summary": "流动性先改变利率和美元，再改变估值；领先关系通常是几个月，而不是第二天。",
      "steps": [
        {
          "id": "liquidity",
          "label": "全球流动性",
          "sub": "央行资产负债表 / 准备金 / SOFR",
          "kind": "node"
        },
        {
          "id": "us-rates",
          "label": "美债利率",
          "sub": "2Y / 10Y / 30Y / 实际利率",
          "kind": "asset"
        },
        {
          "id": "usd",
          "label": "美元",
          "sub": "利差 / 避险 / 信用",
          "kind": "asset"
        },
        {
          "id": "gold",
          "label": "黄金",
          "sub": "实际利率 vs 货币信用",
          "kind": "asset"
        },
        {
          "id": "us-tech",
          "label": "美股 / AI",
          "sub": "久期 / 估值 / 盈利",
          "kind": "asset"
        }
      ]
    },
    {
      "id": "ai-chain",
      "title": "AI 资本开支 → 半导体链 → 电力与铜",
      "summary": "AI 工厂不是只买 GPU：网络、存储、光互联、液冷、电力、铜一起构成瓶颈。",
      "steps": [
        {
          "id": "ai-capex",
          "label": "AI Capex",
          "sub": "云厂商 / 资本开支 / ROI",
          "kind": "node"
        },
        {
          "id": "nvda",
          "label": "英伟达",
          "sub": "GPU / 网络 / Vera / 订单",
          "kind": "node"
        },
        {
          "id": "ai-semi",
          "label": "半导体 / 存储",
          "sub": "HBM / CoWoS / 存储价格",
          "kind": "asset"
        },
        {
          "id": "power",
          "label": "电力 / 液冷",
          "sub": "变压器 / 电网 / 数据中心",
          "kind": "node"
        },
        {
          "id": "copper",
          "label": "铜",
          "sub": "电气化 / 电网 / 供给",
          "kind": "asset"
        }
      ]
    },
    {
      "id": "inflation-chain",
      "title": "油价 → 化肥/农产品 → 通胀 → 利率",
      "summary": "油价不是单独的通胀变量，它会通过化肥、食品、运输和服务业传导到央行决策。",
      "steps": [
        {
          "id": "oil",
          "label": "原油",
          "sub": "霍尔木兹 / 库存 / 供给",
          "kind": "asset"
        },
        {
          "id": "agri",
          "label": "农产品",
          "sub": "小麦 / 大豆 / DBA",
          "kind": "asset"
        },
        {
          "id": "us-inflation",
          "label": "通胀预期",
          "sub": "食品 / 服务业 CPI / 工资",
          "kind": "node"
        },
        {
          "id": "us-rates",
          "label": "长端利率",
          "sub": "美联储 / 期限溢价",
          "kind": "asset"
        }
      ]
    },
    {
      "id": "china-chain",
      "title": "人民币 / 地产 / 存款 → 资金配置 → 中国资产",
      "summary": "人民币是开关，地产是旧渠道，居民存款和海外美元是弹药，债券与权益是新去处。",
      "steps": [
        {
          "id": "rmb",
          "label": "人民币",
          "sub": "顺差 / 结汇 / 套利逆转",
          "kind": "asset"
        },
        {
          "id": "china-property",
          "label": "地产与存款",
          "sub": "财富迁移 / 信用需求",
          "kind": "node"
        },
        {
          "id": "china-policy",
          "label": "PBOC / 财政",
          "sub": "扩表 / 再通胀 / 改革",
          "kind": "node"
        },
        {
          "id": "china-bonds",
          "label": "利率债",
          "sub": "资产荒 / 宽货币",
          "kind": "asset"
        },
        {
          "id": "china-equity",
          "label": "A/H 股",
          "sub": "估值 / 外资 / 重估",
          "kind": "asset"
        }
      ]
    },
    {
      "id": "geopolitics-chain",
      "title": "秩序摩擦 → 资本战争 → 硬资产",
      "summary": "当规则让位于实力，制裁、资产冻结、出口管制和资本管制会把货币信用风险重新定价。",
      "steps": [
        {
          "id": "geopolitics",
          "label": "世界秩序",
          "sub": "多极 / 联盟 / 相对实力",
          "kind": "node"
        },
        {
          "id": "capital-war",
          "label": "资本战争",
          "sub": "制裁 / 冻结 / 出口管制",
          "kind": "node"
        },
        {
          "id": "gold",
          "label": "黄金",
          "sub": "信用对冲 / 央行购金",
          "kind": "asset"
        },
        {
          "id": "silver",
          "label": "白银",
          "sub": "高贝塔 / 工业 + 货币",
          "kind": "asset"
        },
        {
          "id": "commodities",
          "label": "商品",
          "sub": "资源 / 供给 / 安全溢价",
          "kind": "node"
        }
      ]
    }
  ],
  "indicatorGroups": [
    {
      "id": "liquidity",
      "title": "流动性 · 利率",
      "summary": "先看钱的价格和量，再看风险资产愿不愿意为久期付钱。",
      "items": [
        {
          "name": "全球流动性领先指标",
          "read": "领先资产价格约 3–6 个月；转弱不等于当天见顶，但风险收益比会变差。",
          "detailId": "liquidity"
        },
        {
          "name": "美联储资产负债表 / 准备金",
          "read": "看规模、准备金、逆回购和短债购买；表内流动性与市场感知可能背离。",
          "detailId": "liquidity"
        },
        {
          "name": "SOFR / 回购利率 / IOER",
          "read": "货币市场真实资金价格；SOFR 偏高说明抵押品和准备金偏紧。",
          "detailId": "liquidity"
        },
        {
          "name": "2Y / 10Y / 30Y 美债",
          "read": "2Y 反映政策预期，10Y/30Y 反映增长、通胀和期限溢价；长端更影响估值。",
          "detailId": "us-rates"
        },
        {
          "name": "10Y TIPS 实际收益率",
          "read": "黄金、成长股和长久期资产的机会成本；短期通常与黄金反向。",
          "detailId": "gold"
        }
      ]
    },
    {
      "id": "growth",
      "title": "增长 · 信用",
      "summary": "增长看方向与加速度；信用看借款人是否还愿意借、银行是否还愿意贷。",
      "items": [
        {
          "name": "工业增加值 / 工业企业利润",
          "read": "量价和利润率一起看；低基数会放大同比，库存与应收款更能说明终端需求。",
          "detailId": "china-policy"
        },
        {
          "name": "地产销售 / 投资 / 开工",
          "read": "中国旧信用周期的核心；地产弱会压制信用需求，也推动资金转向债券和权益。",
          "detailId": "china-property"
        },
        {
          "name": "私人部门储蓄 / GDP",
          "read": "辜朝明的关键指标；零利率下储蓄仍高，说明私人部门在修复资产负债表。",
          "detailId": "liquidity"
        },
        {
          "name": "经营性贷款 vs 融资性贷款",
          "read": "经营贷对应真实投资和消费；融资贷只买存量资产，推高资产价格但不增加 GDP。",
          "detailId": "china-policy"
        },
        {
          "name": "半导体出货 / 新房开工 / 资本开支计划",
          "read": "美国 3.5 年短周期的重要领先指标；中国周期则更受地产和信用影响。",
          "detailId": "ai-capex"
        }
      ]
    },
    {
      "id": "inflation",
      "title": "通胀 · 就业",
      "summary": "商品通胀看油价/食品，粘性通胀看服务业、工资和住房。",
      "items": [
        {
          "name": "服务业 CPI / 核心 PCE",
          "read": "美国通胀最难处理的部分；与工资、住房、医疗、交通和保险相关。",
          "detailId": "us-inflation"
        },
        {
          "name": "PPI / PPI-CPI 差额",
          "read": "上游价格与企业利润率；PPI 高于 CPI 通常意味着中下游承压。",
          "detailId": "us-inflation"
        },
        {
          "name": "油价 / 化肥 / 农产品",
          "read": "从能源到食品的传导链；油价冲击会让央行更难宽松。",
          "detailId": "oil"
        },
        {
          "name": "长期通胀预期",
          "read": "决定长端利率和黄金；即使短期 CPI 回落，预期上行也会压制债券。",
          "detailId": "us-inflation"
        }
      ]
    },
    {
      "id": "valuation",
      "title": "估值 · 情绪",
      "summary": "估值不是短期择时工具，但在极端位置是长期赔率工具。",
      "items": [
        {
          "name": "静态 / 动态 PE、PEG、P/S",
          "read": "周期股低 PE 可能是盈利在周期高点；成长股高估值要看贴现率和远期现金流。",
          "detailId": "us-tech"
        },
        {
          "name": "CAPE / 市值/GDP / 前十大权重",
          "read": "衡量长期估值与集中度；极端集中会让指数被少数龙头绑架。",
          "detailId": "us-tech"
        },
        {
          "name": "VIX / MOVE / 单一股票波动",
          "read": "指数波动低、个股波动高，说明风险藏在结构里；MOVE 上行往往领先股市波动。",
          "detailId": "liquidity"
        },
        {
          "name": "换手率 / 融资余额 / 期权成交",
          "read": "衡量投机和杠杆；极端换手、期权成交超过现货、负伽马会放大趋势反转。",
          "detailId": "liquidity"
        }
      ]
    },
    {
      "id": "ai",
      "title": "AI · 半导体",
      "summary": "从叙事走向数据：订单、库存、价格、利润率、ROI 五项必须互相验证。",
      "items": [
        {
          "name": "AI Capex / 云厂商 Capex",
          "read": "当前约 1.3 万亿美元级投资，明年可能接近 1.4 万亿美元；要看是否产生 ROI。",
          "detailId": "ai-capex"
        },
        {
          "name": "英伟达数据中心 / 网络收入",
          "read": "数据中心占收入九成；网络收入增速更快，说明瓶颈从 GPU 扩散到整套系统。",
          "detailId": "nvda"
        },
        {
          "name": "半导体 PPI / 韩国出口订单",
          "read": "半导体价格与韩国出口是周期验证；股价远快于价格指标时，估值可能透支。",
          "detailId": "ai-semi"
        },
        {
          "name": "AI Token 价格 / 使用成本",
          "read": "Token 价格太高会抑制使用量；如果 AI 不比人便宜，资本开支可能被重估。",
          "detailId": "ai-capex"
        },
        {
          "name": "电力 / 液冷 / 铜订单",
          "read": "AI 工厂的物理瓶颈；电力设备、变压器、液冷和铜是二阶受益者。",
          "detailId": "power"
        }
      ]
    },
    {
      "id": "commodities",
      "title": "商品 · 实物资产",
      "summary": "商品长波是叙事模型；交易上仍要看价格分位、净头寸、库存和美元。",
      "items": [
        {
          "name": "CRB / 42 个月均线",
          "read": "长波指数用绝对价格水平的对数刻度和 42 个月均线；更适合作长期叙事，不是短线信号。",
          "detailId": "commodities"
        },
        {
          "name": "黄金 / 白银 / 金银比",
          "read": "黄金看实际利率与信用；白银看工业需求与再工业化，金银比反映风险偏好。",
          "detailId": "gold"
        },
        {
          "name": "铜 / 铝 / 原油",
          "read": "铜是 AI 电网 + 传统周期；铝受电网和轻量化支撑；原油看供给、库存与海峡通行。",
          "detailId": "copper"
        },
        {
          "name": "价格分位 + 净投机头寸",
          "read": "2021 年报告用两个维度衡量投机：价格强度和净头寸；当时只有局部商品出现极端头寸。",
          "detailId": "commodities"
        },
        {
          "name": "央行购金 / 美元信用",
          "read": "长期黄金需求的核心；与财政赤字、地缘风险和货币信用重估同向。",
          "detailId": "gold"
        }
      ]
    }
  ],
  "details": {
    "liquidity": {
      "title": "流动性与央行资产负债表",
      "kicker": "传导链 · 流动性",
      "summary": "流动性不是“央行降息”一个按钮，而是准备金、回购、短债、长端利率和风险偏好的组合。",
      "body": [
        "洪灏的框架里，全球流动性领先指标通常领先资产价格约 3–6 个月。流动性见顶不等于资产价格当天见顶，但风险收益比会先变差。",
        "美联储资产负债表、银行准备金、SOFR、逆回购和短债购买是表内流动性；M2、信用扩张、财政发债和金融机构加杠杆是表外流动性。2025 年材料提示：SOFR 高于美联储回购利率、回购储备接近耗尽，说明表内流动性可能比政策利率看起来更紧。",
        "2 年期美债收益率领先政策利率；10 年和 30 年美债收益率由通胀、财政和期限溢价决定，是更硬的估值约束。美债隐含波动率见底逆转，历史上往往领先美股 0–6 个月。"
      ],
      "watch": [
        "全球流动性领先指标",
        "SOFR / 回购利率",
        "准备金与逆回购",
        "2Y / 10Y / 30Y 美债",
        "MOVE / VIX"
      ],
      "risks": [
        "流动性领先指标转弱",
        "财政部发债抽走准备金",
        "对冲基金基差交易去杠杆",
        "美联储被迫重新扩表"
      ],
      "links": [
        {
          "label": "美债利率",
          "kind": "asset",
          "id": "us-rates"
        },
        {
          "label": "美元",
          "kind": "asset",
          "id": "usd"
        },
        {
          "label": "黄金",
          "kind": "asset",
          "id": "gold"
        },
        {
          "label": "AI 资本开支",
          "kind": "node",
          "id": "ai-capex"
        }
      ],
      "source": "2026 年中策略会、兴登堡报告、预测"
    },
    "us-rates": {
      "title": "美债利率与期限溢价",
      "kicker": "传导链 · 利率",
      "summary": "短端看美联储，长端看通胀、财政和全球储蓄；曲线形态比单点利率更有信息。",
      "body": [
        "2 年期美债反映市场对政策利率路径的预期，通常领先或同步美联储动作；10 年期是股票估值和全球资产定价的核心贴现率；30 年期包含更多财政、通胀和期限溢价。",
        "2026 年策略会强调：美国仍有大规模财政融资和发债需求，外国央行不再是长端美债的主力买家；如果美联储买短债、把长端留给市场，曲线可能“短端受控、长端上行”。",
        "沃什情景下，QT 更快、监管放松、通胀容忍度更低，可能带来“熊市陡峭化”：做空长债 TLT、做多短债 SHY 是报告中的战术表达。"
      ],
      "watch": [
        "2Y / 10Y / 30Y 美债",
        "10Y–3M 利差",
        "10Y TIPS 实际收益率",
        "MOVE 指数",
        "美债拍卖与外国持仓"
      ],
      "risks": [
        "通胀反弹",
        "财政赤字扩大",
        "期限溢价抬升",
        "美联储独立性受质疑"
      ],
      "links": [
        {
          "label": "流动性",
          "kind": "node",
          "id": "liquidity"
        },
        {
          "label": "沃什情景",
          "kind": "node",
          "id": "warsh"
        },
        {
          "label": "美国通胀",
          "kind": "node",
          "id": "us-inflation"
        }
      ],
      "source": "兴登堡报告、2026 年中策略会、沃什政策分析"
    },
    "usd": {
      "title": "美元与全球资金循环",
      "kicker": "传导链 · 美元",
      "summary": "美元既是美国货币，也是全球安全资产和融资货币；它的强弱决定非美资产的压力。",
      "body": [
        "美元体系的核心是安全资产供给：美国财政部和美联储提供美债和美元流动性，全球机构用美元做贸易、储备和融资。危机时避险买美元、强美元，又会加重非美国家的美元债务负担，迫使美联储重新注入流动性。",
        "洪灏在《预测》中用 850 天均线和长期下行通道观察美元；在 2026 年策略会中把美元与全球流动性视为反向关系：流动性收缩时，美元往往阶段性整固甚至走强。",
        "美元长期还受财政赤字、债务滚续与信用货币体系约束。沃什报告提到“特里芬难题”的一种解法：用批发型 CBDC 和更高效的美元支付体系提高美元流转速度，但这仍是情景，不是既成事实。"
      ],
      "watch": [
        "DXY",
        "美元实际利率",
        "美国财政赤字",
        "外国央行黄金/美债持仓",
        "跨境资金流动"
      ],
      "risks": [
        "强美元压制非美资产",
        "美元信用削弱",
        "资本管制与制裁",
        "全球去美元化"
      ],
      "links": [
        {
          "label": "人民币",
          "kind": "asset",
          "id": "rmb"
        },
        {
          "label": "黄金",
          "kind": "asset",
          "id": "gold"
        },
        {
          "label": "新兴市场",
          "kind": "asset",
          "id": "em"
        }
      ],
      "source": "预测、2026 年中策略会、沃什政策分析"
    },
    "ai-capex": {
      "title": "AI 资本开支周期",
      "kicker": "传导链 · AI",
      "summary": "AI 是真实资本开支周期，但真实技术不等于合理价格；关键是从“信仰”走向 ROI 验证。",
      "body": [
        "2026 年策略会估算，美国 AI 数据中心、半导体、电力和云基础设施相关投资今年约 1.3 万亿美元，明年可能接近 1.4 万亿美元；这足以延长经济周期，但也会让市场把未来多年提前折现。",
        "风险不是 AI 没有需求，而是需求实现方式发生变化：长上下文需要更多存储，Agentic AI 需要 GPU/CPU 和更复杂计算；但如果 Token 价格太贵、推理成本高、效果不稳定，企业使用量会放缓。",
        "OpenAI 等公司若上市，会提供收入、成本、毛利率和 Capex 的真实数据，AI 叙事会从“无限想象”进入“数据验证”；SpaceX 降低发射成本、太空数据中心等设想，则可能重估地面数据中心的土地、电力、冷却和网络需求。"
      ],
      "watch": [
        "云厂商 Capex",
        "AI Token 价格",
        "GPU/网络/存储订单",
        "供应链资产与库存",
        "ROI / 毛利率"
      ],
      "risks": [
        "ROI 不达标",
        "大客户砍单",
        "技术路径变化",
        "估值透支"
      ],
      "links": [
        {
          "label": "英伟达",
          "kind": "node",
          "id": "nvda"
        },
        {
          "label": "半导体 / 存储",
          "kind": "asset",
          "id": "ai-semi"
        },
        {
          "label": "电力基础设施",
          "kind": "node",
          "id": "power"
        },
        {
          "label": "铜",
          "kind": "asset",
          "id": "copper"
        }
      ],
      "source": "2026 年中策略会、英伟达财报复盘"
    },
    "nvda": {
      "title": "英伟达与 AI 工厂",
      "kicker": "产业链 · 英伟达",
      "summary": "财报极强，但市场已经不再只问“能不能超预期”，而是问“能否继续上修 2027–2028”。",
      "body": [
        "材料中的季度数据：收入约 816 亿美元、同比 +85%，GAAP 净利润约 583 亿美元、同比 +211%；数据中心收入约 752 亿美元、同比 +92%，网络收入约 148 亿美元、同比 +199%。Q2 指引约 910 亿美元，且未假设中国数据中心收入。",
        "英伟达正从 GPU 公司扩展为“AI 工厂系统公司”：GPU、NVLink、交换、光互联、存储、液冷、电力、CPU 和软件生态共同构成壁垒。Vera CPU 被描述为进入约 2000 亿美元市场，本财年销售约 200 亿美元，且未计入 Blackwell+Rubin 到 2027 年底 1 万亿美元预测。",
        "交易上，财报前期权定价了约 6% 的单日波动，过去几次财报经常“业绩好、股价不强”；13F 显示机构仍在增持 AI 硬件与基础设施，但资金开始从软件转向存储、光互联、电力和云基础设施。"
      ],
      "watch": [
        "数据中心收入",
        "网络收入",
        "Q2 指引",
        "供应链资产 / 内存",
        "13F 与期权隐含波动"
      ],
      "risks": [
        "买方预期过高",
        "竞争加剧",
        "中国收入不确定",
        "IV Crush / 拥挤交易"
      ],
      "links": [
        {
          "label": "AI 资本开支",
          "kind": "node",
          "id": "ai-capex"
        },
        {
          "label": "半导体 / 存储",
          "kind": "asset",
          "id": "ai-semi"
        },
        {
          "label": "电力基础设施",
          "kind": "node",
          "id": "power"
        }
      ],
      "source": "英伟达财报复盘"
    },
    "ai-semi": {
      "title": "半导体与存储周期",
      "kicker": "产业链 · 半导体",
      "summary": "AI 需求真实、周期性没有消失；低 PE 可能是盈利处在周期高点的错觉。",
      "body": [
        "AI 数据中心、存储需求、GPU 需求、电力系统升级和云计算资本开支，确实给半导体带来强基本面；韩国半导体出口、订单、价格、盈利和指数之间可以互相验证。",
        "存储是典型强周期：固定资产投入大、价格弹性强、库存和订单变化会很快传导到利润。市场容易在盈利高点给出低 PE，误以为“涨了很多但仍然便宜”。",
        "2026 年策略会提醒半导体 PPI 与纳指背离、AI Token 价格冲顶回落、韩国 KOSPI 强而韩元弱、外资流出和本地杠杆 ETF 追高，都是周期后段的组合信号。"
      ],
      "watch": [
        "韩国出口/订单",
        "存储价格与 HBM",
        "半导体 PPI",
        "纳指与半导体 PPI 背离",
        "KOSPI / KRW"
      ],
      "risks": [
        "价格见顶",
        "库存反转",
        "需求被高估值透支",
        "技术路线变化"
      ],
      "links": [
        {
          "label": "AI 资本开支",
          "kind": "node",
          "id": "ai-capex"
        },
        {
          "label": "英伟达",
          "kind": "node",
          "id": "nvda"
        },
        {
          "label": "美股 / AI",
          "kind": "asset",
          "id": "us-tech"
        }
      ],
      "source": "2026 年中策略会、英伟达财报复盘"
    },
    "power": {
      "title": "电力、液冷与基础设施",
      "kicker": "产业链 · 物理瓶颈",
      "summary": "AI 工厂最终要落到电、冷却、变压器、土地和铜；这是最不容易被替代的瓶颈。",
      "body": [
        "英伟达材料把网络、存储、光互联、液冷、电力和整机系统串成“AI 工厂”：GPU 是发动机，但缺电、缺冷却、缺网络都交不了货。",
        "受益方向包括液冷、变压器、电网设备、数据中心 REITs、发电与储能；沃什情景下放松能源和基础设施监管、支持再工业化，也可能加速美国电网升级。",
        "反过来，如果太空数据中心、芯片能效提升或算法优化改变需求结构，现有地面数据中心的电力、冷却和土地需求可能被重新定价。"
      ],
      "watch": [
        "云厂商 Capex",
        "变压器/电网订单",
        "液冷渗透率",
        "数据中心 REITs",
        "电力价格"
      ],
      "risks": [
        "资本开支放缓",
        "技术路线变化",
        "电价与审批约束",
        "电力设备产能过剩"
      ],
      "links": [
        {
          "label": "AI 资本开支",
          "kind": "node",
          "id": "ai-capex"
        },
        {
          "label": "铜",
          "kind": "asset",
          "id": "copper"
        },
        {
          "label": "商品长波",
          "kind": "node",
          "id": "commodities"
        }
      ],
      "source": "英伟达财报复盘、沃什政策分析、2026 年中策略会"
    },
    "copper": {
      "title": "铜：AI 电网与旧周期",
      "kicker": "商品 · 铜",
      "summary": "铜同时被 AI/电气化拉起，又被地产、传统制造和强美元压制；短期看谁更强，长期看供给约束。",
      "body": [
        "AI 数据中心、电网、电力设备、新能源和算力基础设施都需要铜，科技需求向上；但房地产、传统制造业和全球工业需求放缓又会形成压力。",
        "长期支持来自纸币购买力下降、能源转型、AI 基础设施和矿山供给约束；短期压力来自全球流动性收缩、强美元和经济周期放缓。",
        "沃什情景下，美国再工业化、电网重建和监管放松是铜的利多；但强美元和供给释放可能是利空。报告判断需求端的长期拉动可能压过货币端的短期压制。"
      ],
      "watch": [
        "铜库存/现货溢价",
        "中国地产投资",
        "电网与变压器订单",
        "美国制造业 Capex",
        "美元"
      ],
      "risks": [
        "全球衰退",
        "中国地产继续下行",
        "强美元",
        "矿山供给超预期"
      ],
      "links": [
        {
          "label": "AI 资本开支",
          "kind": "node",
          "id": "ai-capex"
        },
        {
          "label": "电力基础设施",
          "kind": "node",
          "id": "power"
        },
        {
          "label": "商品长波",
          "kind": "node",
          "id": "commodities"
        }
      ],
      "source": "2026 年中策略会、沃什政策分析、大宗商品的长波"
    },
    "oil": {
      "title": "原油、霍尔木兹与通胀链",
      "kicker": "商品 · 原油",
      "summary": "油价的方向不由政治口号决定，而由海峡通行、库存、运输和设施受损决定。",
      "body": [
        "2026 年策略会强调：关键观察指标不是特朗普或其他政治人物每天说什么，而是霍尔木兹海峡是否开放、每天有多少油轮通过、船只是否能把原油运出来。",
        "如果中国原油进口受到约 400 万桶/日级别冲击，会改变国内能源使用结构，增加煤炭发电；中国通胀未必同等抬升，原因在能源结构、政策平抑和需求环境。",
        "油价还会通过石化、化肥和农产品影响食品 CPI。即使油价回落，化肥、农产品链条的滞后影响仍可能持续。"
      ],
      "watch": [
        "霍尔木兹油轮通行",
        "Brent/WTI 与库存",
        "中国原油进口",
        "炼厂利润",
        "化肥/农产品价格"
      ],
      "risks": [
        "需求衰退",
        "供给超预期",
        "地缘冲突升级",
        "能源转型加速"
      ],
      "links": [
        {
          "label": "农产品",
          "kind": "asset",
          "id": "agri"
        },
        {
          "label": "美国通胀",
          "kind": "node",
          "id": "us-inflation"
        },
        {
          "label": "煤炭替代",
          "kind": "node",
          "id": "coal"
        }
      ],
      "source": "2026 年中策略会、沃什政策分析"
    },
    "agri": {
      "title": "农产品与食品通胀",
      "kicker": "商品 · 农产品",
      "summary": "被忽略的通胀变量：天气、化肥和库存可能让小麦、大豆成为下一段食品通胀的来源。",
      "body": [
        "油价影响化肥，化肥影响农业产出，天气影响收成，农产品价格再影响食品 CPI；如果这些环节同时上行，央行会更难放松。",
        "2026 年策略会提到厄尔尼诺可能影响小麦、大豆产量，DBA 可作为农产品篮子观察；欧洲油品库存偏低、美国是重要原油生产和出口国，高油价对美国未必全是坏事。",
        "农产品不是单纯交易主题，它通过食品价格影响通胀预期，进而影响利率和成长股估值。"
      ],
      "watch": [
        "小麦/大豆",
        "化肥价格",
        "全球库存",
        "厄尔尼诺/主产区天气",
        "食品 CPI"
      ],
      "risks": [
        "丰收",
        "需求走弱",
        "油价下跌",
        "出口政策变化"
      ],
      "links": [
        {
          "label": "原油",
          "kind": "asset",
          "id": "oil"
        },
        {
          "label": "美国通胀",
          "kind": "node",
          "id": "us-inflation"
        },
        {
          "label": "商品长波",
          "kind": "node",
          "id": "commodities"
        }
      ],
      "source": "2026 年中策略会、大宗商品的长波"
    },
    "us-inflation": {
      "title": "美国通胀与服务业 CPI",
      "kicker": "宏观 · 通胀",
      "summary": "商品通胀看油价，粘性通胀看服务业；服务业 CPI 决定美联储能否真正转向。",
      "body": [
        "2026 年策略会认为，美国通胀最难处理的部分不是商品，而是服务业 CPI；它与工资、住房、医疗、交通、保险相关，一旦形成粘性，美联储很难降息。",
        "进口价格和上游价格往往领先服务业 CPI 若干个月；如果油价、化肥、农产品和服务业同时抬头，市场对利率和成长股估值的容忍度会下降。",
        "即使短期 CPI 看起来稳定，长期通胀预期、TIPS 盈亏平衡和黄金也能提前反映压力。"
      ],
      "watch": [
        "服务业 CPI",
        "核心 PCE",
        "工资与住房",
        "进口价格/PPI",
        "长期通胀预期"
      ],
      "risks": [
        "油价冲击",
        "工资-价格螺旋",
        "财政刺激",
        "关税与供应链"
      ],
      "links": [
        {
          "label": "美债利率",
          "kind": "asset",
          "id": "us-rates"
        },
        {
          "label": "黄金",
          "kind": "asset",
          "id": "gold"
        },
        {
          "label": "原油",
          "kind": "asset",
          "id": "oil"
        }
      ],
      "source": "2026 年中策略会、秋天的反击"
    },
    "china-property": {
      "title": "中国地产与居民资产迁移",
      "kicker": "中国 · 资产配置",
      "summary": "地产不再是新增流动性的主要吸收器；居民财富从房产向金融资产迁移，是长期重估的慢变量。",
      "body": [
        "报告提到中国家庭财富中约 60%–70% 集中在房地产；房地产吸引力下降后，居民资产配置会发生变化。过去央行扩表主要通过地产传导，2022 年后这个渠道明显弱化。",
        "现在 PBOC 扩表释放的钱更多进入债券、股票、科技和其他金融资产；10 年期国债收益率下行说明资金进入债券，部分资金也会寻找权益机会。",
        "居民存款规模巨大（宽口径约 100–200 万亿元），而权益市场总市值约百余万亿元量级；只要很小一部分存款或海外滞留美元重新配置，边际影响就可能很大。"
      ],
      "watch": [
        "地产销售/投资",
        "居民存款",
        "10Y 国债收益率",
        "权益成交",
        "南向/外资"
      ],
      "risks": [
        "地产继续拖累",
        "居民风险偏好低迷",
        "人民币走弱",
        "地方财政压力"
      ],
      "links": [
        {
          "label": "中国政策",
          "kind": "node",
          "id": "china-policy"
        },
        {
          "label": "中国利率债",
          "kind": "asset",
          "id": "china-bonds"
        },
        {
          "label": "中国权益",
          "kind": "asset",
          "id": "china-equity"
        }
      ],
      "source": "2026 年中策略会"
    },
    "china-policy": {
      "title": "中国：PBOC、财政与再通胀",
      "kicker": "中国 · 政策",
      "summary": "中国央行更决定中国经济，美联储更决定全球资产价格；政策重心从地产信用转向债券、权益和科技。",
      "body": [
        "2025 年 9 月报告指出，中国政策从容忍价格下行转向推动再通胀，“反内卷”在一些行业初步见效；8 月工业企业利润同比大幅上升，但很大程度受低基数影响。",
        "上游原材料量价齐升、新能源车和光伏价升量缩；库存仍高、应收账款周期仍长，说明终端需求尚弱，消费振兴仍是长期任务。",
        "中长期看，经济要从投资/出口转向内需和消费；政策包括生育补贴、基础教育、医改、居民资产迁移、人民币汇率和资本市场改革。结构性改革需要十年以上，短期仍要财政吸收私人部门过剩储蓄。"
      ],
      "watch": [
        "工业利润与库存",
        "PPI/CPI",
        "PBOC 资产负债表",
        "财政支出",
        "人民币与资本账户"
      ],
      "risks": [
        "地产拖累",
        "消费不足",
        "汇率压力",
        "外部关税/制裁"
      ],
      "links": [
        {
          "label": "中国权益",
          "kind": "asset",
          "id": "china-equity"
        },
        {
          "label": "人民币",
          "kind": "asset",
          "id": "rmb"
        },
        {
          "label": "中国利率债",
          "kind": "asset",
          "id": "china-bonds"
        }
      ],
      "source": "2026 年中策略会、秋天的反击、被追赶的经济体"
    },
    "china-bonds": {
      "title": "中国利率债与资产荒",
      "kicker": "中国 · 利率",
      "summary": "经济磨底、资产荒和宽货币支撑债券；但权益风险偏好恢复时，资金可能从债券转向股票。",
      "body": [
        "PBOC 扩表释放的流动性更多进入债券和金融资产，10 年期国债收益率持续下行；短期公开市场操作可能回收部分流动性，但长期仍可能扩张。",
        "中国利率债也是居民和企业避险、资产荒的载体；如果人民币升值、权益重估或财政扩张，债券可能面临资金分流。",
        "长期收益率中枢终将回归名义增长、通胀和金融深化；不要简单把低利率当成永久状态。"
      ],
      "watch": [
        "10Y CGB 收益率",
        "LPR / RRR",
        "社融/信贷",
        "居民存款",
        "股市成交与风险偏好"
      ],
      "risks": [
        "财政大幅扩张",
        "通胀回升",
        "权益风险偏好恢复",
        "汇率压力"
      ],
      "links": [
        {
          "label": "中国政策",
          "kind": "node",
          "id": "china-policy"
        },
        {
          "label": "中国权益",
          "kind": "asset",
          "id": "china-equity"
        },
        {
          "label": "地产迁移",
          "kind": "node",
          "id": "china-property"
        }
      ],
      "source": "2026 年中策略会、被追赶的经济体"
    },
    "gold": {
      "title": "黄金：实际利率与信用货币",
      "kicker": "商品 · 黄金",
      "summary": "短期看实际利率和美元，长期看财政赤字、央行购金和信用货币体系；这两个时间尺度经常打架。",
      "body": [
        "黄金对实际利率高度敏感：如果 10 年期 TIPS 实际收益率突破 2.5% 甚至 3%，持有无息资产的机会成本上升，可能导致机构抛售黄金 ETF；强美元也会压制金价。",
        "长期逻辑不是实际利率一条线：沃什报告认为，沃什可能承认黄金的货币属性，把它当作央行信誉和政策校准的信号；财政主导、地缘政治和央行购金让黄金具有“影子货币”地位。",
        "2026 年策略会认为黄金长期仍偏多，但短期调整未完成；抛物线式上涨之后往往需要消化，$4,500 附近是材料中的观察区域。"
      ],
      "watch": [
        "10Y TIPS 实际收益率",
        "DXY",
        "央行购金",
        "实际利率与金价背离",
        "金银比"
      ],
      "risks": [
        "实际利率大幅上行",
        "强美元",
        "央行抛售",
        "风险偏好急剧回升"
      ],
      "links": [
        {
          "label": "美债利率",
          "kind": "asset",
          "id": "us-rates"
        },
        {
          "label": "白银",
          "kind": "asset",
          "id": "silver"
        },
        {
          "label": "沃什情景",
          "kind": "node",
          "id": "warsh"
        }
      ],
      "source": "2026 年中策略会、沃什政策分析、达利欧"
    },
    "silver": {
      "title": "白银：黄金的高贝塔，工业的放大器",
      "kicker": "商品 · 白银",
      "summary": "既有货币属性也有工业属性；制造业资本开支复苏时可能跑赢黄金，衰退时会被双重打击。",
      "body": [
        "沃什报告认为，白银的货币属性会随黄金波动，受强美元和高利率压制；工业属性则受益于再工业化、AI 数据中心、电网、光伏和电子触点。",
        "如果美国制造业资本开支复苏，白银表现可能优于黄金，金银比下行；如果紧缩导致衰退，白银会同时承受货币和工业需求的双重打击。",
        "2026 年策略会把它视为高贝塔品种：上涨时弹性大，下跌时回撤也更深，需要结合流动性和实际利率看。"
      ],
      "watch": [
        "金银比",
        "光伏/电子需求",
        "美国制造业 Capex",
        "实际利率",
        "美元"
      ],
      "risks": [
        "经济衰退",
        "强美元",
        "工业需求不及预期",
        "流动性危机"
      ],
      "links": [
        {
          "label": "黄金",
          "kind": "asset",
          "id": "gold"
        },
        {
          "label": "铜",
          "kind": "asset",
          "id": "copper"
        },
        {
          "label": "沃什情景",
          "kind": "node",
          "id": "warsh"
        }
      ],
      "source": "沃什政策分析、2026 年中策略会"
    },
    "rmb": {
      "title": "人民币：中国资产定价的开关",
      "kicker": "中国 · 汇率",
      "summary": "人民币不只是汇率变量，它改变外资、企业结汇、居民配置和港股南向资金的行为。",
      "body": [
        "报告估算，中国每月出口结余约千亿美元级、一年约万亿美元级；外汇储备没有相应大幅增加，意味着不少美元收益滞留在海外，可能达数万亿美元量级。",
        "过去人民币弱、美元强、美股强，资金愿意留在海外；如果人民币快速升值，套利交易会被迫逆转，海外美元资产面临汇兑损失和机会成本，部分资金可能回流中国资产。",
        "这形成一条链：人民币升值 → 外资买中国资产/企业结汇/居民配置变化 → 中国资产估值重估；同时对海外高估值科技交易形成压力。四季度可能是重要观察窗口。"
      ],
      "watch": [
        "USD/CNY",
        "结汇意愿",
        "外资流向",
        "外汇储备",
        "南向净买入"
      ],
      "risks": [
        "强美元",
        "资本外流",
        "出口压力",
        "地缘摩擦"
      ],
      "links": [
        {
          "label": "中国权益",
          "kind": "asset",
          "id": "china-equity"
        },
        {
          "label": "中国政策",
          "kind": "node",
          "id": "china-policy"
        },
        {
          "label": "美元",
          "kind": "asset",
          "id": "usd"
        }
      ],
      "source": "2026 年中策略会"
    },
    "warsh": {
      "title": "沃什情景：更强硬的货币与更松的监管",
      "kicker": "政策 · 情景推演",
      "summary": "沃什主义是“反 QE、快 QT、松监管、供给侧”的组合；市场含义是更少的 Fed Put，波动率更值钱。",
      "body": [
        "沃什被视为改革派/鹰派：批评量化宽松奖励资产持有者、扭曲价格发现、鼓励回购而非生产性投资；可能更快 QT、缩减前瞻指引，更关注 M2、金融稳定和商品价格。",
        "监管方面，可能调整补充杠杆率（SLR），对大型银行持有的国债和准备金给予杠杆率豁免；放松《多德-弗兰克法案》和巴塞尔 III，简化中小银行监管。",
        "商品分化：黄金短期受实际利率/强美元压制，长期受信用风险和央行购金支撑；白银看工业需求；铜铝受益于再工业化和电网；原油偏震荡/偏空；美债可能是熊市陡峭化（做空 TLT、做多 SHY）；比特币被视为“数字黄金”。"
      ],
      "watch": [
        "实际利率",
        "美元",
        "银行准备金",
        "信用利差",
        "波动率",
        "监管政策"
      ],
      "risks": [
        "通胀反弹",
        "债市流动性危机",
        "僵尸企业出清",
        "政治干预美联储"
      ],
      "links": [
        {
          "label": "美债利率",
          "kind": "asset",
          "id": "us-rates"
        },
        {
          "label": "黄金",
          "kind": "asset",
          "id": "gold"
        },
        {
          "label": "全球流动性",
          "kind": "node",
          "id": "liquidity"
        }
      ],
      "source": "沃什政策对商品影响分析、2026 年中策略会"
    },
    "geopolitics": {
      "title": "世界秩序与冲突的五种形态",
      "kicker": "世界 · 地缘",
      "summary": "达利欧把当前放在大周期第六阶段：没有规则、强权即公理、大国冲突；冲突分贸易、技术、资本、地缘和军事五类。",
      "body": [
        "三大周期叠加：货币与信贷周期、内部秩序/无序周期、外部秩序/无序周期。1945 年后的 80 年秩序正在结束，新秩序还没有稳定形状。",
        "国家之间通常先在贸易/经济、技术、资本、地缘政治层面摩擦，约十年后才可能进入热战；战争胜负又取决于相对实力、联盟、承受痛苦的能力和财政资源。",
        "相对实力上升时更愿意等待，相对实力下降时可能提前冲突；长期关系在双赢、零和双输之间周期摆动。"
      ],
      "watch": [
        "关税/出口管制",
        "资本管制/制裁",
        "联盟变化",
        "军费与财政",
        "黄金/央行储备"
      ],
      "risks": [
        "热战升级",
        "资产冻结",
        "供应链断裂",
        "全球通胀"
      ],
      "links": [
        {
          "label": "资本战争",
          "kind": "node",
          "id": "capital-war"
        },
        {
          "label": "黄金",
          "kind": "asset",
          "id": "gold"
        },
        {
          "label": "白银",
          "kind": "asset",
          "id": "silver"
        }
      ],
      "source": "达利欧最新万字长文：世界秩序已经崩溃"
    },
    "capital-war": {
      "title": "资本战争工具箱",
      "kicker": "世界 · 资本战争",
      "summary": "规则让位于实力时，资产冻结、资本市场切断、禁运、出口管制和债务拒付会把信用风险变成硬资产溢价。",
      "body": [
        "常见手段包括：资产冻结/扣押、单方面拒付债务或没收资产、切断资本市场通道、禁运/封锁、关税、出口管制、资本管制、强制国内投资、市场关闭。",
        "战时经济还会出现配给、物价/工资/利润管制、资源统制、高税收和债务货币化；非盟国之间可能不接受货币和信贷，黄金、白银或物物交换成为硬通货。",
        "达利欧对投资者的极端表述是：卖出所有债务、买入黄金；战争期间股市由战场预期驱动，战后新秩序会重新分配财富和权力。"
      ],
      "watch": [
        "制裁与资产冻结",
        "资本管制",
        "出口管制",
        "黄金/白银",
        "股市休市风险"
      ],
      "risks": [
        "资产被冻结",
        "市场关闭",
        "货币信用崩塌",
        "全球供应链断裂"
      ],
      "links": [
        {
          "label": "世界秩序",
          "kind": "node",
          "id": "geopolitics"
        },
        {
          "label": "黄金",
          "kind": "asset",
          "id": "gold"
        },
        {
          "label": "商品长波",
          "kind": "node",
          "id": "commodities"
        }
      ],
      "source": "达利欧最新万字长文：世界秩序已经崩溃"
    },
    "commodities": {
      "title": "商品长波：来自三个世纪的证据",
      "kicker": "商品 · 长波",
      "summary": "四次长波对应工业革命和繁荣周期；长波是叙事模型，不是短期择时工具。",
      "body": [
        "报告用三百年商品价格、重建的 CRB 权重和绝对价格水平的对数长波指数、42 个月移动均线，识别出自 18 世纪末以来的四次长波。",
        "长波波长从数十年到一个多世纪不等，受人口增长、生活水平提升和总需求推动；2021 年作者认为已经处在第四次长波中，而不是新的超级周期起点。",
        "投机衡量用“价格相对历史分位 + 净投机头寸”；资本开支回报用美国企业 EBITDA/CAPEX，和 CRB、周期股、新兴市场、小盘股相对表现相关。"
      ],
      "watch": [
        "CRB / 42 个月均线",
        "价格分位 + 净头寸",
        "EBITDA/CAPEX",
        "铜/油/农产品",
        "美元"
      ],
      "risks": [
        "短周期见顶",
        "中国需求放缓",
        "强美元",
        "投机回撤"
      ],
      "links": [
        {
          "label": "铜",
          "kind": "asset",
          "id": "copper"
        },
        {
          "label": "原油",
          "kind": "asset",
          "id": "oil"
        },
        {
          "label": "农产品",
          "kind": "asset",
          "id": "agri"
        }
      ],
      "source": "大宗商品的长波：来自三个世纪的证据"
    },
    "coal": {
      "title": "煤炭与能源替代",
      "kicker": "中国 · 能源",
      "summary": "原油供应冲击会改变中国能源使用结构；煤电是现实替代，也是中国通胀相对温和的原因之一。",
      "body": [
        "2026 年策略会提到，中国原油进口若受到约 400 万桶/日级别冲击，会增加煤炭发电的使用；这也是煤炭表现较强的背景之一。",
        "中国通胀没有同等程度抬升，部分原因在能源结构、政策平抑和需求环境不同；外部讲通胀，中国内部未必同步。",
        "煤炭是能源安全与替代逻辑，但仍受碳约束、需求和政策影响，不是单纯的通胀交易。"
      ],
      "watch": [
        "中国原油进口",
        "煤电发电量",
        "动力煤库存",
        "电价与政策",
        "新能源装机"
      ],
      "risks": [
        "新能源替代",
        "需求走弱",
        "碳约束",
        "供给恢复"
      ],
      "links": [
        {
          "label": "原油",
          "kind": "asset",
          "id": "oil"
        },
        {
          "label": "中国政策",
          "kind": "node",
          "id": "china-policy"
        }
      ],
      "source": "2026 年中策略会"
    }
  },
  "observations": {
    "updatedAt": "2026-12-28T13:21:03+08:00",
    "items": [
      {
        "id": "cn_pmi",
        "name": "中国制造业 PMI",
        "region": "中国",
        "value": 49.4,
        "unit": "点",
        "period": "2026-11",
        "previous": 49.3,
        "previousPeriod": "2026-10",
        "change": 0.1,
        "changeUnit": "点",
        "status": "收缩区间 · 边际改善",
        "tone": "watch",
        "summary": "2026-11 制造业 PMI 49.4，收缩区间，较前值 49.3 回升 0.1 点。",
        "link": "china-policy",
        "source": "东方财富 · 国家统计局",
        "sourceUrl": "https://data.eastmoney.com/cjsj/pmi.html",
        "fetchedAt": "2026-12-28T11:58:40+08:00"
      },
      {
        "id": "cn_cpi",
        "name": "中国 CPI",
        "region": "中国",
        "value": 0.6,
        "unit": "%",
        "period": "2026-11",
        "previous": 0.7,
        "previousPeriod": "2026-10",
        "change": -0.1,
        "changeUnit": "个百分点",
        "mom": -0.2,
        "momUnit": "%",
        "status": "低通胀 · 回落",
        "tone": "watch",
        "summary": "2026-11 CPI 同比 0.6%，前值 0.7%，环比 -0.2%；PPI 同比 5.3%，CPI−PPI 为 -4.7 个百分点。",
        "link": "china-policy",
        "source": "东方财富 · 国家统计局",
        "sourceUrl": "https://data.eastmoney.com/cjsj/cpi.html",
        "fetchedAt": "2026-12-28T13:18:02+08:00"
      },
      {
        "id": "cn_cpi_ppi",
        "name": "中国 CPI−PPI 利差",
        "region": "中国",
        "value": -4.7,
        "unit": "个百分点",
        "period": "2026-11",
        "previous": -5.0,
        "previousPeriod": "2026-10",
        "change": 0.3,
        "changeUnit": "个百分点",
        "status": "下游价格弱于上游",
        "tone": "watch",
        "summary": "2026-11 CPI 0.6% − PPI 5.3% = -4.7 个百分点；前值 -5。",
        "link": "china-policy",
        "source": "东方财富 · 国家统计局",
        "sourceUrl": "https://data.eastmoney.com/cjsj/ppi.html",
        "fetchedAt": "2026-12-28T13:18:02+08:00"
      },
      {
        "id": "cn_m1_m2",
        "name": "中国 M1−M2 剪刀差",
        "region": "中国",
        "value": -2.9,
        "unit": "个百分点",
        "period": "2026-11",
        "previous": -2.7,
        "previousPeriod": "2026-10",
        "change": -0.2,
        "changeUnit": "个百分点",
        "status": "M1 弱于 M2",
        "tone": "watch",
        "summary": "2026-11 M1 同比 4.2%，M2 同比 7.1%，M1−M2 为 -2.9 个百分点；前值 -2.7。",
        "link": "china-equity",
        "source": "东方财富 · 中国人民银行",
        "sourceUrl": "https://data.eastmoney.com/cjsj/hbgyl.html",
        "fetchedAt": "2026-12-28T13:18:02+08:00"
      },
      {
        "id": "us_cpi",
        "name": "美国 CPI",
        "region": "美国",
        "value": 3.73,
        "unit": "%",
        "period": "2026-11",
        "previous": 3.72,
        "previousPeriod": "2026-09",
        "change": 0.02,
        "changeUnit": "个百分点",
        "status": "高位 · 持平",
        "tone": "caution",
        "summary": "2026-11 CPI 同比 3.73%，上一个可比月 2026-09 为 3.72%；PPI 同比 5.74%，CPI−PPI 为 -2.01 个百分点。",
        "link": "us-inflation",
        "source": "FRED · U.S. BLS CPI-U / PPI Final Demand",
        "sourceUrl": "https://fred.stlouisfed.org/series/CPIAUCSL",
        "fetchedAt": "2026-12-28T13:20:59+08:00"
      },
      {
        "id": "us_avg_rate",
        "name": "美国未偿债务平均利率",
        "region": "美国",
        "value": 3.627,
        "unit": "%",
        "period": "2026-11",
        "previous": 3.58,
        "previousPeriod": "2026-10",
        "change": 0.05,
        "changeUnit": "个百分点",
        "status": "融资成本上升",
        "tone": "caution",
        "summary": "2026-11 美国未偿有息债务平均利率 3.627%，前值 3.58%；低息旧债逐步到期后融资成本继续抬升。",
        "link": "us-rates",
        "source": "U.S. Treasury Fiscal Data",
        "sourceUrl": "https://fiscaldata.treasury.gov/interest-expense-avg-interest-rates/",
        "fetchedAt": "2026-12-28T13:18:04+08:00"
      },
      {
        "id": "us_net_liquidity",
        "name": "美联储净流动性",
        "region": "美国",
        "value": 5.89,
        "unit": "万亿美元",
        "period": "2026-12-16",
        "previous": 5.88,
        "previousPeriod": "2026-12-09",
        "change": 0.01,
        "changeUnit": "万亿美元",
        "status": "基本持平",
        "tone": "watch",
        "summary": "净流动性 5.89 万亿美元（总资产 6.75 − TGA 0.85 − ON RRP 0.01），准备金 2.92 万亿美元；较一周前 +0.01 万亿美元。",
        "link": "liquidity",
        "source": "FRED · Federal Reserve H.4.1 / U.S. Treasury",
        "sourceUrl": "https://fred.stlouisfed.org/series/WALCL",
        "fetchedAt": "2026-12-28T13:21:01+08:00"
      },
      {
        "id": "us_sofr_effr",
        "name": "SOFR−EFFR 利差",
        "region": "美国",
        "value": 5.0,
        "unit": "bp",
        "period": "2026-12-23",
        "previous": 3.0,
        "previousPeriod": "2026-12-22",
        "change": 2.0,
        "changeUnit": "bp",
        "status": "平稳",
        "tone": "watch",
        "summary": "2026-12-23 SOFR 4.19% − EFFR 4.14% = 5bp；前一日 3.0bp。",
        "link": "liquidity",
        "source": "Federal Reserve Bank of New York",
        "sourceUrl": "https://www.newyorkfed.org/markets/desk-operations/repo",
        "fetchedAt": "2026-12-28T13:18:05+08:00"
      },
      {
        "id": "us_fsi",
        "name": "OFR 金融压力指数",
        "region": "美国",
        "value": -2.25,
        "unit": "",
        "period": "2026-12-23",
        "previous": -2.15,
        "previousPeriod": "2026-12-22",
        "change": -0.11,
        "changeUnit": "",
        "status": "低压力",
        "tone": "up",
        "summary": "OFR FSI -2.25（前值 -2.15）；分项 Funding -0.15、Volatility -0.66、Credit -0.78。",
        "link": "liquidity",
        "source": "OFR · U.S. Treasury",
        "sourceUrl": "https://www.financialresearch.gov/financial-stress-index/",
        "fetchedAt": "2026-12-28T13:18:07+08:00"
      },
      {
        "id": "us_10y2y",
        "name": "美债 10Y−2Y 利差",
        "region": "美国",
        "value": 0.17,
        "unit": "个百分点",
        "period": "2026-12-22",
        "previous": 0.16,
        "previousPeriod": "2026-12-21",
        "change": 0.01,
        "changeUnit": "个百分点",
        "status": "正斜率",
        "tone": "watch",
        "summary": "10Y 5.02% − 2Y 4.85% = +0.17 个百分点；前值 +0.16。",
        "link": "us-rates",
        "source": "FRED · U.S. Treasury",
        "sourceUrl": "https://fred.stlouisfed.org/series/T10Y2Y",
        "fetchedAt": "2026-12-28T13:21:03+08:00"
      },
      {
        "id": "us_10y_real",
        "name": "美国 10Y 实际利率",
        "region": "美国",
        "value": 2.86,
        "unit": "%",
        "period": "2026-12-22",
        "previous": 2.87,
        "previousPeriod": "2026-12-21",
        "change": -0.01,
        "changeUnit": "个百分点",
        "status": "实际利率高位",
        "tone": "caution",
        "summary": "10Y TIPS 实际收益率 2.86%；10Y 盈亏平衡通胀 2.16%（前值 2.15%）。",
        "link": "gold",
        "source": "FRED · U.S. Treasury",
        "sourceUrl": "https://fred.stlouisfed.org/series/DFII10",
        "fetchedAt": "2026-12-28T13:21:03+08:00"
      },
      {
        "id": "fao_fpi",
        "name": "FAO 食品价格指数",
        "region": "全球",
        "value": 132.0,
        "unit": "",
        "period": "2026-11",
        "previous": 133.7,
        "previousPeriod": "2026-10",
        "change": -1.7,
        "changeUnit": "点",
        "yoy": 5.43,
        "status": "高位 · 同比 +5.4%",
        "tone": "caution",
        "summary": "2026-11 食品价格指数 132，前值 133.7，同比 +5.43%；谷物 113.6、油脂 198.3、糖 109.5。",
        "link": "agri",
        "source": "FAO · Food Price Index",
        "sourceUrl": "https://www.fao.org/worldfoodsituation/foodpricesindex/en",
        "fetchedAt": "2026-12-28T13:18:08+08:00"
      }
    ]
  }
};
