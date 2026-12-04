# TASK — 2DR-F1 · Bộ Fanpage 2Dragon Leather (Antigravity)

- **Dự án:** 2Dragon Leather — `D:\AI\Web-face page\2dragon` (làm trong thư mục mới `fanpage/`)
- **Mục tiêu:** bộ tài liệu + ảnh đủ để chủ shop tự tạo và vận hành Fanpage: ảnh đại diện, 2 phương án ảnh bìa, hướng dẫn thiết lập trang, kịch bản Messenger, lịch bài 2 tuần đầu, mẫu quảng cáo. **Không đăng gì thật.**
- **Agent phụ trách:** Antigravity
- **Loại việc:** THIẾT KẾ ẢNH + TÀI LIỆU
- **Điểm:** agy 9/10 · codex 3/10 — **Lý do chọn:** thiết kế ảnh bìa bằng HTML + chụp trình duyệt và viết tài liệu là sở trường Antigravity; Codex không làm thiết kế. Cả hai còn hạn mức.
- **Nhánh Git:** `task/2DR-F1`
- **Trạng thái:** Đang giao

## Đọc trước
- `CLAUDE.md`, `AGENTS.md` của dự án; `brand/ho-so-thuong-hieu.md` (màu, font, giọng văn, thông tin shop, chính sách); `docs/DU_AN.md`.
- Tham khảo **cấu trúc** (không chép nội dung) bộ Fanpage cũ: `D:\AI\Web-face page\tomcashop\fanpage\` (thiet-lap-trang.md, anh/nguon/*.html, messenger/kich-ban.md, posts/2026-11/, ads/mau-quang-cao.md).
- Giao diện web đã làm theo Mẫu C: `web/src/pages/index.astro`, `web/src/styles/global.css`, `web/tools/og.html` — ảnh Fanpage phải cùng tông.

## Sản phẩm cần làm (trong `fanpage/`)
1. `anh/anh-dai-dien.png` 720×720 — lấy từ logo gốc `logo/xuat/avatar-bieu-tuong-1024.png` hoặc `avatar-co-chu-1024.png` (chọn bản dễ đọc ở cỡ nhỏ, ghi lý do). **Không vẽ lại logo.**
2. `anh/anh-bia-a.png`, `anh/anh-bia-b.png` 1640×624 (Facebook) theo Mẫu C · Rồng & Trăng; nguồn HTML ở `anh/nguon/`; chữ chính nằm trong vùng an toàn giữa (hiện đủ cả điện thoại lẫn máy tính). Logo dùng ảnh trong `logo/xuat/`. Ảnh xem trước giả lập điện thoại + máy tính ở `anh/xem-truoc/`.
3. `thiet-lap-trang.md` — tên trang, username gợi ý (vài phương án), mục Giới thiệu ≤255 ký tự, hạng mục trang, nút hành động (Nhắn tin), thông tin liên hệ/địa chỉ/giờ, tab nên bật, câu chào Messenger, các bước tạo trang cho người không rành kỹ thuật.
4. `messenger/kich-ban.md` — lời chào tự động, 6–8 câu hỏi thường gặp + trả lời nhanh (giao hàng, đổi size, bảo hành, khắc tên & đặt cọc, quà doanh nghiệp, xem cửa hàng, thanh toán).
5. `posts/2026-12/` — `lich.csv` (ngày, chủ đề, loại bài, ảnh cần chụp) + 8 bài cho 2 tuần đầu (giới thiệu thương hiệu, từng nhóm sản phẩm, khắc tên, hộp quà, bảo quản đồ da, ghé cửa hàng, quà doanh nghiệp) + 3 kịch bản video ngắn. Chừa chỗ `[ẢNH: ...]` mô tả ảnh cần chụp.
6. `ads/mau-quang-cao.md` — 3 mẫu quảng cáo (nhận tin nhắn, vào web, quà tặng) + gợi ý tệp khách theo `docs/DU_AN.md`. Chỉ là mẫu, không chạy.

## Quy tắc nội dung (bắt buộc)
- Giọng sang trọng, tinh tế, kể chuyện nghề da; kết bằng lời mời nhắn tin/ghé cửa hàng. Xưng hô xen kẽ "anh/chị" và "2Dragon kính chào quý khách". Tiếng Việt có dấu.
- **Không** ghi giá cụ thể (sản phẩm hiện là dữ liệu mẫu) — dùng "giá xem tại website/nhắn tin". Không bịa: số đã bán, đánh giá, năm kinh nghiệm, "xưởng", nguồn gốc da, tên chứng nhận, thời gian giao. Được ghi "da bò thật, có chứng nhận".
- Cấm: "100%", "tốt nhất", "số 1", "cao cấp nhất", "rẻ nhất", "bền vĩnh viễn".
- Chỗ chưa có thông tin (họ tên người bán, link web chính thức, phí hỏa tốc, mức cọc) ghi `[CHỜ CHỦ SHOP]`. Web tạm: `https://2dragon.pages.dev` (chưa lên mạng).
- Điện thoại/Zalo: 0353 458 838. Địa chỉ + giờ theo `brand/ho-so-thuong-hieu.md`.

## Phạm vi
- **Được sửa/tạo:** `fanpage/**`, `HANDOVER.md`.
- **Không chạm:** `web/**`, `logo/**` (chỉ đọc), `products/`, `brand/`, `.env*`. Không đăng nhập Facebook, không đăng bài.

## Kịch bản nghiệm thu (thợ tự làm trước khi bàn giao)
- Mở các ảnh xuất ra, kiểm đúng kích thước; chữ trên ảnh bìa đọc được ở giả lập điện thoại.
- Tự rà từ cấm + điều bịa trong mọi tệp `.md` của `fanpage/`.
- Commit trên `task/2DR-F1` (nếu sandbox chặn `.git` thì ghi rõ trong HANDOVER).

## Làm tiếp
(trống)
