import { moKhungThu } from "../quai/khung.js";

const HANG_HOP_LE = new Set(["D", "C", "B", "A", "S"]);

export const dangMoHop = () => !!document.getElementById("dialog")?.open;

function ganKhungThu(ivtx, thu) {
  const hop = document.getElementById("dialog");
  if (!hop || !thu) return () => {};

  hop.querySelector(".quai-khung")?.remove();
  hop.classList.add("co-quai");

  const khung = document.createElement("div");
  khung.className = "quai-khung";

  const san = document.createElement("div");
  san.className = "quai-san";
  khung.appendChild(san);

  const thongTin = document.createElement("div");
  thongTin.className = "quai-thong-tin";

  const hang = HANG_HOP_LE.has(thu.hang) ? thu.hang : "D";
  const dau = document.createElement("div");
  dau.className = "quai-dau";

  const huyHieu = document.createElement("span");
  huyHieu.className = `quai-huy-hieu hang-${hang}`;
  huyHieu.textContent = `Hạng ${hang}`;
  dau.appendChild(huyHieu);

  if (thu.suc_manh != null) {
    const sm = document.createElement("span");
    sm.className = "quai-suc-manh";
    sm.textContent = `Sức mạnh ${thu.suc_manh}`;
    dau.appendChild(sm);
  }

  if (Array.isArray(thu.thuTu) && thu.thuTu.length >= 2) {
    const tt = document.createElement("span");
    tt.className = "quai-thu-tu";
    tt.textContent = `Câu ${thu.thuTu[0]}/${thu.thuTu[1]}`;
    dau.appendChild(tt);
  }

  const ten = document.createElement("div");
  ten.className = "quai-ten";
  ten.textContent = thu.ten || "Quái thú kho";

  thongTin.appendChild(dau);
  thongTin.appendChild(ten);
  khung.appendChild(thongTin);
  hop.appendChild(khung);

  // Dựng WebGL sau khung đầu để hộp hiện ngay, không chờ tạo renderer
  let dongThu = () => {};
  const raf = requestAnimationFrame(() => { dongThu = moKhungThu(ivtx, thu, san); });
  let daDon = false;
  const donDep = () => {
    if (daDon) return;
    daDon = true;
    cancelAnimationFrame(raf);
    hop.removeEventListener("close", donDep);
    dongThu();
    khung.remove();
    hop.classList.remove("co-quai");
  };
  hop.addEventListener("close", donDep, { once: true });
  return donDep;
}

export function hoiCau(ivtx, q, thu) {
  if (!q || dangMoHop()) return Promise.resolve({ daTraLoi: false, correct: false });
  return new Promise((resolve) => {
    let xong = false;
    // Gắn cột thú trước khi mở hộp để hộp mở thẳng dạng 2 cột, không nhảy khung
    const donDep = thu ? ganKhungThu(ivtx, thu) : () => {};
    ivtx.openQuestion(q, (res) => {
      if (xong) return;
      xong = true;
      donDep();
      const nutTiep = document.getElementById("next-question");
      const daChon = !!document.querySelector("#dialog .answer.correct");
      const daTraLoi = daChon || (nutTiep ? !nutTiep.hidden : false);
      resolve({ daTraLoi, correct: !!res?.correct });
    });
  });
}
