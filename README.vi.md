<div align="center">

<img src="assets/icon-512.png" width="120" alt="logo">

# Thực Đơn Việt Nam · 越南食单

**115 món ăn Việt · ba miền Bắc – Trung – Nam · ăn đến đâu đánh dấu đến đó**

Trang tĩnh thuần HTML/CSS/JS, không framework, không bước build, không backend.
Mở trên điện thoại, thêm vào màn hình chính là dùng được như một ứng dụng.

[**Mở bản online**](https://miras-1688.github.io/Vietnam-Eats/) · [Ảnh chụp](#ảnh-chụp) · [Cách dùng](#cách-dùng) · [Tự triển khai](#tự-triển-khai)

[简体中文](README.md) · [English](README.md#english) · **Tiếng Việt**

![món](https://img.shields.io/badge/món%20ăn-115-D9A94A?style=flat-square)
![vùng](https://img.shields.io/badge/vùng-Bắc·Trung·Nam-D9A94A?style=flat-square)
![lộ trình](https://img.shields.io/badge/lộ%20trình-7-D9A94A?style=flat-square)
![tĩnh](https://img.shields.io/badge/tĩnh-thuần-2B2B2B?style=flat-square)
![license](https://img.shields.io/badge/license-MIT-3DA639?style=flat-square)

</div>

> [!NOTE]
> Mở là dùng được, không cần đăng ký, không cần cài. Muốn đồng bộ lên cloud thì đặt một mật khẩu; không đặt cũng được, dữ liệu chỉ nằm trên thiết bị này.

---

## Ảnh chụp

![trang chủ](docs/home.png)

| Danh sách món | Tải ảnh trên điện thoại |
|---|---|
| ![danh sách](docs/list.png) | ![tải ảnh](docs/upload.png) |
| 115 món, xem dạng thẻ hoặc theo khu vực, mở ra để xem chi tiết và đánh dấu | Chọn món → chụp ảnh → tự động xoay, thêm viền trắng, nén về 1600×1200 |

## Có gì bên trong

- **115 món**, chia 5 nhóm: bún phở / món chính / ăn vặt đường phố / cà phê & đồ uống / tráng miệng & trái cây
- Mỗi món ghi rõ: tên tiếng Việt, tên tiếng Trung, ăn ở đâu, giá tham khảo, **cách ăn**
- **Hai kiểu xem**: dạng thẻ, hoặc nhóm theo thành phố (Hà Nội 9/25, Huế, Hội An…)
- **7 lộ trình**: phố cổ, Hồ Tây, một ngày ăn vặt Huế, Hội An – Đà Nẵng, một ngày Sài Gòn, khu sinh viên, danh sách "can đảm"
- **Mẹo gọi món**: không rau, ít đường, phở bán hết là nghỉ
- **Nhật ký ảnh**: ảnh được xử lý tự động, món có ảnh tự động tính là đã ăn
- **Tiến độ**: vòng tròn + thanh tiến trình + thanh theo nhóm, cả ba chạy cùng nhau

## Đã ăn

Vài món trong danh sách đã ăn. Mở trang để xem cách ăn, giá và ăn ở đâu.

| <img src="docs/dish-pho-bo.jpg" width="230"> | <img src="docs/dish-bun-cha.jpg" width="230"> | <img src="docs/dish-bun-bo-hue.jpg" width="230"> |
|:--:|:--:|:--:|
| **Phở bò**<br><sub>Hà Nội · 50–70k</sub> | **Bún chả**<br><sub>Hà Nội · 50–70k</sub> | **Bún bò Huế**<br><sub>Huế · 50–80k</sub> |
| <img src="docs/dish-pho-ga.jpg" width="230"> | <img src="docs/dish-mien-ga.jpg" width="230"> | <img src="docs/dish-com-tam.jpg" width="230"> |
| **Phở gà**<br><sub>toàn quốc · 45–60k</sub> | **Miến gà**<br><sub>toàn quốc · 45–65k</sub> | **Cơm tấm**<br><sub>Sài Gòn · 50–80k</sub> |

## Cách dùng

Mở [bản online](https://miras-1688.github.io/Vietnam-Eats/), trong Safari/Chrome chọn **Thêm vào màn hình chính**.

1. **Đăng nhập đồng bộ** (thanh trên cùng) — nhập một mật khẩu, ảnh và các món đã ăn sẽ lưu lên cloud
2. **Trang danh sách** — chạm vào món, xem cách ăn, bấm "đánh dấu"
3. **Trang tải ảnh** — chạm món → `＋` → chụp ảnh
4. Không có mạng vẫn chụp được: ảnh lưu tạm trên máy và **tự tải lên khi có mạng**

> Mật khẩu không được gửi lên máy chủ, chỉ dùng để tạo một mã không gian riêng — nên **quên là mất**, không có cách khôi phục.

## Tự triển khai

1. Fork repo này
2. Settings → Pages → Branch `main`, thư mục `/`
3. Xong. Hoàn toàn tĩnh, không cần máy chủ — **người lạ mở vào vẫn đánh dấu và tải ảnh được** (dữ liệu lưu trên máy của họ)

Muốn đồng bộ nhiều thiết bị thì triển khai thêm một Cloudflare Worker (gói miễn phí là đủ):

```bash
cd worker
npx wrangler login
npx wrangler kv namespace create FOOD   # điền id trả về vào wrangler.toml
npx wrangler deploy
```

Đổi `DEFAULT_API` trong `assets/app.js` thành địa chỉ Worker của bạn, push một lần là xong.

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

Repo **không chứa ảnh** — danh sách là của chung, ảnh thì mỗi người tự chụp.

## Người đóng góp

- **[@miras-1688](https://github.com/miras-1688)** — nội dung, ý tưởng, kiểm thử
- **DeepSeek** — viết mã

## Giấy phép

MIT.
