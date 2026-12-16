// Than thu he Gio: 12 con (D-1..4, C-1..3, B-1..2, A-1..2, S-1)
import {
  taoKhoi, taoNhom, themHatSang, themHaoQuang,
  hinhXoay, hinhOng, longVu, matCute, vienSang, gopTheoVatLieu,
} from "../mau-chung.js";
import {
  texDoc, matThanThanh, thanNgang, vongDat,
} from "./mau-thu.js";

// Bang mau he Gio: xanh bac ha, trang, xanh troi, tim nhat, bac
const MG = {
  bacHa: 0x5eead4,
  bacHaNhat: 0x99f6e4,
  bacHaDam: 0x0d9488,
  trang: 0xf8fafc,
  kem: 0xf1f5f9,
  troi: 0x38bdf8,
  troiNhat: 0x7dd3fc,
  troiDam: 0x0284c7,
  timNhat: 0xc4b5fd,
  timDam: 0x7c3aed,
  bac: 0xcbd5e1,
  xamXanh: 0x64748b,
  xamToi: 0x475569,
  vang: 0xfde047,
  hong: 0xf9a8d4,
};

function themChopMat(dsDong, mat) {
  const doi = mat?.userData?.doiMat;
  if (!doi?.length) return;
  for (const m of doi) dsDong.push({ kieu: "chopMat", doiTuong: m });
}

// Lam muot duong cong qua danh sach diem 3D (Catmull-Rom don gian)
function lamMuot(pts, chia = 3) {
  if (pts.length < 3) return pts;
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < chia; s++) {
      const t = s / chia;
      const t2 = t * t, t3 = t2 * t;
      const pt = [0, 1, 2].map((k) => 0.5 * (
        (2 * p1[k])
        + (-p0[k] + p2[k]) * t
        + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2
        + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3
      ));
      out.push(pt);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function vongDatGio(T, goc, boVL, dsDong, { haiVong = false, r = 0.6, mau = MG.bacHa, ...rest } = {}) {
  const n = vongDat(T, goc, boVL, dsDong, { r, mau, ...rest });
  if (haiVong) {
    const v2 = taoNhom(T, goc, 0, 0.06, 0);
    const r2 = r * 1.18;
    taoKhoi(T, new T.TorusGeometry(r2, 0.012, 6, 40), boVL.vlSang(MG.troiNhat, 1.1), { rx: Math.PI / 2, cha: v2 });
    const gVien = new T.OctahedronGeometry(0.028, 0);
    const vlVien = boVL.vlSang(MG.bacHaNhat, 1.35);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      taoKhoi(T, gVien, vlVien, { x: Math.cos(a) * r2, z: Math.sin(a) * r2, y: 0.02, cha: v2 });
    }
    gopTheoVatLieu(v2);
    dsDong.push({ kieu: "xoayY", doiTuong: v2, tocDo: -0.65 });
  }
  gopTheoVatLieu(n);
  return n;
}

function haoQuangGio(T, cha, boVL, dsDong, tuyChon = {}) {
  const truoc = cha.children.length;
  themHaoQuang(T, cha, boVL, dsDong, tuyChon);
  for (let i = truoc; i < cha.children.length; i++) {
    const c = cha.children[i];
    if (c.isGroup) gopTheoVatLieu(c);
  }
}

// Hinh canh ShapeGeometry vien long tron (hoc tu dungPhuongHoang, mau-thu.js)
function hinhCanh(T, ben, tiLe, soLong, dsChop, rongCanh = 1.0, caoCanh = 0.85) {
  const L = (u) => [ben * rongCanh * u * tiLe, caoCanh * Math.sin(u * 1.45) * tiLe];
  const S = (u) => [ben * rongCanh * Math.pow(u, 0.85) * tiLe, (-0.42 + 1.26 * Math.pow(u, 1.8)) * tiLe];
  const sh = new T.Shape();
  sh.moveTo(0, 0);
  for (let i = 1; i <= 10; i++) sh.lineTo(...L(i / 10));
  for (let i = soLong; i > 0; i--) {
    const [x1, y1] = S(i / soLong);
    const [x0, y0] = S((i - 1) / soLong);
    const dx = x0 - x1, dy = y0 - y1;
    const d = Math.hypot(dx, dy) || 1;
    const sau = 0.6 * d;
    const cx = (x0 + x1) / 2 - (dy / d) * sau * ben;
    const cy = (y0 + y1) / 2 + (dx / d) * sau * ben;
    sh.quadraticCurveTo(cx, cy, x0, y0);
    if (dsChop && i > soLong - 4) dsChop.push([cx, cy]);
  }
  sh.lineTo(0, 0);
  return new T.ShapeGeometry(sh, 5);
}

// Cap canh nhieu lop vien long tron (dung chung cho loai co canh he Gio)
function taoCanhGio(T, cha, boVL, dsDong, {
  x = 0.16, y = 0.5, z = -0.02,
  rong = 0.55, cao = 0.48,
  lop = [
    { tiLe: 1.0, mau: MG.troi, z: -0.02, so: 7 },
    { tiLe: 0.72, mau: MG.trang, z: 0.01, so: 6 },
  ],
  mauMep = MG.bacHa,
  mauChop = MG.bacHaNhat,
  coChop = true,
  ry0 = 0.25, bienDo = 0.22, tocDo = 2.6,
  vienS = false,
} = {}) {
  const vlMep = boVL.vl(mauMep, { kimLoai: 0.25, nham: 0.35, phatSang: mauMep, cuongDo: 0.3 });
  const vlChop = coChop && mauChop ? boVL.vlSang(mauChop, 1.35) : null;
  for (const ben of [-1, 1]) {
    const canh = taoNhom(T, cha, ben * x, y, z);
    canh.rotation.y = ben * ry0;
    for (const l of lop) {
      const dsChop = l.tiLe === 1 && vlChop ? [] : null;
      const g = hinhCanh(T, ben, l.tiLe, l.so, dsChop, rong, cao);
      const mesh = taoKhoi(T, g, boVL.vl(l.mau, {
        nham: 0.42, haiMat: true, phatSang: l.mau, cuongDo: l.cuongDo ?? 0.2,
      }), { z: l.z, cha: canh });
      if (vienS && l.tiLe === 1) canh.add(vienSang(T, mesh, mauChop, 0.025));
      for (const [cx, cy] of dsChop || []) {
        const h = taoKhoi(T, new T.OctahedronGeometry(0.016 * (rong / 0.55), 0), vlChop, {
          x: cx, y: cy, z: -0.022, cha: canh,
        });
        h.castShadow = false;
      }
    }
    const mep = (u) => [ben * rong * u, cao * Math.sin(u * 1.45), 0.01];
    taoKhoi(T, hinhOng(T, [0, 0.2, 0.45, 0.72, 0.95].map(mep), (t) => 0.02 * (rong / 0.55) * (1 - t * 0.75), 6),
      vlMep, { cha: canh });
    gopTheoVatLieu(canh);
    dsDong.push({ kieu: "vayZ", doiTuong: canh, rz0: 0, bienDo, tocDo, pha: ben > 0 ? 0 : Math.PI });
  }
}

// Dai lua gio uon luon mem mai quanh vai/than (16 diem muot)
function daiLuaGio(T, cha, boVL, dsDong, {
  x = 0, y = 0.42, z = -0.02,
  rong = 0.24, cao = 0.14, sau = 0.22,
  mau = MG.troiNhat,
  bienDo = 0.14, tocDo = 2.4,
} = {}) {
  const n = taoNhom(T, cha, x, y, z);
  const vlLua = boVL.vl(mau, { nham: 0.3, phatSang: mau, cuongDo: 0.65, trongSuot: 0.85 });
  const diem = [];
  const N = 16;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const goc = -Math.PI * 0.9 + u * Math.PI * 1.8;
    const r = rong * (0.88 + 0.36 * Math.sin(u * Math.PI));
    diem.push([
      Math.sin(goc) * r,
      cao * Math.sin(u * Math.PI * 2) * 0.55 + Math.sin(u * Math.PI) * 0.05,
      -Math.cos(goc) * sau * 0.72 - 0.05,
    ]);
  }
  taoKhoi(T, hinhOng(T, diem, (t) => 0.017 * Math.sin(t * Math.PI) + 0.004, 6), vlLua, { cha: n });
  dsDong.push({ kieu: "vayY", doiTuong: n, bienDo, tocDo });
  return n;
}

// Texture hoa van canvas cho hang C tro len (vanHo, vanMay, vanLong)
function texHoaVan(T, { mauTren = "#f8fafc", mauDuoi = "#bae6fd", mauVan = "#38bdf8", kieu = "vanMay" } = {}) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 256, 0, 0);
  g.addColorStop(0, mauDuoi);
  g.addColorStop(1, mauTren);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  if (kieu === "vanHo") {
    // Van ho mem mai theo chieu ngang
    ctx.fillStyle = mauVan;
    for (let i = 0; i < 6; i++) {
      const y = 26 + i * 38;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(64, y + 14, 128, y - 4);
      ctx.quadraticCurveTo(192, y + 14, 256, y);
      ctx.lineTo(256, y + 10);
      ctx.quadraticCurveTo(192, y + 22, 128, y + 8);
      ctx.quadraticCurveTo(64, y + 22, 0, y + 10);
      ctx.closePath();
      ctx.fill();
    }
  } else if (kieu === "vanLong") {
    // Van long vu xep lop
    ctx.strokeStyle = mauVan;
    ctx.lineWidth = 3;
    for (let hang = 0; hang < 10; hang++) {
      for (let cot = 0; cot < 12; cot++) {
        const x = cot * 24 + (hang % 2) * 12;
        const y = 24 + hang * 24;
        ctx.beginPath();
        ctx.arc(x, y, 12, Math.PI * 0.12, Math.PI * 0.88);
        ctx.stroke();
      }
    }
  } else {
    // Van may xoan mem
    ctx.strokeStyle = mauVan;
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const x = 32 + (i % 4) * 60;
      const y = 55 + Math.floor(i / 4) * 110;
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 1.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 14, y + 6, 10, Math.PI, Math.PI * 2.3);
      ctx.stroke();
    }
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// Cum may mem (dung cho khi may, pegasus, thanh long...)
function cumMay(T, cha, boVL, { x = 0, y = 0.1, z = 0, tiLe = 1, mau = MG.trang } = {}) {
  const n = taoNhom(T, cha, x, y, z);
  const vl = boVL.vl(mau, { nham: 0.65, phatSang: MG.troiNhat, cuongDo: 0.15 });
  const dom = [
    [0, 0, 0, 0.14],
    [-0.12, -0.02, 0.02, 0.11],
    [0.12, -0.02, 0.02, 0.11],
    [-0.06, 0.04, -0.06, 0.1],
    [0.07, 0.03, -0.05, 0.095],
  ];
  for (const [dx, dy, dz, r] of dom) {
    taoKhoi(T, new T.SphereGeometry(r * tiLe, 8, 6), vl, {
      x: dx * tiLe, y: dy * tiLe, z: dz * tiLe, sx: 1.15, sy: 0.72, sz: 1.05, cha: n,
    });
  }
  gopTheoVatLieu(n);
  return n;
}

