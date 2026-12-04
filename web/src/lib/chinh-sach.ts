// Nội dung trang chính sách — theo câu trả lời của chủ shop (docs/cau-hoi-website.md, 02/12/2026).
// Chỗ chủ shop chưa cung cấp ghi "đang cập nhật" — không tự đặt con số.
import { SHOP } from './shop';

export interface TrangChinhSach { slug: string; ten: string; moTa: string; doan: { tieuDe?: string; y: string[] }[] }

export const CHINH_SACH_TRANG: TrangChinhSach[] = [
  {
    slug: 'van-chuyen',
    ten: 'Giao hàng & kiểm tra hàng',
    moTa: 'Miễn phí giao hàng toàn quốc, giao hỏa tốc nội thành Hà Nội, được kiểm tra hàng khi nhận.',
    doan: [
      { tieuDe: 'Giao hàng', y: [
        '2Dragon miễn phí giao hàng toàn quốc cho mọi đơn.',
        'Giao hỏa tốc trực tiếp nội thành Hà Nội: tính phí riêng, 2Dragon báo phí khi xác nhận đơn.',
        'Thời gian giao và đơn vị vận chuyển: đang cập nhật.',
      ] },
      { tieuDe: 'Kiểm tra hàng', y: [
        'Quý khách được kiểm tra hàng khi nhận.',
        'Anh/chị vui lòng quay video hoặc chụp ảnh lúc mở hàng để 2Dragon hỗ trợ nhanh nếu có vấn đề.',
      ] },
    ],
  },
  {
    slug: 'doi-tra',
    ten: 'Đổi trả & đổi size',
    moTa: 'Đổi trả trong 3 ngày nếu lỗi nhà sản xuất; đổi size giày, dép, thắt lưng.',
    doan: [
      { tieuDe: 'Đổi trả', y: [
        'Đổi trả trong vòng 03 ngày kể từ khi nhận hàng nếu sản phẩm lỗi do nhà sản xuất.',
        `Cách báo: gọi hoặc nhắn Zalo ${SHOP.dienThoai}, gửi kèm ảnh/video sản phẩm.`,
      ] },
      { tieuDe: 'Đổi size', y: [
        'Giày, dép, thắt lưng được đổi size; quý khách chịu thêm phí vận chuyển phát sinh.',
        'Xem cách đo trước khi đặt tại trang Hướng dẫn chọn size.',
      ] },
    ],
  },
  {
    slug: 'bao-hanh',
    ten: 'Bảo hành',
    moTa: 'Bảo hành 3 tháng: đường chỉ, khóa kéo và độ bền da.',
    doan: [
      { y: [
        'Bảo hành 03 tháng kể từ ngày nhận hàng cho: đường chỉ, khóa kéo và độ bền da.',
        'Không bảo hành trường hợp cố ý dùng lực để thử độ bền của sản phẩm.',
        'Da bò thật thay đổi màu và độ bóng theo thời gian sử dụng — đây là đặc tính tự nhiên của da.',
        `Khi cần bảo hành, anh/chị gọi hoặc nhắn Zalo ${SHOP.dienThoai} kèm mã đơn và ảnh/video sản phẩm.`,
      ] },
    ],
  },
  {
    slug: 'thanh-toan',
    ten: 'Thanh toán & đặt cọc',
    moTa: 'Thanh toán khi nhận hàng (COD) hoặc chuyển khoản QR; đơn cá nhân hóa cần đặt cọc.',
    doan: [
      { y: [
        'COD — thanh toán tiền mặt khi nhận hàng (mặc định).',
        'Chuyển khoản qua mã QR hiện ngay sau khi đặt hàng.',
        'Sản phẩm cá nhân hóa (khắc tên, miếng da tạo hình, in tag) và thiết kế theo yêu cầu: 2Dragon báo giá qua Zalo, quý khách đặt cọc trước khi làm. Mức cọc: đang cập nhật.',
      ] },
    ],
  },
  {
    slug: 'bao-mat',
    ten: 'Bảo mật thông tin',
    moTa: 'Cách 2Dragon Leather thu thập và sử dụng thông tin khi quý khách đặt hàng hoặc gửi yêu cầu.',
    doan: [
      { tieuDe: 'Thông tin thu thập', y: ['Họ tên, số điện thoại, địa chỉ giao hàng, ghi chú; với yêu cầu doanh nghiệp: tên công ty, người liên hệ.'] },
      { tieuDe: 'Mục đích sử dụng', y: ['Xác nhận đơn, giao hàng (chuyển cho đơn vị vận chuyển để giao), báo giá, đổi trả và bảo hành.'] },
      { tieuDe: 'Công cụ đo lường', y: ['Website có thể dùng Meta Pixel để đo lượt xem sản phẩm, thêm giỏ và đặt hàng. 2Dragon không gửi họ tên, số điện thoại hay địa chỉ qua công cụ này.'] },
      { tieuDe: 'Liên hệ', y: [`Để xem, sửa hoặc xóa thông tin của mình, quý khách liên hệ ${SHOP.dienThoai} (gọi/Zalo), ${SHOP.gioLamViec}.`] },
    ],
  },
];
