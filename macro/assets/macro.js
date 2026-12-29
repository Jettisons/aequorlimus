(function () {
  "use strict";

  var DATA = window.MACRO_ATLAS;
  if (!DATA) {
    document.body.innerHTML = '<p class="status">图谱数据没有加载成功。请先运行 python3 macro/build_atlas.py。</p>';
    return;
  }

  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var $$ = function (selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); };
  var state = {
    horizon: "short",
    filter: "全部",
    region: "china",
    liquidityLead: 6,
    liquidityView: null,
    liquidityByMonth: {},
    liquidityResizeFrame: 0
  };
  var lastFocus = null;
  var SVG_NS = "http://www.w3.org/2000/svg";
  var assetIds = new Set(DATA.assets.map(function (asset) { return asset.id; }));
  var stance = {
    up: { arrow: "↑", text: "偏多" },
    down: { arrow: "↓", text: "偏空" },
    neutral: { arrow: "→", text: "震荡" },
    volatile: { arrow: "≈", text: "高波动" }
  };
  var horizonLabels = { short: "短", mid: "中", long: "长" };
  var horizonOrder = ["short", "mid", "long"];

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        if (attrs[key] !== null && attrs[key] !== undefined) node.setAttribute(key, String(attrs[key]));
      });
    }
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function parseMonth(value) {
    var parts = String(value).split("-");
    return Number(parts[0]) * 12 + Number(parts[1]) - 1;
  }

  function formatMonth(index) {
    var year = Math.floor(index / 12);
    var month = index % 12 + 1;
    return year + "-" + (month < 10 ? "0" : "") + month;
  }

  function signedNumber(value, digits) {
    if (value === null || value === undefined || !isFinite(Number(value))) return "—";
    var number = Number(value);
    var precision = digits === undefined ? 2 : digits;
    var text = Math.abs(number).toFixed(precision);
    return (number > 0 ? "+" : number < 0 ? "−" : "") + text;
  }

  function resolveKind(id) {
    if (assetIds.has(id)) return "asset";
    if (DATA.details && DATA.details[id]) return "node";
    return null;
  }

  function appendList(parent, title, items) {
    if (!items || !items.length) return;
    var section = el("section", "drawer-section");
    section.appendChild(el("h3", "", title));
    var list = el("ul", "detail-list");
    items.forEach(function (item) { list.appendChild(el("li", "", item)); });
    section.appendChild(list);
    parent.appendChild(section);
  }

  function appendLinks(parent, links) {
    if (!links || !links.length) return;
    var section = el("section", "drawer-section");
    section.appendChild(el("h3", "", "相关节点"));
    var row = el("div", "drawer-links");
    links.forEach(function (link) {
      var button = el("button", "drawer-link", link.label + " ↗");
      button.type = "button";
      button.dataset.detailKind = link.kind;
      button.dataset.detailId = link.id;
      row.appendChild(button);
    });
    section.appendChild(row);
    parent.appendChild(section);
  }

  function renderHorizons() {
    var container = $("#horizon-options");
    container.replaceChildren();
    DATA.horizons.forEach(function (horizon, index) {
      var label = el("label");
      var input = el("input");
      input.type = "radio";
      input.name = "horizon";
      input.value = horizon.id;
      input.checked = index === 0;
      var span = el("span");
      span.appendChild(el("b", "", horizon.label));
      span.appendChild(el("small", "", horizon.range));
      label.appendChild(input);
      label.appendChild(span);
      container.appendChild(label);
    });
  }

  function formatNumber(value) {
    if (value === null || value === undefined || value === "") return "—";
    var number = Number(value);
    if (!isFinite(number)) return String(value);
    return number.toLocaleString("zh-CN", { maximumFractionDigits: 2 });
  }

  function renderObservations() {
    var grid = $("#observation-grid");
    var meta = $("#latest-meta");
    if (!grid) return;
    grid.replaceChildren();
    var observations = DATA.observations || { items: [] };
    var items = observations.items || [];
    if (!items.length) {
      meta.textContent = "尚未接入最新观察值";
      grid.appendChild(el("p", "obs-empty", "运行 python3 macro/refresh_observations.py 后，这里会出现最新 PMI / CPI 数据。"));
      return;
    }
    meta.textContent = "数据更新于 " + String(observations.updatedAt || "—").replace("T", " ").slice(0, 16);
    items.forEach(function (item) {
      var button = el("button", "obs-card");
      button.type = "button";
      button.dataset.tone = item.tone || "watch";
      var kind = resolveKind(item.link) || "node";
      button.dataset.detailKind = kind;
      button.dataset.detailId = item.link;
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-label", "查看" + item.name + "和对应传导链");

      var top = el("div", "obs-top");
      top.appendChild(el("span", "obs-region", item.region || "全球"));
      top.appendChild(el("span", "obs-period", item.period || "—"));
      button.appendChild(top);
      button.appendChild(el("p", "obs-name", item.name));

      var valueRow = el("div", "obs-value-row");
      valueRow.appendChild(el("span", "obs-value", formatNumber(item.value)));
      if (item.unit) valueRow.appendChild(el("span", "obs-unit", item.unit));
      button.appendChild(valueRow);
      if (item.status) button.appendChild(el("span", "obs-status", item.status));
      if (item.summary) button.appendChild(el("p", "obs-summary", item.summary));

      var comparison = [];
      if (item.previous !== null && item.previous !== undefined) {
        comparison.push("前值 " + formatNumber(item.previous) + (item.unit || "") + (item.previousPeriod ? "（" + item.previousPeriod + "）" : ""));
      }
      if (item.change !== null && item.change !== undefined) {
        comparison.push("变化 " + formatNumber(item.change) + (item.changeUnit || ""));
      }
      if (item.mom !== null && item.mom !== undefined) {
        comparison.push("环比 " + formatNumber(item.mom) + (item.momUnit || "%"));
      }
      if (comparison.length) button.appendChild(el("p", "obs-prev", comparison.join(" · ")));
      if (item.source) button.appendChild(el("p", "obs-source", "来源：" + item.source));
      grid.appendChild(button);
    });
  }

  function renderLiquidityStats(liq) {
    var container = $("#liquidity-stats");
    if (!container) return;
    container.replaceChildren();
    var summary = liq.summary || {};
    var unit = liq.unit || "σ";
    var change = summary.threeMonthChange;
    var changeTone = change === null || change === undefined
      ? "watch"
      : change <= -0.02 ? "caution" : change >= 0.02 ? "up" : "watch";
    var items = [
      {
        label: "最新读数",
        value: signedNumber(summary.latest) + unit,
        note: (summary.latestDate || liq.end || "—") + " · " + (summary.status || "—"),
        tone: summary.tone || "watch"
      },
      {
        label: "近 3 个月",
        value: signedNumber(change) + unit,
        note: change === null || change === undefined ? "暂无变化" : change < 0 ? "方向向下" : change > 0 ? "方向向上" : "基本持平",
        tone: changeTone
      },
      {
        label: "近 5 年低点",
        value: signedNumber(summary.cycleLow) + unit,
        note: summary.cycleLowDate || "—",
        tone: "watch"
      },
      {
        label: "领先窗口",
        value: "3–6 个月",
        note: "相对风险资产",
        tone: "watch"
      }
    ];
    items.forEach(function (item) {
      var card = el("div", "liquidity-stat");
      card.dataset.tone = item.tone || "watch";
      card.appendChild(el("span", "liquidity-stat-k", item.label));
      card.appendChild(el("strong", "liquidity-stat-v", item.value));
      card.appendChild(el("span", "liquidity-stat-note", item.note));
      container.appendChild(card);
    });
  }

  function renderLiquidityMethod(liq) {
    var body = $("#liquidity-method-body");
    if (!body) return;
    body.replaceChildren();
    body.appendChild(el("p", "liquidity-method-note", (liq.boundary || "") + " " + (liq.method || "")));

    var grid = el("div", "liquidity-method-grid");
    var componentSection = el("div");
    componentSection.appendChild(el("h4", "", "分项（等权）"));
    var componentList = el("ul", "liquidity-components");
    (liq.components || []).forEach(function (component) {
      var item = el("li", "liquidity-component");
      item.appendChild(el("span", "liquidity-component-name", component.name));
      var meta = el("span", "liquidity-component-meta", component.transform || "");
      meta.dataset.direction = component.direction || "positive";
      item.appendChild(meta);
      componentList.appendChild(item);
    });
    componentSection.appendChild(componentList);
    grid.appendChild(componentSection);

    var sourceSection = el("div");
    sourceSection.appendChild(el("h4", "", "数据源"));
    var sourceList = el("ul", "liquidity-sources");
    var sources = (liq.components || []).map(function (component) {
      return { label: component.source, url: component.sourceUrl };
    });
    if (liq.asset && liq.asset.source) {
      sources.push({ label: liq.asset.source, url: liq.asset.sourceUrl });
    }
    sources.forEach(function (source) {
      if (!source.label) return;
      var item = el("li");
      if (source.url) {
        var link = el("a", "", source.label);
        link.href = source.url;
        link.target = "_blank";
        link.rel = "noopener";
        item.appendChild(link);
      } else {
        item.textContent = source.label;
      }
      sourceList.appendChild(item);
    });
    sourceSection.appendChild(sourceList);
    grid.appendChild(sourceSection);
    body.appendChild(grid);
  }

  function buildLiquidityPath(points, startMonth, endMonth, key, xOf, yOf) {
    var parts = [];
    points.forEach(function (point) {
      if (point[key] === null || point[key] === undefined) return;
      var month = parseMonth(point.date);
      if (month < startMonth || month > endMonth) return;
      var command = parts.length ? "L" : "M";
      parts.push(command + xOf(month).toFixed(1) + " " + yOf(Number(point[key])).toFixed(1));
    });
    return parts.join(" ");
  }

  function renderLiquidityChart(animate) {
    var liq = DATA.liquidity;
    var svg = $("#liquidity-chart");
    var shell = $(".liquidity-chart-shell");
    if (!liq || !svg || !shell) return;

    var width = Math.max(300, Math.round(shell.clientWidth || 920));
    var compact = width < 560;
    var height = compact ? 286 : width >= 1180 ? 410 : 360;
    var pad = {
      top: 24,
      right: compact ? 10 : 16,
      bottom: 34,
      left: compact ? 40 : 52
    };
    var plotW = Math.max(1, width - pad.left - pad.right);
    var plotH = Math.max(1, height - pad.top - pad.bottom);
    var points = liq.points || [];
    var startM = parseMonth(liq.start);
    var endM = parseMonth(liq.end);
    var span = Math.max(1, endM - startM);
    var maxAbs = 2;
    points.forEach(function (point) {
      if (isFinite(Number(point.liquidity))) maxAbs = Math.max(maxAbs, Math.abs(Number(point.liquidity)));
      if (point.asset !== null && point.asset !== undefined && isFinite(Number(point.asset))) {
        maxAbs = Math.max(maxAbs, Math.abs(Number(point.asset)));
      }
    });
    var yMax = Math.max(2, Math.ceil(maxAbs * 2) / 2);
    var xOf = function (month) { return pad.left + ((month - startM) / span) * plotW; };
    var yOf = function (value) { return pad.top + ((yMax - value) / (2 * yMax)) * plotH; };
    var bottomY = pad.top + plotH;
    var byMonth = {};
    points.forEach(function (point) { byMonth[point.date] = point; });
    state.liquidityByMonth = byMonth;
    state.liquidityView = {
      width: width,
      height: height,
      pad: pad,
      plotW: plotW,
      plotH: plotH,
      startM: startM,
      endM: endM,
      span: span,
      yMax: yMax
    };

    var lead = state.liquidityLead;
    var summary = liq.summary || {};
    var unit = liq.unit || "σ";
    svg.setAttribute("viewBox", "0 0 " + width + " " + height);
    svg.setAttribute("width", String(width));
    svg.setAttribute("height", String(height));
    svg.setAttribute(
      "aria-label",
      "全球流动性代理指数，最新 " + signedNumber(summary.latest) + unit + "，"
        + (summary.status || "—") + "；对照纳指左移 " + lead + " 个月。"
    );
    svg.classList.remove("is-hovering");
    svg.classList.toggle("is-static", !animate);
    svg.replaceChildren();
    var tooltip = $("#liquidity-tooltip");
    if (tooltip) tooltip.hidden = true;

    var defs = svgEl("defs");
    var areaGradient = svgEl("linearGradient", {
      id: "liq-area-gradient",
      x1: "0",
      y1: "0",
      x2: "0",
      y2: "1"
    });
    areaGradient.appendChild(svgEl("stop", {
      class: "liq-area-stop-top",
      offset: "0%"
    }));
    areaGradient.appendChild(svgEl("stop", {
      class: "liq-area-stop-bottom",
      offset: "100%"
    }));
    defs.appendChild(areaGradient);
    var clip = svgEl("clipPath", { id: "liq-clip" });
    clip.appendChild(svgEl("rect", { x: pad.left, y: pad.top, width: plotW, height: plotH }));
    defs.appendChild(clip);
    svg.appendChild(defs);

    var bandStart = Math.max(startM, endM - lead);
    svg.appendChild(svgEl("rect", {
      class: "liq-band",
      x: xOf(bandStart),
      y: pad.top,
      width: Math.max(0, xOf(endM) - xOf(bandStart)),
      height: plotH
    }));
    svg.appendChild(svgEl("line", {
      class: "liq-band-edge",
      x1: xOf(bandStart),
      y1: pad.top,
      x2: xOf(bandStart),
      y2: bottomY
    }));

    var yTickLimit = Math.floor(yMax);
    var grid = svgEl("g", { class: "liq-grid" });
    for (var v = -yTickLimit; v <= yTickLimit; v += 1) {
      grid.appendChild(svgEl("line", {
        class: v === 0 ? "liq-zero" : "",
        x1: pad.left,
        y1: yOf(v),
        x2: pad.left + plotW,
        y2: yOf(v)
      }));
    }
    svg.appendChild(grid);
    svg.appendChild(svgEl("line", {
      class: "liq-axis-line",
      x1: pad.left,
      y1: bottomY,
      x2: pad.left + plotW,
      y2: bottomY
    }));

    var axis = svgEl("g", { class: "liq-axis" });
    axis.appendChild(svgEl("text", {
      class: "liq-unit",
      x: pad.left - (compact ? 6 : 10),
      y: pad.top - 8,
      "text-anchor": "end"
    }, "σ"));
    for (var yv = -yTickLimit; yv <= yTickLimit; yv += 1) {
      axis.appendChild(svgEl("text", {
        x: pad.left - (compact ? 6 : 10),
        y: yOf(yv),
        "text-anchor": "end",
        "dominant-baseline": "middle"
      }, yv === 0 ? "0" : (yv > 0 ? "+" : "−") + Math.abs(yv)));
    }
    var tickCount = compact ? 4 : 5;
    var startYear = Math.floor(startM / 12);
    var endYear = Math.floor(endM / 12);
    for (var ti = 0; ti < tickCount; ti += 1) {
      var frac = ti / (tickCount - 1);
      var year = Math.round(startYear + frac * (endYear - startYear));
      var tickMonth = ti === 0 ? startM : ti === tickCount - 1 ? endM : year * 12;
      var anchor = ti === 0 ? "start" : ti === tickCount - 1 ? "end" : "middle";
      axis.appendChild(svgEl("text", {
        x: xOf(tickMonth),
        y: height - 8,
        "text-anchor": anchor
      }, String(year)));
    }
    svg.appendChild(axis);

    var plot = svgEl("g", { "clip-path": "url(#liq-clip)" });
    var indexD = buildLiquidityPath(points, startM, endM, "liquidity", xOf, yOf);
    var assetD = buildLiquidityPath(points, startM, endM, "asset", xOf, yOf);
    if (indexD) {
      var firstPoint = points[0];
      var lastPoint = points[points.length - 1];
      var areaD = indexD
        + " L " + xOf(parseMonth(lastPoint.date)).toFixed(1) + " " + bottomY.toFixed(1)
        + " L " + xOf(parseMonth(firstPoint.date)).toFixed(1) + " " + bottomY.toFixed(1) + " Z";
      plot.appendChild(svgEl("path", { class: "liq-area", d: areaD }));
    }
    if (assetD) {
      var assetGroup = svgEl("g", { class: "liq-asset-group" });
      assetGroup.style.transform = "translateX(" + (-lead * (plotW / span)).toFixed(2) + "px)";
      assetGroup.appendChild(svgEl("path", {
        class: "liq-line liq-line--asset",
        pathLength: "1",
        d: assetD
      }));
      var lastAsset = null;
      for (var ai = points.length - 1; ai >= 0; ai -= 1) {
        if (points[ai].asset !== null && points[ai].asset !== undefined) {
          lastAsset = points[ai];
          break;
        }
      }
      if (lastAsset) {
        assetGroup.appendChild(svgEl("circle", {
          class: "liq-dot liq-dot--asset",
          cx: xOf(parseMonth(lastAsset.date)),
          cy: yOf(Number(lastAsset.asset)),
          r: 3.5
        }));
      }
      plot.appendChild(assetGroup);
    }
    if (indexD) {
      plot.appendChild(svgEl("path", {
        class: "liq-line liq-line--index",
        pathLength: "1",
        d: indexD
      }));
      var latest = byMonth[liq.end] || points[points.length - 1];
      if (latest) {
        plot.appendChild(svgEl("circle", {
          class: "liq-dot liq-dot--index",
          cx: xOf(parseMonth(latest.date)),
          cy: yOf(Number(latest.liquidity)),
          r: 4
        }));
      }
    }
    plot.appendChild(svgEl("line", {
      class: "liq-crosshair",
      x1: pad.left,
      y1: pad.top,
      x2: pad.left,
      y2: bottomY
    }));
    plot.appendChild(svgEl("circle", {
      class: "liq-hover-dot liq-hover-dot--index",
      cx: 0,
      cy: 0,
      r: 4.5,
      "data-active": "0"
    }));
    plot.appendChild(svgEl("circle", {
      class: "liq-hover-dot liq-hover-dot--asset",
      cx: 0,
      cy: 0,
      r: 4.5,
      "data-active": "0"
    }));
    svg.appendChild(plot);

    var leadLabel = $("#liquidity-lead-label");
    if (leadLabel) leadLabel.textContent = String(lead);
  }

  function updateLiquidityLead(lead) {
    state.liquidityLead = lead;
    var leadLabel = $("#liquidity-lead-label");
    if (leadLabel) leadLabel.textContent = String(lead);
    var svg = $("#liquidity-chart");
    var view = state.liquidityView;
    if (!svg || !view) return;

    var group = $(".liq-asset-group", svg);
    if (group) {
      group.style.transform = "translateX(" + (-lead * (view.plotW / view.span)).toFixed(2) + "px)";
    }
    var bandStart = Math.max(view.startM, view.endM - lead);
    var bandLeft = view.pad.left + ((bandStart - view.startM) / view.span) * view.plotW;
    var bandRight = view.pad.left + view.plotW;
    var band = $(".liq-band", svg);
    if (band) {
      band.setAttribute("x", bandLeft.toFixed(1));
      band.setAttribute("width", Math.max(0, bandRight - bandLeft).toFixed(1));
    }
    var edge = $(".liq-band-edge", svg);
    if (edge) {
      edge.setAttribute("x1", bandLeft.toFixed(1));
      edge.setAttribute("x2", bandLeft.toFixed(1));
    }
    var summary = (DATA.liquidity && DATA.liquidity.summary) || {};
    var unit = (DATA.liquidity && DATA.liquidity.unit) || "σ";
    svg.setAttribute(
      "aria-label",
      "全球流动性代理指数，最新 " + signedNumber(summary.latest) + unit + "，"
        + (summary.status || "—") + "；对照纳指左移 " + lead + " 个月。"
    );
    hideLiquidityHover();
  }

  function hideLiquidityHover() {
    var svg = $("#liquidity-chart");
    var tooltip = $("#liquidity-tooltip");
    if (svg) {
      svg.classList.remove("is-hovering");
      $$(".liq-hover-dot", svg).forEach(function (dot) {
        dot.dataset.active = "0";
      });
    }
    if (tooltip) tooltip.hidden = true;
  }

  function liquidityTooltipRow(label, value) {
    var row = el("span", "liquidity-tip-row");
    row.appendChild(el("span", "", label));
    row.appendChild(el("b", "", value));
    return row;
  }

  function updateLiquidityHover(event) {
    var liq = DATA.liquidity;
    var svg = $("#liquidity-chart");
    var tooltip = $("#liquidity-tooltip");
    var view = state.liquidityView;
    if (!liq || !svg || !tooltip || !view) return;
    var rect = svg.getBoundingClientRect();
    if (!rect.width) return;
    var x = (event.clientX - rect.left) * (view.width / rect.width);
    var plotLeft = view.pad.left;
    var plotRight = plotLeft + view.plotW;
    if (x < plotLeft - 8 || x > plotRight + 8) {
      hideLiquidityHover();
      return;
    }
    var clampedX = Math.max(plotLeft, Math.min(plotRight, x));
    var month = Math.round(view.startM + ((clampedX - plotLeft) / view.plotW) * view.span);
    month = Math.max(view.startM, Math.min(view.endM, month));
    var point = state.liquidityByMonth[formatMonth(month)];
    if (!point) return;

    var lead = state.liquidityLead;
    var assetPoint = state.liquidityByMonth[formatMonth(month + lead)];
    var hasAsset = month <= view.endM - lead
      && assetPoint
      && assetPoint.asset !== null
      && assetPoint.asset !== undefined;
    var xPos = plotLeft + ((month - view.startM) / view.span) * view.plotW;
    var yIndex = view.pad.top + ((view.yMax - Number(point.liquidity)) / (2 * view.yMax)) * view.plotH;
    var yAsset = 0;
    if (hasAsset) {
      yAsset = view.pad.top + ((view.yMax - Number(assetPoint.asset)) / (2 * view.yMax)) * view.plotH;
    }

    var crosshair = $(".liq-crosshair", svg);
    if (crosshair) {
      crosshair.setAttribute("x1", xPos.toFixed(1));
      crosshair.setAttribute("x2", xPos.toFixed(1));
    }
    var hoverIndex = $(".liq-hover-dot--index", svg);
    if (hoverIndex) {
      hoverIndex.setAttribute("cx", xPos.toFixed(1));
      hoverIndex.setAttribute("cy", yIndex.toFixed(1));
      hoverIndex.dataset.active = "1";
    }
    var hoverAsset = $(".liq-hover-dot--asset", svg);
    if (hoverAsset) {
      if (hasAsset) {
        hoverAsset.setAttribute("cx", xPos.toFixed(1));
        hoverAsset.setAttribute("cy", yAsset.toFixed(1));
        hoverAsset.dataset.active = "1";
      } else {
        hoverAsset.dataset.active = "0";
      }
    }
    svg.classList.add("is-hovering");

    tooltip.replaceChildren();
    tooltip.appendChild(el("span", "liquidity-tip-date", point.date));
    tooltip.appendChild(liquidityTooltipRow("流动性代理", signedNumber(point.liquidity) + (liq.unit || "σ")));
    if (hasAsset) {
      tooltip.appendChild(liquidityTooltipRow(
        "纳指（" + formatMonth(month + lead) + "）",
        signedNumber(assetPoint.asset) + (liq.unit || "σ")
      ));
    } else {
      tooltip.appendChild(liquidityTooltipRow("纳指", "领先窗口"));
    }
    tooltip.hidden = false;
    var scale = rect.width / view.width;
    var margin = Math.min(76, rect.width / 3);
    var left = Math.max(margin, Math.min(rect.width - margin, xPos * scale));
    tooltip.style.left = left.toFixed(1) + "px";
  }

  function renderLiquidity() {
    var liq = DATA.liquidity;
    var stats = $("#liquidity-stats");
    if (!stats) return;
    if (!liq || !liq.points || !liq.points.length) {
      stats.replaceChildren();
      stats.appendChild(el("p", "obs-empty", "运行 python3 macro/refresh_liquidity.py 后，这里会出现流动性历史序列。"));
      return;
    }
    renderLiquidityStats(liq);
    renderLiquidityMethod(liq);
    var caption = $("#liquidity-caption");
    if (caption) {
      caption.replaceChildren();
      caption.appendChild(el(
        "span",
        "liquidity-caption-main",
        "月度 · " + liq.start + " 至 " + liq.end + " · " + (liq.method || "")
      ));
      caption.appendChild(el("span", "liquidity-caption-note", liq.boundary || ""));
    }
    renderLiquidityChart(true);
  }

  function setHorizon(id) {
    var horizon = DATA.horizons.find(function (item) { return item.id === id; }) || DATA.horizons[0];
    state.horizon = horizon.id;
    $("#lens-summary").textContent = horizon.label + " " + horizon.range + "：" + horizon.focus;
    $("#window-kicker").textContent = "当前窗口 · " + horizon.label + " " + horizon.range;
    $("#window-lead").textContent = horizon.summary;
    $("#window-focus").textContent = horizon.focus;

    var signalBox = $("#window-signals");
    signalBox.replaceChildren();
    horizon.signals.forEach(function (signal) { signalBox.appendChild(el("span", "", signal)); });

    $$(".hz").forEach(function (node) {
      node.classList.toggle("is-lens", node.dataset.h === state.horizon);
    });
  }

  function renderCycleLayers() {
    var container = $("#cycle-layers");
    container.replaceChildren();
    DATA.cycleLayers.forEach(function (layer) {
      var item = el("div", "cycle-layer");
      item.dataset.tone = layer.tone;
      var top = el("div", "cycle-top");
      var nameWrap = el("div");
      nameWrap.appendChild(el("span", "cycle-name", layer.label));
      nameWrap.appendChild(el("span", "cycle-period", layer.period));
      top.appendChild(nameWrap);
      top.appendChild(el("span", "cycle-status", layer.status));
      var bar = el("div", "cycle-bar");
      bar.setAttribute("aria-hidden", "true");
      var fill = el("span");
      fill.style.width = Math.max(8, Math.min(100, layer.value)) + "%";
      bar.appendChild(fill);
      item.appendChild(top);
      item.appendChild(bar);
      item.appendChild(el("p", "cycle-note", layer.note));
      container.appendChild(item);
    });
  }

  function renderQuickSignals() {
    var container = $("#quick-signals");
    container.replaceChildren();
    DATA.quickSignals.forEach(function (signal) {
      var button = el("button", "quick-card");
      button.type = "button";
      button.dataset.tone = signal.tone;
      button.dataset.detailKind = signal.kind;
      button.dataset.detailId = signal.id;
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-label", "查看" + signal.title + "详情");
      button.appendChild(el("span", "quick-status", signal.status));
      button.appendChild(el("span", "quick-title", signal.title));
      button.appendChild(el("p", "quick-text", signal.text));
      container.appendChild(button);
    });
  }

  function renderChains() {
    var container = $("#chains");
    container.replaceChildren();
    DATA.chains.forEach(function (chain) {
      var row = el("div", "chain-row");
      var copy = el("div");
      copy.appendChild(el("h3", "chain-title", chain.title));
      copy.appendChild(el("p", "chain-summary", chain.summary));
      var track = el("div", "chain-track");
      chain.steps.forEach(function (step) {
        var button = el("button", "chain-step");
        button.type = "button";
        button.dataset.detailKind = step.kind;
        button.dataset.detailId = step.id;
        button.setAttribute("aria-haspopup", "dialog");
        button.setAttribute("aria-label", "查看" + step.label + "详情");
        button.appendChild(el("span", "step-label", step.label));
        button.appendChild(el("span", "step-sub", step.sub));
        track.appendChild(button);
      });
      row.appendChild(copy);
      row.appendChild(track);
      container.appendChild(row);
    });
  }

  function renderFilters() {
    var filters = ["全部", "美国", "中国", "全球", "商品"];
    var container = $("#asset-filters");
    container.replaceChildren();
    filters.forEach(function (filter) {
      var button = el("button", "filter-chip", filter);
      button.type = "button";
      button.setAttribute("aria-pressed", filter === state.filter ? "true" : "false");
      button.dataset.filter = filter;
      container.appendChild(button);
    });
  }

  function filteredAssets() {
    return DATA.assets.filter(function (asset) {
      if (state.filter === "全部") return true;
      if (state.filter === "商品") return asset.group === "商品";
      return asset.category === state.filter;
    });
  }

  function renderAssets() {
    var grid = $("#asset-grid");
    grid.replaceChildren();
    filteredAssets().forEach(function (asset) {
      var card = el("article", "asset-card");
      var button = el("button", "asset-open");
      button.type = "button";
      button.dataset.detailKind = "asset";
      button.dataset.detailId = asset.id;
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-label", "查看" + asset.name + "的短中长期判断");

      button.appendChild(el("p", "asset-cat", asset.category + " · " + asset.group));
      button.appendChild(el("h3", "asset-name", asset.name));
      button.appendChild(el("p", "asset-symbol", asset.symbol));
      button.appendChild(el("p", "asset-line", asset.oneLiner));

      var row = el("div", "asset-hz-row");
      horizonOrder.forEach(function (horizonId) {
        var data = asset.horizons[horizonId];
        var meta = stance[data.stance] || stance.neutral;
        var cell = el("div", "hz hz--" + data.stance);
        cell.dataset.h = horizonId;
        if (horizonId === state.horizon) cell.classList.add("is-lens");
        cell.appendChild(el("span", "hz-k", horizonLabels[horizonId]));
        var value = el("span", "hz-v");
        value.appendChild(el("span", "hz-arrow", meta.arrow));
        value.appendChild(el("span", "", data.label));
        value.title = data.note;
        cell.appendChild(value);
        row.appendChild(cell);
      });
      button.appendChild(row);
      card.appendChild(button);
      grid.appendChild(card);
    });
  }

  function renderRegionTabs() {
    var tabs = $("#region-tabs");
    tabs.replaceChildren();
    DATA.regions.forEach(function (region) {
      var button = el("button", "region-tab", region.name);
      button.type = "button";
      button.id = "region-tab-" + region.id;
      button.setAttribute("role", "tab");
      button.setAttribute("aria-controls", "region-panel");
      button.setAttribute("aria-selected", region.id === state.region ? "true" : "false");
      button.tabIndex = region.id === state.region ? 0 : -1;
      button.dataset.region = region.id;
      tabs.appendChild(button);
    });
  }

  function renderRegionPanel() {
    var region = DATA.regions.find(function (item) { return item.id === state.region; }) || DATA.regions[0];
    var panel = $("#region-panel");
    panel.replaceChildren();
    panel.setAttribute("aria-labelledby", "region-tab-" + region.id);

    var main = el("div", "region-main");
    main.appendChild(el("h3", "region-title", region.name));
    main.appendChild(el("p", "region-subtitle", region.subtitle));
    main.appendChild(el("p", "region-position", region.position));
    main.appendChild(el("p", "region-policy", region.policy));

    var facts = el("div", "region-facts");
    var signalBlock = el("div", "fact-block");
    signalBlock.appendChild(el("h3", "", "关键观察"));
    var signalList = el("ul");
    region.signals.forEach(function (signal) { signalList.appendChild(el("li", "", signal)); });
    signalBlock.appendChild(signalList);

    var assetBlock = el("div", "fact-block");
    assetBlock.appendChild(el("h3", "", "资产映射"));
    var assetList = el("ul");
    region.assets.forEach(function (asset) { assetList.appendChild(el("li", "", asset)); });
    assetBlock.appendChild(assetList);
    facts.appendChild(signalBlock);
    facts.appendChild(assetBlock);
    main.appendChild(facts);

    var side = el("aside", "region-side");
    side.appendChild(el("h3", "", "长期脉络"));
    side.appendChild(el("p", "region-long", region.longView));
    side.appendChild(el("h3", "", "风险与反证"));
    var riskList = el("ul", "region-risk-list");
    region.risks.forEach(function (risk) { riskList.appendChild(el("li", "", risk)); });
    side.appendChild(riskList);
    var action = el("button", "text-action", "展开深读 ↗");
    action.type = "button";
    action.dataset.detailKind = resolveKind(region.detailId) || "node";
    action.dataset.detailId = region.detailId;
    action.setAttribute("aria-haspopup", "dialog");
    side.appendChild(action);

    panel.appendChild(main);
    panel.appendChild(side);
  }

  function renderIndicators() {
    var container = $("#indicator-groups");
    container.replaceChildren();
    var total = 0;
    DATA.indicatorGroups.forEach(function (group, index) {
      total += group.items.length;
      var details = el("details", "indicator-group");
      details.open = index < 3;
      var summary = el("summary");
      summary.appendChild(el("span", "indicator-group-title", group.title));
      summary.appendChild(el("span", "indicator-group-count", group.items.length + " 项"));
      details.appendChild(summary);
      details.appendChild(el("p", "indicator-group-summary", group.summary));
      var list = el("div", "indicator-list");
      group.items.forEach(function (item) {
        var button = el("button", "indicator-row");
        button.type = "button";
        var kind = resolveKind(item.detailId) || "node";
        button.dataset.detailKind = kind;
        button.dataset.detailId = item.detailId;
        button.setAttribute("aria-haspopup", "dialog");
        button.setAttribute("aria-label", "查看" + item.name + "详情");
        button.appendChild(el("span", "indicator-name", item.name));
        button.appendChild(el("span", "indicator-read", item.read));
        button.appendChild(el("span", "indicator-arrow", "↗"));
        list.appendChild(button);
      });
      details.appendChild(list);
      container.appendChild(details);
    });
    $("#indicator-count").textContent = total + " 个观察点 · " + DATA.indicatorGroups.length + " 组";
  }

  function renderChangelog() {
    var list = $("#changelog");
    list.replaceChildren();
    (DATA.meta.changelog || []).forEach(function (entry) { list.appendChild(el("li", "", entry)); });
  }

  function setFocusParam(id) {
    try {
      var url = new URL(window.location.href);
      if (id) url.searchParams.set("focus", id);
      else url.searchParams.delete("focus");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    } catch (error) {
      /* file:// preview may disallow history updates; the drawer still works. */
    }
  }

  function populateDrawer(kind, item) {
    var body = $("#drawer-body");
    body.replaceChildren();
    $("#drawer-title").textContent = item.title || item.name;
    $("#drawer-kicker").textContent = item.kicker || ((item.category || "") + (item.group ? " · " + item.group : "") || "图谱");
    $("#drawer-source").textContent = item.source ? "材料来源：" + item.source : DATA.meta.note;
    $("#drawer-copy").textContent = "复制链接";

    var summary = item.summary || item.oneLiner;
    if (summary) body.appendChild(el("p", "drawer-summary", summary));

    if (kind === "asset") {
      var horizonSection = el("section", "drawer-section");
      horizonSection.appendChild(el("h3", "", "短 / 中 / 长期倾向"));
      var rows = el("div", "horizon-rows");
      horizonOrder.forEach(function (horizonId) {
        var data = item.horizons[horizonId];
        var meta = stance[data.stance] || stance.neutral;
        var cell = el("div", "horizon-cell hz--" + data.stance);
        cell.appendChild(el("span", "hz-k", DATA.horizons.find(function (h) { return h.id === horizonId; }).label + " · " + DATA.horizons.find(function (h) { return h.id === horizonId; }).range));
        var value = el("span", "hz-v");
        value.appendChild(el("span", "hz-arrow", meta.arrow));
        value.appendChild(el("span", "", data.label));
        cell.appendChild(value);
        cell.appendChild(el("p", "", data.note));
        rows.appendChild(cell);
      });
      horizonSection.appendChild(rows);
      body.appendChild(horizonSection);
      appendList(body, "驱动因素", item.drivers);
      appendList(body, "观察指标", item.watch);
      appendList(body, "风险与反证", item.risks);
      appendLinks(body, item.links);
      return;
    }

    if (item.body && item.body.length) {
      var mechanism = el("section", "drawer-section");
      mechanism.appendChild(el("h3", "", "机制"));
      item.body.forEach(function (paragraph) { mechanism.appendChild(el("p", "", paragraph)); });
      body.appendChild(mechanism);
    }
    appendList(body, "重点观察", item.watch);
    appendList(body, "风险与反证", item.risks);
    appendLinks(body, item.links);
  }

  function openDetail(kind, id) {
    var layer = $("#drawer-layer");
    if (!layer.classList.contains("is-open")) lastFocus = document.activeElement;
    var item = kind === "asset"
      ? DATA.assets.find(function (asset) { return asset.id === id; })
      : DATA.details[id];
    if (!item) return;
    populateDrawer(kind, item);
    layer.classList.add("is-open");
    layer.setAttribute("aria-hidden", "false");
    document.body.classList.add("drawer-open");
    setFocusParam(id);
    window.requestAnimationFrame(function () {
      var panel = $("#drawer-panel");
      panel.focus({ preventScroll: true });
      $("#drawer-body").scrollTop = 0;
    });
  }

  function closeDetail() {
    var layer = $("#drawer-layer");
    if (!layer.classList.contains("is-open")) return;
    layer.classList.remove("is-open");
    layer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("drawer-open");
    setFocusParam(null);
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
  }

  function copyLink() {
    var button = $("#drawer-copy");
    var text = window.location.href;
    function done() {
      button.textContent = "已复制";
      window.setTimeout(function () { button.textContent = "复制链接"; }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    var area = el("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); done(); } catch (error) { window.prompt("复制链接", text); }
    document.body.removeChild(area);
  }

  function trapFocus(event) {
    var panel = $("#drawer-panel");
    if (!panel || !$("#drawer-layer").classList.contains("is-open")) return;
    var focusable = $$('button, [href], input, summary, [tabindex]:not([tabindex="-1"])', panel)
      .filter(function (node) { return !node.disabled && node.getClientRects().length > 0; });
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function initEvents() {
    document.addEventListener("change", function (event) {
      if (event.target && event.target.matches('input[name="horizon"]')) {
        setHorizon(event.target.value);
      }
    });

    document.addEventListener("click", function (event) {
      var detail = event.target.closest("[data-detail-id]");
      if (detail) {
        openDetail(detail.dataset.detailKind || resolveKind(detail.dataset.detailId), detail.dataset.detailId);
        return;
      }
      var filter = event.target.closest("[data-filter]");
      if (filter) {
        state.filter = filter.dataset.filter;
        renderFilters();
        renderAssets();
        return;
      }
      var regionTab = event.target.closest(".region-tab");
      if (regionTab) {
        state.region = regionTab.dataset.region;
        renderRegionTabs();
        renderRegionPanel();
      }
    });

    $("#region-tabs").addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      var tabs = $$(".region-tab", $("#region-tabs"));
      var index = tabs.indexOf(document.activeElement);
      if (index === -1) return;
      event.preventDefault();
      var next = event.key === "ArrowRight" ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length;
      tabs[next].focus();
      tabs[next].click();
    });

    $("#drawer-close").addEventListener("click", closeDetail);
    $("#drawer-scrim").addEventListener("click", closeDetail);
    $("#drawer-copy").addEventListener("click", copyLink);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeDetail();
      if (event.key === "Tab") trapFocus(event);
    });

    var liquidityLead = $("#liquidity-lead");
    if (liquidityLead) {
      liquidityLead.addEventListener("change", function (event) {
        if (event.target && event.target.matches('input[name="liquidity-lead"]')) {
          updateLiquidityLead(Number(event.target.value));
        }
      });
    }

    var liquidityShell = $(".liquidity-chart-shell");
    if (liquidityShell) {
      liquidityShell.addEventListener("pointermove", function (event) {
        if (event.pointerType === "touch") return;
        updateLiquidityHover(event);
      });
      liquidityShell.addEventListener("pointerdown", function (event) {
        if (event.pointerType === "touch") updateLiquidityHover(event);
      });
      liquidityShell.addEventListener("pointerleave", hideLiquidityHover);
      liquidityShell.addEventListener("pointercancel", hideLiquidityHover);

      if (window.ResizeObserver) {
        var observer = new ResizeObserver(function (entries) {
          var width = Math.round(entries[0].contentRect.width);
          var current = state.liquidityView ? state.liquidityView.width : 0;
          if (!current || Math.abs(width - current) < 4) return;
          if (state.liquidityResizeFrame) window.cancelAnimationFrame(state.liquidityResizeFrame);
          state.liquidityResizeFrame = window.requestAnimationFrame(function () {
            state.liquidityResizeFrame = 0;
            renderLiquidityChart(false);
          });
        });
        observer.observe(liquidityShell);
      }
    }
  }

  function init() {
    var updated = DATA.meta.updated || "—";
    if (DATA.observations && DATA.observations.updatedAt) {
      var observedDate = String(DATA.observations.updatedAt).slice(0, 10);
      if (!updated || observedDate > updated) updated = observedDate;
    }
    if (DATA.liquidity && DATA.liquidity.generatedAt) {
      var liquidityDate = String(DATA.liquidity.generatedAt).slice(0, 10);
      if (!updated || liquidityDate > updated) updated = liquidityDate;
    }
    $("#updated").textContent = updated;
    $("#updated-footer").textContent = updated;
    renderHorizons();
    renderObservations();
    renderLiquidity();
    renderCycleLayers();
    renderQuickSignals();
    renderChains();
    renderFilters();
    renderAssets();
    renderRegionTabs();
    renderRegionPanel();
    renderIndicators();
    renderChangelog();
    setHorizon("short");
    initEvents();

    var focus = new URLSearchParams(window.location.search).get("focus");
    if (focus) {
      var kind = resolveKind(focus);
      if (kind) window.setTimeout(function () { openDetail(kind, focus); }, 0);
    }
  }

  init();
})();