// D-1: Meo Mao - meo gio bac ha-trang, chuong ngoc nhipSang, dai lua gio, duoi cong xinh
function dungMeoMao(T, goc, boVL, dsDong) {
  const vlThan = boVL.vl(MG.trang, { nham: 0.72 });
  const vlPhu = boVL.vl(MG.bacHaNhat, { nham: 0.65 });
  const vlTim = boVL.vl(MG.timNhat, { nham: 0.6 });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.03, tocDo: 2.5 });

  const boStatic = taoNhom(T, than);
  taoKhoi(T, hinhXoay(T, [[0, 0.04], [0.16, 0.08], [0.2, 0.24], [0.17, 0.42], [0.11, 0.52], [0, 0.55]], 16),
    vlThan, { cha: boStatic });
  taoKhoi(T, new T.SphereGeometry(0.13, 12, 10), vlPhu, { y: 0.29, z: 0.11, sx: 1.05, sy: 1.12, sz: 0.72, cha: boStatic });
  for (const [x, z, sy] of [[-0.085, 0.15, 0.75], [0.085, 0.15, 0.75], [-0.12, -0.02, 0.6], [0.12, -0.02, 0.6]]) {
    taoKhoi(T, new T.CylinderGeometry(0.05, 0.048, 0.22, 10), vlThan, { x, y: 0.11, z, cha: boStatic });
    taoKhoi(T, new T.SphereGeometry(0.056, 10, 8), vlPhu, { x, y: 0.035, z: z + 0.015, sy, cha: boStatic });
  }
  taoKhoi(T, new T.TorusGeometry(0.12, 0.02, 6, 18), boVL.vl(MG.troi, { nham: 0.35 }), {
    y: 0.49, z: 0.03, rx: 1.35, cha: boStatic,
  });
  gopTheoVatLieu(boStatic);

  const chuong = taoKhoi(T, new T.SphereGeometry(0.044, 12, 10),
    boVL.vl(MG.bacHa, { phatSang: MG.bacHaNhat, cuongDo: 1.3, nham: 0.2 }),
    { y: 0.42, z: 0.19, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: chuong, tu: 0.9, den: 2.2, tocDo: 2.6 });

  daiLuaGio(T, than, boVL, dsDong, { y: 0.5, z: 0.0, rong: 0.25, sau: 0.22, cao: 0.12 });

  // Duoi cong sang ben hong de nhin ro tu goc 3/4
  const duoi = taoNhom(T, than, 0.04, 0.14, -0.15);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0.14, 0.06, -0.1], [0.26, 0.22, -0.04], [0.22, 0.38, 0.06]],
    (t) => 0.045 * (1 - t * 0.28), 8), vlPhu, { cha: duoi });
  taoKhoi(T, new T.SphereGeometry(0.042, 10, 8), vlThan, { x: 0.22, y: 0.39, z: 0.06, cha: duoi });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.32, tocDo: 3.2 });

  const dau = taoNhom(T, than, 0, 0.68, 0.04);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.06, tocDo: 1.8 });
  const dauStatic = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.22, 18, 14), vlThan, { sx: 1.08, sy: 0.94, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.026, 8, 6), boVL.vl(MG.hong, { nham: 0.4 }), { y: -0.03, z: 0.225, sx: 1.2, sy: 0.8, cha: dauStatic });
  const vlRia = boVL.vl(MG.bac);
  for (const ben of [-1, 1]) {
    for (const dy of [-0.02, -0.05]) {
      taoKhoi(T, new T.CylinderGeometry(0.005, 0.004, 0.08, 5), vlRia, {
        x: ben * 0.14, y: dy, z: 0.18, rz: Math.PI / 2 + ben * (dy * 2), ry: ben * 0.25, cha: dauStatic,
      });
    }
  }
  gopTheoVatLieu(dauStatic);
  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.135, 0.14, -0.01);
    taoKhoi(T, new T.ConeGeometry(0.088, 0.18, 10), vlPhu, { y: 0.06, rz: -ben * 0.32, sz: 0.55, cha: tai });
    taoKhoi(T, new T.ConeGeometry(0.052, 0.12, 8), vlTim, { y: 0.05, z: 0.024, rz: -ben * 0.32, sz: 0.4, cha: tai });
    gopTheoVatLieu(tai);
    dsDong.push({ kieu: "vayZ", doiTuong: tai, rz0: 0, bienDo: 0.12, tocDo: 3.0, pha: ben });
  }
  const mat = matCute(T, "cute", { kichThuoc: 0.135, khoangCach: 0.092, xoayY: 0.26 });
  mat.position.set(0, 0.025, 0.215);
  dau.add(mat);
  themChopMat(dsDong, mat);

  vongDatGio(T, goc, boVL, dsDong, { r: 0.56, mau: MG.bacHa });
  themHatSang(T, goc, boVL, dsDong, { soHat: 6, rVong: 0.54, yTu: 0.2, yDen: 0.98, mau: MG.bacHaNhat, kichThuoc: 0.028 });
}

// D-2: Tho Ngoc - tho trang-bac ha, tai dai mem, om vien ngoc trang nhipSang, dai lua Hang Nga
function dungThoNgoc(T, goc, boVL, dsDong) {
  const vlTrang = boVL.vl(MG.trang, { nham: 0.72 });
  const vlBacHa = boVL.vl(MG.bacHaNhat, { nham: 0.65 });
  const vlTim = boVL.vl(MG.timNhat, { nham: 0.6 });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.03, tocDo: 2.6 });

  const boStatic = taoNhom(T, than);
  taoKhoi(T, hinhXoay(T, [[0, 0.03], [0.16, 0.08], [0.19, 0.22], [0.16, 0.38], [0.1, 0.48], [0, 0.51]], 16),
    vlTrang, { cha: boStatic });
  taoKhoi(T, new T.SphereGeometry(0.12, 12, 10), vlBacHa, { y: 0.26, z: 0.1, sx: 1.05, sy: 1.1, sz: 0.72, cha: boStatic });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.068, 10, 8), vlTrang, { x: ben * 0.11, y: 0.045, z: 0.09, sx: 0.85, sy: 0.62, sz: 1.45, cha: boStatic });
    taoKhoi(T, new T.SphereGeometry(0.046, 10, 8), vlTrang, { x: ben * 0.075, y: 0.36, z: 0.16, sx: 0.8, sy: 1.15, sz: 0.9, rx: 0.5, rz: -ben * 0.35, cha: boStatic });
  }
  taoKhoi(T, new T.TorusGeometry(0.11, 0.018, 6, 16), vlTim, { y: 0.46, z: 0.02, rx: 1.35, cha: boStatic });
  gopTheoVatLieu(boStatic);

  const ngoc = taoKhoi(T, new T.SphereGeometry(0.052, 12, 10),
    boVL.vl(MG.bacHaNhat, { phatSang: MG.troiNhat, cuongDo: 1.4, nham: 0.15 }),
    { y: 0.37, z: 0.21, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 1.0, den: 2.3, tocDo: 2.2 });

  daiLuaGio(T, than, boVL, dsDong, { y: 0.47, z: 0.0, rong: 0.26, sau: 0.22, cao: 0.14, mau: MG.timNhat });

  const duoi = taoKhoi(T, new T.SphereGeometry(0.072, 10, 8), vlTrang, { y: 0.14, z: -0.2, cha: than });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.2, tocDo: 4.5 });

  const dau = taoNhom(T, than, 0, 0.62, 0.03);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.05, tocDo: 2.0 });
  const dauStatic = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.19, 18, 14), vlTrang, { sx: 1.08, sy: 0.94, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.024, 8, 6), boVL.vl(MG.hong, { nham: 0.4 }), { y: -0.025, z: 0.195, sx: 1.2, sy: 0.8, cha: dauStatic });
  gopTheoVatLieu(dauStatic);

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.085, 0.14, -0.01);
    tai.rotation.z = -ben * 0.18;
    tai.rotation.x = ben > 0 ? 0.15 : -0.04;
    taoKhoi(T, new T.SphereGeometry(0.058, 12, 8), vlTrang, { y: 0.14, sx: 0.88, sy: 2.4, sz: 0.52, cha: tai });
    taoKhoi(T, new T.SphereGeometry(0.036, 10, 6), vlTim, { y: 0.13, z: 0.024, sx: 0.68, sy: 1.95, sz: 0.3, cha: tai });
    gopTheoVatLieu(tai);
    dsDong.push({ kieu: "vayZ", doiTuong: tai, rz0: -ben * 0.18, bienDo: 0.12, tocDo: 2.8, pha: ben * 0.8 });
  }
  const mat = matCute(T, "cute", { kichThuoc: 0.125, khoangCach: 0.09, xoayY: 0.3 });
  mat.position.set(0, 0.025, 0.185);
  dau.add(mat);
  themChopMat(dsDong, mat);

  vongDatGio(T, goc, boVL, dsDong, { r: 0.56, mau: MG.timNhat });
  themHatSang(T, goc, boVL, dsDong, { soHat: 6, rVong: 0.54, yTu: 0.2, yDen: 1.02, mau: MG.troiNhat, kichThuoc: 0.028 });
}

// D-3: Khi Than con - khi bac-xanh troi nhi nhanh, than tron mem, duoi cong chu S sang ben, chom toc muot
function dungKhiThan(T, goc, boVL, dsDong) {
  const vlLong = boVL.vl(MG.bac, { nham: 0.72 });
  const vlMat = boVL.vl(MG.kem, { nham: 0.75 });
  const vlXanh = boVL.vl(MG.troi, { nham: 0.5 });
  const vlTim = boVL.vl(MG.timNhat, { nham: 0.65 });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.03, tocDo: 2.8 });

  const boStatic = taoNhom(T, than);
  // Than bau tron de thuong
  taoKhoi(T, hinhXoay(T, [[0, 0.12], [0.14, 0.16], [0.18, 0.31], [0.15, 0.45], [0.09, 0.55], [0, 0.58]], 16),
    vlLong, { cha: boStatic });
  taoKhoi(T, new T.SphereGeometry(0.125, 12, 10), vlMat, { y: 0.34, z: 0.09, sx: 1.02, sy: 1.18, sz: 0.75, cha: boStatic });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.CylinderGeometry(0.044, 0.04, 0.16, 8), vlLong, { x: ben * 0.085, y: 0.1, z: 0.03, cha: boStatic });
    taoKhoi(T, new T.SphereGeometry(0.052, 10, 8), vlMat, { x: ben * 0.09, y: 0.035, z: 0.06, sy: 0.55, sz: 1.35, cha: boStatic });
    taoKhoi(T, new T.CylinderGeometry(0.036, 0.032, 0.2, 8), vlLong, {
      x: ben * 0.17, y: 0.44, z: 0.04, rz: ben * 0.65, rx: -0.35, cha: boStatic,
    });
    taoKhoi(T, new T.SphereGeometry(0.04, 8, 6), vlMat, { x: ben * 0.23, y: 0.36, z: 0.09, cha: boStatic });
  }
  taoKhoi(T, new T.TorusGeometry(0.11, 0.022, 6, 16), vlXanh, { y: 0.54, z: 0.02, rx: 1.35, cha: boStatic });
  gopTheoVatLieu(boStatic);

  const ngoc = taoKhoi(T, new T.OctahedronGeometry(0.042, 1),
    boVL.vl(MG.bacHa, { phatSang: MG.bacHaNhat, cuongDo: 1.4, nham: 0.2 }),
    { y: 0.47, z: 0.165, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 0.9, den: 2.3, tocDo: 2.5 });

  daiLuaGio(T, than, boVL, dsDong, { y: 0.54, z: 0.0, rong: 0.24, sau: 0.2, cao: 0.12, mau: MG.troiNhat });

  // Duoi cong chu S muot lech sang ben phai de lo ro dang khi
  const duoi = taoNhom(T, than, 0.04, 0.18, -0.14);
  const diemDuoi = lamMuot([
    [0, 0, 0], [0.14, 0.04, -0.13], [0.27, 0.2, -0.11], [0.23, 0.45, 0.02], [0.28, 0.61, 0.08],
  ], 3);
  taoKhoi(T, hinhOng(T, diemDuoi, (t) => 0.026 * (1 - t * 0.38), 8), vlLong, { cha: duoi });
  const chopDuoi = taoKhoi(T, new T.SphereGeometry(0.036, 10, 8),
    boVL.vl(MG.troiNhat, { phatSang: MG.bacHaNhat, cuongDo: 1.25, nham: 0.2 }),
    { x: 0.28, y: 0.61, z: 0.08, cha: duoi });
  dsDong.push({ kieu: "nhipSang", doiTuong: chopDuoi, tu: 0.9, den: 2.1, tocDo: 3.0 });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.3, tocDo: 3.6 });

  const dau = taoNhom(T, than, 0, 0.71, 0.03);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.07, tocDo: 2.2 });
  const dauStatic = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.19, 18, 14), vlLong, { sx: 1.05, sy: 0.96, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.145, 14, 10), vlMat, { y: -0.02, z: 0.085, sx: 1.08, sy: 0.85, sz: 0.8, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.024, 8, 6), boVL.vl(MG.hong, { nham: 0.5 }), { y: -0.045, z: 0.205, sx: 1.2, sy: 0.7, cha: dauStatic });
  // Chom toc gio uon cong mem mai ra sau
  taoKhoi(T, hinhOng(T, lamMuot([[0, 0.16, 0.03], [0, 0.22, -0.01], [-0.02, 0.24, -0.09], [-0.04, 0.2, -0.14]], 2),
    (t) => 0.032 * (1 - t * 0.7), 6), vlXanh, { cha: dauStatic });
  gopTheoVatLieu(dauStatic);

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.18, 0.01, -0.01);
    taoKhoi(T, new T.SphereGeometry(0.065, 10, 8), vlLong, { sx: 0.85, sz: 0.45, cha: tai });
    taoKhoi(T, new T.SphereGeometry(0.04, 8, 6), vlTim, { z: 0.016, sx: 0.75, sz: 0.35, cha: tai });
    gopTheoVatLieu(tai);
    dsDong.push({ kieu: "vayY", doiTuong: tai, bienDo: 0.15, tocDo: 3.5, pha: ben });
  }
  const mat = matCute(T, "cute", { kichThuoc: 0.125, khoangCach: 0.075, xoayY: 0.22 });
  mat.position.set(0, 0.025, 0.195);
  dau.add(mat);
  themChopMat(dsDong, mat);

  vongDatGio(T, goc, boVL, dsDong, { r: 0.56, mau: MG.troi });
  themHatSang(T, goc, boVL, dsDong, { soHat: 6, rVong: 0.54, yTu: 0.2, yDen: 0.98, mau: MG.bacHaNhat, kichThuoc: 0.028 });
}

