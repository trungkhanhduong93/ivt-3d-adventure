import { daoTai } from "../ban-do.js";
import { hotline } from "../de.js";
import { trangThai } from "../tien-do.js";
import { dangMoHop } from "./hop.js";
import { chonHotline, dangTrongCuocGoi, moCuocGoi } from "./tong-dai.js";

export function khoiTaoGoiDen(ivtx) {
  let dem = 0;
  let choId = null;

  document.addEventListener("ivtx:tien-do", (e) => {
    const { id, dung } = e.detail || {};
    if (!id) {
      dem = 0;
      choId = null;
      return;
    }
    if (id === choId && dung) choId = null;
    if (id.split("-")[1] === "HL" || !dung) return;

    dem += 1;
    if (dem < 3) return;
    dem = 0;

    const p = ivtx.player.position;
    const pm = daoTai(p.x, p.z);
    if (!pm) return;

    const hlId = hotline(pm).find((qId) => trangThai(qId) !== "xong");
    if (!hlId) return;

    choId = hlId;
    document.dispatchEvent(new CustomEvent("ivtx:goi-den", { detail: { id: hlId } }));
  });

  document.addEventListener("ivtx:nghe-goi", () => {
    if (dangMoHop() || dangTrongCuocGoi()) return;
    if (choId) {
      const id = choId;
      choId = null;
      moCuocGoi(ivtx, id);
      return;
    }
    const p = ivtx.player.position;
    const pm = daoTai(p.x, p.z);
    if (!pm) {
      ivtx.toast("Không có cuộc gọi");
      return;
    }
    moCuocGoi(ivtx, chonHotline(pm));
  });
}
