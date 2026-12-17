// Bản đồ lớn (phím M): vẽ 3 đảo, cầu, cột mốc 3 màu, Đài Sát Hạch, Tổng Đài, chấm người chơi.
import { CAU, DAI_SAT_HACH, DAO, MOC, THU_TU, TONG_DAI } from "../ban-do.js";
import { napDe, ngay } from "../de.js";
import { lay, ngayDangHoc, trangThai } from "../tien-do.js";
import { dongMan, moMan, vaoGame } from "./goc.js";

const RONG_V = 800;
const CAO_V = 500;
const LE = 44;

function tinhBien() {
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const pm of THU_TU) {
    const d = DAO[pm];
    minX = Math.min(minX, d.minX);
    maxX = Math.max(maxX, d.maxX);
    minZ = Math.min(minZ, d.minZ);
    maxZ = Math.max(maxZ, d.maxZ);
  }
  const spanX = maxX - minX;
  const spanZ = maxZ - minZ;
  const scale = Math.min((RONG_V - LE * 2) / spanX, (CAO_V - LE * 2) / spanZ);
  const offX = (RONG_V - spanX * scale) / 2 - minX * scale;
  const offY = (CAO_V - spanZ * scale) / 2 - minZ * scale;
  return {
    toPx: (x, z) => [x * scale + offX, z * scale + offY],
    scale,
  };
}

function mauMoc(pm, dayObj, ngayHoc) {
  const tatCaXong = dayObj.hoi_nhanh.every((id) => trangThai(id) === "xong");
  if (tatCaXong) return { fill: "#16a34a", text: "#ffffff" };
  const dangHoc = dayObj.so === ngayHoc || dayObj.hoi_nhanh.some((id) => trangThai(id) !== "chua");
  if (dangHoc) return { fill: "#eab308", text: "#194f42" };
  return { fill: "#cbd5e1", text: "#334155" };
}