// D-4: Qua Huginn - qua cua Odin: xam bac-tim nhat, canh ShapeGeometry 2 lop, rune sang, cao ~1.02m
function dungQuaHuginn(T, goc, boVL, dsDong) {
  const vlThan = boVL.vl(MG.xamXanh, { nham: 0.55 });
  const vlNguc = boVL.vl(MG.timNhat, { nham: 0.5 });
  const vlBac = boVL.vl(MG.bac, { kimLoai: 0.5, nham: 0.3 });

  const bay = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: bay, bienDo: 0.028, tocDo: 2.4 });

  const than = taoNhom(T, bay, 0, 0.36, 0);
  than.rotation.x = 0.24;
  taoKhoi(T, hinhXoay(T, [[0, -0.21], [0.13, -0.15], [0.165, -0.02], [0.145, 0.13], [0.09, 0.22], [0, 0.25]], 16),
    vlThan, { cha: than });
  taoKhoi(T, new T.SphereGeometry(0.105, 12, 10), vlNguc, { y: 0.02, z: 0.1, sx: 1.05, sy: 1.15, sz: 0.72, cha: than });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.CylinderGeometry(0.022, 0.018, 0.17, 6), vlBac, { x: ben * 0.065, y: -0.24, z: 0.04, rx: -0.2, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.034, 8, 6), vlBac, { x: ben * 0.065, y: -0.32, z: 0.08, sx: 1.2, sy: 0.5, sz: 1.4, cha: than });
  }
  gopTheoVatLieu(than);

  const rune = taoKhoi(T, new T.OctahedronGeometry(0.04, 0),
    boVL.vl(MG.troiNhat, { phatSang: MG.troi, cuongDo: 1.45, nham: 0.2 }),
    { y: 0.42, z: 0.175, sy: 1.3, cha: bay });
  dsDong.push({ kieu: "nhipSang", doiTuong: rune, tu: 1.0, den: 2.5, tocDo: 2.3 });

  // Canh 2 lop co chieu cao vua phai (dinh ~0.95m)
  taoCanhGio(T, bay, boVL, dsDong, {
    x: 0.13, y: 0.45, z: -0.02, rong: 0.46, cao: 0.36,
    lop: [
      { tiLe: 1.0, mau: MG.xamToi, z: -0.02, so: 7 },
      { tiLe: 0.72, mau: MG.timNhat, z: 0.01, so: 6 },
    ],
    mauMep: MG.bac, mauChop: MG.troiNhat, coChop: false, bienDo: 0.22, tocDo: 3.0,
  });

  daiLuaGio(T, bay, boVL, dsDong, { y: 0.44, z: -0.02, rong: 0.22, sau: 0.2, cao: 0.1, mau: MG.troiNhat });

  const duoi = taoNhom(T, bay, 0, 0.22, -0.17);
  for (const k of [-1, 0, 1]) {
    taoKhoi(T, longVu(T, 0.24 - Math.abs(k) * 0.03, 0.08, 0.03), k === 0 ? vlNguc : vlThan,
      { x: k * 0.038, rx: -1.25, rz: k * 0.22, cha: duoi });
  }
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.22, tocDo: 2.8 });

  const dau = taoNhom(T, bay, 0, 0.65, 0.06);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.07, tocDo: 1.9 });
  const dauStatic = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.16, 16, 12), vlThan, { sx: 0.96, sy: 0.98, sz: 1.06, cha: dauStatic });
  taoKhoi(T, new T.ConeGeometry(0.04, 0.115, 8), vlBac, { y: -0.02, z: 0.185, rx: Math.PI / 2 + 0.25, cha: dauStatic });
  for (const k of [-1, 0, 1]) {
    taoKhoi(T, longVu(T, 0.15 - Math.abs(k) * 0.03, 0.055, 0.04), k === 0 ? vlNguc : vlBac,
      { x: k * 0.028, y: 0.12, z: -0.02, rx: -0.45, rz: -k * 0.2, cha: dauStatic });
  }
  gopTheoVatLieu(dauStatic);
  const mat = matCute(T, "cute", { kichThuoc: 0.12, khoangCach: 0.085, xoayY: 0.42, mauTrong: 0x0284c7 });
  mat.position.set(0, 0.035, 0.145);
  dau.add(mat);
  themChopMat(dsDong, mat);

  vongDatGio(T, goc, boVL, dsDong, { r: 0.56, mau: MG.troi });
  themHatSang(T, goc, boVL, dsDong, { soHat: 6, rVong: 0.55, yTu: 0.2, yDen: 0.98, mau: MG.timNhat, kichThuoc: 0.028 });
}

// C-1: Ho Con Dan - ho con trang van xanh troi (texture canvas), vong co chuong + bang tran gio, cao ~1.18m
function dungHoCon(T, goc, boVL, dsDong) {
  const vlVan = new T.MeshStandardMaterial({
    map: texHoaVan(T, { mauTren: "#f8fafc", mauDuoi: "#ccfbf1", mauVan: "rgba(56,189,248,0.55)", kieu: "vanHo" }),
    roughness: 0.65, metalness: 0.05,
  });
  boVL.ds.push(vlVan);
  const vlTrang = boVL.vl(MG.trang, { nham: 0.72 });
  const vlBacHa = boVL.vl(MG.bacHaNhat, { nham: 0.65 });
  const vlTroi = boVL.vl(MG.troi, { nham: 0.4 });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.028, tocDo: 2.3 });

  const boStatic = taoNhom(T, than);
  // Than ho con manh me hon meo, van ho canvas
  thanNgang(T, boStatic, [[0, -0.32], [0.15, -0.28], [0.21, -0.12], [0.22, 0.05], [0.2, 0.2], [0.13, 0.29], [0, 0.33]],
    vlVan, { y: 0.44, sx: 0.96, sy: 1.02 });
  taoKhoi(T, new T.SphereGeometry(0.16, 14, 10), vlTrang, { y: 0.44, z: 0.19, sx: 1.08, sy: 1.05, sz: 0.78, cha: boStatic });
  // 4 chan ho tron khoe + co tay bac ha (phu kien 2)
  for (const [x, z] of [[-0.12, 0.2], [0.12, 0.2], [-0.12, -0.2], [0.12, -0.2]]) {
    taoKhoi(T, new T.CylinderGeometry(0.068, 0.062, 0.28, 10), vlVan, { x, y: 0.16, z, cha: boStatic });
    taoKhoi(T, new T.SphereGeometry(0.075, 10, 8), vlTrang, { x, y: 0.045, z: z + 0.018, sy: 0.65, cha: boStatic });
    taoKhoi(T, new T.TorusGeometry(0.065, 0.015, 6, 14), vlTroi, { x, y: 0.12, z, rx: Math.PI / 2, cha: boStatic });
  }
  // Vong co troi
  taoKhoi(T, new T.TorusGeometry(0.15, 0.024, 6, 18), vlTroi, { y: 0.62, z: 0.23, rx: 1.25, cha: boStatic });
  gopTheoVatLieu(boStatic);

  // Chuong ngoc gio nhipSang (phu kien 1)
  const ngoc = taoKhoi(T, new T.OctahedronGeometry(0.052, 1),
    boVL.vl(MG.bacHa, { phatSang: MG.bacHaNhat, cuongDo: 1.4, nham: 0.18 }),
    { y: 0.53, z: 0.37, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 0.95, den: 2.35, tocDo: 2.5 });

  daiLuaGio(T, than, boVL, dsDong, { y: 0.62, z: 0.06, rong: 0.3, sau: 0.32, cao: 0.15, mau: MG.bacHaNhat });

  // Duoi ho van vayY muot
  const duoi = taoNhom(T, than, 0, 0.46, -0.3);
  taoKhoi(T, hinhOng(T, lamMuot([[0, 0, 0], [0.12, 0.08, -0.14], [0.22, 0.28, -0.18], [0.18, 0.48, -0.06]], 3),
    (t) => 0.046 * (1 - t * 0.35), 8), vlVan, { cha: duoi });
  taoKhoi(T, new T.SphereGeometry(0.045, 10, 8), vlBacHa, { x: 0.18, y: 0.49, z: -0.06, cha: duoi });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.35, tocDo: 3.0 });

  // Dau ho con (~0.84, tai len ~1.18m)
  const dau = taoNhom(T, than, 0, 0.84, 0.25);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.06, tocDo: 1.6 });
  const dauStatic = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.25, 20, 14), vlVan, { sx: 1.1, sy: 0.94, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.12, 12, 10), vlTrang, { y: -0.06, z: 0.19, sx: 1.2, sy: 0.72, sz: 0.75, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.032, 8, 6), boVL.vl(MG.hong, { nham: 0.4 }), { y: -0.02, z: 0.275, sx: 1.3, sy: 0.75, cha: dauStatic });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.08, 10, 8), vlTrang, { x: ben * 0.2, y: -0.06, z: 0.06, sx: 0.9, sy: 0.65, sz: 0.5, rz: ben * 0.4, cha: dauStatic });
  }
  taoKhoi(T, new T.TorusGeometry(0.195, 0.014, 6, 20), vlTroi, { y: 0.145, z: -0.01, rx: 1.18, cha: dauStatic });
  gopTheoVatLieu(dauStatic);

  // Ngoc tran bang trang
  const ngocTran = taoKhoi(T, new T.OctahedronGeometry(0.034, 0),
    boVL.vl(MG.troiNhat, { phatSang: MG.troi, cuongDo: 1.4, nham: 0.2 }),
    { y: 0.18, z: 0.18, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocTran, tu: 0.9, den: 2.2, tocDo: 2.4 });

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.17, 0.18, -0.01);
    taoKhoi(T, new T.SphereGeometry(0.075, 12, 8), vlVan, { sx: 0.95, sy: 0.9, sz: 0.45, cha: tai });
    taoKhoi(T, new T.SphereGeometry(0.045, 10, 6), vlBacHa, { z: 0.02, sx: 0.8, sy: 0.75, sz: 0.3, cha: tai });
    gopTheoVatLieu(tai);
    dsDong.push({ kieu: "vayZ", doiTuong: tai, rz0: 0, bienDo: 0.12, tocDo: 3.0, pha: ben });
  }
  const mat = matCute(T, "cute", { kichThuoc: 0.14, khoangCach: 0.105, xoayY: 0.28 });
  mat.position.set(0, 0.04, 0.24);
  dau.add(mat);
  themChopMat(dsDong, mat);

  vongDatGio(T, goc, boVL, dsDong, { r: 0.64, mau: MG.bacHa });
  themHatSang(T, goc, boVL, dsDong, { soHat: 8, rVong: 0.64, yTu: 0.2, yDen: 1.18, mau: MG.troiNhat, kichThuoc: 0.03 });
}

