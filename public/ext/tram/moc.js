import { MOC } from "../ban-do.js";
import { PM, cauHoi, ngay } from "../de.js";
import { ghiKetQua, trangThai } from "../tien-do.js";
import { dangMoHop, hoiCau } from "./hop.js";

const BAN_KINH = 3.5;
const cho = (ms) => new Promise((r) => setTimeout(r, ms));
const ngayXong = (d) => d.hoi_nhanh.every((id) => trangThai(id) === "xong");
const ganTram = (ivtx, x, z) => {
  const p = ivtx.player.position;
  return Math.hypot(p.x - x, p.z - z) <= BAN_KINH;
};

export function khoiTaoMoc(ivtx) {
  let dangChay = false;
  const danhSach = [];

  const capNhatXong = () => {
    for (const m of danhSach) ivtx.setStationDone(m.id, ngayXong(m.d));
  };

  for (const pm of PM) {
    for (const d of ngay(pm)) {
      const toaDo = MOC[pm]?.[d.so];
      if (!toaDo) continue;
      const [x, z] = toaDo;
      const id = `moc-${pm}-${d.so}`;
      danhSach.push({ id, d });

      ivtx.addStation({
        id,
        label: `Ngày ${d.so}`,
        x,
        z,
        object3d: null,
        async onInteract() {
          if (dangChay || dangMoHop()) return;
          dangChay = true;
          try {
            ivtx.toast(d.chu_de.join(" · "));
            const chua = d.hoi_nhanh.filter((qId) => trangThai(qId) !== "xong");
            const ds = chua.length ? chua : [...d.hoi_nhanh];

            for (let i = 0; i < ds.length; i++) {
              if (!ganTram(ivtx, x, z) || dangMoHop()) break;
              const kq = await hoiCau(ivtx, cauHoi(ds[i]));
              if (!kq.daTraLoi) break;
              ghiKetQua(ds[i], kq.correct);
              if (ngayXong(d)) ivtx.setStationDone(id, true);
              if (i < ds.length - 1) {
                await cho(400);
                if (!ganTram(ivtx, x, z)) break;
              }
            }
            ivtx.setStationDone(id, ngayXong(d));
          } finally {
            dangChay = false;
          }
        },
      });
    }
  }

  capNhatXong();
  document.addEventListener("ivtx:tien-do", capNhatXong);
}
