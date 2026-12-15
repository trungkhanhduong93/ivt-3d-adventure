// Bảng điểm cuối đảo (hiện lần đầu khi xong ngày cuối của đảo) và nút Xoá tiến độ trong Cài đặt.
import { DAO, THU_TU } from "../ban-do.js";
import { cau, hotline, napDe, ngay, thiViet } from "../de.js";
import { lay, trangThai, xoa } from "../tien-do.js";
import { docCoGD, ghiCoGD, hoiXacNhan, moMan, xoaCoGD } from "./goc.js";

function soSaoHotline(c) {
  if (!c) return 0;
  if (c.dung_dau) return 3;
  if (c.dung) return 2;
  return 1;
}

export async function moBangDiemDao(pm) {
  await napDe();
  const tienDo = lay();
  const ngays = ngay(pm);
  const hlIds = hotline(pm);
  const tatCaId = [
    ...ngays.flatMap((d) => d.hoi_nhanh),
    ...thiViet(pm),
    ...hlIds,
  ];

  const dungDau = tatCaId.filter((id) => tienDo.cau[id]?.dung_dau === true).length;

  let tongSao = 0;
  const dsHotline = hlIds.map((id, i) => {
    const c = tienDo.cau[id];
    const sao = soSaoHotline(c);
    tongSao += sao;
    return { id, thuTu: i + 1, sao };
  });

  const thiGanNhat = tienDo.thi?.[pm]?.[0] || null;
  const coHuyHieu = Boolean(tienDo.huy_hieu?.[pm]);

  const saiNhieu = tatCaId
    .map((id) => ({ id, c: tienDo.cau[id] }))
    .filter((x) => x.c && x.c.thu > 0 && !x.c.dung_dau)
    .sort((a, b) => b.c.thu - a.c.thu)
    .slice(0, 3);

  const { body, dong } = moMan("bang-diem", {
    tieuDe: `Tổng kết ${DAO[pm].ten}`,
    phuDe: "Đã hoàn thành tất cả ngày học trên đảo",
    rong: true,
  });

  const stats = document.createElement("div");
  stats.className = "ivtx-stat-grid";
  stats.innerHTML = `
    <div class="ivtx-stat-card">
      <div class="ivtx-stat-val">${dungDau}/${tatCaId.length}</div>
      <div class="ivtx-stat-lbl">Đúng lần đầu</div>
    </div>
    <div class="ivtx-stat-card">
      <div class="ivtx-stat-val">${tongSao}/${hlIds.length * 3} sao</div>
      <div class="ivtx-stat-lbl">Sao hotline</div>
    </div>
    <div class="ivtx-stat-card">
      <div class="ivtx-stat-val">${thiGanNhat ? `${thiGanNhat.phan_tram}%` : "Chưa thi"}</div>
      <div class="ivtx-stat-lbl">${coHuyHieu ? "Đã đạt huy hiệu" : "Kết quả thi đảo"}</div>
    </div>
  `;
  body.appendChild(stats);

  const hlTitle = document.createElement("strong");
  hlTitle.textContent = "Chi tiết sao hotline";
  const hlBox = document.createElement("div");
  hlBox.className = "ivtx-review-item";
  hlBox.textContent = dsHotline.map((h) => `Cuộc ${h.thuTu}: ${h.sao} sao`).join(" · ");
  body.append(hlTitle, hlBox);

  const saiTitle = document.createElement("strong");
  saiTitle.textContent = "3 câu cần ôn lại";
  body.appendChild(saiTitle);

  if (!saiNhieu.length) {
    const empty = document.createElement("div");
    empty.className = "ivtx-review-item";
    empty.textContent = "Tất cả câu đã làm đều đúng ngay lần đầu.";
    body.appendChild(empty);
  } else {
    for (const item of saiNhieu) {
      const q = cau(item.id);
      const box = document.createElement("div");
      box.className = "ivtx-review-item";
      const t = document.createElement("div");
      t.textContent = `${item.id} (thử ${item.c.thu} lần): ${q?.hoi || q?.khach_noi || ""}`;
      box.appendChild(t);
      if (q?.link) {
        const a = document.createElement("a");
        a.className = "ivtx-link";
        a.href = q.link;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = "Xem tài liệu";
        box.appendChild(a);
      }
      body.appendChild(box);
    }
  }

  const foot = document.createElement("div");
  foot.className = "ivtx-confirm-actions";
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "ivtx-btn primary";
  closeBtn.textContent = "Đóng";
  closeBtn.onclick = () => dong();
  foot.appendChild(closeBtn);
  body.appendChild(foot);
}

export function khoiTaoBangDiem() {
  let deSanSang = false;
  napDe().then(() => {
    deSanSang = true;
  });

  document.addEventListener("ivtx:tien-do", async (e) => {
    if (!e.detail?.id || !e.detail?.dung) return;
    if (!deSanSang) {
      await napDe();
      deSanSang = true;
    }
    const pm = e.detail.id.split("-")[0];
    if (!THU_TU.includes(pm)) return;

    const ngays = ngay(pm);
    const ngayCuoi = ngays[ngays.length - 1];
    if (!ngayCuoi) return;
    const xongNgayCuoi = ngays.every((d) => d.hoi_nhanh.every((id) => trangThai(id) === "xong"));
    if (!xongNgayCuoi) return;

    const co = docCoGD();
    const daHien = co.bang_diem_dao || {};
    if (daHien[pm]) return;

    ghiCoGD({ bang_diem_dao: { ...daHien, [pm]: true } });
    moBangDiemDao(pm);
  });
}

export function khoiTaoCaiDatXoa() {
  const dialog = document.getElementById("dialog");
  if (!dialog) return;

  function ganNutTrongCaiDat() {
    if (!dialog.open) return;
    const wrap = dialog.querySelector(".settings-modal-wrap");
    if (!wrap || wrap.querySelector("#ivtx-reset-training")) return;

    const btn = document.createElement("button");
    btn.id = "ivtx-reset-training";
    btn.type = "button";
    btn.className = "settings-action-btn danger-action";
    btn.style.marginTop = "10px";
    btn.style.width = "100%";
    btn.textContent = "Xoá tiến độ đào tạo";

    btn.onclick = () => {
      if (wrap.querySelector("[data-ivtx-confirm]")) return;
      hoiXacNhan(wrap, {
        tieuDe: "Xoá toàn bộ tiến độ đào tạo?",
        noiDung: "Không hoàn tác được.",
        nutDongY: "Xoá tiến độ",
        nguyHiem: true,
        onDongY: () => {
          xoa();
          xoaCoGD();
          window.IVTX?.toast("Đã xoá tiến độ đào tạo.");
        },
      });
    };

    wrap.appendChild(btn);
  }

  const obs = new MutationObserver(ganNutTrongCaiDat);
  obs.observe(dialog, { attributes: true, childList: true, subtree: true });
}