// C-2: Khi May - khi cuoi may trang, hoa van may canvas, kim co phat sang + gay gio nhu y, cao ~1.22m
function dungKhiMay(T, goc, boVL, dsDong) {
  const vlVanMay = new T.MeshStandardMaterial({
    map: texHoaVan(T, { mauTren: "#7dd3fc", mauDuoi: "#f8fafc", mauVan: "rgba(255,255,255,0.65)", kieu: "vanMay" }),
    roughness: 0.55, metalness: 0.08,
  });
  boVL.ds.push(vlVanMay);
  const vlMat = boVL.vl(MG.kem, { nham: 0.72 });
  const vlVang = boVL.vl(MG.vang, { kimLoai: 0.75, nham: 0.25 });
  const vlBacHa = boVL.vl(MG.bacHa, { phatSang: MG.bacHaNhat, cuongDo: 1.2, nham: 0.2 });

  const bay = taoNhom(T, goc, 0, 0, 0);
  dsDong.push({ kieu: "bay", doiTuong: bay, y0: 0, bienDo: 0.06, tocDo: 2.0 });

  // Dam may cuoi duoi chan
  cumMay(T, bay, boVL, { x: 0, y: 0.24, z: 0, tiLe: 2.1, mau: MG.trang });

  // Than khi cuoi may (ngoi tren may y = 0.34)
  const than = taoNhom(T, bay, 0, 0.24, 0);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.025, tocDo: 2.6 });

  const boStatic = taoNhom(T, than);
  taoKhoi(T, hinhXoay(T, [[0, 0.06], [0.16, 0.12], [0.19, 0.28], [0.16, 0.44], [0.1, 0.54], [0, 0.57]], 16),
    vlVanMay, { cha: boStatic });
  taoKhoi(T, new T.SphereGeometry(0.13, 12, 10), vlMat, { y: 0.32, z: 0.09, sx: 1.0, sy: 1.15, sz: 0.75, cha: boStatic });
  // Chan khoanh tren may + tay cam gay
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.CylinderGeometry(0.045, 0.04, 0.2, 8), vlVanMay, {
      x: ben * 0.12, y: 0.12, z: 0.1, rz: ben * 0.85, rx: 0.4, cha: boStatic,
    });
    taoKhoi(T, new T.CylinderGeometry(0.036, 0.032, 0.22, 8), vlVanMay, {
      x: ben * 0.18, y: 0.38, z: 0.08, rz: ben * 0.55, rx: -0.5, cha: boStatic,
    });
    taoKhoi(T, new T.SphereGeometry(0.042, 8, 6), vlMat, { x: ben * 0.22, y: 0.36, z: 0.16, cha: boStatic });
  }
  // Gay nhu y gio cam ngang (phu kien 2)
  taoKhoi(T, new T.CylinderGeometry(0.016, 0.016, 0.76, 8), vlVang, {
    x: 0.22, y: 0.42, z: 0.16, rx: 0.35, rz: -0.42, cha: boStatic,
  });
  gopTheoVatLieu(boStatic);

  // Hai dau gay nhu y phat sang (nhipSang)
  const ngocGay = taoKhoi(T, new T.OctahedronGeometry(0.045, 1), vlBacHa, {
    x: 0.37, y: 0.74, z: 0.28, cha: than,
  });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocGay, tu: 1.0, den: 2.5, tocDo: 2.4 });

  // Dai lua gio quan vai
  daiLuaGio(T, than, boVL, dsDong, { y: 0.54, z: 0.0, rong: 0.28, sau: 0.24, cao: 0.16, mau: MG.troiNhat });

  // Duoi khi may vayY muot
  const duoi = taoNhom(T, than, 0.04, 0.16, -0.15);
  taoKhoi(T, hinhOng(T, lamMuot([[0, 0, 0], [0.16, 0.06, -0.16], [0.28, 0.26, -0.12], [0.24, 0.5, 0.0], [0.3, 0.58, 0.05]], 3),
    (t) => 0.026 * (1 - t * 0.4), 8), vlVanMay, { cha: duoi });
  cumMay(T, duoi, boVL, { x: 0.3, y: 0.58, z: 0.05, tiLe: 0.45, mau: MG.trang });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.3, tocDo: 3.4 });

  // Dau + Kim Co phat sang (phu kien 1) -> tong cao ~1.22m
  const dau = taoNhom(T, than, 0, 0.71, 0.03);
  dsDong.push({ kieu: "vayZ", doiTuong: dau, bienDo: 0.06, tocDo: 2.0 });
  const dauStatic = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.2, 18, 14), vlVanMay, { sx: 1.05, sy: 0.96, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.15, 14, 10), vlMat, { y: -0.02, z: 0.09, sx: 1.08, sy: 0.85, sz: 0.8, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.025, 8, 6), boVL.vl(MG.hong, { nham: 0.5 }), { y: -0.045, z: 0.215, sx: 1.2, sy: 0.7, cha: dauStatic });
  // Kim co vang quanh tran + chom toc uon ra sau
  taoKhoi(T, new T.TorusGeometry(0.185, 0.018, 6, 20), vlVang, { y: 0.11, z: 0.01, rx: 1.38, cha: dauStatic });
  taoKhoi(T, hinhOng(T, lamMuot([[0, 0.16, 0.01], [0, 0.22, -0.04], [-0.03, 0.23, -0.12], [-0.06, 0.18, -0.16]], 2),
    (t) => 0.03 * (1 - t * 0.7), 6), vlBacHa, { cha: dauStatic });
  gopTheoVatLieu(dauStatic);

  for (const ben of [-1, 1]) {
    const tai = taoNhom(T, dau, ben * 0.19, 0.01, -0.01);
    taoKhoi(T, new T.SphereGeometry(0.068, 10, 8), vlVanMay, { sx: 0.85, sz: 0.45, cha: tai });
    taoKhoi(T, new T.SphereGeometry(0.042, 8, 6), vlMat, { z: 0.016, sx: 0.75, sz: 0.35, cha: tai });
    gopTheoVatLieu(tai);
    dsDong.push({ kieu: "vayY", doiTuong: tai, bienDo: 0.15, tocDo: 3.5, pha: ben });
  }
  const mat = matCute(T, "cute", { kichThuoc: 0.13, khoangCach: 0.078, xoayY: 0.22 });
  mat.position.set(0, 0.025, 0.2);
  dau.add(mat);
  themChopMat(dsDong, mat);

  vongDatGio(T, goc, boVL, dsDong, { r: 0.62, mau: MG.troi });
  themHatSang(T, goc, boVL, dsDong, { soHat: 8, rVong: 0.64, yTu: 0.25, yDen: 1.24, mau: MG.bacHaNhat, kichThuoc: 0.03 });
}

// C-3: Dai Bang Non - than van long vu canvas, canh 2 lop rong, ngoc nguc + vong chan vang bac, cao ~1.2m
function dungDaiBangNon(T, goc, boVL, dsDong) {
  const vlVanLong = new T.MeshStandardMaterial({
    map: texHoaVan(T, { mauTren: "#f8fafc", mauDuoi: "#7dd3fc", mauVan: "rgba(14,165,233,0.4)", kieu: "vanLong" }),
    roughness: 0.55, metalness: 0.08,
  });
  boVL.ds.push(vlVanLong);
  const vlTrang = boVL.vl(MG.trang, { nham: 0.6 });
  const vlVang = boVL.vl(MG.vang, { kimLoai: 0.65, nham: 0.28 });
  const vlTroi = boVL.vl(MG.troi, { nham: 0.45 });

  const bay = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: bay, bienDo: 0.028, tocDo: 2.3 });

  const than = taoNhom(T, bay, 0, 0.46, 0);
  than.rotation.x = 0.26;
  taoKhoi(T, hinhXoay(T, [[0, -0.26], [0.15, -0.18], [0.2, -0.02], [0.18, 0.16], [0.11, 0.26], [0, 0.3]], 18),
    vlVanLong, { cha: than });
  taoKhoi(T, new T.SphereGeometry(0.135, 14, 10), vlTrang, { y: 0.06, z: 0.12, sx: 1.08, sy: 1.15, sz: 0.72, cha: than });
  // Chan vang + vong chan bac (phu kien 2)
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.CylinderGeometry(0.026, 0.022, 0.22, 6), vlVang, { x: ben * 0.08, y: -0.31, z: 0.04, rx: -0.24, cha: than });
    taoKhoi(T, new T.SphereGeometry(0.042, 8, 6), vlVang, { x: ben * 0.08, y: -0.42, z: 0.08, sx: 1.25, sy: 0.5, sz: 1.45, cha: than });
    taoKhoi(T, new T.TorusGeometry(0.034, 0.01, 5, 12), vlTroi, { x: ben * 0.08, y: -0.35, z: 0.06, rx: 1.3, cha: than });
  }
  gopTheoVatLieu(than);

  // Ngoc nguc nhipSang (phu kien 1)
  const ngoc = taoKhoi(T, new T.OctahedronGeometry(0.048, 1),
    boVL.vl(MG.bacHa, { phatSang: MG.bacHaNhat, cuongDo: 1.45, nham: 0.18 }),
    { y: 0.56, z: 0.22, sy: 1.25, cha: bay });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 0.95, den: 2.5, tocDo: 2.4 });

  // Canh 2 lop ShapeGeometry rong (~1.18m o dinh canh)
  taoCanhGio(T, bay, boVL, dsDong, {
    x: 0.16, y: 0.58, z: -0.02, rong: 0.62, cao: 0.45,
    lop: [
      { tiLe: 1.0, mau: MG.troi, z: -0.02, so: 8 },
      { tiLe: 0.72, mau: MG.trang, z: 0.01, so: 6 },
    ],
    mauMep: MG.vang, mauChop: MG.bacHaNhat, coChop: true, bienDo: 0.22, tocDo: 2.8,
  });

  daiLuaGio(T, bay, boVL, dsDong, { y: 0.54, z: -0.02, rong: 0.26, sau: 0.24, cao: 0.13, mau: MG.bacHaNhat });

  const duoi = taoNhom(T, bay, 0, 0.26, -0.22);
  for (const k of [-2, -1, 0, 1, 2]) {
    taoKhoi(T, longVu(T, 0.3 - Math.abs(k) * 0.03, 0.085, 0.035), k % 2 === 0 ? vlTrang : vlTroi,
      { x: k * 0.035, rx: -1.25, rz: k * 0.16, cha: duoi });
  }
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.24, tocDo: 2.6 });

  const dau = taoNhom(T, bay, 0, 0.82, 0.08);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.06, tocDo: 1.8 });
  const dauStatic = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.185, 18, 14), vlTrang, { sx: 0.96, sy: 0.98, sz: 1.08, cha: dauStatic });
  // Mo dai bang vang
  taoKhoi(T, new T.ConeGeometry(0.048, 0.14, 8), vlVang, { y: -0.025, z: 0.21, rx: Math.PI / 2 + 0.3, cha: dauStatic });
  // Mao 5 long dai bang
  for (const k of [-2, -1, 0, 1, 2]) {
    taoKhoi(T, longVu(T, 0.2 - Math.abs(k) * 0.025, 0.06, 0.045), k === 0 ? vlTroi : vlTrang,
      { x: k * 0.028, y: 0.14, z: -0.02, rx: -0.5, rz: -k * 0.18, cha: dauStatic });
  }
  gopTheoVatLieu(dauStatic);
  const mat = matCute(T, "cute", { kichThuoc: 0.13, khoangCach: 0.095, xoayY: 0.42, mauTrong: 0x0284c7 });
  mat.position.set(0, 0.04, 0.17);
  dau.add(mat);
  themChopMat(dsDong, mat);

  vongDatGio(T, goc, boVL, dsDong, { r: 0.64, mau: MG.troi });
  themHatSang(T, goc, boVL, dsDong, { soHat: 8, rVong: 0.64, yTu: 0.22, yDen: 1.22, mau: MG.bacHaNhat, kichThuoc: 0.03 });
}

