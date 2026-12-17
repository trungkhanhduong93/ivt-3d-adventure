// HUD thêm ở góc trên phải: tên đảo, ngày đang học, điểm, nút điện thoại, bản đồ, sổ tay.
import { DAO, MOC, DAI_SAT_HACH, TONG_DAI, daoTai } from "../ban-do.js";
import { napDe, ngay } from "../de.js";
import { lay, ngayDangHoc, tongVoucher, trangThai } from "../tien-do.js";
import { dangKyPhim, moMan, napCss, phatAm } from "./goc.js";
import { moBanDoLon } from "./ban-do-lon.js";
import { moSoTay } from "./so-tay.js";
import { moTuiThu } from "./tui-thu.js";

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

  const btnVoucher = document.createElement("button");
  btnVoucher.type = "button";
  btnVoucher.className = "ivtx-hud-voucher";
  btnVoucher.dataset.ivtxHudVoucher = "1";
  btnVoucher.setAttribute("aria-label", "Xem voucher đã nhặt");
  btnVoucher.onclick = moDanhSachVoucher;

  info.append(daoEl, sep, diemEl, btnVoucher);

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

  const btnTuiThu = document.createElement("button");
  btnTuiThu.type = "button";
  btnTuiThu.className = "ivtx-hud-btn";
  btnTuiThu.dataset.ivtxBtn = "tui-thu";
  btnTuiThu.innerHTML = `<span>Túi thú</span><kbd>B</kbd>`;
  btnTuiThu.onclick = () => moTuiThu();

  actions.append(btnDt, btnBanDo, btnSoTay, btnTuiThu);
  root.append(info, actions);
  document.body.appendChild(root);

  let deSanSang = false;
  let hudKey = "";
  napDe().then(() => {
    deSanSang = true;
    capNhatViTri();
  });

  function capNhatHudDao(pm) {
    if (pm !== "ACC" && pm !== "PMKT") {
      if (hudKey !== "IVT") {
        hudKey = "IVT";
        ivtx.setHud(null);
      }
      return;
    }
    if (!deSanSang) {
      const k = `${pm}:loading`;
      if (hudKey === k) return;
      hudKey = k;
      ivtx.setHud({
        vung: DAO[pm].ten,
        vungPhu: "Đang tải nhiệm vụ…",
        nhiemVu: DAO[pm].ten,
        moTa: "Đang tải danh sách câu hỏi…",
        buoc: [],
        nutDan: "",
        onDan: null,
      });
      return;
    }
    const dsNgay = ngay(pm);
    const ngayHoc = ngayDangHoc(dsNgay);
    if (ngayHoc === null) {
      const k = `${pm}:done`;
      if (hudKey === k) return;
      hudKey = k;
      ivtx.setHud({
        vung: DAO[pm].ten,
        vungPhu: "Đã xong tất cả ngày",
        nhiemVu: DAO[pm].ten,
        moTa: "Đã hoàn thành hết câu hỏi nhanh trên đảo. Đến Đài Sát Hạch để thi lấy huy hiệu.",
        buoc: [],
        nutDan: "",
        onDan: null,
      });
      return;
    }
    const d = dsNgay.find((item) => item.so === ngayHoc) || dsNgay[0];
    const buoc = d.hoi_nhanh.map((id) => trangThai(id) === "xong");
    const k = `${pm}:${d.so}:${buoc.map(Number).join("")}`;
    if (hudKey === k) return;
    hudKey = k;
    const tenNgay = d.chu_de.join(" · ");
    const conLai = buoc.filter((x) => !x).length;
    ivtx.setHud({
      vung: DAO[pm].ten,
      vungPhu: `Ngày ${d.so} · ${tenNgay}`,
      nhiemVu: `Ngày ${d.so}: ${tenNgay}`,
      moTa: `Còn ${conLai} / ${d.hoi_nhanh.length} câu ở cột mốc ngày ${d.so}`,
      buoc,
      nutDan: `Tự dẫn đường: Cột mốc ngày ${d.so}`,
      onDan: () => {
        document.getElementById(`ivtx-st-moc-${pm}-${d.so}`)?.click();
      },
    });
  }

  function capNhatViTri() {
    const pos = ivtx.player?.position;
    const pm = pos ? daoTai(pos.x, pos.z) : null;
    capNhatHudDao(pm);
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
    const tong = tongVoucher();
    btnVoucher.hidden = !tong;
    btnVoucher.textContent = `🎟 ${tong}k`;
  }
  capNhatDiem();

  function moDanhSachVoucher() {
    const ds = lay().voucher || [];
    const { body } = moMan("voucher", { tieuDe: "Voucher đã nhặt", phuDe: `Tổng ${tongVoucher()}k từ ${ds.length} rương`, hep: true });
    const ul = document.createElement("ul");
    ul.className = "ivtx-voucher-list";
    for (const v of [...ds].reverse()) {
      const li = document.createElement("li");
      li.innerHTML = `<b>${v.gia}k</b><span>${v.ngay.split("-").reverse().join("/")}</span>`;
      ul.appendChild(li);
    }
    body.appendChild(ul);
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

  ivtx.onLand(() => {
    capNhatViTri();
  });

  ivtx.onMinimap((ctx, toPx) => {
    const pos = ivtx.player?.position;
    const pm = pos ? daoTai(pos.x, pos.z) : null;
    if (pm !== "ACC" && pm !== "PMKT") return;

    const canvas = ctx.canvas;
    const w = canvas.clientWidth || canvas.width || 176;
    const h = canvas.clientHeight || canvas.height || 176;
    const d = DAO[pm];
    const cx = (d.minX + d.maxX) / 2;
    const cz = (d.minZ + d.maxZ) / 2;
    const hw = (d.maxX - d.minX) / 2;
    const hh = (d.maxZ - d.minZ) / 2;

    // Nước biển nền
    ctx.fillStyle = "#48b8cf";
    ctx.fillRect(0, 0, w, h);

    // Hình đảo màu cỏ + viền cát theo đúng tâm và góc xoay của toPx
    const o = toPx(cx, cz);
    const px = toPx(cx + 1, cz);
    const scale = Math.hypot(px.x - o.x, px.y - o.y);
    const rot = Math.atan2(px.y - o.y, px.x - o.x);

    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    ctx.fillStyle = "#f4e1b5";
    ctx.beginPath();
    ctx.roundRect(-hw - 5, -hh - 5, (hw + 5) * 2, (hh + 5) * 2, 18);
    ctx.fill();

    ctx.fillStyle = pm === "ACC" ? "#9ed36a" : "#7cc35a";
    ctx.beginPath();
    ctx.roundRect(-hw, -hh, hw * 2, hh * 2, 14);
    ctx.fill();
    ctx.restore();

    // Đường nối các cột mốc theo thứ tự ngày
    const mocList = Object.entries(MOC[pm]).sort((a, b) => Number(a[0]) - Number(b[0]));
    if (mocList.length > 1) {
      ctx.save();
      ctx.strokeStyle = "#f1e2b8";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      mocList.forEach(([, [mx, mz]], idx) => {
        const pt = toPx(mx, mz);
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.restore();
    }

    // Chấm cột mốc: xanh lá đã xong, cam đang học, xám chưa mở
    const dsNgay = deSanSang ? ngay(pm) : [];
    const ngayHoc = deSanSang ? ngayDangHoc(dsNgay) : null;
    for (const [soStr, [mx, mz]] of mocList) {
      const pt = toPx(mx, mz);
      let color = "#94a3b8";
      if (deSanSang) {
        const dObj = dsNgay.find((item) => String(item.so) === soStr);
        const xong = dObj && dObj.hoi_nhanh.every((id) => trangThai(id) === "xong");
        if (xong) color = "#22c55e";
        else if (String(ngayHoc) === soStr) color = "#f59e0b";
      }
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
    }

    // Chấm Đài Sát Hạch và Tổng Đài
    const daiPt = toPx(DAI_SAT_HACH[pm][0], DAI_SAT_HACH[pm][1]);
    ctx.beginPath();
    ctx.arc(daiPt.x, daiPt.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#6366f1";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    const tdPt = toPx(TONG_DAI[pm][0], TONG_DAI[pm][1]);
    ctx.beginPath();
    ctx.arc(tdPt.x, tdPt.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = "#dc2626";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    // Mũi tên người chơi
    const pPt = toPx(pos.x, pos.z);
    const ry = ivtx.player.rotation.y || 0;
    const fwd = toPx(pos.x + Math.sin(ry), pos.z + Math.cos(ry));
    const ang = Math.atan2(fwd.y - pPt.y, fwd.x - pPt.x);
    const f = 8.5;

    ctx.fillStyle = "#ffffff66";
    ctx.beginPath();
    ctx.arc(pPt.x, pPt.y, f * 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(pPt.x, pPt.y);
    ctx.rotate(ang + Math.PI / 2);
    ctx.fillStyle = "#e8562f";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -f);
    ctx.lineTo(f * 0.72, f * 0.75);
    ctx.lineTo(0, f * 0.38);
    ctx.lineTo(-f * 0.72, f * 0.75);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  });

  document.addEventListener("ivtx:tien-do", () => {
    capNhatDiem();
    capNhatViTri();
  });

  document.addEventListener("ivtx:ruong", (e) => {
    // Câu ở trạm mở bằng <dialog> showModal (lớp trên cùng), phải gắn vào trong đó mới thấy.
    const cha = document.querySelector("dialog[open]") || document.body;
    const el = document.createElement("div");
    el.className = "ivtx-ruong";
    el.dataset.ivtxRuong = "1";
    el.setAttribute("role", "status");
    el.innerHTML = `<div class="ivtx-ruong-hop">🎁</div><b>Rương bất ngờ!</b><span>Voucher ${e.detail.gia}k</span>`;
    el.onclick = () => el.remove();
    cha.appendChild(el);
    phatAm("thuong");
    setTimeout(() => el.remove(), 2800);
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
  dangKyPhim("b", () => moTuiThu());
  dangKyPhim("p", ngheGoi);
}
