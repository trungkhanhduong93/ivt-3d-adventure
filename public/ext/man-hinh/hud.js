// HUD thêm ở góc trên phải: tên đảo, ngày đang học, điểm, nút điện thoại, bản đồ, sổ tay.
import { DAO, daoTai } from "../ban-do.js";
import { napDe, ngay } from "../de.js";
import { lay, ngayDangHoc } from "../tien-do.js";
import { dangKyPhim, napCss, phatAm } from "./goc.js";
import { moBanDoLon } from "./ban-do-lon.js";
import { moSoTay } from "./so-tay.js";

export function khoiTaoHud(ivtx) {
  napCss();

  const root = document.createElement("div");
  root.className = "ivtx-hud";
  root.dataset.ivtxHud = "1";
  root.hidden = !document.body.classList.contains("playing");

  const info = document.createElement("div");
  info.className = "ivtx-hud-info";

  const daoEl = document.createElement("span");
  daoEl.dataset.ivtxHudDao = "1";
  daoEl.textContent = "Đảo Kho IVT · Ngày 1";

  const sep = document.createElement("span");
  sep.className = "ivtx-hud-sep";

  const diemEl = document.createElement("span");
  diemEl.dataset.ivtxHudDiem = "1";
  diemEl.textContent = `Điểm: ${lay().diem || 0}`;

  info.append(daoEl, sep, diemEl);

  const actions = document.createElement("div");
  actions.className = "ivtx-hud-actions";

  const btnDt = document.createElement("button");
  btnDt.type = "button";
  btnDt.className = "ivtx-hud-btn";
  btnDt.dataset.ivtxBtn = "dien-thoai";
  btnDt.setAttribute("aria-label", "Nghe điện thoại");
  btnDt.innerHTML = `<span>Điện thoại</span><kbd>P</kbd>`;

  const dot = document.createElement("span");
  dot.className = "ivtx-dot";
  dot.dataset.ivtxGoiDot = "1";
  dot.hidden = true;
  btnDt.appendChild(dot);

  const ngheGoi = () => {
    dot.hidden = true;
    document.dispatchEvent(new CustomEvent("ivtx:nghe-goi", { detail: {} }));
  };
  btnDt.onclick = ngheGoi;

  const btnBanDo = document.createElement("button");
  btnBanDo.type = "button";
  btnBanDo.className = "ivtx-hud-btn";
  btnBanDo.dataset.ivtxBtn = "ban-do";
  btnBanDo.innerHTML = `<span>Bản đồ</span><kbd>M</kbd>`;
  btnBanDo.onclick = () => moBanDoLon();

  const btnSoTay = document.createElement("button");
  btnSoTay.type = "button";
  btnSoTay.className = "ivtx-hud-btn";
  btnSoTay.dataset.ivtxBtn = "so-tay";
  btnSoTay.innerHTML = `<span>Sổ tay</span><kbd>J</kbd>`;
  btnSoTay.onclick = () => moSoTay();

  actions.append(btnDt, btnBanDo, btnSoTay);
  root.append(info, actions);
  document.body.appendChild(root);

  let deSanSang = false;
  napDe().then(() => {
    deSanSang = true;
    capNhatViTri();
  });

  function capNhatViTri() {
    const pos = ivtx.player?.position;
    const pm = pos ? daoTai(pos.x, pos.z) : null;
    if (!pm) {
      daoEl.textContent = "Quần đảo iPOS";
      return;
    }
    if (!deSanSang) {
      daoEl.textContent = DAO[pm].ten;
      return;
    }
    const ngayHoc = ngayDangHoc(ngay(pm));
    daoEl.textContent = ngayHoc !== null ? `${DAO[pm].ten} · Ngày ${ngayHoc}` : `${DAO[pm].ten} · Đã xong`;
  }

  function capNhatDiem() {
    diemEl.textContent = `Điểm: ${lay().diem || 0}`;
  }

  function dongBoHienThi() {
    root.hidden = !document.body.classList.contains("playing");
  }

  const obs = new MutationObserver(dongBoHienThi);
  obs.observe(document.body, { attributes: true, attributeFilter: ["class"] });

  let tichLuy = 0;
  ivtx.onTick((dt) => {
    tichLuy += dt;
    if (tichLuy >= 0.5) {
      tichLuy = 0;
      capNhatViTri();
    }
  });

  document.addEventListener("ivtx:tien-do", () => {
    capNhatDiem();
    capNhatViTri();
  });

  document.addEventListener("ivtx:toi", () => {
    setTimeout(capNhatViTri, 50);
  });

  document.addEventListener("ivtx:goi-den", () => {
    dot.hidden = false;
    phatAm("chuong");
  });

  dangKyPhim("m", () => moBanDoLon());
  dangKyPhim("j", () => moSoTay());
  dangKyPhim("p", ngheGoi);
}
