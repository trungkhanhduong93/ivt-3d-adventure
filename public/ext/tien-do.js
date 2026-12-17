// Tiến độ đào tạo, lưu qua IVTX.save (localStorage "ivtx_save_v1"). Xem docs/kich-ban-the-gioi.md mục 5.
const DIEM = { HN: 10, HL: 20, TV: 30 };
const rong = () => ({ cau: {}, diem: 0, thi: {}, huy_hieu: {} });
let bo = null;

// Ghi gộp với bản đang lưu để không đè cờ cảnh (canh_*) do module khác ghi sau khi bo đã nạp.
function luu() { window.IVTX.save.set({ ...window.IVTX.save.get(), ...bo }); }
export function lay() {
  if (!bo) { const s = window.IVTX.save.get(); bo = s && s.cau ? s : { ...s, ...rong() }; }
  return bo;
}

// id dạng "IVT-HN-3-01", "ACC-TV-02", "PMKT-HL-05".
export function ghiKetQua(id, dung) {
  const c = (lay().cau[id] ||= { thu: 0, dung: false, dung_dau: false });
  let ruong = 0;
  if (dung && !c.dung && c.thu === 0) {
    c.dung_dau = true;
    bo.diem += DIEM[id.split("-")[1]] || 0;
    if (Math.random() < 0.1) {
      ruong = rutVoucher(Math.random());
      (bo.voucher ||= []).push({ gia: ruong, ngay: new Date().toISOString().slice(0, 10), cau: id });
    }
  }
  c.thu += 1;
  c.dung = c.dung || dung;
  luu();
  document.dispatchEvent(new CustomEvent("ivtx:tien-do", { detail: { id, dung } }));
  if (ruong) document.dispatchEvent(new CustomEvent("ivtx:ruong", { detail: { gia: ruong } }));
}

// Rương rơi 10% ở câu đúng ngay lần đầu; mệnh giá 10k 70%, 20k 25%, 50k 5%. Voucher chỉ trong game.
export const rutVoucher = (r) => (r < 0.7 ? 10 : r < 0.95 ? 20 : 50);
export const tongVoucher = () => (lay().voucher || []).reduce((s, v) => s + v.gia, 0);

export function trangThai(id) {
  const c = lay().cau[id];
  return !c ? "chua" : c.dung ? "xong" : "on-lai";
}

// ngays: danh sách từ de.js ngay(pm). Trả số ngày nhỏ nhất còn câu chưa xong, null khi xong hết.
export function ngayDangHoc(ngays) {
  const n = ngays.find((d) => d.hoi_nhanh.some((id) => trangThai(id) !== "xong"));
  return n ? n.so : null;
}

// pm: "IVT" | "ACC" | "PMKT" | "TONG". Giữ 5 lần gần nhất, đạt từ 80% thì nhận huy hiệu đảo.
export function ghiThi(pm, phan_tram) {
  const dat = phan_tram >= 80;
  const ds = (lay().thi[pm] ||= []);
  ds.unshift({ luc: new Date().toISOString(), phan_tram, dat });
  ds.length = Math.min(ds.length, 5);
  if (dat && pm !== "TONG") bo.huy_hieu[pm] = true;
  if (dat && pm === "TONG") bo.dau_tong = true; // giữ riêng vì thi chỉ lưu 5 lần gần nhất
  luu();
  return dat;
}

export function xoa() { bo = rong(); window.IVTX.save.set(bo); document.dispatchEvent(new CustomEvent("ivtx:tien-do", { detail: { id: null, dung: false } })); }

// Đầu cầu đã qua bài hỏi, khoá "cau-ivt-acc-IVT".
export const daQuaCau = (khoa) => !!lay().qua_cau?.[khoa];
export function ghiQuaCau(khoa) {
  (lay().qua_cau ||= {})[khoa] = true;
  luu();
}

// Thú đã thu phục: id thú trong thu.json ("IVT-1-1") hoặc mã trùm ("trum-IVT").
export const daThuPhuc = (id) => !!lay().thu_phuc?.[id];
export function ghiThuPhuc(id) {
  (lay().thu_phuc ||= {})[id] = true;
  luu();
  document.dispatchEvent(new CustomEvent("ivtx:thu-phuc", { detail: { id } }));
}

// Pet đang mang theo: id thú đã thu phục, null khi cất vào túi.
export const petDangMang = () => lay().pet ?? null;
export function ghiPetMang(id) {
  lay().pet = id;
  luu();
  document.dispatchEvent(new CustomEvent("ivtx:pet", { detail: { id } }));
}
