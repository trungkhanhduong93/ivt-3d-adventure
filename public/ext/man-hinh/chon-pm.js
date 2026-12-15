// Màn chọn phần mềm: 3 thẻ đảo kèm dải ngày, tiến độ câu và ngày đang học.
import { DAO, THU_TU } from "../ban-do.js";
import { hotline, napDe, ngay, thiViet } from "../de.js";
import { ngayDangHoc, trangThai } from "../tien-do.js";
import { dongMan, moMan, vaoGame } from "./goc.js";

function daiNgay(ngays) {
  if (!ngays.length) return "";
  const dau = ngays[0].so;
  const cuoi = ngays[ngays.length - 1].so;
  return `Ngày ${dau}–${cuoi}`;
}

function thongKeDao(pm) {
  const ngays = ngay(pm);
  const dsId = [
    ...ngays.flatMap((d) => d.hoi_nhanh),
    ...thiViet(pm),
    ...hotline(pm),
  ];
  const xong = dsId.filter((id) => trangThai(id) === "xong").length;
  return {
    dai: daiNgay(ngays),
    xong,
    tong: dsId.length,
    ngayHoc: ngayDangHoc(ngays),
  };
}

export async function moChonPM({ onQuayLai } = {}) {
  await napDe();
  const { body } = moMan("chon-pm", {
    tieuDe: "Chọn phần mềm",
    phuDe: "Chọn đảo để bắt đầu tại bến tàu",
    rong: true,
    coNutDong: !onQuayLai,
    khongEsc: Boolean(onQuayLai),
  });

  const grid = document.createElement("div");
  grid.className = "ivtx-pm-grid";

  for (const pm of THU_TU) {
    const tk = thongKeDao(pm);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "ivtx-pm-card";
    card.dataset.ivtxPm = pm;

    const tag = document.createElement("span");
    tag.className = "ivtx-tag";
    tag.textContent = `${pm} · ${tk.dai}`;

    const title = document.createElement("div");
    title.className = "ivtx-pm-title";
    title.textContent = DAO[pm].ten;

    const progress = document.createElement("div");
    progress.className = "ivtx-pm-meta";
    progress.textContent = `Đã xong: ${tk.xong}/${tk.tong} câu`;

    const currentDay = document.createElement("div");
    currentDay.className = "ivtx-pm-meta";
    currentDay.textContent = tk.ngayHoc !== null ? `Đang học: Ngày ${tk.ngayHoc}` : "Đã xong hết ngày học";

    card.append(tag, title, progress, currentDay);
    card.onclick = () => {
      dongMan("chon-pm");
      vaoGame();
      document.dispatchEvent(new CustomEvent("ivtx:toi", { detail: { pm, so: "" } }));
    };
    grid.appendChild(card);
  }

  body.appendChild(grid);

  if (onQuayLai) {
    const foot = document.createElement("div");
    foot.className = "ivtx-confirm-actions";
    const back = document.createElement("button");
    back.type = "button";
    back.className = "ivtx-btn small";
    back.textContent = "Quay lại";
    back.onclick = () => onQuayLai();
    foot.appendChild(back);
    body.appendChild(foot);
  }
}
