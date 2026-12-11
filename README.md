<div align="center">

<img src="assets/icon-512.png" width="120" alt="斗笠图标">

# 越南食单 · Vietnam Eats

**115 道越南吃食 · 北中南三区 · 边吃边打卡**

纯静态页面，无框架、无构建、无后端数据库。
手机加到主屏幕就能用，数据存在你自己的云端空间。

[在线打开](https://miras-1688.github.io/Vietnam-Eats/) · [截图](#截图) · [怎么用](#怎么用) · [自己部署](#部署自己的) · [改内容](#改内容)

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
> 打开就能用，不用注册、不用装。想同步到云端就设一个密码，不设也行——数据只留在这台设备上。

---

## 截图

![首页](docs/home.png)

| 食单 | 手机传图 |
|---|---|
| ![食单页](docs/list.png) | ![手机传图页](docs/upload.png) |
| 115 道菜，卡片 / 街区两种视图，点开看细节、打卡、记笔记 | 选一道菜 → 拍照 → 自动摆正、加白边、压到 1600×1200 |

## 吃过的一些

清单里已经吃过的几样。点开站点能看到每一道的做法、价位和在哪吃。

| <img src="docs/dish-pho-bo.jpg" width="230"> | <img src="docs/dish-bun-cha.jpg" width="230"> | <img src="docs/dish-bun-bo-hue.jpg" width="230"> |
|:--:|:--:|:--:|
| **Phở bò** 牛肉河粉<br><sub>河内 · 50–70k</sub> | **Bún chả** 烤肉米线<br><sub>河内 · 50–70k</sub> | **Bún bò Huế** 顺化牛肉粉<br><sub>顺化 · 50–80k</sub> |
| <img src="docs/dish-pho-ga.jpg" width="230"> | <img src="docs/dish-mien-ga.jpg" width="230"> | <img src="docs/dish-com-tam.jpg" width="230"> |
| **Phở gà** 鸡肉河粉<br><sub>全城 · 45–60k</sub> | **Miến gà** 鸡丝粉丝<br><sub>全城 · 45–65k</sub> | **Cơm tấm** 碎米饭<br><sub>西贡 · 50–80k</sub> |

## 里面有什么

- **115 道菜**，五个分类：粉面 / 主菜 / 街头小吃 / 咖啡饮品 / 甜点水果
- 每道都写了：越南语名、中文名、在哪、大概多少钱、**怎么吃**
- **两种视图**：卡片流，或按城市折叠的**街区视图**（河内 9/25、顺化、会安…）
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
4. 没网也能拍：先存手机里，联网后**自动补传**

> 密码不上传，只在你设备里算成一个空间编号——所以**忘了就找不回来**，服务器没有备份。不设密码也能用，只是数据留在这台设备。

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

A hand-written checklist of **115 Vietnamese dishes** — north, central and south — with 7 walking routes, ordering tips and a photo journal. Static HTML/CSS/JS, no framework, no build step.

**Live:** https://miras-1688.github.io/Vietnam-Eats/

Open it, add to home screen, set a password to sync across devices. Each visitor gets their own space; photos are stored per-user in Cloudflare KV and never in this repo.

## 贡献者

- **[@miras-1688](https://github.com/miras-1688)** — 清单内容、需求、测试
- **DeepSeek** — 代码实现

## License

MIT.
