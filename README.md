# 越南食单 · Vietnam Eats

**在越南吃什么，一份可以照着打卡的清单。**

102 道菜，按北部 / 中部 / 南部分区，配 7 条走法、点单提示，边吃边拍照记下来。

[**→ 在线打开**](https://miras-1688.github.io/Vietnam-Eats/) · [怎么用](#怎么用) · [自己部署](#部署自己的)

![首页](docs/home.png)

---

## 三个页面

| 食单 | 手机传图 |
|---|---|
| ![食单页](docs/list.png) | ![手机传图页](docs/upload.png) |
| 102 道菜，按地区 + 分类筛，卡片点开看细节、打卡、记笔记 | 选一道菜 → 拍照 → 自动摆正、加白边、压到 1600×1200 |

## 里面有什么

- **102 道菜**，五个分类：粉面 29 / 主菜 13 / 街头小吃 30 / 咖啡饮品 13 / 甜点 17
- 每道都写了：越南语名、中文名、在哪、大概多少钱、**怎么吃**
- **地区筛选**：北部 34 / 中部 19 / 南部 19，其余全国都有
- **7 条走法**：老城一条线、西湖一条线、顺化小吃一日、会安岘港、西贡一日、学生区、勇气清单
- **点单提示**：不要香菜 `không rau`、少甜 `ít đường`、phở 卖完就关门
- **照片日记**：拍完自动处理，有照片的菜自动算吃过
- **进度**：环形进度 + 进度轴 + 分类条，三处一起走

## 怎么用

打开 [在线版](https://miras-1688.github.io/Vietnam-Eats/)，Safari / Chrome 里 **添加到主屏幕**，之后就当 App 用。

1. **登录同步**（页面顶部那条）——输一个密码，照片和打卡就存到云端，换设备输同一个密码就接着用
2. **食单页**点菜 → 看怎么吃 → 右下角「打卡」
3. **手机传图页**点菜 → `＋` → 拍照
4. 没网也能拍：先存手机里，联网后自动补传

> 密码不上传，只在你设备里算成一个空间编号。**忘了就找不回来**，别人也看不到你的内容。

## 部署自己的

1. Fork 本仓库
2. Settings → Pages → Branch 选 `main`，目录 `/`
3. 完事。纯静态，不需要服务器——**路人打开就能打卡、能传图**（存在他们自己设备上）

想要跨设备的云同步，再部署一个 Cloudflare Worker（免费额度够个人用）：

```bash
cd worker
npx wrangler login
npx wrangler kv namespace create FOOD   # 把返回的 id 填进 wrangler.toml
npx wrangler deploy
```

把 `assets/app.js` 里的 `DEFAULT_API` 换成你的 Worker 地址，push 一次即可。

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

仓库里**不带照片**——清单是公共的，照片各拍各的。你拍的在你自己设备或你自己的云端空间里。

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

A hand-written checklist of **102 Vietnamese dishes** — 34 north, 19 central, 19 south — with 7 walking routes, ordering tips and a photo journal. Static HTML/CSS/JS, no framework, no build step.

**Live:** https://miras-1688.github.io/Vietnam-Eats/

Open it, add to home screen, set a password to sync across devices. Each visitor gets their own space; photos are stored per-user in Cloudflare KV and never in this repo.

## License

MIT.
