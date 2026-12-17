// Bang ke than thu dung bang code: ma (dat-D-1 ... trum-TONG) -> ham dung
import { taoBoVatLieu, dongGoiThu } from "../mau-chung.js";
import { MAU_XEM } from "./mau-thu.js";
import { themNangLuong } from "./nang-luong.js";

// Nap tung file rieng: 1 file loi (dang viet do) khong lam sap ca bang ke
const FILE_HE = [["./thu-dat.js", "THU_DAT"], ["./thu-nuoc.js", "THU_NUOC"], ["./thu-lua.js", "THU_LUA"], ["./thu-gio.js", "THU_GIO"], ["./thu-trum.js", "THU_TRUM"]];
const KET_QUA = await Promise.allSettled(FILE_HE.map(([f]) => import(f)));
const DS_HE = KET_QUA.flatMap((kq, i) => {
  if (kq.status === "fulfilled") return kq.value[FILE_HE[i][1]] || [];
  console.error(`Loi nap ${FILE_HE[i][0]}:`, kq.reason);
  return [];
});

const THU_TU_HANG = { D: 0, C: 1, B: 2, A: 3, S: 4, TRUM: 5 };

export const DS_THAN_THU = [...MAU_XEM, ...DS_HE]
  .sort((a, b) => a.nt.localeCompare(b.nt) || THU_TU_HANG[a.hang] - THU_TU_HANG[b.hang] || a.ma.localeCompare(b.ma));

const BANG = new Map(DS_THAN_THU.map((m) => [m.ma, m]));

export function coThanThu(ma) {
  return BANG.has(ma);
}

export function dungThanThu(T, ma) {
  const mau = BANG.get(ma);
  if (!mau) throw new Error(`Chua co than thu ${ma}`);
  const goc = new T.Group();
  goc.name = `than_thu_${mau.ma}`;
  const boVL = taoBoVatLieu(T);
  const dsDong = [];
  mau.dung(T, goc, boVL, dsDong);
  const hop = new T.Box3().setFromObject(goc);
  goc.userData.cao = hop.max.y; // tren-dao.js phong co theo hang
  goc.userData.ngang = Math.max(hop.max.x - hop.min.x, hop.max.z - hop.min.z);
  // Hạng A, S, trùm: vòng sáng xoay chậm một nửa cho đỡ rối mắt
  if (mau.hang === "A" || mau.hang === "S" || mau.hang === "TRUM") {
    for (const d of dsDong) if (d.kieu === "xoayY" || d.kieu === "xoayZ") d.tocDo = (d.tocDo ?? 1.5) * 0.5;
  }
  if (mau.hang !== "S" && mau.hang !== "TRUM") return dongGoiThu(T, goc, dsDong, boVL);
  // Hang S, trum: gan hieu ung nang luong theo he, co theo khung than
  const H = Math.max(1, hop.max.y);
  const R = Math.min(1.6, Math.max(0.7, Math.max(hop.max.x - hop.min.x, hop.max.z - hop.min.z) * 0.42));
  const nangLuong = new T.Group();
  nangLuong.name = "nang_luong";
  goc.add(nangLuong);
  const dsHam = themNangLuong(T, nangLuong, { he: mau.nt, cap: mau.hang, H, R });
  // Giảm năng lượng: mờ còn 60%, xoay chậm một nửa
  nangLuong.traverse((o) => { if (o.material) o.material.opacity *= 0.6; });
  dongGoiThu(T, goc, dsDong, boVL);
  const capNhatGoc = goc.userData.capNhat;
  goc.userData.capNhat = (t = 0) => {
    capNhatGoc(t);
    for (const f of dsHam) f(t * 0.5);
  };
  return goc;
}
