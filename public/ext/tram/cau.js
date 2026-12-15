import { CAU } from "../ban-do.js";
import { ngay } from "../de.js";
import { ngayDangHoc } from "../tien-do.js";

export function khoiTaoCau() {
  const kiemTra = () => {
    for (const c of CAU) {
      if (ngayDangHoc(ngay(c.tu)) === null) {
        document.dispatchEvent(new CustomEvent("ivtx:mo-cau", { detail: { tu: c.tu, den: c.den } }));
      }
    }
  };

  kiemTra();
  document.addEventListener("ivtx:tien-do", kiemTra);
}