// B-1: Bach Ho Gio - bach ho giap bac-xanh troi, bom gio xoe rong, duoi quon gio, vongDat 2 vong, cao ~1.46m
function dungBachHo(T, goc, boVL, dsDong) {
  const vlVanHo = new T.MeshStandardMaterial({
    map: texHoaVan(T, { mauTren: "#ffffff", mauDuoi: "#e0f2fe", mauVan: "rgba(2,132,199,0.55)", kieu: "vanHo" }),
    roughness: 0.55, metalness: 0.08,
  });
  boVL.ds.push(vlVanHo);
  const vlTrang = boVL.vl(MG.trang, { nham: 0.65 });
  const vlGiap = boVL.vl(MG.kem, { kimLoai: 0.38, nham: 0.26, phatSang: MG.bac, cuongDo: 0.25 });
  const vlTroi = boVL.vl(MG.troi, { nham: 0.35, phatSang: MG.troi, cuongDo: 0.25 });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.022, tocDo: 1.9 });

  const boStatic = taoNhom(T, than);
  // Than Bach Ho truong thanh oai ve, nguc no
  thanNgang(T, boStatic, [[0, -0.44], [0.19, -0.4], [0.27, -0.22], [0.3, 0.0], [0.31, 0.2], [0.24, 0.36], [0, 0.44]],
    vlVanHo, { y: 0.62, sx: 0.94, sy: 1.02 });
  taoKhoi(T, new T.SphereGeometry(0.24, 16, 12), vlTrang, { y: 0.68, z: 0.28, sx: 1.05, sy: 0.95, sz: 0.85, cha: boStatic });
  // 4 chan ho khoe + giap ong chan bac
  for (const [x, z] of [[-0.17, 0.26], [0.17, 0.26], [-0.17, -0.28], [0.17, -0.28]]) {
    taoKhoi(T, new T.CylinderGeometry(0.088, 0.078, 0.4, 10), vlVanHo, { x, y: 0.24, z, cha: boStatic });
    taoKhoi(T, new T.SphereGeometry(0.095, 10, 8), vlTrang, { x, y: 0.055, z: z + 0.02, sy: 0.62, cha: boStatic });
    taoKhoi(T, new T.CylinderGeometry(0.09, 0.094, 0.14, 10), vlGiap, { x, y: 0.18, z, cha: boStatic });
  }
  // Giap vai hai ben (nhu Kim Nguu) + giap nguc
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.18, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), vlGiap, {
      x: ben * 0.26, y: 0.84, z: 0.28, rz: -ben * 1.05, sx: 0.72, sy: 0.55, sz: 0.95, cha: boStatic,
    });
    taoKhoi(T, new T.OctahedronGeometry(0.04, 0), vlTroi, { x: ben * 0.31, y: 0.82, z: 0.33, cha: boStatic });
  }
  taoKhoi(T, new T.TorusGeometry(0.21, 0.028, 6, 20), vlGiap, { y: 0.88, z: 0.32, rx: 1.2, cha: boStatic });
  // Bom co xoe long gio sau vai
  for (let k = -3; k <= 3; k++) {
    const a = k * 0.36;
    taoKhoi(T, longVu(T, 0.28 - Math.abs(k) * 0.02, 0.1, 0.05), k % 2 === 0 ? vlTrang : vlTroi, {
      x: Math.sin(a) * 0.24, y: 0.96, z: 0.22 - Math.abs(k) * 0.04, rx: -0.85, rz: -a * 0.9, cha: boStatic,
    });
  }
  gopTheoVatLieu(boStatic);

  // Ngoc nguc gio nhipSang
  const ngocNguc = taoKhoi(T, new T.OctahedronGeometry(0.062, 1),
    boVL.vl(MG.bacHa, { phatSang: MG.bacHaNhat, cuongDo: 1.5, nham: 0.15 }),
    { y: 0.73, z: 0.49, sz: 0.65, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocNguc, tu: 0.95, den: 2.5, tocDo: 2.2 });

  daiLuaGio(T, than, boVL, dsDong, { y: 0.9, z: 0.14, rong: 0.38, sau: 0.42, cao: 0.2, mau: MG.troiNhat });

  // Duoi dai uon luon co vong gio xoan quanh
  const duoi = taoNhom(T, than, 0, 0.62, -0.42);
  const diemDuoi = lamMuot([[0, 0, 0], [0.16, 0.1, -0.2], [0.28, 0.34, -0.22], [0.2, 0.56, -0.05]], 3);
  taoKhoi(T, hinhOng(T, diemDuoi, (t) => 0.052 * (1 - t * 0.35), 8), vlVanHo, { cha: duoi });
  taoKhoi(T, longVu(T, 0.18, 0.09, 0.04), vlTroi, { x: 0.2, y: 0.55, z: -0.05, rx: -0.4, cha: duoi });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.3, tocDo: 2.6 });

  // Dau Bach Ho uy nghi nhung van de thuong (~1.46m o dinh mao/tai)
  const dau = taoNhom(T, than, 0, 1.08, 0.44);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.05, tocDo: 1.5 });
  const dauStatic = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.26, 20, 14), vlVanHo, { sx: 1.12, sy: 0.94, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.14, 14, 10), vlTrang, { y: -0.07, z: 0.2, sx: 1.18, sy: 0.72, sz: 0.75, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.036, 8, 6), boVL.vl(MG.hong, { nham: 0.4 }), { y: -0.025, z: 0.295, sx: 1.25, sy: 0.75, cha: dauStatic });
  // Bom ma + chom bom 3 long vuot ra sau
  for (const ben of [-1, 1]) {
    taoKhoi(T, longVu(T, 0.18, 0.09, 0.04), vlTrang, { x: ben * 0.22, y: -0.04, z: 0.04, rz: ben * 1.15, rx: 0.2, cha: dauStatic });
    taoKhoi(T, new T.SphereGeometry(0.075, 10, 8), vlVanHo, { x: ben * 0.19, y: 0.21, z: -0.02, sx: 0.95, sy: 0.95, sz: 0.45, cha: dauStatic });
  }
  for (const k of [-1, 0, 1]) {
    taoKhoi(T, longVu(T, 0.2 - Math.abs(k) * 0.03, 0.075, 0.04), k === 0 ? vlGiap : vlTroi, {
      x: k * 0.04, y: 0.19, z: -0.04, rx: -0.95, rz: -k * 0.2, cha: dauStatic,
    });
  }
  gopTheoVatLieu(dauStatic);

  const anTran = taoKhoi(T, new T.OctahedronGeometry(0.04, 1),
    boVL.vl(MG.troiNhat, { phatSang: MG.bacHaNhat, cuongDo: 1.6, nham: 0.15 }),
    { y: 0.2, z: 0.22, sy: 1.3, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: anTran, tu: 1.0, den: 2.6, tocDo: 2.2 });

  const mat = matCute(T, "cute", { kichThuoc: 0.14, khoangCach: 0.11, xoayY: 0.3, mauTrong: 0x0284c7 });
  mat.position.set(0, 0.045, 0.255);
  dau.add(mat);
  themChopMat(dsDong, mat);

  vongDatGio(T, goc, boVL, dsDong, { r: 0.78, mau: MG.troi, haiVong: true });
  themHatSang(T, goc, boVL, dsDong, { soHat: 10, rVong: 0.8, yTu: 0.25, yDen: 1.48, mau: MG.bacHaNhat, kichThuoc: 0.032 });
}

// B-2: Ngua Bay Pegasus - ngua trang bay luon, giap bac-vang, bom duoi gio, canh ShapeGeometry lon, cao ~1.52m
function dungPegasus(T, goc, boVL, dsDong) {
  const vlVanMay = new T.MeshStandardMaterial({
    map: texHoaVan(T, { mauTren: "#ffffff", mauDuoi: "#e0f2fe", mauVan: "rgba(125,211,252,0.5)", kieu: "vanMay" }),
    roughness: 0.48, metalness: 0.1,
  });
  boVL.ds.push(vlVanMay);
  const vlTrang = boVL.vl(MG.trang, { nham: 0.55 });
  const vlGiap = boVL.vl(MG.kem, { kimLoai: 0.38, nham: 0.26, phatSang: MG.bac, cuongDo: 0.25 });
  const vlVang = boVL.vl(MG.vang, { kimLoai: 0.55, nham: 0.28, phatSang: MG.vang, cuongDo: 0.18 });
  const vlTroi = boVL.vl(MG.troiNhat, { nham: 0.35, phatSang: MG.troi, cuongDo: 0.35 });

  const bay = taoNhom(T, goc, 0, 0.14, 0);
  dsDong.push({ kieu: "bay", doiTuong: bay, y0: 0.14, bienDo: 0.06, tocDo: 1.8 });

  // Cum may duoi chan sau
  cumMay(T, goc, boVL, { x: 0, y: 0.08, z: -0.05, tiLe: 1.5, mau: MG.kem });

  const than = taoNhom(T, bay);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.02, tocDo: 2.0 });

  const boStatic = taoNhom(T, than);
  // Than ngua thon gon ngang, co cong thanh tu
  thanNgang(T, boStatic, [[0, -0.4], [0.16, -0.36], [0.22, -0.2], [0.23, 0.02], [0.24, 0.22], [0.18, 0.36], [0, 0.42]],
    vlVanMay, { y: 0.54, sx: 0.9, sy: 0.98 });
  // Giap nguc vang-bac om tron nguc khong xuyen khoi
  taoKhoi(T, new T.SphereGeometry(0.22, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), vlGiap, {
    y: 0.55, z: 0.29, rx: 1.28, sx: 1.04, sy: 0.72, sz: 0.88, cha: boStatic,
  });
  // 4 chan ngua dang phi tren khong + guoc vang
  for (const [x, y, z, rx] of [
    [-0.12, 0.28, 0.3, -0.55], [0.12, 0.34, 0.34, -0.85],
    [-0.12, 0.22, -0.26, 0.35], [0.12, 0.22, -0.26, 0.35],
  ]) {
    taoKhoi(T, new T.CylinderGeometry(0.055, 0.044, 0.38, 10), vlTrang, { x, y, z, rx, cha: boStatic });
    taoKhoi(T, new T.CylinderGeometry(0.048, 0.054, 0.07, 10), vlVang, { x, y: y - 0.16, z: z + Math.sin(-rx) * 0.14, rx, cha: boStatic });
  }
  // Co cong thanh tu + bom 5 dai long gio
  taoKhoi(T, hinhOng(T, lamMuot([[0, 0.62, 0.24], [0, 0.8, 0.33], [0, 0.98, 0.36]], 2), (t) => 0.13 - t * 0.045, 12),
    vlVanMay, { cha: boStatic });
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    taoKhoi(T, longVu(T, 0.22, 0.08, 0.05), i % 2 === 0 ? vlTroi : vlTrang, {
      y: 0.96 - t * 0.26, z: 0.28 - t * 0.1, rx: -1.1, cha: boStatic,
    });
  }
  gopTheoVatLieu(boStatic);

  // Ngoc nguc gio nhipSang
  const ngoc = taoKhoi(T, new T.OctahedronGeometry(0.055, 1),
    boVL.vl(MG.bacHa, { phatSang: MG.bacHaNhat, cuongDo: 1.5, nham: 0.15 }),
    { y: 0.56, z: 0.45, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 0.95, den: 2.5, tocDo: 2.3 });

  // Canh Pegasus rong 2 lop (dinh canh ~1.48m)
  taoCanhGio(T, bay, boVL, dsDong, {
    x: 0.2, y: 0.68, z: 0.04, rong: 0.85, cao: 0.68,
    lop: [
      { tiLe: 1.0, mau: MG.trang, z: -0.02, so: 9 },
      { tiLe: 0.72, mau: MG.troiNhat, z: 0.01, so: 7 },
    ],
    mauMep: MG.vang, mauChop: MG.bacHaNhat, coChop: true, ry0: 0.22, bienDo: 0.22, tocDo: 2.2,
  });

  daiLuaGio(T, than, boVL, dsDong, { y: 0.65, z: 0.05, rong: 0.34, sau: 0.36, cao: 0.16, mau: MG.bacHaNhat });

  // Duoi ngua bay dai mem
  const duoi = taoNhom(T, than, 0, 0.54, -0.38);
  for (const k of [-1, 0, 1]) {
    taoKhoi(T, hinhOng(T, lamMuot([[0, 0, 0], [k * 0.08, -0.08, -0.18], [k * 0.12, -0.26, -0.32]], 2),
      (t) => 0.05 * (1 - t * 0.75), 7), k === 0 ? vlTrang : vlTroi, { cha: duoi });
  }
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.26, tocDo: 2.5 });

  // Dau ngua thon dep + giap tran vang-bac
  const dau = taoNhom(T, than, 0, 1.03, 0.38);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.05, tocDo: 1.6 });
  const dauStatic = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.18, 18, 12), vlTrang, { sx: 0.92, sy: 0.95, sz: 1.15, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.115, 14, 10), vlTrang, { y: -0.05, z: 0.19, sx: 0.88, sy: 0.78, sz: 1.15, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.028, 8, 6), boVL.vl(MG.hong, { nham: 0.4 }), { y: -0.03, z: 0.31, sx: 1.2, sy: 0.7, cha: dauStatic });
  // Giap tran vang + 2 tai ngua thanh tu
  taoKhoi(T, new T.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), vlVang, {
    y: 0.09, z: 0.04, rx: 0.35, sx: 0.75, sy: 0.55, sz: 1.1, cha: dauStatic,
  });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.ConeGeometry(0.045, 0.16, 8), vlTrang, { x: ben * 0.09, y: 0.18, z: -0.04, rz: -ben * 0.2, cha: dauStatic });
  }
  gopTheoVatLieu(dauStatic);
  const mat = matCute(T, "cute", { kichThuoc: 0.125, khoangCach: 0.095, xoayY: 0.45, mauTrong: 0x0284c7 });
  mat.position.set(0, 0.03, 0.18);
  dau.add(mat);
  themChopMat(dsDong, mat);

  vongDatGio(T, goc, boVL, dsDong, { r: 0.76, mau: MG.troi, haiVong: true });
  themHatSang(T, goc, boVL, dsDong, { soHat: 10, rVong: 0.82, yTu: 0.25, yDen: 1.55, mau: MG.troiNhat, kichThuoc: 0.032 });
}

