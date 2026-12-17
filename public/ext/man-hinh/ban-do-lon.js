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

function snap(v, step = 4) {
  return Math.round(v / step) * step;
}

function veBienPixel(ctx) {
  ctx.fillStyle = "#84ccd8";
  ctx.fillRect(0, 0, RONG_V, CAO_V);
  const o = 16;
  for (let y = 0; y < CAO_V; y += o) {
    for (let x = 0; x < RONG_V; x += o) {
      const h = ((x * 7 + y * 13) / o) | 0;
      if (h % 5 === 0) {
        ctx.fillStyle = "#a7e0ea";
        ctx.fillRect(x + 2, y + 4, 8, 4);
        ctx.fillRect(x + 6, y + 2, 4, 2);
      } else if (h % 7 === 0) {
        ctx.fillStyle = "#6bb7c6";
        ctx.fillRect(x + 4, y + 10, 8, 4);
      }
    }
  }
}

function veDaoPixel(ctx, x, y, w, h, pm) {
  const rx = snap(x), ry = snap(y), rw = snap(w), rh = snap(h);
  // Viền bọt biển + khung tối
  ctx.fillStyle = "#bfeaf2";
  ctx.fillRect(rx - 6, ry - 4, rw + 12, rh + 8);
  ctx.fillRect(rx - 4, ry - 6, rw + 8, rh + 12);
  ctx.fillStyle = "#3f6a58";
  ctx.fillRect(rx - 2, ry, rw + 4, rh);
  ctx.fillRect(rx, ry - 2, rw, rh + 4);
  // Bờ cát 2 lớp
  ctx.fillStyle = "#e8c87a";
  ctx.fillRect(rx, ry, rw, rh);
  ctx.fillStyle = "#f4dca0";
  ctx.fillRect(rx + 2, ry + 2, rw - 4, rh - 4);
  // Thảm cỏ bên trong
  const gx = rx + 8, gy = ry + 8, gw = rw - 16, gh = rh - 16;
  ctx.fillStyle = pm === "PMKT" ? "#84c65e" : "#9ed36a";
  ctx.fillRect(gx, gy, gw, gh);
  // Họa tiết cỏ ô vuông nhỏ
  for (let py = gy + 4; py < gy + gh - 8; py += 16) {
    for (let px = gx + 4; px < gx + gw - 8; px += 16) {
      const k = ((px * 3 + py * 5) >> 4) & 7;
      if (k === 1) {
        ctx.fillStyle = "#88be55";
        ctx.fillRect(px, py, 6, 4);
      } else if (k === 4) {
        ctx.fillStyle = "#b5e47e";
        ctx.fillRect(px + 2, py + 2, 4, 4);
      }
    }
  }
}

function veCayPixel(ctx, x1, y1, w, h, tranh) {
  const gx0 = x1 + 16, gx1 = x1 + w - 16;
  const gy0 = y1 + 16, gy1 = y1 + h - 16;
  for (let py = gy0; py <= gy1; py += 22) {
    for (let px = gx0; px <= gx1; px += 22) {
      const jx = snap(px + (((py * 11 + px * 3) % 9) - 4), 2);
      const jy = snap(py + (((px * 7 + py * 5) % 9) - 4), 2);
      if (((jx * 13 + jy * 17) & 3) !== 0) continue;
      if (tranh.some(([tx, ty]) => Math.hypot(jx - tx, jy - ty) < 26)) continue;
      // Cây chấm 3 màu: gốc/bóng -> tán đậm -> chóp sáng
      ctx.fillStyle = "#5c3d24";
      ctx.fillRect(jx - 2, jy + 4, 4, 4);
      ctx.fillStyle = "#36692b";
      ctx.fillRect(jx - 6, jy - 2, 12, 6);
      ctx.fillStyle = "#5aa03b";
      ctx.fillRect(jx - 4, jy - 6, 8, 6);
      ctx.fillStyle = "#95d651";
      ctx.fillRect(jx - 2, jy - 6, 4, 4);
    }
  }
}

