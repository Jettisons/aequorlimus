(function () {
  "use strict";

  var DATA = window.MACRO_ATLAS;
  if (!DATA) {
    document.body.innerHTML = '<p class="status">图谱数据没有加载成功。请先运行 python3 macro/build_atlas.py。</p>';
    return;
  }

  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var $$ = function (selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); };
  var state = { horizon: "short", filter: "全部", region: "china" };
  var lastFocus = null;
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
  }

  function init() {
    var updated = DATA.meta.updated || "—";
    if (DATA.observations && DATA.observations.updatedAt) {
      var observedDate = String(DATA.observations.updatedAt).slice(0, 10);
      if (!updated || observedDate > updated) updated = observedDate;
    }
    $("#updated").textContent = updated;
    $("#updated-footer").textContent = updated;
    renderHorizons();
    renderObservations();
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
