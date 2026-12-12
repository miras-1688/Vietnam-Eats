<div align="center">

<img src="assets/icon-512.png" width="92" alt="越南食单斗笠图标">

# 越南食单 · Vietnam Eats

### 越南旅行的下一顿，从这里开始。

**115 道越南美食 · 北中南分区 · 7 条城市路线 · 收藏、打卡和照片日记**

[🍜 **立即打开在线食单**](https://miras-1688.github.io/Vietnam-Eats/)　·　[先看页面](#页面一览)　·　[自己部署](#部署自己的)

<sub>纯静态 HTML / CSS / JavaScript · 不用注册 · 首次联网打开后可离线查看 · MIT</sub>

<a href="https://miras-1688.github.io/Vietnam-Eats/">
  <img src="docs/home.png" width="920" alt="越南食单首页实机预览，展示越南菜推荐、旅行路线与个人打卡进度">
</a>

<sub>打开网页就能浏览菜品和路线；在手机上添加到主屏幕，随走随查。</sub>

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

</div>

| 🥢 按地区和街区找菜 | 🗺️ 跟着路线去吃 | 📸 留下每一顿 |
|---|---|---|
| 浏览北部、中部、南部和各城市街区，查看越南语菜名、参考价位与吃法 | 从河内老城到顺化、会安和西贡，挑一条顺路的吃法 | 收藏想吃的菜、打卡已吃的菜，拍照写成自己的美食日记 |

## 美食展示｜真实菜品案例

从牛肉河粉到顺化牛肉粉，看看越南各地的经典风味。每张菜品卡都附有越南语名称、参考价位和实用吃法提示。

<table>
  <tr>
    <td align="center"><strong>牛肉河粉 · Phở bò</strong><br><img src="docs/showcase/pho-bo.jpg" width="220" alt="越南牛肉河粉 Phở bò 菜品卡片案例"></td>
    <td align="center"><strong>烤肉米线 · Bún chả</strong><br><img src="docs/showcase/bun-cha.jpg" width="220" alt="越南烤肉米线 Bún chả 菜品卡片案例"></td>
    <td align="center"><strong>顺化牛肉粉 · Bún bò Huế</strong><br><img src="docs/showcase/bun-bo-hue.jpg" width="220" alt="顺化牛肉粉 Bún bò Huế 菜品卡片案例"></td>
  </tr>
  <tr>
    <td align="center"><strong>鸡肉河粉 · Phở gà</strong><br><img src="docs/showcase/pho-ga.jpg" width="220" alt="越南鸡肉河粉 Phở gà 菜品卡片案例"></td>
    <td align="center"><strong>鸡丝粉丝 · Miến gà</strong><br><img src="docs/showcase/mien-ga.jpg" width="220" alt="越南鸡丝粉丝 Miến gà 菜品卡片案例"></td>
    <td align="center"><strong>碎米饭 · Cơm tấm</strong><br><img src="docs/showcase/com-tam.jpg" width="220" alt="越南碎米饭 Cơm tấm 菜品卡片案例"></td>
  </tr>
</table>

## 页面一览

| 食单与街区视图 | 手机传图 |
|---|---|
| ![食单页预览：按城市浏览越南菜，并查看菜品详情、价位和吃法](docs/list.png) | ![手机传图页预览：选择一道菜并为美食照片添加记录](docs/upload.png) |
| 115 道菜，可切换卡片流或按城市查看；点开即可看详情、打卡和记笔记 | 选一道菜后拍照；照片会自动摆正、加白边并压缩到 1600×1200 |

## 核心体验

- **115 道越南菜**，分为粉面、主菜、街头小吃、咖啡饮品、甜点水果五类
- 每道菜包含越南语名、中文名、所在城市或街区、参考价位和吃法提示
- **两种逛法**：看菜品卡片，或按城市与街区找吃的
- **想吃清单**：先收藏，再按清单寻找；支持备份和可选云同步
- **北中南地区筛选**：北部 37 道、中部 24 道、南部 23 道，另有全国特色菜
- **7 条路线**：河内老城、西湖，顺化小吃一日、会安岘港、西贡一日、学生区和勇气清单
- **点单小提示**：例如不要香菜（`không rau`）、少甜（`ít đường`）
- **照片日记与进度**：拍下吃过的菜，自动计入进度；首页可以查看环形进度、进度轴和分类进度

## 怎么用

打开 [在线版](https://miras-1688.github.io/Vietnam-Eats/)，无需注册或安装。Safari / Chrome 里可以选择 **添加到主屏幕**，像 App 一样使用。

1. 在食单页浏览菜品，按地区、分类或城市筛选
2. 点开一道菜，查看吃法提示、写笔记或加入「想吃」
3. 吃过后点「打卡」；也可以到手机传图页拍照留念
4. 首次联网打开后，页面、菜单和路线会缓存；离线时照片先留在本机，联网后自动补传

打卡和照片默认保存在本机。想在多个设备间同步时，再设置云端空间。

> **云同步说明：** 密码本身不会上传，但由密码计算出的同步码会随请求发送。默认共享服务中，同步码就是空间访问钥匙；自建 Worker 可额外设置 `SHARED_KEY`。请使用随机长密码，并把同步码保存在密码管理器中。忘记后服务器无法找回。

## 部署自己的

1. Fork 本仓库
2. 打开 Settings → Pages，Branch 选择 `main`，目录选择 `/`
3. 保存后即可发布。纯静态站点不需要服务器；访客的打卡数据保存在各自设备上

需要跨设备云同步时，可以再部署 Cloudflare Worker（个人使用可在免费额度内）。Worker 支持使用 API 密钥保护操作：

```bash
cd worker
cp wrangler.toml.example wrangler.toml
npx wrangler login
npx wrangler kv namespace create FOOD   # 将返回的 id 填入 wrangler.toml
npx wrangler secret put SHARED_KEY     # 可选：保护 /api/* 接口
npx wrangler deploy
```

在「手机传图 → 云同步 → 自建 Worker」中填写 Worker 地址；如果设置了 `SHARED_KEY`，也填入同一个 X-Key。密钥只保存在本机浏览器。

## 本地运行

只想浏览：双击 `index.html`。

要在电脑上管理照片（Node 18+，零依赖）：

```bash
node server.js     # → http://localhost:8787/
```

Windows 也可以双击 `start.bat` 启动本地服务。手机连同一个 Wi-Fi 后，打开终端显示的地址加上 `/upload.html` 即可传图。

## 改内容

菜品数据集中在 `assets/data.js`：

```js
{ id: "bun-bo-hue", vn: "Bún bò Huế", zh: "顺化牛肉粉",
  cat: "noodle", region: "trung", area: "顺化",
  price: "50–80k", rating: 5,
  tip: "圆米粉、牛腱和猪脚，汤里加了香茅和虾酱，比 phở 辣得多。" }
```

- `cat`：`noodle` / `rice` / `snack` / `drink` / `sweet`
- `region`：`bac` 北 / `trung` 中 / `nam` 南 / `all` 全国
- `id` 决定照片文件名，例如 `images/pho-bo.jpg`

## 照片

仓库中的六张菜品卡片图用于页面展示。个人相册照片不会提交到仓库，只保存在自己的设备或可选的云端空间。

想让照片与页面风格一致，可以使用仓库里的图片处理脚本：

```powershell
powershell -File tools/frame-photo.ps1 -In IMG_1234.HEIC -Out images/pho-bo__02.jpg
powershell -File tools/make-thumbs.ps1
powershell -File tools/push-cloud.ps1 -Url https://你的.workers.dev -User <同步码>
```

## 项目结构

```
index.html / plan.html / upload.html   三个页面
assets/data.js                         菜品与路线内容
assets/app.css / app.js                样式与核心逻辑
assets/home.js / plan.js / upload.js   各页面逻辑
worker/                                Cloudflare Worker 云同步
server.js                              本地服务（零依赖）
tools/                                 图标与照片加工脚本
```

除 Google Fonts 外，页面不发起外部请求；没有统计，也没有账号系统。

## English

A pocket guide to Vietnamese food: explore **115 dishes** across three regions, follow seven food routes, save dishes to try, check off what you ate, and keep a photo journal.

**[Open the live guide →](https://miras-1688.github.io/Vietnam-Eats/)**

The site is static HTML/CSS/JavaScript with no build step or sign-up. After the first online visit, the pages, menu, and routes are available offline. Check-ins stay on your device by default; cloud sync is optional.

**Cloud sync note:** the derived sync code is sent with requests and acts as the space key on the shared service. Use a long random password and store the sync code safely. Personal photos are not committed to this repository.

## 贡献者

- **[@miras-1688](https://github.com/miras-1688)** — 清单内容、需求、测试
- **DeepSeek** — 代码实现

## License

MIT.
