# Tham khảo giao diện — 4 thương hiệu đồ da (khảo sát 02–03/12/2026)

> Mục đích: học **cách tổ chức & trải nghiệm**, rồi làm bản **nguyên bản** cho 2Dragon. Không sao chép code, chữ, ảnh, nhận diện.

| Thương hiệu | Đã xem | Ghi chú |
| --- | --- | --- |
| **Montblanc** (quốc tế, xa xỉ) | Trang chủ (trình duyệt) | Bản tải trang tự động bị chặn; xem trực tiếp được trang chủ |
| **Bellroy** (quốc tế, Úc) | Trang chủ, Ví, Quà tặng, Quà doanh nghiệp, 1 sản phẩm, Bảo hành | Danh sách sản phẩm tải bằng JS nên không đọc được thẻ/giá |
| **Leonardo** (Việt Nam) | Trang chủ, 1 thắt lưng | |
| **Lethnic** (Việt Nam) | Trang chủ | Trang sản phẩm, khắc tên, doanh nghiệp bị chặn (429/403) |

## Điểm đáng học
- **Montblanc — vẻ sang:** chữ gần đen `#272727` trên nền trắng ngà, một họ chữ sans thanh, tiêu đề **in hoa giãn chữ (~1px)**, nút **vuông góc**, ảnh/video tràn màn hình, thanh trên cùng 1 dòng ưu đãi giao hàng. Lối vào theo **dịp quà**: "Quà cho anh / Quà cho chị", "Quà cá nhân hóa", "Món quà nhỏ". Cuối trang: **Tìm cửa hàng · Cần hỗ trợ · Nghệ thuật tặng quà**.
- **Bellroy — rõ ràng & tin cậy:** dải giá trị (chất liệu, bảo hành, "đẹp hơn theo thời gian"), lối tắt *Bán chạy / Mới / Bộ quà*, **hướng dẫn size theo thứ bạn mang theo**, trang **quà doanh nghiệp 3 bước** + form (khoảng số lượng <25 / 25–49 / 50–99 / 100–299 / 300+, hạn giao, ngân sách, có in logo?), **dập nổi logo**, bảo hành ghi rõ điều được/không được bảo hành (hao mòn, patina là tự nhiên).
- **Leonardo — thói quen khách Việt:** hero video theo **bộ sưu tập**, **Bộ quà tặng** có giá gốc/giá giảm, ô danh mục, chọn **kiểu da bằng ảnh nhỏ + tên**, chọn **đóng gói (thường / hộp quà)** ngay cạnh nút mua, tab *Mô tả | Thông số | Giao hàng & Bảo hành*, giao hỏa tốc HN/HCM, hotline + Zalo + giờ làm việc, huy hiệu Bộ Công Thương.
- **Lethnic — dịch vụ:** thanh thông báo dẫn tới **quà tặng doanh nghiệp**, menu **KHẮC TÊN** nổi bật, quà theo đối tượng (cha, nam, dưới 500K), **blog kiến thức các loại da** (Pull Up, Nappa, Crazy Horse…), dải dịch vụ: cá nhân hóa · gói quà & viết thiệp · hỗ trợ đa kênh · giao hỏa tốc.

## Áp dụng cho 2Dragon (ưu tiên điểm chung nhiều trang cùng dùng)
1. Thanh trên cùng 1 dòng: "Miễn phí giao hàng toàn quốc · Giao hỏa tốc Hà Nội". (Montblanc, Leonardo, Lethnic)
2. Hero ảnh/video tràn màn hình theo **bộ sưu tập**, 1 nút duy nhất. (cả 4)
3. Lối vào **quà tặng theo dịp/đối tượng** + **bộ quà** có hộp & thiệp. (cả 4)
4. Ô danh mục có ảnh. (Leonardo, Lethnic, Bellroy)
5. Trang sản phẩm: chọn **màu/kiểu da bằng ảnh nhỏ + tên**, **size giày dép + bảng size**, **chọn đóng gói (thường / hộp quà)**, tab Mô tả · Thông số · Giao hàng & Bảo hành.
6. **Cá nhân hóa** là mục menu riêng: chọn kiểu (khắc tên / miếng da tạo hình / tag) → nhập nội dung → xem trước → gửi yêu cầu, báo giá + **đặt cọc qua Zalo**.
7. **Quà tặng doanh nghiệp**: quy trình 3 bước + form khoảng số lượng, hạn, ngân sách, có in logo, liên hệ Zalo.
8. **Câu chuyện chất liệu**: "Da bò thật — có chứng nhận" kèm ảnh giấy chứng nhận + bài kiến thức về da; nói rõ hao mòn/đổi màu theo thời gian là tự nhiên.
9. Cuối trang: **Ghé cửa hàng Hà Nội** (bản đồ, giờ) · Cần hỗ trợ (Zalo/gọi) · Nghệ thuật tặng quà.
10. Chữ tiêu đề in hoa giãn chữ, nút vuông/bo rất nhẹ, nhiều khoảng trắng — cảm giác sang.

## Tránh
- "100% da thật", "số 1", "giá tốt nhất chỉ có tại…"; giá gốc gạch ngang không có thật.
- Tên chất liệu mơ hồ ("vân da Taiga") — ghi rõ "Da bò thật – [loại]".
- Popup giảm giá/popup thoát trang trên điện thoại; đăng ký email lặp lại.
- Nhiều số hotline khác nhau — chỉ dùng **0353 458 838**.
- Thông tin sản phẩm chỉ hiện bằng JavaScript (mất SEO, chậm 4G) — Astro render sẵn HTML.
