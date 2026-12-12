<div align="center">

<img src="assets/icon-512.png" width="120" alt="斗笠图标">

# 越南食单 · Vietnam Eats

**115 道越南吃食 · 北中南三区 · 边吃边打卡**

纯静态页面，无框架、无构建。手机加到主屏幕就能用；在线打开一次后，菜单和路线也能离线查看。打卡保存在本机，可选云同步。

[在线打开](https://miras-1688.github.io/Vietnam-Eats/) · [页面展示](#页面展示) · [怎么用](#怎么用) · [自己部署](#部署自己的) · [改内容](#改内容)

简体中文 · [English](#english) · [Tiếng Việt](README.vi.md)

![菜品](https://img.shields.io/badge/菜品-115-D9A94A?style=flat-square)
![覆盖](https://img.shields.io/badge/覆盖-北部·中部·南部-D9A94A?style=flat-square)
![走法](https://img.shields.io/badge/走法-7-D9A94A?style=flat-square)
![分类](https://img.shields.io/badge/分类-粉面·主菜·小吃·饮品·甜点-2B2B2B?style=flat-square)

![静态](https://img.shields.io/badge/纯静态-无构建步-2B2B2B?style=flat-square)
![零依赖](https://img.shields.io/badge/依赖-0-2B2B2B?style=flat-square)
![云同步](https://img.shields.io/badge/云同步-Cloudflare%20KV-F38020?style=flat-square)
![手机](https://img.shields.io/badge/手机-底部导航·离线传图-54BA97?style=flat-square)

![license](https://img.shields.io/badge/license-MIT-3DA639?style=flat-square)
![page](https://img.shields.io/badge/GitHub%20Pages-在线-2B2B2B?style=flat-square)
![code](https://img.shields.io/badge/code-DeepSeek-4D6BFE?style=flat-square)

</div>

> [!NOTE]
> 打开就能用，不用注册、不用装。打卡默认存在本机；想跨设备同步，再设置云端空间。

---

## 页面展示

![首页](docs/home.png)

| 食单 | 手机传图 |
|---|---|
| ![食单页](docs/list.png) | ![手机传图页](docs/upload.png) |
| 115 道菜，卡片 / 街区两种视图，点开看细节、打卡、记笔记 | 选一道菜 → 拍照 → 自动摆正、加白边、压到 1600×1200 |

## 美食展示

清单里已经吃过的几样，每张是 App 里的真实卡片：图、名字、价位、怎么吃。

| <img src="docs/card-pho-bo.jpg" width="248"> | <img src="docs/card-bun-cha.jpg" width="248"> | <img src="docs/card-bun-bo-hue.jpg" width="248"> |
|:--:|:--:|:--:|
| <img src="docs/card-pho-ga.jpg" width="248"> | <img src="docs/card-mien-ga.jpg" width="248"> | <img src="docs/card-com-tam.jpg" width="248"> |

## 里面有什么

- **115 道菜**，五个分类：粉面 / 主菜 / 街头小吃 / 咖啡饮品 / 甜点水果
- 每道都写了：越南语名、中文名、在哪、大概多少钱、**怎么吃**
- **两种视图**：卡片流，或按城市折叠的**街区视图**（河内 9/25、顺化、会安…）
- **想吃清单**：收藏还没吃的菜，首页优先展示，也能单独筛选；支持备份和云同步
- **地区筛选**：北部 37 / 中部 24 / 南部 23，其余全国都有
- **7 条走法**：老城一条线、西湖一条线、顺化小吃一日、会安岘港、西贡一日、学生区、勇气清单
- **点单提示**：不要香菜 `không rau`、少甜 `ít đường`、phở 卖完就关门
- **照片日记**：拍完自动处理，有照片的菜自动算吃过
- **进度**：环形进度 + 进度轴 + 分类条，三处一起走

## 怎么用

打开 [在线版](https://miras-1688.github.io/Vietnam-Eats/)，Safari / Chrome 里 **添加到主屏幕**，之后就当 App 用。

1. **登录同步**——使用同一同步密码或同步码，在设备间同步打卡与照片
2. **食单页**点菜 → 看怎么吃 → 右下角「打卡」
3. **手机传图页**点菜 → `＋` → 拍照
4. 首次在线打开后，页面、菜单和路线会缓存；离线照片先留在本机，联网后自动补传

> 密码本身不上传，但由它算出的同步码会随请求发送。默认共享服务中，同步码就是空间访问钥匙；自建 Worker 还可用 `SHARED_KEY` 保护 API 操作。照片链接仍依赖同步码保密。请使用随机长密码，把同步码存进密码管理器；忘记后服务器无法找回。

## 部署自己的

1. Fork 本仓库
2. Settings → Pages → Branch 选 `main`，目录 `/`
3. 完事。纯静态，不需要服务器——**路人打开就能打卡、能传图**（存在他们自己设备上）

想要跨设备的云同步，再部署一个 Cloudflare Worker（免费额度够个人用）。个人 Worker 可选开启 API 密钥保护：

```bash
cd worker
cp wrangler.toml.example wrangler.toml
npx wrangler login
npx wrangler kv namespace create FOOD   # 把返回的 id 填进 wrangler.toml
npx wrangler secret put SHARED_KEY   # 可选：设置 /api/* 额外密钥
npx wrangler deploy
```

在「手机传图 → 云同步 → 自建 Worker」里填写 Worker 地址；若设置了 `SHARED_KEY`，也填入同一个 X-Key。密钥只保存在本机浏览器。

## 本地跑

只想看：双击 `index.html`。

要在电脑上管理照片（Node 18+，零依赖）：

```bash
node server.js     # → http://localhost:8787/
```

Windows 也可以双击 `start.bat`，它会打印一个局域网地址，手机连同一个 Wi-Fi 打开 `/upload.html`。

## 改内容

所有菜都在 `assets/data.js`：

```js
{ id: "bun-bo-hue", vn: "Bún bò Huế", zh: "顺化牛肉粉",
  cat: "noodle", region: "trung", area: "顺化",
  price: "50–80k", rating: 5,
  tip: "圆米粉、牛腱和猪脚，汤里加了香茅和虾酱，比 phở 辣得多。" }
```

- `cat`：`noodle` `rice` `snack` `drink` `sweet`
- `region`：`bac` 北 / `trung` 中 / `nam` 南 / `all` 全国
- `id` 决定照片文件名怎么挂：`images/pho-bo.jpg`

## 照片

仓库里的六张菜品卡片图是文档示例；**个人相册照片不会提交到仓库**，只保存在你的设备或可选的云端空间。

想让照片和站点风格一致，有脚本：

```bash
powershell -File tools/frame-photo.ps1 -In IMG_1234.HEIC -Out images/pho-bo__02.jpg
powershell -File tools/make-thumbs.ps1
powershell -File tools/push-cloud.ps1 -Url https://你的.workers.dev -User <同步码>
```

## 目录

```
index.html / plan.html / upload.html   三个页面
assets/data.js                         所有内容
assets/app.css  app.js                 样式与核心逻辑
assets/home.js  plan.js  upload.js     各页逻辑
worker/                                Cloudflare Worker 云同步
server.js                              本地服务（零依赖）
tools/                                 图标、照片加工、缩略图、上云
```

除了 Google Fonts，页面不发起任何外部请求。没有统计、没有账号。

## English

A Vietnamese food checklist with 115 dishes, seven routes, check-ins and a photo journal. Static HTML/CSS/JS with no build step; after the first online visit, the pages, menu and routes are available offline.

**Live:** https://miras-1688.github.io/Vietnam-Eats/

Cloud sync is optional. The sync code is a bearer credential: anyone who has it can read and change that space. Use a long random password and keep the code in a password manager. Personal photos are not committed to this repository.

## 贡献者

- **[@miras-1688](https://github.com/miras-1688)** — 清单内容、需求、测试
- **DeepSeek** — 代码实现

## License

MIT.
