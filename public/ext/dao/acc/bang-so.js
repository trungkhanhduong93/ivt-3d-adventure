import { vatLieu } from "../chung/vat-lieu.js";
import { gopHinh } from "../chung/hinh.js";
import { dangKy } from "../chung/hoat-canh.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";

function veBang(ctx, buoc) {
  const w = 256;
  const h = 128;
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, w, h);

  // Luoi nen mo
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 1;
  for (let y = 24; y < h; y += 24) {
    ctx.beginPath();
    ctx.moveTo(10, y);
    ctx.lineTo(w - 10, y);
    ctx.stroke();
  }

  // Vien LED xanh ngoc
  ctx.strokeStyle = "#059669";
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  // 3 so lon o nua tren (chi co so, khong chu)
  const so1 = 42800 + ((buoc * 371) % 9400);
  const so2 = 15200 + ((buoc * 213) % 4800);
  const so3 = 684 + ((buoc * 29) % 290);

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.font = "bold 24px monospace";
  ctx.fillStyle = "#22d3ee";
  ctx.fillText(so1.toLocaleString("en-US"), 14, 14);

  ctx.font = "bold 20px monospace";
  ctx.fillStyle = "#f59e0b";
  ctx.fillText(so2.toLocaleString("en-US"), 14, 44);

  ctx.fillStyle = "#34d399";
  ctx.fillText(String(so3), 14, 72);

  // Bieu do cot ben phai
  const mauCot = ["#059669", "#f59e0b", "#22d3ee", "#fb7185", "#a855f7", "#34d399"];
  const baseX = 124;
  const baseY = 112;
  for (let i = 0; i < 6; i++) {
    const val = 0.25 + 0.72 * (0.5 + 0.5 * Math.sin(buoc * 0.9 + i * 1.15));
    const bh = Math.round(val * 88);
    const bx = baseX + i * 20;
    ctx.fillStyle = mauCot[i];
    ctx.fillRect(bx, baseY - bh, 14, bh);
  }
}

export function dungBangSo(ivtx, nhom) {
  const T = ivtx.THREE;
  const x = 142;
  const z = 32;
  const ry = 0.62;

  ghiTrangTri("ACC", x, z);
  vatCan(ivtx, x, z, 2.2);

  // Khung bang 2 tru
  const khung = new T.Group();
  khung.position.set(x, 0, z);
  khung.rotation.y = ry;

  const hinhKhung = gopHinh(T, [
    { hinh: new T.BoxGeometry(5.2, 0.35, 1.3), y: 0.175, mau: 0xb8b2a7 },
    { hinh: new T.CylinderGeometry(0.16, 0.2, 1.5, 6), x: -1.8, y: 0.95, mau: 0x1e293b },
    { hinh: new T.CylinderGeometry(0.16, 0.2, 1.5, 6), x: 1.8, y: 0.95, mau: 0x1e293b },
    { hinh: new T.BoxGeometry(4.9, 2.65, 0.28), y: 2.85, mau: 0x1e293b },
    { hinh: new T.BoxGeometry(5.05, 0.16, 0.36), y: 4.22, mau: 0xf59e0b },
    { hinh: new T.BoxGeometry(5.05, 0.16, 0.36), y: 1.5, mau: 0x059669 },
  ]);
  const meshKhung = new T.Mesh(hinhKhung, vatLieu(T, null, { nham: 0.65, kimLoai: 0.2 }));
  meshKhung.castShadow = true;
  meshKhung.receiveShadow = true;
  khung.add(meshKhung);

  const cv = document.createElement("canvas");
  cv.width = 256;
  cv.height = 128;
  const ctx = cv.getContext("2d");
  let buoc = 1;
  veBang(ctx, buoc);

  const tex = new T.CanvasTexture(cv);
  tex.needsUpdate = true;
  const vlMan = new T.MeshBasicMaterial({ map: tex });
  const hinhMan = new T.PlaneGeometry(4.56, 2.28);

  const manTruoc = new T.Mesh(hinhMan, vlMan);
  manTruoc.position.set(0, 2.85, 0.155);
  const manSau = new T.Mesh(hinhMan, vlMan);
  manSau.position.set(0, 2.85, -0.155);
  manSau.rotation.y = Math.PI;
  khung.add(manTruoc, manSau);

  nhom.add(khung);

  let tich = 0;
  dangKy("ACC", (dt) => {
    tich += dt;
    if (tich >= 1) {
      tich -= Math.floor(tich);
      buoc += 1;
      veBang(ctx, buoc);
      tex.needsUpdate = true;
    }
  });
}
