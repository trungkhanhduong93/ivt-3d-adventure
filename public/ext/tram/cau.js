import { CAU } from "../ban-do.js";
import { cauHoi, ngay } from "../de.js";
import { daQuaCau, ghiKetQua, ghiQuaCau, ngayDangHoc } from "../tien-do.js";
import { dangMoHop, hoiCau } from "./hop.js";

const SO_CAU = 5;
const CAN_DUNG = 4;
const BAN_KINH = 5;
const cho = (ms) => new Promise((r) => setTimeout(r, ms));

// Mỗi đầu cầu mở khi đã qua bài hỏi ở đó, hoặc đã học xong hết ngày của đảo phía đầu đó.
const daMo = (c, pm) => daQuaCau(`${c.id}-${pm}`) || ngayDangHoc(ngay(pm)) === null;
const moDau = (c, pm) => document.dispatchEvent(new CustomEvent("ivtx:mo-cau", { detail: { tu: c.tu, den: c.den, pm } }));

export function khoiTaoCau(ivtx) {
  const kiemTra = () => {
    for (const c of CAU) {
      for (const pm of [c.tu, c.den]) if (daMo(c, pm)) moDau(c, pm);
    }
  };

  let dangChay = false;
  document.addEventListener("ivtx:hoi-dau-cau", async (e) => {
    const { tu, den, pm, x, z } = e.detail || {};
    const c = CAU.find((item) => item.tu === tu && item.den === den);
    if (!c || dangChay || dangMoHop()) return;
    dangChay = true;
    try {
      const kho = ngay(pm).flatMap((d) => d.hoi_nhanh);
      const ds = kho.sort(() => Math.random() - 0.5).slice(0, SO_CAU);
      const ganRao = () => Math.hypot(ivtx.player.position.x - x, ivtx.player.position.z - z) <= BAN_KINH;
      ivtx.toast(`Trả lời đúng ${CAN_DUNG}/${SO_CAU} câu về ${pm} để qua cầu`);
      let dung = 0;
      let daHoi = 0;
      for (const id of ds) {
        if (!ganRao() || dangMoHop()) break;
        const kq = await hoiCau(ivtx, cauHoi(id));
        if (!kq.daTraLoi) break;
        ghiKetQua(id, kq.correct);
        daHoi += 1;
        if (kq.correct) dung += 1;
        await cho(400);
      }
      if (daHoi < ds.length) return; // bỏ dở: không tính
      if (dung >= CAN_DUNG) {
        ghiQuaCau(`${c.id}-${pm}`);
        moDau(c, pm);
      } else {
        ivtx.toast(`Đúng ${dung}/${SO_CAU} câu, cần ${CAN_DUNG}. Thử lại nhé`);
      }
    } finally {
      dangChay = false;
    }
  });

  kiemTra();
  document.addEventListener("ivtx:tien-do", kiemTra);
}
