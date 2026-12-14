# Hiện trạng — L&L (l2lvn.com)

> Cập nhật: 10/12/2026. Giữ ≤ 40 dòng, viết đè phần cũ.

## Đang ở đâu
- **14/12: LL-M16 (bảo mật, ẩn khắc tên, khẩu hiệu, bỏ Iron Dragon) + video dọc VD-NM đã gộp `main` và đẩy.** 3 mẫu ví còn lại vẫn dùng video chung.
- **14/12: LL-M15 (an toàn nhận đơn + tên mới) đã gộp `main` và đẩy.** Đơn đi qua `/api/create-order` → Pancake POS (+ bản sao Google Sheet).
- Web L&L đã đẩy GitHub `l2lvn.com` (`main` = 59baa24 trở đi), **đã mở khóa 10/12 (`BAO_TRI=0` trên Cloudflare)** để Bộ Công Thương kiểm tra; đặt hàng vẫn bật. Khóa lại: đặt `BAO_TRI=1` rồi Retry deployment.
- 4 sản phẩm thật; landing page `/lp/vi-da-nguyen-khoi`; khắc chữ 4 bước; banner + thiệp Noel (`PUBLIC_NOEL_BANNER=0` để tắt).
- Bảng chỉnh trực quan (Antigravity, 07/12): chủ shop đã chỉnh màu, chữ, cỡ chữ; lưu ở `web/src/data/giao-dien.json`.
- **LL-M1 (Codex) đã đẩy GitHub 08/12**: nháp không còn đè bản đã lưu, bảng chỉnh chỉ có ở `npm run dev`, chặn trang lạ ghi tệp, tắt Noel không lệch khối, hero 48px trên điện thoại. Test 62/62, build 31 trang, xem thật 375/1280px đạt; chưa chạy e2e.

- **LL-M2 (Codex) + LL-M3 (Antigravity), chủ shop duyệt, đã đẩy GitHub 08/12:** mã chữ cố định, ảnh nhiều cỡ, thang chữ mới, vàng đồng `#B8935A`, ánh nắng trên da, chuyển trang. Ảnh so sánh: `docs/kiem-thu/2026-12-08/`.
- **LL-M4 (Codex) + LL-M5 (Antigravity), chủ shop duyệt, đã đẩy GitHub 08/12:** chỉ hiện danh mục có trong CSV, JSON-LD sản phẩm, thanh mua đáy + túi trượt + vuốt ảnh trên điện thoại. Test 77/77, e2e 80/80 ba lượt. Bán lại giày/dép/thắt lưng/cặp thì gỡ dòng tương ứng trong `web/public/_redirects`.
- **LL-M6 (Antigravity) Đợt 1 giảm khoảng trống, nhánh `task/LL-M6`, chờ chủ shop duyệt:** trang chủ 390px 8554→5644px, 1280px 5657→4017px; gộp khối danh mục vào "Tuyển chọn", bảo hành thành dải 3 ô, lưới ít sản phẩm dùng chung `LuoiSanPham`, chân trang thu gọn trên điện thoại. Test 80/80, e2e 80/80. Đợt 2 (chưa duyệt): khắc chữ trên ảnh thật, dải ảnh, thẻ mở túi trượt.
- **LL-M8 (Antigravity) landing page quảng cáo Facebook `/mua/vi-da-nguyen-khoi`, nhánh `task/LL-M8`, chờ chủ shop duyệt:** theo 5 trang mẫu (Ridge, Bellroy, Ekster, Harber, Leonardo); màn 1 có ảnh + giá + nút, ngày nhận dự kiến, chọn gói + khắc tên, thanh mua đáy, noindex; form tách dùng chung với `/lp/`. Test 87/87, e2e trang mới 15/15 (`node tests/e2e/mua-lp.mjs`), 390px cao 6464px.
- **LL-M7 (Codex) pháp lý, nhánh `task/LL-M7`, chờ chủ shop duyệt:** ô tích đồng ý ở `/dat-hang` + landing (máy chủ từ chối nếu thiếu), chính sách bảo mật đầy đủ, trang `/chinh-sach/khieu-nai` (phản hồi 48 giờ làm việc), xuất xứ Việt Nam (cột `xuat_xu` CSV), chế độ chỉ liên hệ `PUBLIC_DAT_HANG=0` + `DAT_HANG=0` (`docs/che-do-ban.md`), chỗ gắn link Bộ Công Thương `SHOP.phapLy.linkThongBaoBCT`. Test 82/82, e2e 81/81.
- Pháp lý (tra 09/12): web có nút đặt hàng phải thông báo website TMĐT (Luật 122/2025 + NĐ 248/2026) trước khi mở bán; cần MST (hộ KD hoặc cá nhân); nên thêm ô tích đồng ý ở `/dat-hang`, kiểm xuất xứ trên trang sản phẩm.

