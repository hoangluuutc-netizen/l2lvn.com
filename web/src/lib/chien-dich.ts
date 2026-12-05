// Cấu hình tập trung cho chiến dịch Quà tặng Noel — chỉ cần sửa nội dung quà tặng ở tệp này.
// Bật/tắt nhanh toàn bộ Banner & Thiệp Noel bằng biến môi trường PUBLIC_NOEL_BANNER=1 (hoặc 0 để tắt).

export interface CauHinhNoel {
  nhan: string;
  tieuDe: string;
  moTaNgan: string;
  noiDungQuaTang: string;
  diemNoiBat: string[];
  nhanNutChinh: string;
  urlNutChinh: string;
  nhanNutPhu: string;
  urlNutPhu: string;
  nhanNutThuGon: string;
}

export const CHIEN_DICH_NOEL: CauHinhNoel = {
  nhan: 'CHIẾN DỊCH GIÁNG SINH · L&L NOEL EDITION',
  tieuDe: 'Mùa lễ hội tinh tế — Quà tặng Giáng Sinh đặc biệt từ L&L',
  moTaNgan:
    'Tặng món đồ da cao cấp khắc tên riêng trong hộp quà chỉn chu, đi kèm đặc quyền quà tặng mùa Noel dành riêng cho quý khách đặt hàng trong dịp lễ.',
  noiDungQuaTang:
    'Quà tặng Noel kèm đơn & thiệp chúc Giáng Sinh thiết kế riêng (chi tiết quà tặng ưu đãi sẽ được L&L công bố và xác nhận trực tiếp khi đặt đơn).',
  diemNoiBat: [
    'Hộp quà Giáng Sinh sang trọng kèm thiệp viết lời chúc',
    'Khắc chữ cá nhân hóa 4 bước mang dấu ấn người nhận',
    'Giao hỏa tốc nội thành Hà Nội · Miễn phí giao hàng toàn quốc',
  ],
  nhanNutChinh: 'Khám phá bộ quà Noel',
  urlNutChinh: '/qua-tang',
  nhanNutPhu: 'Nhắn Zalo nhận ưu đãi',
  urlNutPhu: 'https://zalo.me/0353458838',
  nhanNutThuGon: 'Quà Noel L&L',
};

export function dangBatChienDichNoel(envVal?: string): boolean {
  const raw = (envVal ?? import.meta.env?.PUBLIC_NOEL_BANNER ?? '1').trim().toLowerCase();
  return raw !== '0' && raw !== 'false' && raw !== 'off';
}
