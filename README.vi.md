<div align="center">

<img src="assets/icon-512.png" width="120" alt="logo">

# Thực Đơn Việt Nam · 越南食单

**115 món ăn Việt · ba miền Bắc – Trung – Nam · ăn đến đâu đánh dấu đến đó**

Trang tĩnh thuần HTML/CSS/JS, không framework, không bước build.
Sau lần mở online đầu tiên, có thể xem danh sách và lộ trình khi offline.

[**Mở bản online**](https://miras-1688.github.io/Vietnam-Eats/) · [Giao diện](#giao-diện) · [Cách dùng](#cách-dùng) · [Tự triển khai](#tự-triển-khai)

[简体中文](README.md) · [English](README.md#english) · **Tiếng Việt**

</div>

## Từ Bắc vào Nam

Chọn một thành phố để xem từng món trên đường đi. Bạn có thể lưu cả lộ trình vào danh sách món muốn thử.

<p align="center">
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html#route-0"><img src="docs/route-hanoi.svg" width="246" alt="Hà Nội, nửa ngày ở phố cổ"></a>
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html#route-2"><img src="docs/route-hue.svg" width="246" alt="Một ngày ăn vặt ở Huế"></a>
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html#route-4"><img src="docs/route-saigon.svg" width="246" alt="Một ngày ở Sài Gòn"></a>
</p>

[Khám phá cả 7 lộ trình](https://miras-1688.github.io/Vietnam-Eats/plan.html#routes)

> [!NOTE]
> Mở là dùng được, không cần đăng ký, không cần cài. Muốn đồng bộ lên cloud thì đặt một mật khẩu; không đặt cũng được, dữ liệu chỉ nằm trên thiết bị này.

---

## Giao diện

![trang chủ](docs/home-travel.png)

| Danh sách món | Tải ảnh trên điện thoại |
|---|---|
| ![danh sách](docs/food-travel.png) | ![tải ảnh](docs/upload.png) |
| 115 món, xem dạng thẻ hoặc theo khu vực, mở ra để xem chi tiết và đánh dấu | Chọn món → chụp ảnh → tự động xoay, thêm viền trắng, nén về 1600×1200 |

## Có gì bên trong

- **115 món**, chia 5 nhóm: bún phở / món chính / ăn vặt đường phố / cà phê & đồ uống / tráng miệng & trái cây
- Mỗi món ghi rõ: tên tiếng Việt, tên tiếng Trung, ăn ở đâu, giá tham khảo, **cách ăn**
- **Hai kiểu xem**: dạng thẻ, hoặc nhóm theo thành phố (Hà Nội 9/25, Huế, Hội An…)
- **7 lộ trình**: phố cổ, Hồ Tây, một ngày ăn vặt Huế, Hội An – Đà Nẵng, một ngày Sài Gòn, khu sinh viên, danh sách "can đảm"
- **Mẹo gọi món**: không rau, ít đường, phở bán hết là nghỉ
- **Nhật ký ảnh**: ảnh được xử lý tự động, món có ảnh tự động tính là đã ăn
- **Nhật ký ăn uống**: lưu ngày ăn, chi phí và đánh giá của bạn

## Món đã ăn

Chọn một món để xem giá tham khảo và cách ăn.

<p align="center">
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html?focus=pho-bo"><img src="docs/showcase/pho-bo.jpg" width="238" alt="Phở bò"></a>
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html?focus=bun-bo-hue"><img src="docs/showcase/bun-bo-hue.jpg" width="238" alt="Bún bò Huế"></a>
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html?focus=com-tam"><img src="docs/showcase/com-tam.jpg" width="238" alt="Cơm tấm"></a>
</p>

<p align="center">
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html?focus=bun-cha"><img src="docs/showcase/bun-cha.jpg" width="238" alt="Bún chả"></a>
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html?focus=pho-ga"><img src="docs/showcase/pho-ga.jpg" width="238" alt="Phở gà"></a>
  <a href="https://miras-1688.github.io/Vietnam-Eats/plan.html?focus=mien-ga"><img src="docs/showcase/mien-ga.jpg" width="238" alt="Miến gà"></a>
</p>

## Cách dùng

Mở [bản online](https://miras-1688.github.io/Vietnam-Eats/), trong Safari/Chrome chọn **Thêm vào màn hình chính**.

1. **Đồng bộ (tùy chọn)** — đặt mật khẩu nếu muốn dùng chung nhật ký trên nhiều thiết bị
2. **Trang danh sách** — chạm vào món, xem cách ăn, bấm "đánh dấu"
3. **Trang tải ảnh** — chạm món → `＋` → chụp ảnh
4. Sau lần mở online đầu tiên, danh sách và lộ trình có thể xem offline; ảnh mới được giữ trên máy rồi **tự tải lên khi có mạng**

> Mật khẩu không được gửi lên máy chủ, nhưng mã đồng bộ được gửi theo yêu cầu và là chìa khóa truy cập không gian. Với dịch vụ mặc định, ai có mã đều có thể truy cập và thay đổi dữ liệu; Worker riêng có thể dùng `SHARED_KEY` để bảo vệ các API. Hãy dùng mật khẩu ngẫu nhiên dài, lưu mã trong trình quản lý mật khẩu. Máy chủ không thể khôi phục nếu bạn quên.

## Tự triển khai

1. Fork repo này
2. Settings → Pages → Branch `main`, thư mục `/`
3. Xong. Hoàn toàn tĩnh, không cần máy chủ — **người lạ mở vào vẫn đánh dấu và tải ảnh được** (dữ liệu lưu trên máy của họ)

Muốn đồng bộ nhiều thiết bị thì triển khai thêm một Cloudflare Worker (gói miễn phí là đủ):

```bash
cd worker
cp wrangler.toml.example wrangler.toml
npx wrangler login
npx wrangler kv namespace create FOOD   # điền id trả về vào wrangler.toml
npx wrangler secret put SHARED_KEY     # tùy chọn: bảo vệ API riêng
npx wrangler deploy
```

Trong trang tải ảnh → đồng bộ cloud → Worker riêng, nhập địa chỉ Worker và X-Key nếu bạn đã đặt `SHARED_KEY`.

## Chạy trên máy

Chỉ để xem: mở `index.html`.

Muốn quản lý ảnh trên máy (Node 18+, không thư viện ngoài):

```bash
node server.js     # → http://localhost:8787/
```

## Sửa nội dung

Toàn bộ món nằm trong `assets/data.js`:

```js
{ id: "bun-bo-hue", vn: "Bún bò Huế", zh: "顺化牛肉粉",
  cat: "noodle", region: "trung", area: "顺化",
  price: "50–80k", rating: 5,
  tip: "…" }
```

- `cat`: `noodle` `rice` `snack` `drink` `sweet`
- `region`: `bac` Bắc / `trung` Trung / `nam` Nam / `all` toàn quốc

## Ảnh

Repo có ảnh minh họa cho tài liệu; **ảnh cá nhân của bạn không được đưa lên repo**, chỉ lưu trên thiết bị hoặc cloud tùy chọn.

## Người đóng góp

- **[@miras-1688](https://github.com/miras-1688)** — nội dung, ý tưởng, kiểm thử
- **DeepSeek** — viết mã

## Giấy phép

MIT.
