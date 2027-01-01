(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const write = (id, value) => {
    const node = byId(id);
    if (node.textContent !== value) node.textContent = value;
  };
  const rooms = {
    idle: { place: '门廊', line: '我在这儿，等你回来。', activity: '在小屋待命', evidence: '网关在线，最近没有新的图片或会话活动。' },
    shooting: { place: '照相房', line: '看镜头，这张照片就要显影了。', activity: '最近有新图片', evidence: '相册里出现了近期更新的图片，小屋用拍照动作表示出片。' },
    research: { place: '电脑房', line: '这一页先夹个书签，再查下一条。', activity: '任务进行中', evidence: '上一条消息还在处理中，小屋用查资料的动作表示工作。' },
    reading: { place: '书房', line: '先读完这一行，再翻一页。', activity: '书房翻书', evidence: '检测到书库查询，小屋用坐下翻书的动作表示检索藏书。' },
    sleep: { place: '卧室', line: '灯留着呢，我已经睡着啦。', activity: '夜间休眠', evidence: '北京时间 23:00–08:00 是小屋的休息时间。' },
    offline: { place: '卧室', line: '灯留一盏。我先睡啦。', activity: '离线休息', evidence: '快照显示网关不可达，Kiko 在卧室休息。' }
  };
  const formatTime = new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
  const formatDay = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' });
  const ledgerClock = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false, hour: '2-digit', minute: '2-digit' });
  const count = value => Number.isSafeInteger(value) && value >= 0 ? value.toLocaleString('zh-CN') : '—';
  const date = value => Number.isFinite(Date.parse(value)) ? formatTime.format(new Date(value)) : '—';
  const choices = [...document.querySelectorAll('[data-visit]')];
  const maxAge = 5 * 60_000;
  const pollSeconds = 4;
  let snapshot = null;
  const requested = new URLSearchParams(location.search).get('visit');
  let selected = choices.some(button => button.dataset.visit === requested) ? requested : null;
  let failed = false;
  let checked = false;
  let pending = false;
  let timer = 0;
  let shownEvents = '';
  let shownBooks = '';
  let bookQuery = '';

  function renderTelemetry(fresh) {
    const data = snapshot?.telemetry;
    const usage = data?.usage;
    const percent = value => Number.isFinite(value) && value >= 0 && value <= 100 ? `${value}%` : '—';
    write('affection', percent(data?.affection));
    write('trust', percent(data?.trust));
    write('energy', percent(data?.energy));
    write('mood', data?.mood || '—');
    write('tunnel', !fresh ? '待确认' : ({up: '已连通', down: '未连通'}[data?.tunnel] || '未配置'));
    write('tunnel-since', data?.lastTunnelChange ? `本段观测起于 ${date(data.lastTunnelChange)}` : '每次快照探测 SSH 响应，不尝试登录。');
    write('journal-day', usage?.day ? `${usage.day} · 北京时间${fresh && data.ledgerFresh ? '' : ' · 上次归档'}` : '按北京时间记录');
    write('token-total', count(usage?.total));
    write('token-io', usage ? `${count(usage.input)} / ${count(usage.output)}` : '—');
    write('token-cache', count(usage?.cache));
    const balance = snapshot?.balance;
    const amount = balance ? Number(balance.amount) : NaN;
    write('balance', balance?.currency === 'CNY' && Number.isFinite(amount)
      ? `¥${amount.toFixed(2)} · ${date(balance.updatedAt).slice(-5)}`
      : '—');
    write('message-count', usage ? `· 当日 ${count(usage.messages)} 条` : '');
    const events = Array.isArray(usage?.recentWork) ? usage.recentWork : [];
    write('log-note', !usage ? '日志尚未接入。' : events.length ? '最近六个有记录的时段（北京时间）' : '当日尚无工具调用。');
    const key = JSON.stringify(events);
    if (shownEvents !== key) {
      shownEvents = key;
      byId('work-events').replaceChildren(...events.map(event => {
        const line = document.createElement('li');
        line.textContent = `${event.time}　${event.items.map(item => `${item.kind} × ${count(item.count)}`).join('、')}`;
        return line;
      }));
    }
    renderLibrary();
  }

  function renderLibrary() {
    const books = snapshot?.books;
    const list = byId('book-list');
    const summary = books && Number.isFinite(books.count)
      ? `${count(books.bookCount)} 本书 · ${count(books.reportCount)} 份报告 · ${count(books.totalPages)} 页`
      : '等待书库快照…';
    write('library-summary', summary);
    if (!books || !Array.isArray(books.items)) {
      shownBooks = '';
      list.replaceChildren();
      write('book-note', '书库快照还没到，稍后再翻翻。');
      return;
    }
    const query = bookQuery.trim().toLowerCase();
    const items = books.items.filter(item => {
      if (!query) return true;
      return String(item.title).toLowerCase().includes(query) ||
        String(item.author).toLowerCase().includes(query) ||
        String(item.key).toLowerCase().includes(query);
    });
    const key = query + '|' + JSON.stringify(books.items);
    if (shownBooks !== key) {
      shownBooks = key;
      if (!items.length) {
        const empty = document.createElement('li');
        empty.className = 'book-empty';
        empty.textContent = `没有找到和“${bookQuery.trim()}”相关的书。`;
        list.replaceChildren(empty);
      } else {
        list.replaceChildren(...items.map(item => {
          const row = document.createElement('li');
          const kind = document.createElement('span');
          kind.className = 'book-kind';
          kind.textContent = item.kind;
          const body = document.createElement('div');
          const title = document.createElement('strong');
          title.textContent = item.title;
          const meta = document.createElement('span');
          meta.textContent = `${item.author} · ${count(item.pages)} 页`;
          body.append(title, meta);
          row.append(kind, body);
          return row;
        }));
      }
    }
    write('book-note', query
      ? `“${bookQuery.trim()}” 匹配 ${count(items.length)} 份 / 共 ${count(books.count)} 份。`
      : `全部 ${count(books.count)} 份；点开上面的书房，可以看她翻书。`);
  }

  function render(replay = false) {
    const fresh = snapshot && !failed && Date.now() - Date.parse(snapshot.updatedAt) <= maxAge;
    const observed = fresh && !snapshot.errors?.includes('status_unavailable');
    const actual = observed ? (snapshot.online ? snapshot.mode : 'offline') : null;
    const mode = selected || actual || 'idle';
    const room = rooms[mode];
    const source = selected ? '房间演示' : observed ? '跟随状态' : fresh ? '网关待确认' : snapshot ? '历史快照' : checked ? '未接入快照' : '等待快照';
    document.body.dataset.source = selected ? 'demo' : fresh ? 'snapshot' : 'unknown';
    write('view-source', source);
    write('place', `／ ${room.place}`);
    write('speech', !selected && !observed ? '进来坐坐吧。点房间可以看看我的一天。' : room.line);
    write('world-description', `${source}。Kiko 在${room.place}。从左向右是卧室、照相房、电脑房和书房。`);
    choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.visit === selected)));
    byId('follow').hidden = !selected;
    window.RoomScene.show(mode, Boolean(selected), replay);

    write('link-state', observed ? (snapshot.online ? '网关在线' : '网关离线') : snapshot ? '状态待确认' : '尚无快照');
    write('activity', observed ? rooms[actual].activity : fresh ? '网关状态未知' : snapshot ? '快照暂未更新' : '还没有工作记录');
    write('evidence', observed ? rooms[actual].evidence : snapshot ? '暂时不能确认 Kiko 此刻的活动。' : '收到 OpenClaw 的状态快照后，再显示真实的活动与图片数量。');
    write('today', count(snapshot?.photosToday));
    write('total', count(snapshot?.photosTotal));
    write('last-photo', date(snapshot?.lastPhotoAt));
    write('last-active', date(snapshot?.lastActivityAt));
    write('sessions', count(snapshot?.sessionCount));
    write('model', typeof snapshot?.model === 'string' && snapshot.model ? snapshot.model : '—');
    write('sync', snapshot ? `快照 ${date(snapshot.updatedAt)} · 每 ${pollSeconds} 秒检查` : `等待 ECS 快照 · 每 ${pollSeconds} 秒检查`);
    write('calendar', formatDay.format(new Date()));
    renderTelemetry(fresh);
  }

  let fileRevision = 0;
  const picker = byId('journal-file');
  function forgetFile() {
    fileRevision++;
    picker.value = '';
    byId('transcript').replaceChildren();
    write('file-note', '');
  }
  byId('private-log').addEventListener('toggle', () => {
    if (!byId('private-log').open) forgetFile();
  });
  window.addEventListener('pagehide', forgetFile);
  picker.addEventListener('change', async () => {
    const file = picker.files[0];
    const revision = ++fileRevision;
    const list = byId('transcript');
    list.replaceChildren();
    if (!file) return;
    try {
      if (file.size > 24 * 1024 * 1024) throw new Error();
      const report = JSON.parse(await file.text());
      if (revision !== fileRevision) return;
      if (report.format !== 'kiko-private-journal-v1' || !Array.isArray(report.messages) || !/^\d{4}-\d{2}-\d{2}$/.test(report.day)) throw new Error();
      const turns = report.messages.filter(turn => turn && ['user','assistant'].includes(turn.role) && typeof turn.text === 'string' && Number.isFinite(new Date(turn.stamp).getTime()));
      write('file-note', `${report.day} · ${turns.length} 条消息。仅在此页显示，收起即清除。`);
      let offset = 0;
      const more = document.createElement('button');
      more.type = 'button';
      more.textContent = '继续阅读';
      function append() {
        more.remove();
        for (const turn of turns.slice(offset, offset + 30)) {
          const entry = document.createElement('article');
          const heading = document.createElement('strong');
          const text = document.createElement('p');
          heading.textContent = `${ledgerClock.format(new Date(turn.stamp))}　${turn.role === 'user' ? '用户' : 'Kiko'}`;
          text.textContent = turn.text;
          entry.append(heading, text);
          list.append(entry);
        }
        offset += 30;
        if (offset < turns.length) list.append(more);
      }
      more.addEventListener('click', append);
      append();
    } catch {
      if (revision === fileRevision) write('file-note', '无法读取：请选择小于 24 MB 的私有日记 JSON。');
    }
  });

  async function refresh() {
    if (pending || document.hidden) return;
    clearTimeout(timer);
    pending = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch('status.json', { cache: 'no-store', signal: controller.signal });
      if (!response.ok) throw new Error();
      const data = await response.json();
      const updated = Date.parse(data?.updatedAt);
      if (data?.schemaVersion !== 1 || typeof data.online !== 'boolean' || !Object.hasOwn(rooms, data.mode) ||
          !Number.isFinite(updated) || updated > Date.now() + maxAge) throw new Error();
      snapshot = data;
      failed = false;
    } catch {
      failed = true;
    } finally {
      clearTimeout(timeout);
      pending = false;
      checked = true;
      render();
      if (!document.hidden) timer = setTimeout(refresh, pollSeconds * 1000);
    }
  }

  function visit(mode) {
    selected = mode;
    render(true);
  }

  function leave() {
    if (!selected) return;
    const previous = choices.find(button => button.dataset.visit === selected);
    selected = null;
    render();
    previous?.focus({ preventScroll: true });
  }

  choices.forEach(button => button.addEventListener('click', () => visit(button.dataset.visit)));
  byId('book-search').addEventListener('input', event => {
    bookQuery = event.target.value || '';
    renderLibrary();
  });
  byId('follow').addEventListener('click', leave);
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
    if (event.key === 'Escape') leave();
    if (event.code !== 'Space' || event.target !== document.body) return;
    event.preventDefault();
    visit('shooting');
  });
  document.addEventListener('visibilitychange', () => {
    clearTimeout(timer);
    if (!document.hidden) refresh();
  });
  render();
  refresh();
})();
