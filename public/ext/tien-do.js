// Tiến độ đào tạo, lưu qua IVTX.save (localStorage "ivtx_save_v1"). Xem docs/kich-ban-the-gioi.md mục 5.
const DIEM = { HN: 10, HL: 20, TV: 30 };
const rong = () => ({ cau: {}, diem: 0, thi: {}, huy_hieu: {} });
let bo = null;

function luu() { window.IVTX.save.set(bo); }
export function lay() {
  if (!bo) { const s = window.IVTX.save.get(); bo = s && s.cau ? s : rong(); }
  return bo;
}

// id dạng "IVT-HN-3-01", "ACC-TV-02", "PMKT-HL-05".
export function ghiKetQua(id, dung) {
  const c = (lay().cau[id] ||= { thu: 0, dung: false, dung_dau: false });
  if (dung && !c.dung && c.thu === 0) { c.dung_dau = true; bo.diem += DIEM[id.split("-")[1]] || 0; }
  c.thu += 1;
  c.dung = c.dung || dung;
  luu();
  document.dispatchEvent(new CustomEvent("ivtx:tien-do", { detail: { id, dung } }));
}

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
  luu();
  return dat;
}

export function xoa() { bo = rong(); luu(); document.dispatchEvent(new CustomEvent("ivtx:tien-do", { detail: { id: null, dung: false } })); }
