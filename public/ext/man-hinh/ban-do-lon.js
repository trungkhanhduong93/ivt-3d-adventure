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

// Hình đảo: siêu elip bo góc quanh khung, mép gợn nhẹ theo seed. no = nới ra ngoài khung (px).
function hinhDao(x1, y1, x2, y2, no, seed) {
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  const a = (x2 - x1) / 2 + no, b = (y2 - y1) / 2 + no;
  const p = new Path2D();
  for (let i = 0; i <= 96; i++) {
    const t = (i / 96) * Math.PI * 2;
    const c = Math.cos(t), s = Math.sin(t);
    const k = 1 + 0.03 * Math.sin(5 * t + seed) + 0.018 * Math.sin(11 * t + seed * 2);
    const x = cx + a * k * Math.sign(c) * Math.abs(c) ** 0.5;
    const y = cy + b * k * Math.sign(s) * Math.abs(s) ** 0.5;
    if (i) p.lineTo(x, y);
    else p.moveTo(x, y);
  }
  p.closePath();
  return p;
}

function veBien(ctx, khung) {
  const g = ctx.createLinearGradient(0, 0, 0, CAO_V);
  g.addColorStop(0, "#c6ebee");
  g.addColorStop(1, "#9fd4d8");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, RONG_V, CAO_V);
  // Gợn sóng rải đều, bỏ chỗ gần đảo
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  for (let gx = 30; gx < RONG_V; gx += 74) {
    for (let gy = 26; gy < CAO_V; gy += 58) {
      const x = gx + 18 * Math.sin(gy * 0.7 + gx * 0.13);
      const y = gy + 12 * Math.cos(gx * 0.31);
      const gan = Object.values(khung).some((k) => x > k.x1 - 40 && x < k.x2 + 40 && y > k.y1 - 40 && y < k.y2 + 40);
      if (gan) continue;
      ctx.beginPath();
      ctx.arc(x - 4, y, 4, Math.PI, 0);
      ctx.arc(x + 4, y, 4, Math.PI, 0, true);
      ctx.stroke();
    }
  }
}

// Cầu ván: IVT–ACC gỗ, ACC–PMKT đá. Cầu dài theo trục nào thì ván xếp ngang trục kia.
function veCau(ctx, x1, y1, x2, y2, go) {
  const ngang = x2 - x1 > y2 - y1;
  const RONG = 14;
  const [bx, by, bw, bh] = ngang
    ? [x1, (y1 + y2) / 2 - RONG / 2, x2 - x1, RONG]
    : [(x1 + x2) / 2 - RONG / 2, y1, RONG, y2 - y1];
  ctx.save();
  ctx.shadowColor = "rgba(20,60,60,0.3)";
  ctx.shadowOffsetY = 3;
  ctx.shadowBlur = 4;
  ctx.fillStyle = go ? "#d1a06a" : "#a7b1bd";
  ctx.fillRect(bx, by, bw, bh);
  ctx.restore();
  ctx.strokeStyle = go ? "#9a6b3c" : "#7b8794";
  ctx.lineWidth = 1;
  const dai = ngang ? bw : bh;
  for (let i = 5; i < dai; i += 6) {
    ctx.beginPath();
    if (ngang) { ctx.moveTo(bx + i, by); ctx.lineTo(bx + i, by + bh); }
    else { ctx.moveTo(bx, by + i); ctx.lineTo(bx + bw, by + i); }
    ctx.stroke();
  }
  ctx.strokeStyle = go ? "#6b4423" : "#556270";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  if (ngang) { ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by); ctx.moveTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); }
  else { ctx.moveTo(bx, by); ctx.lineTo(bx, by + bh); ctx.moveTo(bx + bw, by); ctx.lineTo(bx + bw, by + bh); }
  ctx.stroke();
}

