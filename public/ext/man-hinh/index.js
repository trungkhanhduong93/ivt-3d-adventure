// Điểm vào module màn hình: gắn màn mở đầu, HUD, bản đồ lớn, sổ tay, thi, bảng điểm và nút xoá tiến độ.
import { dangMo } from "./goc.js";
import { khoiTaoBangDiem, khoiTaoCaiDatXoa } from "./bang-diem.js";
import { khoiTaoHud } from "./hud.js";
import { moManMoDau } from "./mo-dau.js";
import { khoiTaoThi } from "./thi.js";

window.IVTX?.ready((ivtx) => {
  khoiTaoHud(ivtx);
  khoiTaoThi();
  khoiTaoBangDiem();
  khoiTaoCaiDatXoa();

  const laCheDoThu = new URLSearchParams(location.search).get("thu") === "1";
  if (!laCheDoThu && !document.body.classList.contains("playing")) {
    moManMoDau();
  }

  let dangChoi = document.body.classList.contains("playing");
  const obs = new MutationObserver(() => {
    const moiChoi = document.body.classList.contains("playing");
    if (dangChoi && !moiChoi && !dangMo()) {
      moManMoDau();
    }
    dangChoi = moiChoi;
  });
  obs.observe(document.body, { attributes: true, attributeFilter: ["class"] });
});