- **LL-M11 (Antigravity + Codex sửa 1 vòng), chủ shop duyệt, đã đẩy 10/12:** khối giới thiệu sản phẩm mẫu v6 (video giữa, 4 vòng tròn ảnh đúng góc chụp theo lời diễn giải, tấm lời giới thiệu, dải thông số nền tối), tiêu đề "L&L Nâng tầm trải nghiệm & đẳng cấp trong phong cách" ở `/mua/`, `/lp/`, `/san-pham/`. Dữ liệu `web/src/lib/gioi-thieu-sp.ts` (mới có VN.UW.N01; 3 SKU khác tự ẩn tới khi chủ shop gửi lời giới thiệu). Video: cột `video` trong CSV (link YouTube hoặc mp4 <25 MB trong `web/public/anh-sp/`). Test 104/104, e2e 60/60 + 18/18 + 24/24.

- **LL-M9 + LL-M12 (Antigravity), chủ shop duyệt, đã đẩy 11/12:** trang sản phẩm chọn theo màu, mỗi màu 4–12 ảnh (4 SP thật hiện 1 màu nên không đổi); form landing `/mua/` + `/lp/` có khối "Thường được mua kèm" (thêm SP khác, giảm 50.000đ khi ≥ 2 SP, dải vuốt trên điện thoại). Test 123/123, e2e 21+60+23+24+21 đạt.

## Việc tiếp theo
0. Trước khi mở bán: thay 9 ảnh có dấu ✦ Gemini; chủ shop đo túi thật để xác nhận 33,5×24 cm (suy ra từ laptop 14 inch ~32×22,5 cm + 1,5 cm mỗi chiều); ví không đường may không nên ghi bảo hành đường may.
1. **15/12: hỏi chủ shop quà Noel cụ thể**, điền `noelQuaTang`, bật lại `bannerNoel` + `thiepNoel` trong `giao-dien.json` (đang tắt từ 08/12; đã đặt lịch nhắc).
2. (Xong 08/12) E2E viết riêng cho L&L, chặn POST ra ngoài nên không ghi vào Sheet thật.
3. Kiểm Google Sheet nhận đơn theo `docs/huong-dan-sheet-ll.md`.

4. (Xong 08/12) Cỡ chữ chủ shop chỉnh tự thu nhỏ dưới 1024px: `coTheoManHinh`.

## Còn thiếu từ chủ shop
MST cá nhân + email đã điền 10/12 · Sheet nhận đơn L&L đã tạo + PUBLIC_ORDER_ENDPOINT đã đặt (10/12, chưa đặt thử đơn) · tài khoản ngân hàng: chủ shop đã gửi, cần đặt PUBLIC_BANK_ID/ACCOUNT/ACCOUNT_NAME trên Cloudflare (không ghi vào Git) · link Shopee/TikTok/Fanpage.

## Đã chốt 08/12/2026
Bảo hành: đường may trọn đời, đồ da 5 năm · chủ sở hữu Nguyễn Hoàng Lưu · phí hỏa tốc Hà Nội khách tự thanh toán · cọc khắc chữ 200.000đ/sản phẩm · (10/12: phí khắc tên 50.000đ/sản phẩm, hộp quà 30.000đ/hộp, cọc trừ vào tổng đơn và COD — `web/src/lib/phi-dich-vu.ts`) · (10/12: chủ shop bỏ toàn bộ giá gạch và nhãn % giảm; cột `gia_goc` để trống).

## Đã chốt 10/12/2026
Hồ sơ thông báo website + chân trang dùng **địa chỉ thường trú chủ sở hữu** (`SHOP.phapLy.diaChiChuSoHuu`, xã Bình Minh); địa chỉ cửa hàng Phú Lương (`diaChiDayDu`) giữ cho bản đồ, ghé cửa hàng, khiếu nại tại chỗ · chủ thể: cá nhân kinh doanh Nguyễn Hoàng Lưu · email contact@l2lvn.com.