function boGoc(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export async function moBanDoLon() {
  await napDe();
  const { body } = moMan("ban-do", {
    tieuDe: "Bản đồ Quần đảo iPOS",
    phuDe: "Bấm đảo hoặc cột mốc để tàu đưa tới",
    rong: true,
  });

  const wrap = document.createElement("div");
  wrap.className = "ivtx-map-wrap";

  const canvas = document.createElement("canvas");
  canvas.className = "ivtx-map-canvas";
  canvas.dataset.ivtxMapCanvas = "1";
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = RONG_V * dpr;
  canvas.height = CAO_V * dpr;
  wrap.appendChild(canvas);

  const legend = document.createElement("div");
  legend.className = "ivtx-legend";
  legend.innerHTML = `
    <span class="ivtx-legend-item"><span class="ivtx-swatch" style="background:#cbd5e1"></span>Chưa làm</span>
    <span class="ivtx-legend-item"><span class="ivtx-swatch" style="background:#eab308"></span>Đang học</span>
    <span class="ivtx-legend-item"><span class="ivtx-swatch" style="background:#16a34a"></span>Xong</span>
    <span class="ivtx-legend-item"><span class="ivtx-swatch" style="background:#7c3aed"></span>Đài Sát Hạch</span>
    <span class="ivtx-legend-item"><span class="ivtx-swatch" style="background:#0284c7"></span>Tổng Đài</span>
    <span class="ivtx-legend-item"><span class="ivtx-swatch" style="background:#e8562f"></span>Vị trí của bạn</span>
  `;

  body.append(wrap, legend);

  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const { toPx, scale } = tinhBien();
  const hitMocs = [];
  const hitDaos = [];

  // Nền biển
  ctx.fillStyle = "#cbe9e7";
  ctx.fillRect(0, 0, RONG_V, CAO_V);

  // Cầu
  for (const cau of CAU) {
    const [x1, y1] = toPx(cau.minX, cau.minZ);
    const [x2, y2] = toPx(cau.maxX, cau.maxZ);
    ctx.fillStyle = cau.tu === "IVT" ? "#b48a5a" : "#64748b";
    ctx.fillRect(Math.min(x1, x2), Math.min(y1, y2), Math.max(6, Math.abs(x2 - x1)), Math.max(6, Math.abs(y2 - y1)));
  }

  const tienDo = lay();

  // Đảo + Cột mốc + Đài + Tổng đài
  for (const pm of THU_TU) {
    const d = DAO[pm];
    const [x1, y1] = toPx(d.minX, d.minZ);
    const [x2, y2] = toPx(d.maxX, d.maxZ);
    const w = x2 - x1;
    const h = y2 - y1;
    hitDaos.push({ pm, x: x1, y: y1, w, h });

    boGoc(ctx, x1, y1, w, h, 18);
    ctx.fillStyle = "#d9ebc5";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#4d7c4f";
    ctx.stroke();

    ctx.fillStyle = "#194f42";
    ctx.font = "800 14px Nunito, Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    ctx.fillText(d.ten, x1 + 4, y1 - 6);

    // Cột mốc ngày
    const ngays = ngay(pm);
    const ngayHoc = ngayDangHoc(ngays);
    for (const dayObj of ngays) {
      const coord = MOC[pm]?.[dayObj.so];
      if (!coord) continue;
      const [cx, cy] = toPx(coord[0], coord[1]);
      const mau = mauMoc(pm, dayObj, ngayHoc);
      const r = 13;
      hitMocs.push({ pm, so: Number(dayObj.so), x: cx, y: cy, r: Math.max(18, r * (scale > 1.5 ? 1 : 1.3)) });

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = mau.fill;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#194f42";
      ctx.stroke();

      ctx.fillStyle = mau.text;
      ctx.font = "900 11px Nunito, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(dayObj.so), cx, cy + 0.5);
    }

    // Đài Sát Hạch
    const dai = DAI_SAT_HACH[pm];
    if (dai) {
      const [dx, dy] = toPx(dai[0], dai[1]);
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = tienDo.huy_hieu?.[pm] ? "#16a34a" : "#7c3aed";
      ctx.fillRect(-9, -9, 18, 18);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffffff";
      ctx.strokeRect(-9, -9, 18, 18);
      ctx.restore();
      ctx.fillStyle = "#4c1d95";
      ctx.font = "800 11px Nunito, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText("Sát hạch", dx, dy + 13);
    }

    // Tổng Đài
    const td = TONG_DAI[pm];
    if (td) {
      const [tx, ty] = toPx(td[0], td[1]);
      ctx.fillStyle = "#0284c7";
      ctx.fillRect(tx - 9, ty - 9, 18, 18);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffffff";
      ctx.strokeRect(tx - 9, ty - 9, 18, 18);
      ctx.fillStyle = "#075985";
      ctx.font = "800 10px Nunito, Arial, sans-serif";
      ctx.textAlign = pm === "IVT" ? "left" : "center";
      ctx.textBaseline = "top";
      ctx.fillText("Tổng đài", pm === "IVT" ? tx - 14 : tx, ty + 12);
    }
  }

  // Chấm người chơi
  const pos = window.IVTX?.player?.position;
  if (pos) {
    const [px, py] = toPx(pos.x, pos.z);
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.fillStyle = "#e8562f";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
  }

  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * RONG_V;
    const vy = ((e.clientY - rect.top) / rect.height) * CAO_V;

    for (const m of hitMocs) {
      if (Math.hypot(vx - m.x, vy - m.y) <= m.r) {
        dongMan("ban-do");
        vaoGame();
        document.dispatchEvent(new CustomEvent("ivtx:toi", { detail: { pm: m.pm, so: m.so } }));
        return;
      }
    }
    for (const d of hitDaos) {
      if (vx >= d.x && vx <= d.x + d.w && vy >= d.y && vy <= d.y + d.h) {
        dongMan("ban-do");
        vaoGame();
        document.dispatchEvent(new CustomEvent("ivtx:toi", { detail: { pm: d.pm, so: "" } }));
        return;
      }
    }
  });
}
