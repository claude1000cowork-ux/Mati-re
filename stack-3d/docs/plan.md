# Trang chồng ảnh 3D — Implementation Plan

**Goal:** 1 trang HTML offline: 17 ảnh xếp chéo 3D trên nền trắng, cuộn trượt theo đường chéo, hover nhô ra, bấm phóng to, lọc theo nhóm, INDEX = lưới phẳng.
**Architecture:** CSS 3D (perspective container) + 1 vòng rAF tính transform từng thẻ từ các tham số (x,y,z,ry,rx,s) đã ease; 3 chế độ (stack / open / grid) nội suy tham số.
**Tech:** HTML/CSS/JS thuần, không thư viện. Bản xuất: ảnh nhúng data URI.
**Spec:** thiết kế đã duyệt trong thread (2026-12-20).

## Global Constraints
- Không thư viện ngoài, chạy được qua file://.
- Nhóm: TẠP CHÍ 11,12,14 · MANGA 02,04,06,09,10 · POSTER 01,07,13,16 · ẢNH 03,05,08,15,17.
- Menu: PROJECTS / STUDIO / CONTACT; OVERVIEW / INDEX; lọc ALL + 4 nhóm kèm số.

## Review Focus
1. Lọc khi đang mở 1 ảnh không thuộc nhóm → đóng ảnh trước.
2. Cuộn quá đầu/cuối → kẹp, không trắng màn.
3. Đổi kích thước cửa sổ → bố cục tính lại.
4. Cảm ứng (kéo) trên điện thoại.
5. Esc / bấm nền đóng ảnh, đóng panel STUDIO/CONTACT.

## Tasks
1. Ảnh: nén ≤1000px → img/01..17.jpg (xong).
2. index.html: scene + vòng rAF + cuộn (wheel/drag/phím) — kiểm tra bằng ảnh chụp Playwright.
3. Hover/caption, bấm mở/đóng, lọc, INDEX grid, panel — kiểm tra bằng script Playwright bấm thử từng chức năng.
4. Xuất trang-chong-anh.html tự chứa (data URI) + publish artifact.
