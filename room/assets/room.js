(function () {
  "use strict";

  var fallback = {
    preview: true,
    updatedAt: null,
    online: true,
    mode: "shooting",
    statusLabel: "本地预览",
    headline: "正在为你生产图片…",
    detail: "相机已就位，正在布光和取景；新照片会一张张出现在工作台上。",
    photosToday: null,
    photosTotal: null,
    lastPhotoAt: null,
    lastActivityAt: null,
    sessionCount: null,
    model: "—",
    gateway: "preview"
  };

  var current = fallback;
  var loadedFromFile = false;
  var autoShootTimer = null;
  var shootTimer = null;
  var captionTimer = null;
  var firstShotTimer = null;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function byId(id) {
    return document.getElementById(id);
  }

  function setText(id, value) {
    var node = byId(id);
    if (node) node.textContent = value === null || value === undefined || value === "" ? "—" : String(value);
  }

  function formatNumber(value) {
    if (value === null || value === undefined || value === "" || !isFinite(Number(value))) return "—";
    return Number(value).toLocaleString("zh-CN");
  }

  function formatDateTime(value) {
    if (!value) return "—";
    var date = new Date(value);
    if (isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(date);
  }

  function relativeTime(value) {
    if (!value) return "还没有";
    var then = new Date(value).getTime();
    if (!isFinite(then)) return "—";
    var diff = Math.max(0, Date.now() - then);
    var minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "刚刚";
    if (minutes < 60) return minutes + " 分钟前";
    var hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + " 小时前";
    var days = Math.floor(hours / 24);
    if (days < 7) return days + " 天前";
    return formatDateTime(value);
  }

  function updateClock() {
    setText("room-clock", new Intl.DateTimeFormat("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(new Date()));
  }

  function renderDialogue() {
    setText("room-headline", current.headline);
    setText("room-detail", current.detail);
  }

  function stopAutoShoot() {
    if (autoShootTimer) {
      window.clearInterval(autoShootTimer);
      autoShootTimer = null;
    }
  }

  function startAutoShoot() {
    if (reduceMotion || autoShootTimer) return;
    autoShootTimer = window.setInterval(function () {
      if (!document.hidden && document.body.dataset.mode === "shooting") triggerShoot(false);
    }, 5400);
  }

  function triggerShoot(manual) {
    if (current.online === false || document.body.dataset.mode === "offline") return;
    var screen = byId("room-screen");
    if (!screen) return;

    screen.classList.remove("is-shooting");
    void screen.offsetWidth;
    screen.classList.add("is-shooting");
    if (window.RoomScene) window.RoomScene.shoot();
    window.clearTimeout(shootTimer);
    shootTimer = window.setTimeout(function () {
      screen.classList.remove("is-shooting");
    }, 1750);

    if (manual) {
      setText("room-headline", "咔嚓——这一张的光线刚好。");
      setText("room-detail", "照片正在出炉，稍后会归档到相册里。");
      window.clearTimeout(captionTimer);
      captionTimer = window.setTimeout(renderDialogue, 2200);
    }
  }

  function applyStatus(data) {
    current = Object.assign({}, fallback, data || {});
    var online = current.online !== false && current.gateway !== "offline";
    var preview = current.preview === true;
    var mode = online ? (current.mode || "shooting") : "offline";
    if (!online) mode = "offline";
    document.body.dataset.mode = mode;
    document.body.dataset.online = online ? "true" : "false";
    if (window.RoomScene) {
      window.RoomScene.setMode(mode);
      window.RoomScene.setPhotos(Number(current.photosToday) || 0);
    }

    setText("room-online", preview ? "预览" : online ? "在线" : "离线");
    setText("room-activity-label", current.statusLabel || (online ? "正在拍照" : "离线休息"));
    renderDialogue();
    setText("room-logbook-headline", current.headline);
    setText("room-logbook-detail", current.detail);
    setText("room-photos-today", formatNumber(current.photosToday));
    setText("room-photos-total", formatNumber(current.photosTotal));
    setText("room-sessions", formatNumber(current.sessionCount));
    setText("room-gateway", preview ? "未接入" : online ? "在线" : "离线");
    setText("room-last-active", relativeTime(current.lastActivityAt));
    setText("room-last-photo", relativeTime(current.lastPhotoAt));
    setText("room-model", current.model || "—");

    var updatedText = formatDateTime(current.updatedAt);
    setText("room-updated", updatedText);
    setText("room-footer-updated", updatedText);
    setText("room-sync-note", current.updatedAt
      ? "快照 " + updatedText + " · 每 15 秒自动刷新"
      : "本地预览 · 正在等待状态快照");
    setText("room-dashboard-sync", current.updatedAt
      ? "最近刷新 " + updatedText
      : "等待状态快照…");

    var shutter = byId("room-shutter");
    if (shutter) {
      shutter.disabled = !online;
      shutter.textContent = online ? "试拍" : "离线中";
      shutter.setAttribute("aria-label", online ? "让 OpenClaw 试拍一张" : "OpenClaw 当前离线");
    }

    if (online && mode === "shooting") {
      startAutoShoot();
      if (!firstShotTimer && !reduceMotion) {
        firstShotTimer = window.setTimeout(function () {
          firstShotTimer = null;
          triggerShoot(false);
        }, 1200);
      }
    } else {
      stopAutoShoot();
    }
  }

  function fetchStatus() {
    return fetch("status.json?ts=" + Date.now(), { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) throw new Error("status " + response.status);
        return response.json();
      })
      .then(function (data) {
        loadedFromFile = true;
        applyStatus(data);
      })
      .catch(function () {
        if (!loadedFromFile) {
          applyStatus(fallback);
          setText("room-sync-note", "本地预览 · 正在等待状态快照");
          setText("room-dashboard-sync", "状态快照暂未接入");
        } else {
          setText("room-dashboard-sync", "状态快照暂时不可用，保留上一次结果");
        }
      });
  }

  function init() {
    updateClock();
    window.setInterval(updateClock, 30000);
    applyStatus(fallback);

    var shutter = byId("room-shutter");
    if (shutter) {
      shutter.addEventListener("click", function () {
        triggerShoot(true);
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.code !== "Space" || event.metaKey || event.ctrlKey || event.altKey) return;
      var target = event.target;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON|A|SUMMARY)$/.test(target.tagName))) return;
      event.preventDefault();
      triggerShoot(true);
    });

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) fetchStatus();
    });

    fetchStatus();
    window.setInterval(function () {
      if (!document.hidden) fetchStatus();
    }, 15000);
  }

  init();
})();
