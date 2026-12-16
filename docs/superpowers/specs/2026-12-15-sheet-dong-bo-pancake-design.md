# LL-M20 · Google Sheet đồng bộ theo Pancake và hồ sơ khách hàng

Ngày: 15/12/2026 · Trạng thái: chờ chủ shop duyệt

## Đổi hướng 15/12/2026 (thay các mục mâu thuẫn bên dưới)
Chủ shop: chỉ **nhận thông tin về** để theo dõi khách. Không đổi gì tác động lên web hay Pancake: không cập nhật tab `Don hang` (trang tra cứu đơn đọc tab này), không sửa `Code.gs`, không triển khai lại web app, không sửa chính sách bảo mật.

## Mục đích
Chủ shop dùng Sheet để **chăm sóc khách hàng** (bảo hành, sinh nhật, mua lại) và **xem báo cáo**. Pancake là nguồn gốc; Sheet là bản sao tự cập nhật **15 phút/lần**. Không ghi ngược từ Sheet vào Pancake.

## Chủ shop đã chốt
- Lấy **mọi đơn**, mọi kênh, cả đơn cũ và đơn bán trực tiếp nhập trên Pancake.
- Có thông tin bảo hành và số ngày còn lại; có ngày sinh nếu thu thập được.
- Tab `Dữ Liệu KH` (đang trống) nằm cùng tệp với tab đơn hàng.
- Sheet chỉ mở được khi đăng nhập tài khoản Google.

## Không làm
Không gửi tin nhắn tự động; không sửa đơn trên Pancake; không đổi giá, sản phẩm, giao diện đặt hàng.

## Cách làm (đã cân nhắc)
| Cách | Ưu | Nhược |
|---|---|---|
| **A. Apps Script tự hỏi Pancake mỗi 15 phút** (chọn) | Không thêm dịch vụ, không tốn phí; lỡ một lượt thì lượt sau tự bù | Chậm tối đa 15 phút |
| B. Pancake báo ngay (webhook) → web → Sheet | Gần tức thì | Phức tạp, sự kiện có thể mất, vẫn cần A để lấy đơn cũ |
| C. Cloudflare Worker chạy định giờ | Code cùng kho web | Thêm một thành phần phải vận hành |

## Các tab
1. **`Don hang`** (đang có, đơn web): giữ nguyên cột; cập nhật `Trạng thái` và thông tin giao hàng theo Pancake, khớp bằng mã đơn web / mã Pancake. Trang tra cứu đơn nhờ đó hiện trạng thái mới.
2. **`Don Pancake`** (mới): mỗi đơn một dòng, mọi kênh. Mã đơn, ngày tạo, ngày cập nhật, kênh, khách, SĐT, địa chỉ, sản phẩm, số lượng, tiền, trạng thái, hãng vận chuyển, mã vận đơn, tên và SĐT bưu tá.
3. **`Lịch sử mua`** (mới): mỗi sản phẩm đã mua một dòng. Ngày nhận, ngày hết bảo hành, số ngày còn lại.
4. **`Dữ Liệu KH`**: mỗi khách một dòng (gộp theo SĐT).
   - Tự động: tên, SĐT, địa chỉ mới nhất, sản phẩm đã mua, tổng số lượng, số đơn, tổng tiền, ngày mua đầu/gần nhất, kênh mua, hãng vận chuyển và bưu tá gần nhất, mã vận đơn và trạng thái đơn gần nhất, số đơn nhận / hoàn, tỷ lệ nhận, bảo hành gần hết nhất (ngày hết, số ngày còn lại), nhóm khách.
   - Nhập tay, **không bao giờ bị ghi đè**: ngày sinh, đồng ý nhận tin, dịp tặng quà, ghi chú.
   - Báo cáo giai đoạn 1: lọc/sắp xếp ngay trên tab. Tab tổng hợp làm sau nếu cần.

## Quy tắc tính
- **Bảo hành:** 12 tháng tính từ ngày đơn chuyển sang "Đã nhận hàng"; đơn bán trực tiếp không có bước giao thì tính từ ngày tạo đơn. Đơn hủy, hoàn: không bảo hành. Số ngày còn lại là công thức, tự đổi mỗi ngày.
- **Tỷ lệ nhận:** đơn đã nhận / (đã nhận + hoàn), tính từ đơn của shop trên Pancake. Đơn đang giao và đơn hủy không tính.
- **Kênh:** đổi mã nguồn của Pancake sang Web / Facebook / Shopee / TikTok / Tại cửa hàng theo danh sách nguồn của shop; mã lạ ghi nguyên.
- **Nhóm khách:** Hay hoàn (≥2 đơn hoàn và tỷ lệ nhận <70%); Quay lại (≥2 đơn nhận); còn lại: Mới.
- SĐT bị sàn che: xếp theo mã khách Pancake, ghi "SĐT bị che", không gộp đoán.

## Chưa chắc, phải kiểm bằng dữ liệu thật ở lượt chạy đầu
- Bưu tá: tài liệu Pancake có trường `partner.delivery_name`, `partner.delivery_tel` nhưng để trống. Không có thì cột để trống.
- Ngày sinh: tài liệu đã đọc không nói Pancake trả ngày sinh. Có thì lấy, không thì nhập tay.
- Mã nguồn đơn (`order_sources`) và thời điểm "đã nhận" trong `status_history`.

## Bảo mật và pháp lý
- Khóa API Pancake do chủ shop tự dán vào Thuộc tính tập lệnh của Apps Script; không vào mã, Git hay hội thoại.
- Chủ shop đặt chia sẻ tệp ở chế độ **Hạn chế**, thêm từng tài khoản Google được xem.
- Chính sách bảo mật hiện nói chỉ dùng thông tin để giao hàng và bảo hành, lưu đến hết bảo hành. Dùng để chăm sóc, chúc sinh nhật, tặng quà là **mục đích mới**: phải sửa chính sách trên web (đẩy web, hỏi trước) và chỉ nhắn khách đã đồng ý. Nên rà theo luật bảo vệ dữ liệu cá nhân hiện hành.

## Kiểm thử và bàn giao
Phần ghép và tính (gộp khách, bảo hành, tỷ lệ, không ghi đè cột nhập tay) viết thành hàm thuần, có test chạy bằng dữ liệu giả. Chủ shop dán mã vào Apps Script theo hướng dẫn, chạy thử một lượt, đối chiếu vài đơn với Pancake rồi mới bật lịch 15 phút. Đơn web mới vẫn vào `Don hang` như hiện nay.

## Người làm tự quyết
Tên hàm, cách chia lượt khi tải đơn cũ (tránh quá giới hạn 6 phút của Apps Script), định dạng bảng.
