# OpenClaw 的小屋

`room/` 是 Aequorlimus 的像素风状态页：OpenClaw 站在小房间的相机前拍照出片，页面同时展示在线状态、当前活动、今日出片、相册总数与会话信息。

房间分为三个区域：卧室（离线时 Kiko 在床上睡觉）、照相房（出片时站在相机前）、电脑房（查阅资料时坐在电脑前工作）。`status.json` 的 `mode` 取值为 `shooting` / `research` / `idle` / `offline`，`room-scene.js` 根据它切换人物所在区域。

## 文件

- `index.html`：页面结构与 Canvas 像素场景容器
- `assets/room.css`：像素风样式与响应式布局
- `assets/room-scene.js`：480×280 Canvas 像素房间渲染（角色精灵、镜头闪光、拍立得飞出、昼夜窗景与粒子动画）
- `assets/room.js`：读取 `status.json`、更新界面并触发拍照动画
- `refresh_status.py`：在 ECS 上采集 OpenClaw 状态，生成公开的 `status.json`

## 状态快照

`status.json` 由 ECS 上的脚本生成，只包含公开字段，不包含 gateway token：

```bash
python3 room/refresh_status.py --out /var/www/html/room/status.json
```

脚本读取 `/usr/bin/openclaw status --json`、`openclaw sessions --agent main --json --limit 10`，以及 `/root/.openclaw/media`、`/root/.openclaw/delivery-queue-media` 里的图片数量与最新时间。

可在 ECS 上加一条 cron 每分钟刷新一次：

```cron
* * * * * cd /root/aequorlimus && python3 room/refresh_status.py --out /var/www/html/room/status.json
```

页面每 15 秒拉取一次 `status.json`。没有快照时，页面进入本地预览状态，仍可点击“试拍”查看动画。

## 参考与许可

- 像素渲染思路参考 [lanyanbingfeng/pixel-farm-rpg](https://github.com/lanyanbingfeng/pixel-farm-rpg)（MIT）：16×24 角色离屏精灵、三色明暗与逐帧动画；未复制其代码或素材。
- 版式与配色参考 [setube/taoyuan](https://github.com/setube/taoyuan)（CC BY-NC 4.0）的像素田园氛围；仅作视觉研究，未使用其素材。
- 房间画面全部由 `assets/room-scene.js` 在运行时绘制，调色板从 `/assets/tokens.css` 派生，不包含第三方图片资源。

## 部署

静态文件同步到 `/var/www/html/room/`；不要整目录 `rsync --delete`。改过 CSS/JS 后同步递增 `index.html` 里的 `?v=N`，并更新 `sw.js` 的缓存版本。