// Đài Sát Hạch: tháp nhỏ có răng cưa và cờ.
function veThap(ctx, x, y, mau) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.3)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 7);
  // Ba răng cưa rộng 3px ở -8, -1.5, 5
  for (const dx of [-8, -1.5, 5]) {
    ctx.lineTo(x + dx, y - 9);
    ctx.lineTo(x + dx, y - 13);
    ctx.lineTo(x + dx + 3, y - 13);
    ctx.lineTo(x + dx + 3, y - 9);
  }
  ctx.lineTo(x + 8, y + 7);
  ctx.closePath();
  ctx.fillStyle = mau;
  ctx.fill();
  ctx.restore();
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.beginPath();
  ctx.arc(x, y + 7, 3, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = "#4c1d95";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 13);
  ctx.lineTo(x, y - 22);
  ctx.stroke();
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.moveTo(x, y - 22);
  ctx.lineTo(x + 8, y - 19.5);
  ctx.lineTo(x, y - 17);
  ctx.fill();
}

// Nhãn chữ trên nền viên thuốc để không chìm vào hình phía sau.
function nhan(ctx, chu, x, y, { canh = "center", co = 10, mau = "#194f42", nenMau = "rgba(255,252,242,0.92)", vien = null } = {}) {
  ctx.font = `800 ${co}px Nunito, Arial, sans-serif`;
  const w = ctx.measureText(chu).width + 12;
  const h = co + 7;
  const left = canh === "right" ? x - w : canh === "left" ? x : x - w / 2;
  boGoc(ctx, left, y - h / 2, w, h, h / 2);
  ctx.fillStyle = nenMau;
  ctx.fill();
  if (vien) {
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = vien;
    ctx.stroke();
  }
  ctx.fillStyle = mau;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(chu, left + w / 2, y + 0.5);
}

