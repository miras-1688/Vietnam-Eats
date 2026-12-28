<div align="center">

<img src="assets/icon-512.png" width="92" alt="越南食单斗笠图标">

# 越南食单 · Vietnam Eats

<a href="https://miras-1688.github.io/Vietnam-Eats/">
  <img src="docs/intro-glass-v2.svg" width="920" alt="越南食单：115道越南美食、北中南三区、7条路线；可收藏、打卡和记录照片，按地区找菜，跟路线品尝越南街头美食。">
</a>

[**打开在线食单**](https://miras-1688.github.io/Vietnam-Eats/)　·　[浏览菜品](https://miras-1688.github.io/Vietnam-Eats/plan.html#list)　·　[全部路线](https://miras-1688.github.io/Vietnam-Eats/plan.html#routes)　·　[我的日记](https://miras-1688.github.io/Vietnam-Eats/plan.html#album)

<sub>简体中文 · <a href="#english">English</a> · <a href="README.vi.md">Tiếng Việt</a></sub>

</div>

## 从北到南，选一条路线

在河内老城走半天，到顺化尝七样小吃，或在西贡从早上的粿条吃到晚上的鱼酱火锅。点一座城，看看沿途吃什么。

<p align="center">
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html#route-0"><img src="docs/route-hanoi.svg" width="246" alt="河内老城半日，牛肉河粉、烤肉米线和青柠茶"></a>
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html#route-2"><img src="docs/route-hue.svg" width="246" alt="顺化小吃一日，顺化牛肉粉、虾米小碗糕和莲子甜汤"></a>
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html#route-4"><img src="docs/route-saigon.svg" width="246" alt="西贡一日，粿条、碎米饭和越式煎饼"></a>
</p>

<p align="center"><a href="https://miras-1688.github.io/Vietnam-Eats/plan.html#routes">查看全部 7 条路线</a>，也可以把整条路线加入「想吃」清单。</p>

## 看图点菜

点开照片就能查到参考价和吃法。比如在河内吃河粉，想再加一根油条，可以跟店家说 **quẩy**。

<p align="center">
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html?focus=pho-bo"><img src="docs/showcase/pho-bo.jpg" width="238" alt="牛肉河粉 · Phở bò"></a>
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html?focus=bun-bo-hue"><img src="docs/showcase/bun-bo-hue.jpg" width="238" alt="顺化牛肉粉 · Bún bò Huế"></a>
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html?focus=com-tam"><img src="docs/showcase/com-tam.jpg" width="238" alt="碎米饭 · Cơm tấm"></a>
</p>

<p align="center">
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html?focus=bun-cha"><img src="docs/showcase/bun-cha.jpg" width="238" alt="烤肉米线 · Bún chả"></a>
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html?focus=pho-ga"><img src="docs/showcase/pho-ga.jpg" width="238" alt="鸡肉河粉 · Phở gà"></a>
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html?focus=mien-ga"><img src="docs/showcase/mien-ga.jpg" width="238" alt="鸡丝粉丝 · Miến gà"></a>
</p>

## 随身带着食单

出发前按城市挑菜，点「想吃」存起来。到店后可以把越南语菜名给店家看。吃完在[美食日记](https://miras-1688.github.io/Vietnam-Eats/plan.html#album)里记下日期、花费和评分，也可以[用手机传照片](https://miras-1688.github.io/Vietnam-Eats/upload.html)。

<p align="center">
  <a href="https://miras-1688.github.io/Vietnam-Eats/"><img src="docs/home-travel.png" width="920" alt="越南食单首页，进度、食单入口与今日推荐"></a>
</p>

<details>
<summary><strong>展开食单预览，查看筛选和菜品详情</strong></summary>

<p align="center">
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html#list"><img src="docs/food-travel.png" width="920" alt="按地区、类别和用餐时段筛选越南菜"></a>
</p>

</details>

首次联网打开后，可离线浏览食单和路线。在手机浏览器中选择「添加到主屏幕」，下次从桌面就能打开。记录默认留在本机，跨设备使用时可开启云同步。

## 本地运行与部署

<details>
<summary><strong>本地浏览与手机传图</strong></summary>

浏览静态页面可以直接打开 `index.html`。要使用本地照片服务，安装 Node.js 18 或以上版本后运行以下命令。

```bash
node server.js
```

打开终端显示的地址。Windows 也可以双击 `start.bat`。

本地服务默认监听局域网。手机连上同一个 Wi-Fi 后，打开终端里「手机传图」一行的网址即可。仅供本机访问时，可在 PowerShell 中设置监听地址。

```powershell
$env:HOST = "127.0.0.1"
node server.js
```

</details>

<details>
<summary><strong>部署到 GitHub Pages 与配置可选云同步</strong></summary>

Fork 仓库后，在 **Settings → Pages** 中选择 `main` 分支和 `/` 目录。站点使用原生 HTML、CSS 和 JavaScript，无需构建步骤。

可选的 Cloudflare Worker 位于 `worker/`。在项目根目录运行以下命令。

```bash
cd worker
cp wrangler.toml.example wrangler.toml
npx wrangler login
npx wrangler kv namespace create FOOD
# 将返回的命名空间 ID 填入 wrangler.toml
npx wrangler secret put SHARED_KEY
npx wrangler deploy
```

在传图页填写 Worker 地址和配置的 X-Key。同步码相当于空间访问钥匙，请使用随机长密码并妥善保存。密码本身不会上传。

</details>

<details>
<summary><strong>编辑菜品、路线与照片</strong></summary>

菜品和路线位于 `assets/data.js`，英文内容位于 `assets/data-en.js`。菜品 ID 也用于关联照片，例如 `images/pho-bo__01.jpg`。

首页使用仓库内的 `assets/pho-hero.jpg`。个人上传的其他照片和本地状态默认保存在设备上，不会自动提交到仓库。需要整理照片时，可使用 `tools/` 中的处理脚本。

</details>

## English

Use [Vietnam Eats](https://miras-1688.github.io/Vietnam-Eats/?lang=en) to explore 115 dishes and [seven food routes](https://miras-1688.github.io/Vietnam-Eats/plan.html?lang=en#routes). Choose a city above or select a dish to see its Vietnamese name, typical price and serving tips. Save dishes to try and keep a [photo journal](https://miras-1688.github.io/Vietnam-Eats/plan.html?lang=en#album).

The guide works offline after your first visit. Records stay on your device by default. Cloud sync is optional. Keep your sync code private.

Open `index.html` directly or run `node server.js` with Node.js 18+ for the local photo service. GitHub Pages serves the site without a build step.

## License

MIT.
