# Hướng dẫn tạo Google Sheet nhận đơn riêng cho L&L LUXURY AND LIFESTYLE (l2lvn.com)

> Sheet này hoạt động hoàn toàn độc lập với `2dragon`, tự động ghi nhận đơn website, phí khắc tên/hộp quà/cọc/COD còn lại, nguồn UTM và đã dựng sẵn cột **Mã Pancake / Đẩy POS** để nối Pancake POS bất cứ lúc nào.

## Bước 1 — Tạo Google Sheet mới trên Google Drive của bạn (30 giây)
1. Mở https://sheets.new (đăng nhập tài khoản `hoangluu.utc@gmail.com`).
2. Đổi tên bảng tính ở góc trên trái thành: **`L&L Luxury & Lifestyle - Don hang`**.
3. Copy **Mã Sheet** trên thanh địa chỉ (đoạn nằm giữa `/d/` và `/edit`).

## Bước 2 — Cài Google Apps Script nhận đơn (2 phút)
1. Ngay trong Google Sheet vừa tạo, chọn menu **Tiện ích mở rộng (Extensions) → Apps Script**.
2. Xóa đoạn mã mặc định trong `Code.gs`, copy toàn bộ nội dung tệp `docs/apps-script/Code.gs` của dự án `l2lvn.com` dán vào.
3. *(Tùy chọn)* Điền email nhận thông báo đơn mới ở dòng `var EMAIL_BAO_DON = 'hoangluu.utc@gmail.com';` rồi bấm **Lưu (Ctrl + S)**.
4. Bấm nút **Triển khai (Deploy) → Tùy chọn triển khai mới (New deployment)**:
   - Loại: **Ứng dụng web (Web app)**
   - Thực thi dưới tư cách: **Tôi (Me)**
   - Ai có quyền truy cập: **Bất kỳ ai (Anyone)**
   - Bấm **Triển khai** → cấp quyền → Copy đường dẫn **Web app URL** (dạng `https://script.google.com/macros/s/.../exec`).

## Bước 3 — Gắn URL vào Cloudflare Pages `l2lvn` (30 giây)
1. Vào Cloudflare Dashboard → **Workers & Pages → `l2lvn` → Settings → Variables and Secrets**.
2. Thêm biến mới ở môi trường **Production**:
   - `PUBLIC_ORDER_ENDPOINT` = dán **Web app URL** vừa copy ở Bước 2.
   - *(Khi chạy Facebook Ads)* thêm `PUBLIC_META_PIXEL_ID` = dãy số Meta Pixel của bạn.
   - *(Khi muốn hiện QR chuyển khoản)* thêm `PUBLIC_BANK_ID`, `PUBLIC_BANK_ACCOUNT`, `PUBLIC_BANK_ACCOUNT_NAME`.
3. Vào tab **Deployments** → bấm dấu `...` ở bản mới nhất → **Retry deployment** để áp dụng.
4. Mở `https://l2lvn.com/lp/vi-da-nguyen-khoi` đặt thử 1 đơn → thấy hiện ngay trong tab **Don hang** (đủ cột Nguồn/UTM và Ưu đãi/Quà tặng) là hoàn tất!

### Cột phí dịch vụ mới
- Bản `Code.gs` hiện ghi thêm bốn cột cuối: **Phí khắc tên**, **Phí hộp quà**, **Tiền cọc**, **COD còn lại**. Khi cập nhật mã, dán toàn bộ `docs/apps-script/Code.gs` vào Apps Script và triển khai phiên bản mới.
- Các cột được thêm sau cột Ưu đãi/Quà tặng để giữ nguyên vị trí các cột và thao tác đối soát cũ.

## Kết nối Pancake POS sau này
- Sheet đã có sẵn 2 cột **`Mã Pancake`** (cột T) và **`Đẩy POS`** (cột U) cùng cơ chế chống ghi trùng mã đơn.
- Khi có tài khoản Pancake POS (API Key + Shop ID), bạn làm đúng theo `docs/huong-dan-pancake.md` để bật `PUBLIC_DUNG_API_DON=1` và gắn `DON_KV`.
