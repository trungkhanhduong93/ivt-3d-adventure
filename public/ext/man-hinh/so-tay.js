// Sổ tay 20 ngày học (phím J): tiến độ từng ngày, nút Đi tới và mục Nhiệm vụ phụ.
import { DAO, THU_TU } from "../ban-do.js";
import { napDe, ngay } from "../de.js";
import { ngayDangHoc, trangThai } from "../tien-do.js";
import { dongMan, moMan, vaoGame } from "./goc.js";

function nhanTrangThai(dayObj, ngayHoc) {
  const xong = dayObj.hoi_nhanh.filter((id) => trangThai(id) === "xong").length;
  const tong = dayObj.hoi_nhanh.length;
  if (xong === tong) return { xong, tong, nhan: "Xong", cls: "ok" };
  if (dayObj.so === ngayHoc || dayObj.hoi_nhanh.some((id) => trangThai(id) !== "chua")) {
    return { xong, tong, nhan: "Đang học", cls: "warn" };
  }
  return { xong, tong, nhan: "Chưa làm", cls: "" };
}

export async function moSoTay() {
  await napDe();
  const { body } = moMan("so-tay", {
    tieuDe: "Sổ tay 20 ngày",
    phuDe: "Theo dõi từng ngày học và đi nhanh tới cột mốc",
    rong: true,
  });

  for (const pm of THU_TU) {
    const ngays = ngay(pm);
    const ngayHoc = ngayDangHoc(ngays);
    const group = document.createElement("div");
    group.className = "ivtx-book-group";

    const h = document.createElement("div");
    h.className = "ivtx-book-group-title";
    h.textContent = DAO[pm].ten;
    group.appendChild(h);

    for (const dayObj of ngays) {
      const tt = nhanTrangThai(dayObj, ngayHoc);
      const row = document.createElement("div");
      row.className = "ivtx-day-row";
      row.dataset.ivtxNgay = String(dayObj.so);

      const info = document.createElement("div");
      info.className = "ivtx-day-info";

      const title = document.createElement("div");
      title.className = "ivtx-day-title";
      title.textContent = `Ngày ${dayObj.so} · ${tt.xong}/${tt.tong} câu`;

      const sub = document.createElement("div");
      sub.className = "ivtx-day-sub";
      sub.textContent = dayObj.chu_de.join(" · ");

      const badge = document.createElement("span");
      badge.className = `ivtx-tag ${tt.cls}`;
      badge.style.marginTop = "6px";
      badge.textContent = tt.nhan;

      info.append(title, sub, badge);

      const goBtn = document.createElement("button");
      goBtn.type = "button";
      goBtn.className = "ivtx-btn small";
      goBtn.textContent = "Đi tới";
      goBtn.onclick = () => {
        dongMan("so-tay");
        vaoGame();
        document.dispatchEvent(new CustomEvent("ivtx:toi", { detail: { pm, so: dayObj.so } }));
      };

      row.append(info, goBtn);
      group.appendChild(row);
    }

    body.appendChild(group);
  }

  const side = document.createElement("div");
  side.className = "ivtx-side-quest";
  side.textContent = "Nhiệm vụ phụ: 90 câu ở các trạm cũ của Đảo Kho IVT";
  body.appendChild(side);
}
