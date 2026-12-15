// Màn mở đầu khi tải trang: Tiếp tục, Chơi mới, Thi thử, Cài đặt.
import { lay, xoa } from "../tien-do.js";
import { hoiXacNhan, moMan, xoaCoGD } from "./goc.js";
import { moChonPM } from "./chon-pm.js";
import { moThi } from "./thi.js";

const CAC_LOAI_THI = [
  { pm: "IVT", nhan: "Thi thử IVT" },
  { pm: "ACC", nhan: "Thi thử ACC" },
  { pm: "PMKT", nhan: "Thi thử PMKT" },
  { pm: "TONG", nhan: "Thi thử tổng hợp" },
];

export function moManMoDau() {
  const tienDo = lay();
  const coDuLieu = Object.keys(tienDo.cau || {}).length > 0;
  const coBatKyTienDo = coDuLieu || Object.keys(tienDo.thi || {}).length > 0 || (tienDo.diem || 0) > 0;

  const { body } = moMan("mo-dau", {
    tieuDe: "Quần đảo iPOS",
    phuDe: "Đào tạo kỹ thuật viên 20 ngày",
    hep: true,
    coNutDong: false,
    khongEsc: true,
  });

  const actions = document.createElement("div");
  actions.className = "ivtx-start-actions";

  if (coDuLieu) {
    const btnTiep = document.createElement("button");
    btnTiep.type = "button";
    btnTiep.className = "ivtx-btn primary";
    btnTiep.dataset.ivtxBtn = "tiep-tuc";
    btnTiep.textContent = "Tiếp tục";
    btnTiep.onclick = () => moChonPM({ onQuayLai: moManMoDau });
    actions.appendChild(btnTiep);
  }

  const btnMoi = document.createElement("button");
  btnMoi.type = "button";
  btnMoi.className = `ivtx-btn ${coDuLieu ? "" : "primary"}`;
  btnMoi.dataset.ivtxBtn = "choi-moi";
  btnMoi.textContent = "Chơi mới";
  btnMoi.onclick = () => {
    if (!coBatKyTienDo) {
      xoa();
      xoaCoGD();
      moChonPM({ onQuayLai: moManMoDau });
      return;
    }
    hoiXacNhan(body, {
      tieuDe: "Xoá tiến độ hiện tại để chơi mới?",
      noiDung: "Không hoàn tác được.",
      nutDongY: "Chơi mới",
      nguyHiem: true,
      onDongY: () => {
        xoa();
        xoaCoGD();
        moChonPM({ onQuayLai: moManMoDau });
      },
    });
  };
  actions.appendChild(btnMoi);

  const btnThiThu = document.createElement("button");
  btnThiThu.type = "button";
  btnThiThu.className = "ivtx-btn";
  btnThiThu.dataset.ivtxBtn = "thi-thu";
  btnThiThu.textContent = "Thi thử";
  actions.appendChild(btnThiThu);

  const boxThiThu = document.createElement("div");
  boxThiThu.className = "ivtx-thi-thu-box";
  boxThiThu.hidden = true;

  const boxTitle = document.createElement("strong");
  boxTitle.textContent = "Chọn đề thi thử";
  const grid = document.createElement("div");
  grid.className = "ivtx-thi-thu-grid";
  for (const item of CAC_LOAI_THI) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ivtx-btn small";
    b.dataset.ivtxThi = item.pm;
    b.textContent = item.nhan;
    b.onclick = () => moThi(item.pm, { onDongVeMoDau: moManMoDau });
    grid.appendChild(b);
  }
  boxThiThu.append(boxTitle, grid);

  btnThiThu.onclick = () => {
    boxThiThu.hidden = !boxThiThu.hidden;
  };

  const btnCaiDat = document.createElement("button");
  btnCaiDat.type = "button";
  btnCaiDat.className = "ivtx-btn";
  btnCaiDat.dataset.ivtxBtn = "cai-dat";
  btnCaiDat.textContent = "Cài đặt";
  btnCaiDat.onclick = () => document.getElementById("settings")?.click();
  actions.appendChild(btnCaiDat);

  body.append(actions, boxThiThu);
}

// Xoá tiến độ (Cài đặt) khi màn mở đầu đang mở: vẽ lại để ẩn nút Tiếp tục.
document.addEventListener("ivtx:tien-do", (e) => {
  if (e.detail?.id === null && document.querySelector('[data-ivtx-man="mo-dau"]')) moManMoDau();
});