function veLaBan(ctx, x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 26, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,252,242,0.75)";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(25,79,66,0.45)";
  ctx.stroke();
  for (const [goc, mau] of [[0, "#e8562f"], [Math.PI, "#194f42"], [Math.PI / 2, "#94a3b8"], [-Math.PI / 2, "#94a3b8"]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(goc);
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(5, 0);
    ctx.lineTo(-5, 0);
    ctx.closePath();
    ctx.fillStyle = mau;
    ctx.fill();
    ctx.restore();
  }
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

  // Lớp nền tĩnh vẽ một lần ra canvas phụ; mỗi khung chỉ chép lại rồi vẽ hover và chấm người chơi nhấp nháy.
  const nen = document.createElement("canvas");
  nen.width = canvas.width;
  nen.height = canvas.height;
  const n = nen.getContext("2d");
  n.scale(dpr, dpr);

  const { toPx, scale } = tinhBien();
  const hitMocs = [];
  const hitDaos = [];
  const tienDo = lay();

  // Khung từng đảo trên màn hình + hình đảo
  const khung = {};
  for (const pm of THU_TU) {
    const d = DAO[pm];
    const [x1, y1] = toPx(d.minX, d.minZ);
    const [x2, y2] = toPx(d.maxX, d.maxZ);
    const seed = THU_TU.indexOf(pm) * 1.7 + 0.4;
    khung[pm] = { x1, y1, x2, y2, cat: hinhDao(x1, y1, x2, y2, 9, seed), co: hinhDao(x1, y1, x2, y2, 0, seed) };
    hitDaos.push({ pm, x: x1, y: y1, w: x2 - x1, h: y2 - y1 });
  }

  veBien(n, khung);

  // Quầng nước nông quanh đảo
  for (const pm of THU_TU) {
    n.lineJoin = "round";
    n.strokeStyle = "rgba(255,255,255,0.16)";
    n.lineWidth = 36;
    n.stroke(khung[pm].cat);
    n.strokeStyle = "rgba(255,255,255,0.32)";
    n.lineWidth = 18;
    n.stroke(khung[pm].cat);
  }

  for (const cau of CAU) {
    const [x1, y1] = toPx(cau.minX, cau.minZ);
    const [x2, y2] = toPx(cau.maxX, cau.maxZ);
    veCau(n, Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2), cau.tu === "IVT");
  }

  // Đảo: bãi cát có bóng, cỏ có viền
  for (const pm of THU_TU) {
    const k = khung[pm];
    n.save();
    n.shadowColor = "rgba(20,70,70,0.28)";
    n.shadowBlur = 10;
    n.shadowOffsetY = 5;
    n.fillStyle = "#f2dfae";
    n.fill(k.cat);
    n.restore();
    const g = n.createLinearGradient(0, k.y1, 0, k.y2);
    g.addColorStop(0, "#cbe8a4");
    g.addColorStop(1, "#a2cf7d");
    n.fillStyle = g;
    n.fill(k.co);
    n.lineWidth = 1.5;
    n.strokeStyle = "#7fae66";
    n.stroke(k.co);
  }

  // Đường đi qua các cột mốc, nối tới Đài Sát Hạch
  const mauTheoDao = {};
  for (const pm of THU_TU) {
    const ngays = ngay(pm);
    const ngayHoc = ngayDangHoc(ngays);
    const ds = [];
    for (const dayObj of ngays) {
      const coord = MOC[pm]?.[dayObj.so];
      if (!coord) continue;
      const mau = mauMoc(pm, dayObj, ngayHoc);
      ds.push({ so: Number(dayObj.so), p: toPx(coord[0], coord[1]), mau, xong: mau.fill === "#16a34a" });
    }
    mauTheoDao[pm] = ds;
    const dai = DAI_SAT_HACH[pm];
    const diem = ds.map((m) => ({ p: m.p, xong: m.xong }));
    if (dai) diem.push({ p: toPx(dai[0], dai[1]) });
    n.lineCap = "round";
    for (let i = 0; i + 1 < diem.length; i++) {
      const [ax, ay] = diem[i].p;
      const [bx, by] = diem[i + 1].p;
      n.beginPath();
      n.moveTo(ax, ay);
      n.lineTo(bx, by);
      n.setLineDash(diem[i].xong ? [] : [1, 7]);
      n.lineWidth = diem[i].xong ? 4 : 3.5;
      n.strokeStyle = diem[i].xong ? "rgba(22,163,74,0.6)" : "rgba(122,86,46,0.55)";
      n.stroke();
    }
    n.setLineDash([]);
  }

  for (const pm of THU_TU) {
    const k = khung[pm];
    const cx = (k.x1 + k.x2) / 2;

    // Tổng Đài vẽ trước để cột mốc nằm đè lên khi sát nhau
    const td = TONG_DAI[pm];
    if (td) {
      const [tx, ty] = toPx(td[0], td[1]);
      n.save();
      n.shadowColor = "rgba(0,0,0,0.25)";
      n.shadowBlur = 3;
      n.shadowOffsetY = 2;
      boGoc(n, tx - 8, ty - 8, 16, 16, 4);
      n.fillStyle = "#0284c7";
      n.fill();
      n.restore();
      n.lineWidth = 2;
      n.strokeStyle = "#ffffff";
      n.stroke();
      n.fillStyle = "#ffffff";
      n.font = "900 11px 'Segoe UI Symbol', Arial, sans-serif";
      n.textAlign = "center";
      n.textBaseline = "middle";
      n.fillText("☎", tx, ty + 0.5);
      // IVT: chữ sang trái để khỏi đè cột mốc 1, 2
      if (pm === "IVT") nhan(n, "Tổng đài", tx - 12, ty, { canh: "right", mau: "#075985" });
      else nhan(n, "Tổng đài", tx, ty + 19, { mau: "#075985" });
    }

    for (const m of mauTheoDao[pm]) {
      const [mx, my] = m.p;
      const r = 12;
      hitMocs.push({ pm, so: m.so, x: mx, y: my, r: Math.max(18, r * (scale > 1.5 ? 1 : 1.3)), rv: r });
      n.save();
      n.shadowColor = "rgba(0,0,0,0.3)";
      n.shadowBlur = 4;
      n.shadowOffsetY = 2;
      n.beginPath();
      n.arc(mx, my, r, 0, Math.PI * 2);
      n.fillStyle = m.mau.fill;
      n.fill();
      n.restore();
      n.lineWidth = 2.5;
      n.strokeStyle = "#ffffff";
      n.stroke();
      n.beginPath();
      n.arc(mx, my, r + 1.25, 0, Math.PI * 2);
      n.lineWidth = 1;
      n.strokeStyle = "rgba(25,79,66,0.55)";
      n.stroke();
      n.fillStyle = m.mau.text;
      n.font = "900 11px Nunito, Arial, sans-serif";
      n.textAlign = "center";
      n.textBaseline = "middle";
      n.fillText(String(m.so), mx, my + 0.5);
    }

    const dai = DAI_SAT_HACH[pm];
    if (dai) {
      const [dx, dy] = toPx(dai[0], dai[1]);
      veThap(n, dx, dy, tienDo.huy_hieu?.[pm] ? "#16a34a" : "#7c3aed");
      nhan(n, "Sát hạch", dx, dy + 19, { mau: "#4c1d95" });
    }

    // Tên đảo: ACC đặt dưới vì cầu lên PMKT đi ra từ cạnh trên
    const duoi = pm === "ACC";
    nhan(n, DAO[pm].ten, cx, duoi ? k.y2 + 14 : k.y1 - 12, { co: 13, mau: "#194f42", vien: "#7fae66" });
  }

  veLaBan(n, 58, 62);

  let hover = null;
  const giamChuyenDong = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  function khungHinh(t) {
    if (!canvas.isConnected) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(nen, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (hover?.moc) {
      ctx.beginPath();
      ctx.arc(hover.moc.x, hover.moc.y, hover.moc.rv + 5, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.stroke();
    } else if (hover?.dao) {
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.stroke(khung[hover.dao.pm].cat);
    }

    const pos = window.IVTX?.player?.position;
    if (pos) {
      const [px, py] = toPx(pos.x, pos.z);
      const pha = giamChuyenDong ? 0.5 : (t % 1400) / 1400;
      ctx.beginPath();
      ctx.arc(px, py, 8 + pha * 14, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(232,86,47,${0.45 * (1 - pha)})`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fillStyle = "#e8562f";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
      nhan(ctx, "Bạn", px, py - 20, { mau: "#ffffff", nenMau: "#e8562f", co: 11 });
    }
    requestAnimationFrame(khungHinh);
  }
  requestAnimationFrame(khungHinh);

  function viTri(e) {
    const rect = canvas.getBoundingClientRect();
    return [((e.clientX - rect.left) / rect.width) * RONG_V, ((e.clientY - rect.top) / rect.height) * CAO_V];
  }

  function timHit(vx, vy) {
    const moc = hitMocs.find((m) => Math.hypot(vx - m.x, vy - m.y) <= m.r);
    if (moc) return { moc };
    const dao = hitDaos.find((d) => vx >= d.x && vx <= d.x + d.w && vy >= d.y && vy <= d.y + d.h);
    return dao ? { dao } : null;
  }

  canvas.addEventListener("mousemove", (e) => {
    hover = timHit(...viTri(e));
    canvas.style.cursor = hover ? "pointer" : "default";
  });
  canvas.addEventListener("mouseleave", () => { hover = null; });

  canvas.addEventListener("click", (e) => {
    const hit = timHit(...viTri(e));
    if (!hit) return;
    dongMan("ban-do");
    vaoGame();
    const detail = hit.moc ? { pm: hit.moc.pm, so: hit.moc.so } : { pm: hit.dao.pm, so: "" };
    document.dispatchEvent(new CustomEvent("ivtx:toi", { detail }));
  });
}
