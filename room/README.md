# Kiko 的小屋

`/room/` 是一个只读的 OpenClaw 状态页。全景展示一栋海边木屋，卧室、照相房、电脑房和门廊共享同一个人物比例。点房间可看近景演示，点「返回现场」或按 Esc 恢复跟随；空格可试拍。演示不会调用 OpenClaw、生成实际图片或修改统计。

## 画面与交互

- `assets/cottage.svg`：原创像素木屋、家具和 Kiko 精灵；场景和对话头像复用同一张脸。沿用「潮间带」token 派生色，没有第三方游戏素材或 CDN。
- `assets/room-scene.js`：按模式选择位置和姿态，沿过道移动并平滑切换全景／近景。减少动态效果时直接就位，不播放闪光。
- `assets/kiko-2d-01.webp` ～ `kiko-2d-03.webp`：三张定稿二维立绘（640×935 WebP，源自 `kiko_photo/kiko_official_20261222_0*.png`），页面底部「Kiko 的二维形象」栏目展示。
- 书房在主屋右侧；椅子、坐读人物、桌面和手依次分层。`room-scene.js` 的 `readingBeats` 统一驱动目光、翻页手和纸面。再次点「书房」可立即看翻页。书房栏目读取 `status.json.books` 并支持按书名/作者检索。
- 两只猫用脚底中心定位，按实际行进距离切换迈步、支撑、收步；侧面镜像，朝内／朝外分别绘制背面和正面。室内外路线都经过南门。抚摸会中止当前行走；切后台暂停，系统要求减少动态效果时保留静态姿势。配色仍区分金、银虎斑。
- 参考六姿态图：正面迎步、坐洗、蜷团、侧立、侧走、贴地伸展。蜷团的猫睡醒后先伸展再站好；睁眼趴卧不等于睡眠。睡着时，Kiko 和每只猫各自在头顶右侧显示同一组像素 `Zzz`，减少动态效果时标记保持静止。
- 直接打开 `/room/?visit=reading` 可预览坐读；这仍是房间演示，不会修改线上状态。动物轮廓与行为参考 [Stardew Valley Wiki · Pets](https://stardewvalleywiki.com/Animals#Pets)，未使用原作精灵或帧图。
- `assets/room.js`：区分用户选择的演示与服务端快照。演示时手记仍显示真实数据；手记中的“查资料”和“出片”是活动的图像化表达，并非任务级追踪。

| 现场模式 | 画面 | 当前快照依据 |
| --- | --- | --- |
| `offline` | 卧室，Kiko 在被子下闭眼休息 | 网关不可达 |
| `shooting` | 照相房，镜头闪光、相纸显影 | 网关在线，且：ComfyUI 队列仍在跑；或最新用户消息是明确的制图指令（如“生成一张…”“帮我画…”）且仍在处理中；或处理中且 5 分钟内刚出新图（含工作区生图目录）。回复完成后不再停留拍照状态 |
| `sleep` | 卧室，Kiko 在床上睡觉 | 网关在线，北京时间 23:00–08:00，且不符合出片条件 |
| `reading` | 书房，Kiko 低头读一会儿，再用手将书页从右翻到左 | 网关在线，最新用户消息在问“读过哪些书／检索原书／书房藏书”等且仍在处理中（30 分钟内） |
| `research` | 电脑房，Kiko 面向屏幕工作 | 网关在线，最近一条对话消息是用户发出的（任务进行中，30 分钟内） |
| `idle` | 门廊待命 | 网关在线，任务已完成且无近期活动 |

优先级：`offline` 最高，其后为 `shooting` → `sleep` → `reading` → `research` → `idle`。任务回复完成后，最新消息变成 assistant，下一分钟快照就会回到 `idle`（或夜间的 `sleep`）。

未接入时只展示小屋，不虚构在线状态和图片数。读取失败或快照超过五分钟未更新时，不再按旧数据播放实时动作，保留最后成功读取的统计并标注历史快照。状态请求不进入 Service Worker 缓存。

## 本地预览与 ECS

在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，访问 <http://127.0.0.1:8000/room/>。不需要在本机安装 OpenClaw。

ECS 保留每分钟的 cron 兜底（处理 23:00／08:00、30 分钟窗口等时钟切换），并运行 `kiko-room-watch.service`（`room/room_watch.py`）：每 2 秒检查对话库里最新一条 user/assistant 记录，一旦变化立即重跑 `refresh_status.py`，所以消息到达或回复完成几秒内页面就会切换状态。前端在标签页可见时每 4 秒检查 `status.json`。手动生成：

```sh
cd /root/aequorlimus
python3 room/refresh_status.py --tunnel-port "$KIKO_SSH_PORT" --out /var/www/html/room/status.json
```

图片统计基于媒体目录的文件数和修改时间，不代表成功交付数。部署时从 ECS 仓库同步 `room/index.html`、`room/assets/` 中的变更文件及根目录 `sw.js`；不覆盖 `status.json`，不用 `rsync --delete`。

## 观测与私有归档

`room_journal.py` 读取 ECS 工作区 `state/relationship.json` 与 `state/mood.json` 的有限字段，好感度、信任、精力用百分比显示。`--tunnel-port` 指向 ECS 回环上的反向 SSH 端口。每分钟尝试读取对端 SSH 标识，不登录、不读取密钥；与 OpenClaw 网关状态独立，不能证明某个用户已经认证。断网后页面标记状态待确认。

只读查询 main agent 的 SQLite：`session_usage_quarters` 的 `total_tokens` 已包含缓存读写（不是费用），`session_usage_tools` 提供分时段工作量，`session_transcript_fts` 提供已索引的用户/助手文本消息，不含工具返回或推理过程。数据可能有索引延迟。北京时间日界线，按日覆盖统计，消息按会话与消息 ID 去重；首次回填昨天和今天，持续刷新并补齐停机后的日期。源不可读时保留旧数据，不把故障写成零。

私有档案在 `/var/lib/kiko-room/journal.sqlite3`（目录 `0700`、文件 `0600`），不在网站或 Git 中，包括每日用量、工具调用、通道及工作状态变化、私有对话文本。**不要把归档、导出的 JSON 或采集脚本复制到 Web 根目录。** 公网页只展示汇总。导出到自己的电脑（`my-ecs` 替换成自己的 SSH 配置名）：

```sh
umask 077
ssh my-ecs 'cd /root/aequorlimus && python3 room/room_journal.py' > kiko-today.json
```

默认导出北京时间当天，`--date YYYY-MM-DD` 可看历史。用页面的「私人对话记录 → 打开私有日记」阅读，文件只在浏览器内解析；关闭该栏即清除。备份与保留期由 ECS 所有者管理。

室内视图参考 [Stardew Valley Wiki · Farmhouse](https://stardewvalleywiki.com/Farmhouse) 的海滩农舍：可见背墙、大面积可走动的交错木地板、贴墙家具及南侧入口。只参考视角与比例，不使用原游戏贴图。其他视觉研究：[Pixel Farm RPG](https://github.com/lanyanbingfeng/pixel-farm-rpg)（MIT）、[桃源乡](https://github.com/setube/taoyuan)（CC BY-NC 4.0）。
