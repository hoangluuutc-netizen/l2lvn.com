# Cập nhật sản phẩm L&L

1. Mở `products/BANG-CAP-NHAT-SAN-PHAM-V2.xlsx`; điền thông tin ở trang **SanPham**, giữ nguyên mã SKU.
2. Ở **MauVaAnh**, thêm ít nhất 3 màu cho mỗi sản phẩm. Mỗi màu cần 4–12 ảnh; ảnh số 1 là ảnh đại diện màu đó.
3. Kéo ảnh gốc (JPG, PNG, WebP hoặc HEIC nếu máy đọc được) vào thư mục ghi ở cột **Thư mục ảnh**, đặt tên `1.jpg`, `2.jpg`… theo thứ tự.
4. Đóng Excel rồi bấm `CAP-NHAT-SAN-PHAM.bat` ở thư mục dự án. Chế độ thử chỉ kiểm tra, không ghi tệp: chạy `npm.cmd --prefix web run nhap-san-pham -- --thu`.
5. Đọc `products/BAO-CAO-CAP-NHAT.txt`. Sản phẩm thiếu thông tin hoặc ảnh sẽ giữ nguyên dữ liệu đang bán; bổ sung rồi chạy lại.

Ở cột **Video/ghi chú**, để trống sẽ giữ video đang có trong `products.csv`. Nếu muốn xóa video, nhập chính xác `XOA`.

Video quay dọc: đặt tên tệp kết thúc bằng `-doc.mp4` và để ảnh bìa `.webp` cùng tên trong `products/anh/`; web tự dùng khung dọc.

Giá và tồn tổng nằm trong `products/products.csv`; màu, tồn từng màu và toàn bộ ảnh nằm trong `products/mau-anh.csv`. Bản sao dữ liệu trước cập nhật được giữ trong `products/sao-luu/` (10 bản gần nhất).
