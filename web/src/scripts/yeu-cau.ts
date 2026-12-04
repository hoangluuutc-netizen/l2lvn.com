export type KieuCaNhanHoa = 'khac-ten' | 'mieng-da' | 'in-tag';
export type SoLuongDoanhNghiep = '<25' | '25-49' | '50-99' | '100-299' | '300+';
export const chuanHoaSdt = (s: string) => s.replace(/[\s.\-()]/g, '').replace(/^\+?84/, '0');
export const sdtHopLe = (s: string) => /^0(3|5|7|8|9)\d{8}$/.test(chuanHoaSdt(s));
export function kiemTraCaNhanHoa(d: {hoTen:string;sdt:string;noiDung:string;kieu:KieuCaNhanHoa}) {
  if(d.hoTen.trim().length<2)return 'Vui lòng nhập họ tên.';
  if(!sdtHopLe(d.sdt))return 'Số điện thoại chưa đúng định dạng.';
  if(d.kieu==='khac-ten'&&d.noiDung.length>40)return 'Nội dung khắc tên tối đa 40 ký tự.';
  if(!d.noiDung.trim())return 'Vui lòng nhập nội dung yêu cầu.';
  return '';
}
export function kiemTraDoanhNghiep(d:{congTy:string;nguoiLienHe:string;sdt:string}) {
  if(d.congTy.trim().length<2||d.nguoiLienHe.trim().length<2)return 'Vui lòng nhập tên công ty và người liên hệ.';
  if(!sdtHopLe(d.sdt))return 'Số điện thoại chưa đúng định dạng.';
  return '';
}
const ENDPOINT=import.meta.env?.PUBLIC_ORDER_ENDPOINT??'';
const thoiGian=()=>{const d=new Date();return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;};
export async function guiYeuCau(d:Record<string,unknown>) {
  const payload={...d,maYC:`YC${Date.now()}`,thoiGian:thoiGian()};
  if(!ENDPOINT)return {ok:true,cheDoThu:true};
  const r=await fetch(ENDPOINT,{method:'POST',body:JSON.stringify(payload),headers:{'Content-Type':'text/plain;charset=utf-8'}});
  const kq=await r.json().catch(()=>({ok:r.ok}));
  if(!r.ok||kq.ok===false)throw new Error(kq.loi||`HTTP ${r.status}`);
  return {ok:true,cheDoThu:false};
}