// A-1: Griffin - dau + canh dai bang 3 lop vienSang, than su tu giap bac-vang, hao quang 1 lop, cao ~1.88m
function dungGriffin(T, goc, boVL, dsDong) {
  const vlVanLong = new T.MeshStandardMaterial({
    map: texHoaVan(T, { mauTren: "#ffffff", mauDuoi: "#bae6fd", mauVan: "rgba(56,189,248,0.4)", kieu: "vanLong" }),
    roughness: 0.48, metalness: 0.1,
  });
  boVL.ds.push(vlVanLong);
  const vlTrang = boVL.vl(MG.trang, { nham: 0.58 });
  const vlGiap = boVL.vl(MG.kem, { kimLoai: 0.38, nham: 0.24, phatSang: MG.bac, cuongDo: 0.25 });
  const vlVang = boVL.vl(MG.vang, { kimLoai: 0.55, nham: 0.26, phatSang: MG.vang, cuongDo: 0.18 });
  const vlTroi = boVL.vl(MG.troi, { nham: 0.35, phatSang: MG.troi, cuongDo: 0.3 });

  const bay = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: bay, bienDo: 0.022, tocDo: 1.8 });

  const than = taoNhom(T, bay);
  const boStatic = taoNhom(T, than);
  // Than su tu khoe khoan + vien sang
  const thanLuoi = thanNgang(T, boStatic,
    [[0, -0.48], [0.21, -0.44], [0.28, -0.24], [0.31, 0.02], [0.32, 0.24], [0.25, 0.42], [0, 0.48]],
    vlVanLong, { y: 0.68, sx: 0.94, sy: 1.02 });
  than.add(vienSang(T, thanLuoi, MG.bacHaNhat, 0.032));
  // Co long dai bang xoe rong
  for (let k = -4; k <= 4; k++) {
    const a = k * 0.3;
    taoKhoi(T, longVu(T, 0.34 - Math.abs(k) * 0.02, 0.12, 0.05), k % 2 === 0 ? vlTrang : vlTroi, {
      x: Math.sin(a) * 0.25, y: 1.02, z: 0.26 - Math.abs(k) * 0.03, rx: -0.78, rz: -a * 0.85, cha: boStatic,
    });
  }
  // Giap nguc + giap vai
  taoKhoi(T, new T.SphereGeometry(0.26, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), vlGiap, {
    y: 0.72, z: 0.34, rx: 1.25, sx: 1.0, sy: 0.65, sz: 0.85, cha: boStatic,
  });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.19, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), vlGiap, {
      x: ben * 0.29, y: 0.88, z: 0.28, rz: -ben * 1.05, sx: 0.75, sy: 0.55, sz: 0.95, cha: boStatic,
    });
  }
  // 2 chan truoc mong vuot dai bang vang + 2 chan sau chan su tu
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.CylinderGeometry(0.085, 0.068, 0.46, 10), vlTrang, { x: ben * 0.17, y: 0.28, z: 0.28, cha: boStatic });
    taoKhoi(T, new T.SphereGeometry(0.09, 10, 8), vlVang, { x: ben * 0.17, y: 0.055, z: 0.31, sx: 1.1, sy: 0.58, sz: 1.35, cha: boStatic });
    taoKhoi(T, new T.CylinderGeometry(0.095, 0.08, 0.44, 10), vlVanLong, { x: ben * 0.18, y: 0.26, z: -0.28, cha: boStatic });
    taoKhoi(T, new T.SphereGeometry(0.098, 10, 8), vlTrang, { x: ben * 0.18, y: 0.055, z: -0.26, sy: 0.6, sz: 1.2, cha: boStatic });
  }
  gopTheoVatLieu(boStatic);

  const ngocNguc = taoKhoi(T, new T.OctahedronGeometry(0.068, 1),
    boVL.vl(MG.bacHa, { phatSang: MG.bacHaNhat, cuongDo: 1.6, nham: 0.15 }),
    { y: 0.74, z: 0.54, sz: 0.65, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocNguc, tu: 1.0, den: 2.7, tocDo: 2.3 });

  // Cap canh dai bang 3 lop ShapeGeometry + vienSang (cao ~1.94m)
  taoCanhGio(T, bay, boVL, dsDong, {
    x: 0.22, y: 0.9, z: 0.04, rong: 0.98, cao: 0.76,
    lop: [
      { tiLe: 1.0, mau: MG.troi, z: -0.025, so: 10 },
      { tiLe: 0.74, mau: MG.bacHa, z: 0.0, so: 8 },
      { tiLe: 0.48, mau: MG.trang, z: 0.025, so: 6 },
    ],
    mauMep: MG.vang, mauChop: MG.bacHaNhat, coChop: true, ry0: 0.22, bienDo: 0.2, tocDo: 2.1, vienS: true,
  });

  daiLuaGio(T, than, boVL, dsDong, { y: 0.96, z: 0.14, rong: 0.44, sau: 0.46, cao: 0.24, mau: MG.bacHaNhat });

  // Duoi su tu dai co chop long gio
  const duoi = taoNhom(T, than, 0, 0.68, -0.45);
  taoKhoi(T, hinhOng(T, lamMuot([[0, 0, 0], [0.18, 0.12, -0.22], [0.32, 0.4, -0.22], [0.24, 0.66, -0.04]], 3),
    (t) => 0.045 * (1 - t * 0.4), 8), vlTrang, { cha: duoi });
  taoKhoi(T, longVu(T, 0.22, 0.11, 0.04), vlTroi, { x: 0.24, y: 0.65, z: -0.04, rx: -0.4, cha: duoi });
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.28, tocDo: 2.5 });

  // Dau dai bang uy nghi, mo vang cong, mao long, matCute cute
  const dau = taoNhom(T, than, 0, 1.27, 0.44);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.05, tocDo: 1.5 });
  const dauStatic = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.26, 18, 14), vlTrang, { sx: 0.96, sy: 0.98, sz: 1.12, cha: dauStatic });
  taoKhoi(T, new T.ConeGeometry(0.072, 0.24, 8), vlVang, { y: -0.03, z: 0.3, rx: Math.PI / 2 + 0.32, cha: dauStatic });
  for (const k of [-2, -1, 0, 1, 2]) {
    taoKhoi(T, longVu(T, 0.3 - Math.abs(k) * 0.035, 0.085, 0.06), k === 0 ? vlVang : vlTroi, {
      x: k * 0.045, y: 0.19, z: -0.04, rx: -0.6, rz: -k * 0.2, cha: dauStatic,
    });
  }
  gopTheoVatLieu(dauStatic);
  const mat = matCute(T, "cute", { kichThuoc: 0.155, khoangCach: 0.125, xoayY: 0.45, mauTrong: 0x0284c7 });
  mat.position.set(0, 0.05, 0.235);
  dau.add(mat);
  themChopMat(dsDong, mat);

  haoQuangGio(T, bay, boVL, dsDong, { y: 1.12, z: -0.36, r: 0.72, mau: MG.bacHaNhat, mauPhu: MG.troi, nhieuLop: false });
  vongDatGio(T, goc, boVL, dsDong, { r: 0.9, mau: MG.troi, haiVong: true });
  themHatSang(T, goc, boVL, dsDong, { soHat: 14, rVong: 0.95, yTu: 0.25, yDen: 1.9, mau: MG.bacHaNhat, kichThuoc: 0.035 });
}

