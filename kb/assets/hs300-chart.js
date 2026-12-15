(function () {
  'use strict';
  var host = document.getElementById('hs300-chart');
  if (!host || !window.echarts) return;

  var data = null;
  var chart = null;
  var mode = 'cal';
  var years = 0;
  var hsPct = [];
  var bondPct = { cal: [], core: [] };
  var marks = [];

  function pct(v) { return (v / 1000 - 1) * 100; }
  function fmtPct(v, signed) {
    var s = v >= 0 && signed ? '+' : '';
    return s + v.toFixed(1) + '%';
  }
  function fmtNum(v) { return v.toLocaleString('zh-CN', { maximumFractionDigits: 0 }); }
  function fmt2(v) { return v.toFixed(3); }
  function bondRaw() { return mode === 'cal' ? data.bond_cal : data.bond_core; }
  function bondSeries() { return bondPct[mode]; }

  function buildOption() {
    return {
      animation: false,
      grid: { left: 52, right: 18, top: 32, bottom: 66 },
      legend: {
        top: 0, left: 0, itemWidth: 18, itemHeight: 3, icon: 'rect',
        textStyle: { fontSize: 12, color: '#444' }
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross', label: { backgroundColor: '#555' } },
        backgroundColor: 'rgba(255,255,255,.97)',
        borderColor: '#ddd',
        textStyle: { color: '#222', fontSize: 12 },
        formatter: function (ps) {
          if (!ps || !ps.length) return '';
          var i = ps[0].dataIndex;
          var h = hsPct[i], b = bondPct[mode][i];
          var rawB = bondRaw()[i];
          var ratio = rawB / data.hs300[i];
          var gap = b - h;
          return '<div style="font-weight:600;margin-bottom:4px">' + data.dates[i] + '</div>' +
            '<div style="color:#111">● 沪深300全收益 &nbsp;' + fmtNum(data.hs300[i]) + ' &nbsp;' + fmtPct(h, true) + '</div>' +
            '<div style="color:#7b2d8e">● 二级债基 &nbsp;' + fmtNum(rawB) + ' &nbsp;' + fmtPct(pct(rawB), true) + '</div>' +
            '<div style="color:#666;margin-top:4px">债基 / 300 = ' + fmt2(ratio) +
            ' &nbsp;｜&nbsp; 差额 ' + fmtPct(gap, true) + '</div>';
        }
      },
      xAxis: {
        type: 'category',
        data: data.dates,
        boundaryGap: false,
        axisLine: { lineStyle: { color: '#ccc' } },
        axisTick: { show: false },
        axisLabel: {
          color: '#777', fontSize: 11,
          formatter: function (v) { return v.slice(5, 7) === '01' ? v.slice(0, 4) : ''; }
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: { color: '#777', fontSize: 11, formatter: '{value}%' },
        splitLine: { lineStyle: { color: '#e9edeb' } },
        axisLine: { show: false }
      },
      dataZoom: [
        { type: 'inside', start: 0, end: 100, zoomOnMouseWheel: true, moveOnMouseMove: true },
        { type: 'slider', height: 18, bottom: 8, borderColor: '#e2e6e4',
          fillerColor: 'rgba(123,45,142,.10)', handleStyle: { color: '#7b2d8e' },
          textStyle: { color: '#888', fontSize: 10 } }
      ],
      series: [
        {
          name: '沪深300全收益', type: 'line', data: hsPct,
          showSymbol: false, sampling: 'lttb',
          lineStyle: { width: 1.4, color: '#111' }, itemStyle: { color: '#111' },
          emphasis: { disabled: true },
          markPoint: {
            symbol: 'circle', symbolSize: 15,
            itemStyle: { color: 'rgba(255,255,255,0)', borderColor: '#e03131', borderWidth: 2 },
            label: {
              show: true, position: 'bottom', distance: 4,
              formatter: function (p) { return p.value; },
              color: '#c92a2a', fontSize: 9, fontWeight: 600
            },
            data: marks
          }
        },
        {
          name: '二级债基', type: 'line', data: bondPct[mode],
          showSymbol: false, sampling: 'lttb',
          lineStyle: { width: 1.6, color: '#7b2d8e' }, itemStyle: { color: '#7b2d8e' },
          emphasis: { disabled: true }
        }
      ]
    };
  }

  function render() {
    if (!chart) {
      chart = window.echarts.init(host, null, { renderer: 'canvas' });
      chart.on('dblclick', function () { setRange(0); });
    }
    var prev = null;
    try {
      var o = chart.getOption();
      if (o && o.dataZoom && o.dataZoom[0] && o.dataZoom[0].start != null) {
        prev = { start: o.dataZoom[0].start, end: o.dataZoom[0].end };
      }
    } catch (e) { /* first run */ }
    chart.setOption(buildOption(), true);
    if (prev) chart.dispatchAction({ type: 'dataZoom', start: prev.start, end: prev.end });
    else applyZoom();
  }

  function applyZoom() {
    if (!chart || !data) return;
    var n = data.dates.length;
    var start = 0;
    if (years > 0) {
      var last = data.dates[n - 1];
      var iso = String(parseInt(last.slice(0, 4), 10) - years) + last.slice(4);
      for (var i = 0; i < n; i++) {
        if (data.dates[i] >= iso) { start = i; break; }
      }
    }
    chart.dispatchAction({ type: 'dataZoom', startValue: start, endValue: n - 1 });
  }

  function setRange(y) {
    years = y;
    var btns = document.querySelectorAll('#hs300-demo .seg button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('on', parseInt(btns[i].dataset.years, 10) === y);
    }
    applyZoom();
  }

  function renderStats() {
    var d = data;
    var n = d.dates.length - 1;
    var h = d.hs300[n], b = bondRaw()[n];
    var days = (new Date(d.dates[n]) - new Date(d.dates[0])) / 86400000;
    var cagrH = Math.pow(h / 1000, 365.25 / days) - 1;
    var cagrB = Math.pow(b / 1000, 365.25 / days) - 1;
    var el = document.getElementById('hs300-stats');
    if (!el) return;
    el.textContent = '最新 ' + d.dates[n] +
      ' ｜ 300全收益 ' + fmtNum(h) + '（' + fmtPct(pct(h), true) + '）' +
      ' ｜ 二级债基 ' + fmtNum(b) + '（' + fmtPct(pct(b), true) + '）' +
      ' ｜ 债基/300 ' + fmt2(b / h) +
      ' ｜ 年化 ' + fmtPct(cagrH * 100, false) + ' / ' + fmtPct(cagrB * 100, false);
  }

  function setMode(next) {
    mode = next;
    var btn = document.getElementById('hs300-mode');
    if (btn) {
      btn.textContent = mode === 'cal' ? '口径：标定 Wind' : '口径：原始重建';
      btn.classList.toggle('on', mode === 'core');
    }
    marks = mode === 'cal' ? (data.crossings || []).map(function (c) {
      var i = data.dates.indexOf(c.date);
      return { coord: [i, pct(data.hs300[i])], value: c.date.slice(0, 7) };
    }) : [];
    renderStats();
    render();
  }

  function load() {
    fetch(new URL('data/hs300-vs-2ndbond.json', document.baseURI).toString(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) {
        data = d;
        hsPct = d.hs300.map(pct);
        bondPct.cal = d.bond_cal.map(pct);
        bondPct.core = d.bond_core.map(pct);
        document.querySelectorAll('#hs300-demo .seg button').forEach(function (b) {
          b.addEventListener('click', function () { setRange(parseInt(b.dataset.years, 10)); });
        });
        var modeBtn = document.getElementById('hs300-mode');
        if (modeBtn) modeBtn.addEventListener('click', function () {
          setMode(mode === 'cal' ? 'core' : 'cal');
        });
        setMode('cal');
        var status = document.getElementById('hs300-status');
        if (status) status.textContent = '静态快照 ｜ 数据截至 ' + (d.meta && d.meta.hs300_last || '—');
        window.addEventListener('resize', function () { if (chart) chart.resize(); });
      })
      .catch(function (err) {
        console.error(err);
        host.innerHTML = '<p class="kb-note">图表数据没有加载成功，请刷新重试。</p>';
      });
  }
  load();
})();
