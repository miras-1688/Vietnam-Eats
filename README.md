<div align="center">

<img src="assets/icon-512.png" width="92" alt="越南食单斗笠图标">

# 越南食单 · Vietnam Eats

<a href="https://miras-1688.github.io/Vietnam-Eats/">
  <img src="docs/intro-glass-v2.svg" width="920" alt="越南食单：115道越南美食、北中南三区、7条路线；可收藏、打卡和记录照片，按地区找菜，跟路线品尝越南街头美食。">
</a>

<a href="https://miras-1688.github.io/Vietnam-Eats/">
  <img src="docs/home-travel.png" width="920" alt="越南食单首页实机预览，展示越南菜推荐、旅行路线与个人打卡进度">
</a>

<sub>打开网页就能浏览菜品和路线；在手机上添加到主屏幕，随走随查。</sub>

[打开在线食单](https://miras-1688.github.io/Vietnam-Eats/) · 简体中文 · [English](#english) · [Tiếng Việt](README.vi.md)

</div>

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

## 看看里面

- **115 道菜**，按城市、地区、类别和用餐时段浏览，附越南语名、参考价与吃法。
- **7 条路线**，查看沿途菜品，或将整条路线加入想吃清单。
- **美食日记**，记录日期、花费、个人评分和照片，按日期回看。
- **随身使用**，支持深浅色、中文和英文，首次联网访问后可离线浏览。

<a href="https://miras-1688.github.io/Vietnam-Eats/plan.html">
  <img src="docs/food-travel.png" width="920" alt="食单页面，包含菜名、价格、吃法和筛选工具">
</a>

## 本地运行

浏览静态页面可以直接打开 `index.html`。要使用本地照片服务，安装 Node.js 18 或以上版本后运行

```bash
node server.js
```

打开终端显示的地址。Windows 也可以双击 `start.bat`。

本地服务默认监听局域网，供手机传图使用。仅供本机访问时，可在 PowerShell 中运行

```powershell
$env:HOST = "127.0.0.1"
node server.js
```

## 部署

Fork 仓库后，在 **Settings → Pages** 中选择 `main` 分支和 `/` 目录。站点使用原生 HTML、CSS 和 JavaScript，无需构建步骤。

可选的 Cloudflare Worker 位于 `worker/`。部署步骤如下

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

## 内容与照片

菜品和路线位于 `assets/data.js`，英文内容位于 `assets/data-en.js`。菜品 ID 也用于关联照片，例如 `images/pho-bo__01.jpg`。

首页使用仓库内的 `assets/pho-hero.jpg`。个人上传的其他照片和本地状态默认保存在设备上，不会自动提交到仓库。需要整理照片时，可使用 `tools/` 中的处理脚本。

## English

Vietnam Eats is a static Vietnamese food guide with 115 dishes, seven routes, a wishlist and a dated food journal.

[Open the guide](https://miras-1688.github.io/Vietnam-Eats/) · [Tiếng Việt](README.vi.md)

Open `index.html` to browse, or run `node server.js` with Node.js 18+ for the local photo service. GitHub Pages can serve the site directly. Cloud sync is optional and uses the Worker in `worker/`. Keep your sync code private.

## License

MIT.