function veBangGoPixel(ctx, ten, x, y) {
  ctx.font = "900 15px Tahoma, Arial, sans-serif";
  const tw = Math.ceil(ctx.measureText(ten).width);
  const bw = snap(tw + 20, 2);
  const bh = 22;
  const bx = snap(x, 2);
  const by = snap(Math.max(4, y - bh - 4), 2);
  ctx.fillStyle = "#3d2410";
  ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
  ctx.fillStyle = "#8c582c";
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = "#b57a44";
  ctx.fillRect(bx, by, bw, 4);
  // Đinh tán 2 đầu bảng gỗ
  ctx.fillStyle = "#3d2410";
  ctx.fillRect(bx + 4, by + 9, 2, 4);
  ctx.fillRect(bx + bw - 6, by + 9, 2, 4);
  ctx.fillStyle = "#fef3c7";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(ten, bx + 10, by + bh / 2 + 1);
}

function veMocPixel(ctx, cx, cy, r, mau, so) {
  const px = snap(cx, 2), py = snap(cy, 2);
  const rr = snap(r, 2);
  ctx.fillStyle = "#194f42";
  ctx.fillRect(px - rr, py - rr + 2, rr * 2, rr * 2 - 4);
  ctx.fillRect(px - rr + 2, py - rr, rr * 2 - 4, rr * 2);
  ctx.fillStyle = mau.fill;
  ctx.fillRect(px - rr + 2, py - rr + 2, rr * 2 - 4, rr * 2 - 4);
  ctx.fillStyle = mau.text;
  ctx.font = "900 13px Tahoma, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(so), px, py + 1);
}

