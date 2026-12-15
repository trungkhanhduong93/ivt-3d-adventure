import { TONG_DAI } from "../ban-do.js";
import { PM, cauHotline, hotline } from "../de.js";
import { ghiKetQua, lay, trangThai } from "../tien-do.js";
import { dangMoHop, hoiCau } from "./hop.js";

const cho = (ms) => new Promise((r) => setTimeout(r, ms));
let dangGoi = false;

export const dangTrongCuocGoi = () => dangGoi;

export function chonHotline(pm) {
  const ds = hotline(pm);
  if (!ds.length) return null;
  const chua = ds.find((id) => trangThai(id) !== "xong");
  if (chua) return chua;
  const cauMap = lay().cau;
  return ds.reduce((itNhat, id) => {
    const a = cauMap[itNhat]?.thu || 0;
    const b = cauMap[id]?.thu || 0;
    return b < a ? id : itNhat;
  }, ds[0]);
}

export async function moCuocGoi(ivtx, id) {
  if (!id || dangGoi || dangMoHop()) return false;
  dangGoi = true;
  try {
    const b1 = await hoiCau(ivtx, cauHotline(id, "nguyen_nhan"));
    if (!b1.daTraLoi) return false;

    await cho(150);
    if (dangMoHop()) return false;

    const b2 = await hoiCau(ivtx, cauHotline(id, "huong_xu_ly"));
    if (!b2.daTraLoi) return false;

    const dungCaHai = b1.correct && b2.correct;
    const lanDau = (lay().cau[id]?.thu || 0) === 0;
    ghiKetQua(id, dungCaHai);

    const sao = dungCaHai ? (lanDau ? 3 : 2) : 1;
    ivtx.toast(`Cuộc gọi đạt ${sao} sao`);
    return true;
  } finally {
    dangGoi = false;
  }
}

export function khoiTaoTongDai(ivtx) {
  for (const pm of PM) {
    const toaDo = TONG_DAI[pm];
    if (!toaDo) continue;
    const [x, z] = toaDo;
    ivtx.addStation({
      id: `tong-dai-${pm}`,
      label: "Tổng Đài",
      x,
      z,
      object3d: null,
      onInteract() {
        moCuocGoi(ivtx, chonHotline(pm));
      },
    });
  }
}
