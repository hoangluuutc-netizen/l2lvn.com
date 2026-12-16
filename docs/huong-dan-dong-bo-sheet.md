# Hướng dẫn đồng bộ Sheet với Pancake

Thực hiện bằng tài khoản Google đang quản lý Apps Script và Google Sheet. Lần chạy đầu chỉ để kiểm tra và đối chiếu; chỉ bật lịch sau khi xác nhận dữ liệu đúng.

Đồng bộ **chỉ đọc** dữ liệu từ Pancake và ghi vào ba tab `Don Pancake`, `Lịch sử mua`, `Dữ Liệu KH`. Không đổi gì trên web, trên Pancake hay ở tab đơn web.

## 1. Thêm tệp đồng bộ vào Apps Script

1. Mở dự án Apps Script đang nhận đơn từ website.
2. **Giữ nguyên `Code.gs`, không sửa.**
3. Nhấn dấu **+** cạnh Tệp, chọn **Tập lệnh**, đặt tên `DongBo`, rồi dán toàn bộ `docs/apps-script/DongBo.gs`. Nhấn **Lưu**.
4. Vào **Cài đặt dự án** (biểu tượng bánh răng) → **Múi giờ**, chọn `GMT+07:00` (Việt Nam).
5. Vào **Thuộc tính tập lệnh** → **Thêm thuộc tính tập lệnh**. Thêm:
   - `PANCAKE_API_KEY`: khóa API do chủ shop lấy từ Pancake.
   - `PANCAKE_SHOP_ID`: `101133660`.

   Không gửi khóa API qua email/hội thoại và không dán khóa vào mã nguồn.

## 2. Chạy thử và đối chiếu

1. Chọn hàm `kiemTraTruong` trong danh sách hàm, nhấn **Chạy** và cấp quyền khi Google hỏi. Nhật ký chỉ ghi trạng thái có/không của trường và tên nguồn đơn.
2. Chọn `dongBoNgay` rồi nhấn **Chạy**. Lượt đầu có thể cần nhiều lần chạy để xử lý lịch sử; tiến độ được lưu để lượt sau tiếp tục.
3. Mở các tab `Don Pancake`, `Lịch sử mua`, `Dữ Liệu KH`; đối chiếu một số đơn với Pancake, nhất là mã nguồn, trạng thái nhận hàng, ngày bảo hành, sản phẩm hoàn một phần và SĐT bị che.
4. Kiểm tra các cột nhập tay trong `Dữ Liệu KH`. Chúng được gắn theo `Khóa KH` và giữ nguyên khi danh sách thay đổi hoặc sắp xếp.

Nếu tab có tiêu đề lạ, đồng bộ sẽ dừng để bảo toàn dữ liệu. Hãy nhờ người quản lý kiểm tra tiêu đề trước khi chạy lại.

**Không bấm Triển khai lại.** Bản nhận đơn web đang chạy giữ nguyên.

## 3. Giới hạn chia sẻ và bật lịch

1. Trong Google Sheet, nhấn **Chia sẻ** và đặt quyền truy cập chung là **Hạn chế**. Thêm từng tài khoản Google được phép xem.
2. Trong Google Sheet, vào **Tệp** → **Cài đặt** → **Múi giờ**, chọn `GMT+7` (Việt Nam), rồi lưu cài đặt.
3. Sau khi đã đối chiếu dữ liệu, chọn `batLichDongBo` rồi **Chạy** một lần. Lịch chạy mỗi 15 phút; hàm không tạo lịch trùng.
4. Muốn dừng đồng bộ định kỳ, chọn `tatLichDongBo` rồi **Chạy**.

L&L chỉ gửi tin chúc mừng hoặc ưu đãi cho khách đã đồng ý nhận. Không dùng Sheet để gửi tin tự động.
