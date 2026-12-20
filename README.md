# Matière

**Bắt đầu ngay (30 giây):** mở `gradient-texture.html` bằng Chrome hoặc Edge, bấm một mẫu ở thanh dưới, rồi bấm **Tải SVG vector**.

Matière là tool tạo texture gradient để in ấn. Toàn bộ tool nằm trong **một file HTML**, chạy offline và không cần cài gì.

---

## 1. Đưa lên web (2 phút)

1. Up `gradient-texture.html` lên host (Netlify, Vercel, GitHub Pages hay host riêng đều được).
2. Muốn link gọn thì đổi tên file thành `index.html`.
3. Mở link, bấm thử một mẫu. Artwork đổi màu nghĩa là tool đã chạy.

Mỗi lần có bản mới: up đè lên file cũ là xong.

---

## 2. Làm một file in (5 phút)

1. **Chọn mẫu:** bấm một trong 16 mẫu ở thanh dưới.
2. **Chọn hình dạng:** mục *Hình dạng*, hoặc chọn *Ảnh của bạn* để dùng ảnh riêng.
3. **Chỉnh màu:** mục *Gradient map*. Bấm vào dải màu để thêm điểm, kéo điểm để đổi vị trí, bấm ô tròn để chọn màu.
4. **Chọn khổ:** mục *Khổ in*: A4, A3, A5… hoặc tự nhập kích thước, kèm bù xén.
5. **Xuất file:** bấm **Tải SVG vector** để in, hoặc **Tải PNG** (150, 300 hoặc 600 DPI).

Kéo chuột trên artwork để dịch hoạ tiết. Làm sai thì bấm **Hoàn tác**.

---

## 3. Có gì để chỉnh

| Nhóm | Gồm |
|---|---|
| Hình dạng | 7 kiểu tự sinh, hoặc ảnh của bạn |
| Gradient map | Điểm màu, mã hex, đảo chiều, lặp dải, 12 bảng màu sẵn |
| Noise | Độ mạnh, cỡ hạt, bụi phim |
| Biến dạng | Kính sọc, ô kính, kính tròn, sóng, xoáy |
| Bề mặt | Halftone, dither, khắc nét, rải hạt, ASCII, đường đồng mức |

---

## 4. Trước khi gửi in (đọc 1 phút)

- **SVG là hệ RGB.** Đổi sang CMYK trong Illustrator trước khi in. Cyan và tím rực sẽ xỉn đi, nên in thử 1 tờ trước.
- **Noise mịn làm file nặng.** A4 có noise nặng khoảng 2–6 MB, hạt nhỏ nhất lên tới 31 MB. Illustrator bị lag thì tăng *Cỡ hạt* hoặc xuất PNG 300/600 DPI.
- **Halftone, dither, đồng mức nhẹ:** chỉ 0,1–0,4 MB.
- **Chốt màu bằng file đã xuất**, đừng nhìn màu trên màn hình tool vì nền tool cũng đổi màu theo artwork.

---

## 5. Phím tắt

| Phím | Tác dụng |
|---|---|
| ← → | Chỉnh thanh trượt hoặc ô màu đang chọn |
| PageUp / PageDown | Nhảy nhanh trên thanh trượt |
| Shift + mũi tên | Nhảy xa hơn trong bảng chọn màu |
| Esc | Đóng bảng chọn màu |
| Tab | Chuyển giữa các ô |

---

## 6. Trình duyệt và font

- **Chrome, Edge:** đầy đủ hiệu ứng kính, danh sách thả xuống dạng kính, ống hút màu.
- **Safari, Firefox:** tool vẫn chạy, nhưng kính mờ thường và danh sách thả xuống dùng kiểu gốc.
- **Font:** Mac và iPhone hiện San Francisco. Máy Windows đã cài *SF Pro Display* cũng hiện San Francisco, máy chưa cài thì hiện Inter.
- **Cài SF trên Windows:** chọn hết file `.otf` trong thư mục SF Pro Display, chuột phải rồi bấm *Install for all users*, sau đó mở lại trình duyệt.
- **Không nhúng được SF vào file**, vì giấy phép của Apple cấm phát tán font này trên web.

---

**Việc tiếp theo (1 phút):** up `gradient-texture.html` lên host rồi bấm thử mẫu *Sương tím*.