// A-2: Ky Lan Mot Sung (Unicorn) - sung xoan phat sang cao, bom lua gio nhieu lop, vienSang, hao quang 1 lop, cao ~1.86m
function dungKyLanMotSung(T, goc, boVL, dsDong) {
  const vlVanMay = new T.MeshStandardMaterial({
    map: texHoaVan(T, { mauTren: "#ffffff", mauDuoi: "#ede9fe", mauVan: "rgba(167,139,250,0.45)", kieu: "vanMay" }),
    roughness: 0.45, metalness: 0.1,
  });
  boVL.ds.push(vlVanMay);
  const vlTrang = boVL.vl(MG.trang, { nham: 0.5 });
  const vlTim = boVL.vl(MG.timNhat, { nham: 0.38, phatSang: MG.timNhat, cuongDo: 0.35 });
  const vlBacHa = boVL.vl(MG.bacHaNhat, { nham: 0.35, phatSang: MG.bacHa, cuongDo: 0.4 });
  const vlGiap = boVL.vl(MG.kem, { kimLoai: 0.4, nham: 0.24, phatSang: MG.bac, cuongDo: 0.25 });
  const vlVang = boVL.vl(MG.vang, { kimLoai: 0.6, nham: 0.22, phatSang: MG.vang, cuongDo: 0.2 });

  const bay = taoNhom(T, goc, 0, 0.08, 0);
  dsDong.push({ kieu: "bay", doiTuong: bay, y0: 0.08, bienDo: 0.045, tocDo: 1.7 });

  const than = taoNhom(T, bay);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.02, tocDo: 1.9 });

  const boStatic = taoNhom(T, than);
  const thanLuoi = thanNgang(T, boStatic,
    [[0, -0.46], [0.18, -0.42], [0.25, -0.22], [0.27, 0.02], [0.28, 0.24], [0.2, 0.4], [0, 0.46]],
    vlVanMay, { y: 0.68, sx: 0.9, sy: 0.98 });
  than.add(vienSang(T, thanLuoi, MG.timNhat, 0.032));
  // 4 chan thon dai + cum long may o co chan + guoc bac-vang
  for (const [x, y, z, rx] of [
    [-0.14, 0.32, 0.3, -0.2], [0.14, 0.38, 0.36, -0.65],
    [-0.14, 0.28, -0.3, 0.15], [0.14, 0.28, -0.3, 0.15],
  ]) {
    taoKhoi(T, new T.CylinderGeometry(0.06, 0.048, 0.48, 10), vlTrang, { x, y, z, rx, cha: boStatic });
    taoKhoi(T, new T.CylinderGeometry(0.052, 0.06, 0.08, 10), vlVang, { x, y: y - 0.22, z: z + Math.sin(-rx) * 0.2, rx, cha: boStatic });
    taoKhoi(T, new T.SphereGeometry(0.075, 10, 8), vlTim, { x, y: y - 0.14, z: z + Math.sin(-rx) * 0.12 - 0.02, sx: 0.95, sy: 0.75, sz: 1.15, cha: boStatic });
  }
  // Co cong thanh cao + giap nguc vang
  const coLuoi = taoKhoi(T, hinhOng(T, lamMuot([[0, 0.78, 0.28], [0, 1.0, 0.38], [0, 1.24, 0.4]], 3),
    (t) => 0.15 - t * 0.05, 12), vlVanMay, { cha: boStatic });
  than.add(vienSang(T, coLuoi, MG.bacHaNhat, 0.028));
  taoKhoi(T, new T.SphereGeometry(0.21, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), vlGiap, {
    y: 0.74, z: 0.34, rx: 1.28, sx: 0.88, sy: 0.54, sz: 0.72, cha: boStatic,
  });
  // Bom gio 7 tang doc co cong ruc ro
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    taoKhoi(T, longVu(T, 0.32 - t * 0.05, 0.11, 0.06), i % 2 === 0 ? vlTim : vlBacHa, {
      y: 1.28 - t * 0.44, z: 0.32 - t * 0.14, rx: -1.15, cha: boStatic,
    });
  }
  gopTheoVatLieu(boStatic);

  const ngocNguc = taoKhoi(T, new T.OctahedronGeometry(0.062, 1),
    boVL.vl(MG.bacHa, { phatSang: MG.bacHaNhat, cuongDo: 1.6, nham: 0.15 }),
    { y: 0.72, z: 0.52, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocNguc, tu: 1.0, den: 2.7, tocDo: 2.2 });

  // Cap dai lua gio lon bay hai ben vai (thay canh, giu dang Unicorn thuan khiet)
  daiLuaGio(T, than, boVL, dsDong, { y: 0.88, z: 0.12, rong: 0.46, sau: 0.46, cao: 0.26, mau: MG.timNhat });
  daiLuaGio(T, than, boVL, dsDong, { y: 0.76, z: 0.06, rong: 0.38, sau: 0.38, cao: 0.18, mau: MG.bacHaNhat, tocDo: 2.8 });

  // Duoi Ky Lan dai bong benh uon song
  const duoi = taoNhom(T, than, 0, 0.7, -0.44);
  for (const k of [-1, 0, 1]) {
    taoKhoi(T, hinhOng(T, lamMuot([[0, 0, 0], [k * 0.12, 0.02, -0.24], [k * 0.2, -0.18, -0.45], [k * 0.14, -0.42, -0.55]], 3),
      (t) => 0.065 * (1 - t * 0.72), 8), k === 0 ? vlTim : vlBacHa, { cha: duoi });
  }
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.25, tocDo: 2.3 });

  // Dau Unicorn + Sung xoan phat sang cao vut (~1.86m)
  const dau = taoNhom(T, than, 0, 1.32, 0.42);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.05, tocDo: 1.6 });
  const dauStatic = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.2, 18, 12), vlTrang, { sx: 0.92, sy: 0.95, sz: 1.15, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.13, 14, 10), vlTrang, { y: -0.05, z: 0.21, sx: 0.88, sy: 0.78, sz: 1.18, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.03, 8, 6), boVL.vl(MG.hong, { nham: 0.4 }), { y: -0.03, z: 0.34, sx: 1.2, sy: 0.7, cha: dauStatic });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.ConeGeometry(0.05, 0.18, 8), vlTrang, { x: ben * 0.1, y: 0.2, z: -0.04, rz: -ben * 0.22, cha: dauStatic });
  }
  // Vong xoan vang quanh sung
  const xoanPts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const r = 0.048 * (1 - t * 0.78);
    const a = t * Math.PI * 5;
    xoanPts.push([Math.cos(a) * r, 0.14 + t * 0.36, 0.12 + Math.sin(a) * r + t * 0.12]);
  }
  taoKhoi(T, hinhOng(T, xoanPts, 0.008, 5), vlVang, { cha: dauStatic });
  gopTheoVatLieu(dauStatic);

  // Loi sung phat sang nhipSang (~1.86m)
  const sung = taoKhoi(T, new T.ConeGeometry(0.048, 0.42, 10),
    boVL.vl(MG.bacHaNhat, { phatSang: MG.troiNhat, cuongDo: 1.65, nham: 0.15 }),
    { y: 0.34, z: 0.18, rx: 0.32, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: sung, tu: 1.1, den: 2.8, tocDo: 2.4 });

  const mat = matCute(T, "cute", { kichThuoc: 0.135, khoangCach: 0.105, xoayY: 0.45, mauTrong: 0x6366f1 });
  mat.position.set(0, 0.035, 0.2);
  dau.add(mat);
  themChopMat(dsDong, mat);

  haoQuangGio(T, bay, boVL, dsDong, { y: 1.18, z: -0.28, r: 0.68, mau: MG.timNhat, mauPhu: MG.bacHaNhat, nhieuLop: false });
  vongDatGio(T, goc, boVL, dsDong, { r: 0.88, mau: MG.timNhat, haiVong: true });
  themHatSang(T, goc, boVL, dsDong, { soHat: 14, rVong: 0.92, yTu: 0.25, yDen: 1.9, mau: MG.timNhat, kichThuoc: 0.035 });
}

// S-1: Thanh Long (Long) - rong A Dong than dai uon song cuon quanh vien ngoc, rau, bom, sung huou, matThanThanh, hao quang 2 lop, cao ~2.85m
function huongTheo(T, mesh, dir) {
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize());
  return mesh;
}

function vuongMien(T, cha, boVL, dsDong, { y = 0, z = 0, r = 0.13, mauNgoc = 0x2dd4bf, nghieng = -0.25 } = {}) {
  const n = taoNhom(T, cha, 0, y, z);
  n.rotation.x = nghieng;
  const vlVang = boVL.vl(0xfbbf24, { kimLoai: 0.85, nham: 0.2, phatSang: 0xf59e0b, cuongDo: 0.35 });
  taoKhoi(T, new T.CylinderGeometry(r, r * 1.05, r * 0.45, 14, 1, true), vlVang, { cha: n });
  taoKhoi(T, new T.TorusGeometry(r * 1.03, r * 0.08, 5, 16), vlVang, { rx: Math.PI / 2, y: -r * 0.22, cha: n });
  const gChop = new T.ConeGeometry(r * 0.22, r * 0.75, 6);
  const gNgoc = new T.OctahedronGeometry(r * 0.16, 0);
  const vlNgoc = boVL.vl(0xffffff, { phatSang: mauNgoc, cuongDo: 2, nham: 0.1 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
    const cao = i === 0 ? 1.35 : 1;
    taoKhoi(T, gChop, vlVang, { x: Math.cos(a) * r, z: Math.sin(a) * r, y: r * 0.5 * cao, sy: cao, cha: n });
    taoKhoi(T, gNgoc, vlNgoc, { x: Math.cos(a) * r, z: Math.sin(a) * r, y: r * (0.55 + 0.55 * cao), cha: n });
  }
  const ngocGiua = taoKhoi(T, new T.OctahedronGeometry(r * 0.26, 0), vlNgoc, { y: 0, z: r * 1.05, sy: 1.4, cha: n });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocGiua, tu: 1.4, den: 3, tocDo: 1.6 });
  return n;
}