export async function moBanDoLon() {
  await napDe();
  const { body } = moMan("ban-do", {
    tieuDe: "Bản đồ Quần đảo iPOS",
    phuDe: "Bấm đảo hoặc cột mốc để tàu đưa tới",
    rong: true,
  });

  const laPixel = /[?&]pixel=1/.test(location.search);
  const wrap = document.createElement("div");
  wrap.className = "ivtx-map-wrap";

  const canvas = document.createElement("canvas");
  canvas.className = "ivtx-map-canvas";
  canvas.dataset.ivtxMapCanvas = "1";
  const dpr = laPixel ? 0.5 : Math.min(window.devicePixelRatio || 1, 2);
  if (laPixel) canvas.style.imageRendering = "pixelated";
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
  if (laPixel) ctx.imageSmoothingEnabled = false;
  ctx.scale(dpr, dpr);

  const { toPx, scale } = tinhBien();
  const hitMocs = [];
  const hitDaos = [];

  // Nền biển
  if (laPixel) {
    veBienPixel(ctx);
  } else {
    ctx.fillStyle = "#cbe9e7";
    ctx.fillRect(0, 0, RONG_V, CAO_V);
  }

  // Cầu
  for (const cau of CAU) {
    const [x1, y1] = toPx(cau.minX, cau.minZ);
    const [x2, y2] = toPx(cau.maxX, cau.maxZ);
    const bx = Math.min(x1, x2), by = Math.min(y1, y2);
    const bw = Math.max(6, Math.abs(x2 - x1)), bh = Math.max(6, Math.abs(y2 - y1));
    if (laPixel) {
      const sx = snap(bx, 2), sy = snap(by, 2), sw = snap(bw, 2), sh = snap(bh, 2);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(sx - 2, sy - 2, sw + 4, sh + 4);
      ctx.fillStyle = cau.tu === "IVT" ? "#b48a5a" : "#475569";
      ctx.fillRect(sx, sy, sw, sh);
      ctx.fillStyle = cau.tu === "IVT" ? "#deb887" : "#22d3ee";
      if (sw >= sh) {
        for (let px = sx + 4; px < sx + sw - 4; px += 8) ctx.fillRect(px, sy + 1, 4, Math.max(2, sh - 2));
      } else {
        for (let py = sy + 4; py < sy + sh - 4; py += 8) ctx.fillRect(sx + 1, py, Math.max(2, sw - 2), 4);
      }
    } else {
      ctx.fillStyle = cau.tu === "IVT" ? "#b48a5a" : "#64748b";
      ctx.fillRect(bx, by, bw, bh);
    }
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

    const ngays = ngay(pm);
    const ngayHoc = ngayDangHoc(ngays);

    if (laPixel) {
      veDaoPixel(ctx, x1, y1, w, h, pm);
      const tranh = [];
      for (const dayObj of ngays) {
        const c = MOC[pm]?.[dayObj.so];
        if (c) tranh.push(toPx(c[0], c[1]));
      }
      if (DAI_SAT_HACH[pm]) tranh.push(toPx(DAI_SAT_HACH[pm][0], DAI_SAT_HACH[pm][1]));
      if (TONG_DAI[pm]) tranh.push(toPx(TONG_DAI[pm][0], TONG_DAI[pm][1]));
      if (d.ben) tranh.push(toPx(d.ben[0], d.ben[1]));
      veCayPixel(ctx, x1, y1, w, h, tranh);
      veBangGoPixel(ctx, d.ten, x1 + 4, y1);
    } else {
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
    }

    // Cột mốc ngày
    for (const dayObj of ngays) {
      const coord = MOC[pm]?.[dayObj.so];
      if (!coord) continue;
      const [cx, cy] = toPx(coord[0], coord[1]);
      const mau = mauMoc(pm, dayObj, ngayHoc);
      const r = 13;
      hitMocs.push({ pm, so: Number(dayObj.so), x: cx, y: cy, r: Math.max(18, r * (scale > 1.5 ? 1 : 1.3)) });

      if (laPixel) {
        veMocPixel(ctx, cx, cy, r, mau, dayObj.so);
      } else {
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
    }

    // Đài Sát Hạch
    const dai = DAI_SAT_HACH[pm];
    if (dai) {
      const [dx, dy] = toPx(dai[0], dai[1]);
      if (laPixel) {
        const px = snap(dx, 2), py = snap(dy, 2);
        const mauDai = tienDo.huy_hieu?.[pm] ? "#16a34a" : "#7c3aed";
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(px - 10, py - 10, 20, 20);
        ctx.fillStyle = mauDai;
        ctx.fillRect(px - 8, py - 8, 16, 16);
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(px - 4, py - 4, 8, 8);
        ctx.font = "800 12px Tahoma, Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#f4f9e8";
        ctx.strokeText("Sát hạch", px, py + 13);
        ctx.fillStyle = "#4c1d95";
        ctx.fillText("Sát hạch", px, py + 13);
      } else {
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
    }

    // Tổng Đài
    const td = TONG_DAI[pm];
    if (td) {
      const [tx, ty] = toPx(td[0], td[1]);
      if (laPixel) {
        const px = snap(tx, 2), py = snap(ty, 2);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(px - 10, py - 10, 20, 20);
        ctx.fillStyle = "#0284c7";
        ctx.fillRect(px - 8, py - 8, 16, 16);
        ctx.fillStyle = "#bae6fd";
        ctx.fillRect(px - 4, py - 4, 8, 4);
        ctx.font = "800 11px Tahoma, Arial, sans-serif";
        ctx.textAlign = pm === "IVT" ? "left" : "center";
        ctx.textBaseline = "top";
        const lx = pm === "IVT" ? px - 14 : px;
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#f4f9e8";
        ctx.strokeText("Tổng đài", lx, py + 12);
        ctx.fillStyle = "#075985";
        ctx.fillText("Tổng đài", lx, py + 12);
      } else {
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
  }

  // Chấm người chơi
  const pos = window.IVTX?.player?.position;
  if (pos) {
    const [px, py] = toPx(pos.x, pos.z);
    if (laPixel) {
      const sx = snap(px, 2), sy = snap(py, 2);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(sx - 10, sy - 10, 20, 20);
      ctx.fillStyle = "#e8562f";
      ctx.fillRect(sx - 8, sy - 8, 16, 16);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(sx - 2, sy - 2, 4, 4);
    } else {
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.fillStyle = "#e8562f";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
    }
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
