import { DAO, MOC, daoTai } from "../ban-do.js";
import { buildDiaHinh } from "./dia-hinh.js";
import { buildMoHinh } from "./mo-hinh.js";
import { buildCau } from "./cau.js";
import { buildBien } from "./bien.js";
import { thuCanhLenDao } from "./canh-den.js";

const LAND_TO_DAO = {
  west: "IVT",
  east: "IVT",
  tower: "IVT",
  bridge: "IVT",
  ACC: "ACC",
  PMKT: "PMKT",
};

window.IVTX?.ready((ivtx) => {
  buildDiaHinh(ivtx);
  buildMoHinh(ivtx);
  buildBien(ivtx);
  buildCau(ivtx);
  // Các phần khác cũng dựng trong ready: chờ hết lượt rồi mới dịch trước shader
  setTimeout(() => ivtx.dichTruoc?.(), 0);

  let lastDao = daoTai(ivtx.player.position.x, ivtx.player.position.z) || "IVT";

  ivtx.onLand((landId) => {
    const dao = LAND_TO_DAO[landId];
    if (dao && dao !== lastDao) {
      lastDao = dao;
      const chayCanh = (dao === "ACC" || dao === "PMKT") && thuCanhLenDao(ivtx, dao);
      if (!chayCanh) ivtx.toast(DAO[dao].ten);
    }
  });

  document.addEventListener("ivtx:toi", (e) => {
    const { pm, so } = e.detail || {};
    const d = DAO[pm];
    if (!d) return;
    if (so === "" || so == null) {
      ivtx.teleport(d.ben[0], d.ben[1]);
      return;
    }
    const pos = MOC[pm]?.[so];
    if (pos) ivtx.teleport(pos[0] + 2.5, pos[1]);
  });
});
