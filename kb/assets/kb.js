(function () {
  'use strict';
  var app = document.getElementById('kb-app');
  if (!app) return;

  var $ = function (id) { return document.getElementById(id); };
  var els = {
    search: $('kb-search'),
    clear: $('kb-clear'),
    kind: $('kb-kind-filters'),
    cat: $('kb-cat-filters'),
    count: $('kb-count'),
    results: $('kb-results'),
    empty: $('kb-empty')
  };
  var state = { items: [], q: '', kind: '', cat: '' };
  var KIND_LABELS = { '': '全部', article: '知识', website: '网站' };
  var params = new URLSearchParams(location.search);
  state.q = params.get('q') || '';
  state.kind = ['article', 'website'].indexOf(params.get('kind')) >= 0 ? params.get('kind') : '';
  state.cat = params.get('category') || '';
  if (els.search) els.search.value = state.q;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function catOf(it) { return it.kind === 'website' ? (it.sheet || it.category || '') : (it.category || ''); }
  function textOf(it) {
    return [it.title, it.summary, it.note, it.group, it.sheet, it.category,
      (it.tags || []).join(' '), it.url, it.text].filter(Boolean).join(' ').toLowerCase();
  }
  function tokens() {
    return state.q.toLowerCase().split(/[\s,，、]+/).filter(Boolean);
  }
  function categoriesFor(kind) {
    var seen = {}, out = [];
    state.items.forEach(function (it) {
      if (kind && it.kind !== kind) return;
      var c = catOf(it);
      if (c && !seen[c]) { seen[c] = true; out.push(c); }
    });
    return out;
  }
  function countKind(kind) {
    return state.items.filter(function (it) { return !kind || it.kind === kind; }).length;
  }
  function countCat(cat, kind) {
    return state.items.filter(function (it) {
      return (!kind || it.kind === kind) && catOf(it) === cat;
    }).length;
  }
  function makeChip(label, value, active, handler) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = label;
    b.setAttribute('aria-pressed', active ? 'true' : 'false');
    b.addEventListener('click', handler);
    return b;
  }
  function renderFilters() {
    if (els.kind) {
      els.kind.innerHTML = '';
      ['', 'article', 'website'].forEach(function (k) {
        var label = KIND_LABELS[k] + ' (' + countKind(k) + ')';
        els.kind.appendChild(makeChip(label, k, state.kind === k, function () {
          state.kind = k;
          if (state.cat && categoriesFor(state.kind).indexOf(state.cat) < 0) state.cat = '';
          renderFilters();
          renderResults();
          syncUrl();
        }));
      });
    }
    if (els.cat) {
      els.cat.innerHTML = '';
      var cats = categoriesFor(state.kind);
      if (state.cat && cats.indexOf(state.cat) < 0) state.cat = '';
      els.cat.appendChild(makeChip('全部分类 (' + countKind(state.kind) + ')', '', state.cat === '', function () {
        state.cat = '';
        renderFilters();
        renderResults();
        syncUrl();
      }));
      cats.forEach(function (c) {
        els.cat.appendChild(makeChip(c + ' (' + countCat(c, state.kind) + ')', c, state.cat === c, function () {
          state.cat = c;
          renderFilters();
          renderResults();
          syncUrl();
        }));
      });
    }
  }
  function score(it, toks) {
    var title = String(it.title || '').toLowerCase();
    var tags = (it.tags || []).join(' ').toLowerCase();
    var summary = String(it.summary || it.note || '').toLowerCase();
    var text = String(it.text || '').toLowerCase();
    var s = 0;
    toks.forEach(function (t) {
      if (title.indexOf(t) >= 0) s += 20;
      if (tags.indexOf(t) >= 0) s += 10;
      if (summary.indexOf(t) >= 0) s += 5;
      if (text.indexOf(t) >= 0) s += 1;
      if (String(it.url || '').toLowerCase().indexOf(t) >= 0) s += 2;
    });
    return s;
  }
  function filtered() {
    var toks = tokens();
    var arr = state.items.filter(function (it) {
      if (state.kind && it.kind !== state.kind) return false;
      if (state.cat && catOf(it) !== state.cat) return false;
      if (toks.length) {
        var hay = textOf(it);
        if (!toks.every(function (t) { return hay.indexOf(t) >= 0; })) return false;
      }
      return true;
    });
    if (toks.length) {
      var scored = arr.map(function (it, i) { return { it: it, i: i, s: score(it, toks) }; });
      scored.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
      arr = scored.map(function (x) { return x.it; });
    }
    return arr;
  }
  function renderResults() {
    var arr = filtered();
    var total = state.items.length;
    if (els.count) {
      els.count.textContent = (state.q || state.kind || state.cat)
        ? '显示 ' + arr.length + ' / ' + total + ' 条'
        : '共 ' + total + ' 条';
    }
    if (!els.results) return;
    els.results.innerHTML = '';
    if (els.empty) els.empty.hidden = arr.length !== 0;
    arr.forEach(function (it) {
      var li = document.createElement('li');
      li.className = 'kb-item';
      var isWeb = it.kind === 'website';
      var cat = catOf(it);
      var host = '';
      if (isWeb) {
        try { host = new URL(it.url).hostname; } catch (e) { host = ''; }
      }
      var summary = isWeb ? (it.note || '') : (it.summary || '');
      var metaParts = [isWeb ? '网站' : '知识'];
      if (cat) metaParts.push(cat);
      if (isWeb && it.group) metaParts.push(it.group);
      if (!isWeb && it.date) metaParts.push(it.date);
      var metaHtml = '<div class="kb-meta"><span class="kb-kind">' + esc(metaParts[0]) + '</span>' +
        metaParts.slice(1).map(function (s) { return '<span>' + esc(s) + '</span>'; }).join('') + '</div>';
      li.innerHTML =
        metaHtml +
        '<h2 class="kb-title"><a href="' + esc(it.url) + '"' +
          (isWeb ? ' target="_blank" rel="noopener"' : '') + '>' + esc(it.title) + '</a></h2>' +
        (summary ? '<p class="kb-summary">' + esc(summary) + '</p>' : '') +
        (host ? '<div class="kb-host">' + esc(host) + '</div>' : '');
      els.results.appendChild(li);
    });
  }
  function syncUrl() {
    if (!history || !history.replaceState) return;
    var u = new URL(location.href);
    var p = u.searchParams;
    if (state.q) p.set('q', state.q); else p.delete('q');
    if (state.kind) p.set('kind', state.kind); else p.delete('kind');
    if (state.cat) p.set('category', state.cat); else p.delete('category');
    history.replaceState(null, '', u.toString());
  }
  function renderClear() {
    if (els.clear) els.clear.hidden = !state.q;
  }
  function initControls() {
    if (els.search) {
      els.search.addEventListener('input', function () {
        state.q = els.search.value;
        renderClear();
        renderResults();
        syncUrl();
      });
    }
    if (els.clear) {
      els.clear.addEventListener('click', function () {
        state.q = '';
        if (els.search) { els.search.value = ''; els.search.focus(); }
        renderClear();
        renderResults();
        syncUrl();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      var t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (els.search) { e.preventDefault(); els.search.focus(); }
    });
  }
  function load() {
    fetch(new URL('data/kb-index.json', document.baseURI).toString(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) {
        state.items = data.items || [];
        if (state.cat && categoriesFor(state.kind).indexOf(state.cat) < 0) state.cat = '';
        renderClear();
        renderFilters();
        renderResults();
        initControls();
      })
      .catch(function (err) {
        console.error(err);
        if (els.count) els.count.textContent = '索引加载失败';
        if (els.empty) { els.empty.hidden = false; els.empty.textContent = '索引数据没有加载成功，请刷新重试。'; }
      });
  }
  load();
})();