function texVayThanhLong(T) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0f766e";
  ctx.fillRect(0, 0, 128, 128);
  for (let hang = 0; hang < 5; hang++) {
    for (let cot = 0; cot < 5; cot++) {
      const x = cot * 32 + (hang % 2) * 16;
      const y = hang * 32;
      const g = ctx.createRadialGradient(x, y + 6, 2, x, y + 6, 20);
      g.addColorStop(0, "#e2e8f0");
      g.addColorStop(0.35, "#5eead4");
      g.addColorStop(0.75, "#14b8a6");
      g.addColorStop(1, "#0f766e");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = "rgba(17,94,89,0.85)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(x, y, 18, 0.08, Math.PI - 0.08);
      ctx.stroke();
      ctx.strokeStyle = "rgba(241,245,249,0.5)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(x, y, 14, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(8, 22);
  return tex;
}

function dungThanhLong(T, goc, boVL, dsDong) {
  const vlVay = new T.MeshStandardMaterial({
    map: texVayThanhLong(T),
    roughness: 0.28, metalness: 0.45, emissive: 0x0f766e, emissiveIntensity: 0.22,
  });
  boVL.ds.push(vlVay);
  const vlBung = boVL.vl(0xfef3c7, { nham: 0.36, kimLoai: 0.15, phatSang: MG.bacHaNhat, cuongDo: 0.24 });
  const vlVang = boVL.vl(0xfbbf24, { kimLoai: 0.85, nham: 0.22, phatSang: 0xd97706, cuongDo: 0.28 });
  const vlMong = boVL.vl(0xfffbeb, { kimLoai: 0.55, nham: 0.2, phatSang: 0xfde68a, cuongDo: 0.3 });
  const vlBom = boVL.vl(MG.troiNhat, { nham: 0.3, phatSang: MG.troi, cuongDo: 0.52, haiMat: true });
  const vlBom2 = boVL.vl(MG.trang, { nham: 0.32, phatSang: MG.bacHaNhat, cuongDo: 0.4, haiMat: true });

  const bay = taoNhom(T, goc);
  dsDong.push({ kieu: "bay", doiTuong: bay, y0: 0, bienDo: 0.055, tocDo: 1.2 });

  // May cuon gio o de (do chan sau va duoi) va lung chung
  cumMay(T, goc, boVL, { x: -0.66, y: 0.24, z: 0.12, tiLe: 1.8, mau: MG.trang });
  cumMay(T, goc, boVL, { x: 0.54, y: 0.26, z: -0.34, tiLe: 1.55, mau: MG.kem });
  cumMay(T, bay, boVL, { x: 0.72, y: 1.44, z: -0.22, tiLe: 1.15, mau: MG.trang });

  // Than Thanh Long dang luon song chu S vuon troi (map, uy nghi, khac dang xoan dung Hoang Long)
  const khung = [
    new T.Vector3(0.68, 0.4, -0.45),
    new T.Vector3(0.14, 0.34, -0.78),
    new T.Vector3(-0.72, 0.5, -0.22),
    new T.Vector3(-0.66, 0.88, 0.52),
    new T.Vector3(0.18, 1.18, 0.58),
    new T.Vector3(0.76, 1.62, -0.06),
    new T.Vector3(0.24, 2.08, -0.36),
    new T.Vector3(-0.16, 2.28, 0.16),
    new T.Vector3(0.0, 2.48, 0.48),
  ];
  const diem = new T.CatmullRomCurve3(khung).getSpacedPoints(34);
  const dHead = diem[diem.length - 1];
  const banKinhThan = (t) => {
    if (t > 0.88) return 0.315 - (t - 0.88) * 0.85;
    return 0.07 + 0.25 * Math.sin(Math.min(1, t * 1.3) * Math.PI * 0.5);
  };
  const than = taoNhom(T, bay);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.014, tocDo: 1.6 });
  taoKhoi(T, hinhOng(T, diem, banKinhThan, 14), vlVay, { cha: than });

  const len = diem.length;
  const tiepTuyen = (i) => diem[Math.min(len - 1, i + 1)].clone().sub(diem[Math.max(0, i - 1)]).normalize();
  const LEN = new T.Vector3(0, 1, 0);
  for (let i = 2; i < len - 2; i++) {
    const t = i / (len - 1);
    const r = banKinhThan(t);
    const p = diem[i];
    const tt = tiepTuyen(i);
    // Bung kem mem doc duoi than (cach 2 diem dat 1 khuc cho nhe tam giac ma van lien mach)
    if (i % 2 === 0) {
      taoKhoi(T, new T.SphereGeometry(r * 0.88, 6, 4), vlBung, { x: p.x, y: p.y - r * 0.66, z: p.z, sy: 0.6, cha: than });
    }
    // Bom long mem day doc song lung (khong gai nhon, vuon ro ngoai than)
    if (i % 2 === 0) {
      const raNgoai = new T.Vector3(p.x, 0, p.z).normalize().multiplyScalar(0.36);
      const dir = LEN.clone().addScaledVector(tt, -0.82).add(raNgoai);
      huongTheo(T, taoKhoi(T, longVu(T, 0.38 + t * 0.16, 0.24 + t * 0.06, 0.065), i % 4 ? vlBom2 : vlBom,
        { x: p.x, y: p.y + r * 0.92, z: p.z, cha: than }), dir);
    }
  }

  // 4 chan rong to khoe: khuyu ro, tum long khuyu gio, ban chan 4 mong vang cong
  for (const cfg of [
    { i: 28, dxNgang: 0.28, dyCo: -0.32, dzThem: 0.22 },
    { i: 12, dxNgang: 0.24, dyCo: -0.39, dzThem: 0.14 },
  ]) {
    const t = cfg.i / (len - 1);
    const r = banKinhThan(t);
    const p = diem[cfg.i];
    const tt = tiepTuyen(cfg.i);
    const ngang = new T.Vector3().crossVectors(tt, LEN).normalize();
    for (const ben of [-1, 1]) {
      const vai = p.clone().addScaledVector(ngang, ben * r * 0.72);
      const khuyu = vai.clone().addScaledVector(ngang, ben * cfg.dxNgang).addScaledVector(tt, 0.06).add(new T.Vector3(0, 0.03, 0));
      const coChan = khuyu.clone().addScaledVector(tt, cfg.dzThem).add(new T.Vector3(0, cfg.dyCo, 0)).addScaledVector(ngang, ben * 0.04);
      taoKhoi(T, hinhOng(T, [vai, khuyu, coChan], (u) => 0.115 - u * 0.04, 8), vlVay, { cha: than });
      huongTheo(T, taoKhoi(T, longVu(T, 0.3, 0.2, 0.055), cfg.i > 20 ? vlBom : vlBom2, { x: khuyu.x, y: khuyu.y, z: khuyu.z, cha: than }),
        tt.clone().multiplyScalar(-1).add(new T.Vector3(0, 0.6, 0)));
      taoKhoi(T, new T.SphereGeometry(0.09, 8, 6), vlVay, { x: coChan.x, y: coChan.y, z: coChan.z, sy: 0.76, cha: than });
      for (let k = 0; k < 4; k++) {
        const lech = (k - 1.5) * 0.048;
        const goc2 = coChan.clone().addScaledVector(ngang, lech).addScaledVector(tt, 0.03);
        const giua = goc2.clone().addScaledVector(tt, 0.09).add(new T.Vector3(0, -0.01, 0));
        const mui = giua.clone().addScaledVector(tt, 0.04).add(new T.Vector3(0, -0.06, 0));
        taoKhoi(T, hinhOng(T, [goc2, giua, mui], (u) => 0.025 * (1 - u * 0.8), 4), vlMong, { cha: than });
      }
    }
  }
  gopTheoVatLieu(than);

  // Chop duoi xoe quat 5 long mem vay theo nhip gio
  const tt0 = tiepTuyen(0).multiplyScalar(-1);
  const duoi = taoNhom(T, than, diem[0].x, diem[0].y, diem[0].z);
  for (let k = -2; k <= 2; k++) {
    const dir = tt0.clone().add(new T.Vector3(0, 0.42 + Math.abs(k) * 0.1, 0)).applyAxisAngle(LEN, k * 0.34);
    huongTheo(T, taoKhoi(T, longVu(T, 0.48 - Math.abs(k) * 0.06, 0.24, 0.055), k % 2 ? vlBom : vlBom2, { cha: duoi }), dir);
  }
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.18, tocDo: 2.1 });

  // Vien Ngoc Gio (Linh Chau) sang truoc nguc rong
  const ngocNhom = taoNhom(T, bay, -0.16, 1.68, 0.56);
  const ngoc = taoKhoi(T, new T.SphereGeometry(0.16, 12, 10),
    boVL.vl(MG.troiNhat, { phatSang: MG.bacHa, cuongDo: 1.85, nham: 0.1 }),
    { cha: ngocNhom });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngoc, tu: 1.3, den: 2.8, tocDo: 2.0, bienDo: 0.08 });
  const vongNgoc = taoNhom(T, ngocNhom);
  taoKhoi(T, new T.TorusGeometry(0.24, 0.014, 5, 18), boVL.vlSang(MG.vang, 1.45), { rx: 0.85, ry: 0.4, cha: vongNgoc });
  taoKhoi(T, new T.TorusGeometry(0.28, 0.011, 5, 18), boVL.vlSang(MG.troiNhat, 1.35), { rx: -0.75, rz: 0.5, cha: vongNgoc });
  gopTheoVatLieu(vongNgoc);
  dsDong.push({ kieu: "xoayY", doiTuong: vongNgoc, tocDo: 1.3 });

  // Dai lua gio cuon hai tang quanh than rong
  daiLuaGio(T, bay, boVL, dsDong, { y: 1.9, z: 0.02, rong: 0.84, sau: 0.72, cao: 0.34, mau: MG.bacHaNhat, tocDo: 1.9 });
  daiLuaGio(T, bay, boVL, dsDong, { y: 0.96, z: 0.05, rong: 0.92, sau: 0.78, cao: 0.3, mau: MG.troiNhat, tocDo: -1.7 });

  // Dau Thanh Long to uy nghi (scale 1.6): sung huou 3 nhanh, vuong mien ngoc xanh ngoc, matThanThanh, rau vayY, bom vayX
  const dau = taoNhom(T, bay, dHead.x, dHead.y + 0.06, dHead.z + 0.08);
  dau.scale.setScalar(1.6);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.045, tocDo: 1.25 });
  const dauStatic = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.21, 14, 10), vlVay, { sx: 1.04, sy: 0.94, sz: 1.06, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.15, 12, 8), vlVay, { y: -0.04, z: 0.22, sx: 1.02, sy: 0.72, sz: 1.3, cha: dauStatic });
  taoKhoi(T, new T.SphereGeometry(0.11, 10, 6), vlBung, { y: -0.12, z: 0.2, sx: 1.02, sy: 0.45, sz: 1.2, cha: dauStatic });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.03, 6, 4), boVL.vl(0x0f766e, { nham: 0.45 }), { x: ben * 0.06, y: 0.02, z: 0.4, cha: dauStatic });
    taoKhoi(T, new T.SphereGeometry(0.07, 8, 5), vlVang, { x: ben * 0.09, y: 0.13, z: 0.17, sx: 1.7, sy: 0.48, sz: 1, rz: ben * 0.3, cha: dauStatic });
    for (let k = 0; k < 4; k++) {
      huongTheo(T, taoKhoi(T, longVu(T, 0.2, 0.11, 0.035), k % 2 ? vlBom : vlBom2, { x: ben * 0.17, y: -0.03, z: 0.02, cha: dauStatic }),
        new T.Vector3(ben, -0.4 + k * 0.35, -0.6));
    }
    // Sung huou vang 3 nhanh
    taoKhoi(T, hinhOng(T, [[ben * 0.08, 0.14, -0.04], [ben * 0.16, 0.32, -0.15], [ben * 0.22, 0.5, -0.32]], (t) => 0.032 * (1 - t * 0.6), 5), vlVang, { cha: dauStatic });
    taoKhoi(T, hinhOng(T, [[ben * 0.15, 0.29, -0.13], [ben * 0.26, 0.36, -0.1], [ben * 0.34, 0.45, -0.13]], (t) => 0.02 * (1 - t * 0.6), 5), vlVang, { cha: dauStatic });
    taoKhoi(T, hinhOng(T, [[ben * 0.19, 0.41, -0.23], [ben * 0.14, 0.5, -0.18], [ben * 0.12, 0.58, -0.2]], (t) => 0.018 * (1 - t * 0.6), 5), vlVang, { cha: dauStatic });
  }
  gopTheoVatLieu(dauStatic);

  const mat = matThanThanh(T, boVL, { kichThuoc: 0.19, khoangCach: 0.11, xoayY: 0.6 });
  mat.position.set(0, 0.07, 0.2);
  dau.add(mat);
  const an = taoKhoi(T, new T.OctahedronGeometry(0.032, 0),
    boVL.vl(0xffffff, { phatSang: MG.bacHaNhat, cuongDo: 2.3, nham: 0.1 }),
    { y: 0.16, z: 0.19, sy: 1.6, rx: -0.4, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: an, tu: 1.4, den: 3.1, tocDo: 1.7 });

  // Rau rong dai uon muot khong gap khuc (vayY)
  const rau = taoNhom(T, dau);
  const vlRau = boVL.vl(MG.trang, { phatSang: MG.bacHaNhat, cuongDo: 0.95, nham: 0.28 });
  for (const ben of [-1, 1]) {
    const pRau = lamMuot([
      [ben * 0.09, -0.02, 0.38], [ben * 0.26, 0.02, 0.36], [ben * 0.44, 0.06, 0.18], [ben * 0.58, 0.14, -0.06],
    ], 2);
    taoKhoi(T, hinhOng(T, pRau, (t) => 0.016 * (1 - t * 0.7), 5), vlRau, { cha: rau });
  }
  gopTheoVatLieu(rau);
  dsDong.push({ kieu: "vayY", doiTuong: rau, bienDo: 0.08, tocDo: 1.6 });

  // Bom gio day quanh gay (vayX)
  const bom = taoNhom(T, dau, 0, 0.04, -0.14);
  for (let k = 0; k < 11; k++) {
    const a = -1.5 + k * 0.3;
    huongTheo(T, taoKhoi(T, longVu(T, 0.35 - Math.abs(a) * 0.05, 0.15, 0.045), k % 2 ? vlBom : vlBom2,
      { x: Math.sin(a) * 0.17, y: Math.cos(a) * 0.12, cha: bom }), new T.Vector3(Math.sin(a) * 0.8, Math.cos(a) * 0.6 + 0.2, -1));
  }
  gopTheoVatLieu(bom);
  dsDong.push({ kieu: "vayX", doiTuong: bom, bienDo: 0.1, tocDo: 2 });

  vuongMien(T, dau, boVL, dsDong, { y: 0.22, z: -0.04, r: 0.12, mauNgoc: 0x2dd4bf });

  // Hieu ung trum: hao quang 2 lop, 24 hat sang, 2 vong vongDat
  haoQuangGio(T, goc, boVL, dsDong, { y: 2.0, z: -0.78, r: 1.1, mau: MG.bacHaNhat, mauPhu: MG.troi, nhieuLop: true });
  themHatSang(T, goc, boVL, dsDong, { soHat: 24, rVong: 1.25, yTu: 0.3, yDen: 2.85, mau: MG.bacHaNhat, kichThuoc: 0.04 });
  vongDat(T, goc, boVL, dsDong, { r: 1.12, mau: MG.bacHa });
  vongDat(T, goc, boVL, dsDong, { r: 0.8, mau: MG.troiNhat, y: 0.12 });
}

export const THU_GIO = [
  { ma: "gio-D-1", ten: "Mèo Mão", hang: "D", nt: "gio", dung: dungMeoMao },
  { ma: "gio-D-2", ten: "Thỏ Ngọc", hang: "D", nt: "gio", dung: dungThoNgoc },
  { ma: "gio-D-3", ten: "Khỉ Thân con", hang: "D", nt: "gio", dung: dungKhiThan },
  { ma: "gio-D-4", ten: "Quạ Huginn", hang: "D", nt: "gio", dung: dungQuaHuginn },
  { ma: "gio-C-1", ten: "Hổ Con Dần", hang: "C", nt: "gio", dung: dungHoCon },
  { ma: "gio-C-2", ten: "Khỉ Mây", hang: "C", nt: "gio", dung: dungKhiMay },
  { ma: "gio-C-3", ten: "Đại Bàng Non", hang: "C", nt: "gio", dung: dungDaiBangNon },
  { ma: "gio-B-1", ten: "Bạch Hổ Gió", hang: "B", nt: "gio", dung: dungBachHo },
  { ma: "gio-B-2", ten: "Ngựa Bay Pegasus", hang: "B", nt: "gio", dung: dungPegasus },
  { ma: "gio-A-1", ten: "Griffin", hang: "A", nt: "gio", dung: dungGriffin },
  { ma: "gio-A-2", ten: "Kỳ Lân Một Sừng", hang: "A", nt: "gio", dung: dungKyLanMotSung },
  { ma: "trum-PMKT", ten: "Thanh Long (Long)", hang: "TRUM", nt: "gio", dung: dungThanhLong },
];
