# Cập nhật sản phẩm L&L

1. Mở `products/BANG-CAP-NHAT-SAN-PHAM-V2.xlsx`; điền thông tin ở trang **SanPham**, giữ nguyên mã SKU.
2. Ở **MauVaAnh**, nhập từ 1 màu trở lên cho mỗi sản phẩm. Mỗi màu cần ít nhất 3 ảnh; công cụ chỉ nhập tối đa 12 ảnh theo số thứ tự. Ảnh đầu tiên là ảnh đại diện màu đó, trừ khi có cấu hình `products/anh-dau.csv`.
3. Kéo ảnh gốc (JPG, PNG, WebP hoặc HEIC nếu máy đọc được) vào thư mục ghi ở cột **Thư mục ảnh**, đặt tên `1.jpg`, `2.jpg`… theo thứ tự.
4. Bấm `CAP-NHAT-SAN-PHAM.bat` ở thư mục dự án. Chế độ thử chỉ kiểm tra, không ghi tệp: chạy `npm.cmd --prefix web run nhap-san-pham -- --thu`. Công cụ không ghi trạng thái ngược vào Excel.
5. Đọc `products/BAO-CAO-CAP-NHAT.txt`. Sản phẩm thiếu thông tin hoặc ảnh sẽ giữ nguyên dữ liệu đang bán; bổ sung rồi chạy lại.

Ở cột **Video/ghi chú**, để trống sẽ giữ video đang có trong `products.csv`. Nếu muốn xóa video, nhập chính xác `XOA`.

Video quay dọc: đặt tên tệp kết thúc bằng `-doc.mp4` và để ảnh bìa `.webp` cùng tên trong `products/anh/`; web tự dùng khung dọc.

Giá và tồn tổng nằm trong `products/products.csv`; màu, tồn từng màu và toàn bộ ảnh nằm trong `products/mau-anh.csv`. Bản sao dữ liệu trước cập nhật được giữ trong `products/sao-luu/` (10 bản gần nhất).

`products/bo-qua-anh.csv` dùng cột `sku,mau,tep,ly_do` để loại ảnh cụ thể trước khi giới hạn 12 ảnh. `products/anh-dau.csv` dùng cột `sku,mau,tep` để chọn ảnh đại diện màu.
