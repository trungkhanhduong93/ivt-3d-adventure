import { DAO, MOC, DAI_SAT_HACH, TONG_DAI } from "../../ban-do.js";
import { vatLieu, vatLieuPhatSang } from "../chung/vat-lieu.js";
import { lapVat } from "../chung/lap.js";
import { dangKy } from "../chung/hoat-canh.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";
import { hinhVanh, hinhNhan, gopHinh } from "../chung/hinh.js";

const TAM_VOM = [203, -180];

const TUYEN_DUONG = [
  [[200, -110], DAO.PMKT.ben],
  [DAO.PMKT.ben, MOC.PMKT[17]],
  [MOC.PMKT[17], MOC.PMKT[18]],
  [MOC.PMKT[18], MOC.PMKT[19]],
  [MOC.PMKT[19], MOC.PMKT[20]],
  [MOC.PMKT[20], DAI_SAT_HACH.PMKT],
  [MOC.PMKT[18], TONG_DAI.PMKT],
];

const CAC_TRAM = [
  DAO.PMKT.ben,
  DAI_SAT_HACH.PMKT,
  TONG_DAI.PMKT,
  MOC.PMKT[17],
  MOC.PMKT[18],
  MOC.PMKT[19],
  MOC.PMKT[20],
];

const THAP_THANH_PHO = [
  { x: 152, z: -172, sx: 4.8, sy: 1.5, sz: 4.4, ry: 0, r: 3.1 },
  { x: 170, z: -172, sx: 4.0, sy: 0.95, sz: 4.2, ry: Math.PI / 2, r: 2.7 },
  { x: 194, z: -196, sx: 4.6, sy: 1.75, sz: 4.0, ry: Math.PI, r: 2.9 },
  { x: 220, z: -196, sx: 4.2, sy: 1.2, sz: 4.6, ry: -Math.PI / 2, r: 2.8 },
  { x: 249, z: -194, sx: 5.0, sy: 1.85, sz: 4.6, ry: 0, r: 3.1 },
  { x: 248, z: -176, sx: 4.0, sy: 1.05, sz: 4.2, ry: Math.PI / 2, r: 2.7 },
  { x: 248, z: -135, sx: 4.6, sy: 1.55, sz: 4.4, ry: Math.PI, r: 3.0 },
  { x: 218, z: -142, sx: 3.9, sy: 0.88, sz: 3.9, ry: -Math.PI / 2, r: 2.6 },
  { x: 214, z: -118, sx: 4.5, sy: 1.35, sz: 4.2, ry: 0, r: 2.8 },
  { x: 154, z: -124, sx: 4.8, sy: 1.65, sz: 4.5, ry: Math.PI / 2, r: 3.1 },
];

function taoHinhCoBoTron(T, minX, maxX, minZ, maxZ, banKinh) {
  const gocTam = [
    [maxX - banKinh, maxZ - banKinh, 0],
    [minX + banKinh, maxZ - banKinh, Math.PI * 0.5],
    [minX + banKinh, minZ + banKinh, Math.PI],
    [maxX - banKinh, minZ + banKinh, Math.PI * 1.5],
  ];
  const vong = [];
  const buoc = 5;
  for (let c = 0; c < 4; c++) {
    const [gx, gz, a0] = gocTam[c];
    for (let s = 0; s <= buoc; s++) {
      const a = a0 + (s / buoc) * (Math.PI * 0.5);
      vong.push([gx + Math.cos(a) * banKinh, gz + Math.sin(a) * banKinh]);
    }
  }
  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  const pos = [];
  const norm = [];
  const n = vong.length;
  for (let i = 0; i < n; i++) {
    const p1 = vong[i];
    const p2 = vong[(i + 1) % n];
    pos.push(cx, 0, cz, p2[0], 0, p2[1], p1[0], 0, p1[1]);
    norm.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new T.Float32BufferAttribute(norm, 3));
  return geo;
}

function taoTextureMachDien(T) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#162032";
  ctx.fillRect(0, 0, 256, 256);

  // Vien gach vuong 64x64
  ctx.strokeStyle = "#263449";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  // Duong mach dien cham noi
  const veMach = (mau, rong, diem) => {
    ctx.strokeStyle = mau;
    ctx.lineWidth = rong;
    ctx.beginPath();
    ctx.moveTo(diem[0][0], diem[0][1]);
    for (let i = 1; i < diem.length; i++) {
      ctx.lineTo(diem[i][0], diem[i][1]);
    }
    ctx.stroke();

    ctx.fillStyle = mau;
    for (const p of [diem[0], diem[diem.length - 1]]) {
      ctx.beginPath();
      ctx.arc(p[0], p[1], rong + 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  veMach("#0891b2", 3, [[16, 0], [16, 48], [48, 80], [48, 160], [16, 192], [16, 256]]);
  veMach("#4f46e5", 3, [[112, 0], [112, 64], [144, 96], [208, 96], [240, 128], [240, 256]]);
  veMach("#06b6d4", 2.5, [[0, 144], [80, 144], [112, 176], [192, 176], [224, 208], [256, 208]]);
  veMach("#7e22ce", 2.5, [[176, 16], [176, 56], [224, 56]]);
  veMach("#06b6d4", 2.5, [[72, 224], [136, 224], [160, 240]]);

  const tex = new T.CanvasTexture(canvas);
  tex.wrapS = T.RepeatWrapping;
  tex.wrapT = T.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function nhanUv(hinh, su, sv) {
  const uv = hinh.getAttribute("uv");
  if (!uv) return hinh;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  }
  uv.needsUpdate = true;
  return hinh;
}

function kcDoanThang(px, pz, [ax, az], [bx, bz]) {
  const dx = bx - ax;
  const dz = bz - az;
  const l2 = dx * dx + dz * dz;
  if (l2 < 1e-6) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2));
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
}

function viTriAnToan(x, z, kcDuong = 2.6) {
  if (x < 147 || x > 253 || z < -198 || z > -112) return false;
  if (x >= 148 && x <= 174 && z >= -164 && z <= -136) return false;
  if (Math.hypot(x - TAM_VOM[0], z - TAM_VOM[1]) < 12.8) return false;
  if (Math.hypot(x - 158, z + 192) < 3.4) return false;
  if (Math.hypot(x - 248, z + 114) < 3.4) return false;
  if (Math.hypot(x - 244, z + 150) < 5.2 || Math.hypot(x - 244, z + 162) < 5.2) return false;

  for (let i = 0; i < CAC_TRAM.length; i++) {
    if (Math.hypot(x - CAC_TRAM[i][0], z - CAC_TRAM[i][1]) < 6.4) return false;
  }
  for (let i = 0; i < THAP_THANH_PHO.length; i++) {
    if (Math.hypot(x - THAP_THANH_PHO[i].x, z - THAP_THANH_PHO[i].z) < THAP_THANH_PHO[i].r + 1.6) {
      return false;
    }
  }
  for (let i = 0; i < TUYEN_DUONG.length; i++) {
    if (kcDoanThang(x, z, TUYEN_DUONG[i][0], TUYEN_DUONG[i][1]) < kcDuong) return false;
  }
  return true;
}

export function dungNenVaDuong(ivtx, nhom) {
  const T = ivtx.THREE;

  // Co #6fae4f bo goc tron theo mep dao, dat o y = 0.012 tranh trung mat phang
  const coGeo = taoHinhCoBoTron(T, 146, 254, -199, -111, 16);
  const coMesh = new T.Mesh(coGeo, vatLieu(T, 0x6fae4f, { nham: 0.92, kimLoai: 0 }));
  coMesh.position.set(0, 0.012, 0);
  coMesh.receiveShadow = true;
  nhom.add(coMesh);

  const machTex = taoTextureMachDien(T);
  const machVl = new T.MeshStandardMaterial({
    map: machTex,
    roughness: 0.65,
    metalness: 0.25,
  });

  // Gach mach dien cho 7 doan duong (y = 0.038 > duong xam 0.03) va dai vien sang (y = 0.045)
  const dsTamDuong = [];
  const dsVienSang = [];
  for (let i = 0; i < TUYEN_DUONG.length; i++) {
    const [[x1, z1], [x2, z2]] = TUYEN_DUONG[i];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz) + 1.8;
    const ry = -Math.atan2(dz, dx);
    const cx = (x1 + x2) * 0.5;
    const cz = (z1 + z2) * 0.5;

    const tam = nhanUv(new T.PlaneGeometry(len, 2.9), len / 4, 2.9 / 4);
    tam.rotateX(-Math.PI / 2);
    dsTamDuong.push({ hinh: tam, x: cx, y: 0.038, z: cz, ry });

    const ox = -Math.sin(ry) * 1.46;
    const oz = -Math.cos(ry) * 1.46;
    dsVienSang.push({
      hinh: new T.BoxGeometry(len, 0.035, 0.14),
      x: cx + ox,
      y: 0.045,
      z: cz + oz,
      ry,
      mau: 0xffffff,
    });
    dsVienSang.push({
      hinh: new T.BoxGeometry(len, 0.035, 0.14),
      x: cx - ox,
      y: 0.045,
      z: cz - oz,
      ry,
      mau: 0xffffff,
    });
  }

  // Vong gach mach dien quanh vom (y = 0.036 tranh trung voi duong 0.038)
  const vongVom = nhanUv(hinhNhan(T, 10.6, 16.5, 24), 7, 7);
  vongVom.rotateX(-Math.PI / 2);
  dsTamDuong.push({ hinh: vongVom, x: TAM_VOM[0], y: 0.036, z: TAM_VOM[1] });
  dsVienSang.push({
    hinh: hinhVanh(T, 16.45, 0.11, 6, 24),
    x: TAM_VOM[0],
    y: 0.046,
    z: TAM_VOM[1],
    rx: Math.PI / 2,
    mau: 0xffffff,
  });

  // Nen ky thuat mach dien duoi 2 thap lam mat, 2 ang-ten va 10 toa thap
  const themSan = (x, z, w, d) => {
    const san = nhanUv(new T.PlaneGeometry(w, d), w / 4, d / 4);
    san.rotateX(-Math.PI / 2);
    dsTamDuong.push({ hinh: san, x, y: 0.025, z });
  };
  themSan(244, -156, 11.5, 23);
  themSan(158, -192, 6.2, 6.2);
  themSan(248, -114, 6.2, 6.2);
  for (let i = 0; i < THAP_THANH_PHO.length; i++) {
    const t = THAP_THANH_PHO[i];
    themSan(t.x, t.z, t.sx * 1.45, t.sz * 1.45);
  }

  const duongMesh = new T.Mesh(gopHinh(T, dsTamDuong), machVl);
  duongMesh.receiveShadow = true;
  nhom.add(duongMesh);

  const vienSangVl = vatLieuPhatSang(T, 0x06b6d4, 0.72);
  nhom.add(new T.Mesh(gopHinh(T, dsVienSang), vienSangVl));
}

export function dungThapThanhPho(ivtx, nhom) {
  const T = ivtx.THREE;

  const thanGeo = gopHinh(T, [
    { hinh: new T.BoxGeometry(1.12, 1.4, 1.12), y: 0.7, mau: 0x0f172a },
    { hinh: new T.BoxGeometry(0.96, 6.4, 0.96), y: 4.6, mau: 0x1e293b },
    { hinh: new T.BoxGeometry(0.72, 2.0, 0.72), y: 8.8, mau: 0x334155 },
    { hinh: new T.CylinderGeometry(0.03, 0.08, 1.7, 6), y: 10.65, mau: 0x475569 },
  ]);

  const cuaXanhGeo = gopHinh(T, [
    { hinh: new T.BoxGeometry(0.99, 0.24, 0.99), y: 2.2, mau: 0xffffff },
    { hinh: new T.BoxGeometry(0.99, 0.24, 0.99), y: 3.8, mau: 0xffffff },
    { hinh: new T.BoxGeometry(0.99, 0.24, 0.99), y: 5.4, mau: 0xffffff },
    { hinh: new T.BoxGeometry(0.99, 0.24, 0.99), y: 7.0, mau: 0xffffff },
    { hinh: new T.BoxGeometry(0.75, 0.22, 0.75), y: 8.5, mau: 0xffffff },
  ]);

  const cuaTimGeo = gopHinh(T, [
    { hinh: new T.BoxGeometry(0.99, 0.22, 0.99), y: 3.0, mau: 0xffffff },
    { hinh: new T.BoxGeometry(0.99, 0.22, 0.99), y: 4.6, mau: 0xffffff },
    { hinh: new T.BoxGeometry(0.99, 0.22, 0.99), y: 6.2, mau: 0xffffff },
    { hinh: new T.BoxGeometry(0.75, 0.22, 0.75), y: 9.3, mau: 0xffffff },
    { hinh: new T.BoxGeometry(0.14, 0.28, 0.14), y: 11.45, mau: 0xffffff },
  ]);

  const n = THAP_THANH_PHO.length;
  const thanMesh = new T.InstancedMesh(thanGeo, vatLieu(T, null, { nham: 0.6, kimLoai: 0.25 }), n);
  const xanhMesh = new T.InstancedMesh(cuaXanhGeo, new T.MeshBasicMaterial({ color: 0xffffff }), n);
  const timMesh = new T.InstancedMesh(cuaTimGeo, new T.MeshBasicMaterial({ color: 0xffffff }), n);
  thanMesh.castShadow = true;
  thanMesh.receiveShadow = true;

  const bangXanh = [0x22d3ee, 0x06b6d4, 0x38bdf8];
  const bangTim = [0xa855f7, 0xc084fc, 0xfb7185];
  const mauTam = new T.Color();
  const dummy = new T.Object3D();
  for (let i = 0; i < n; i++) {
    const t = THAP_THANH_PHO[i];
    dummy.position.set(t.x, 0, t.z);
    dummy.rotation.set(0, t.ry, 0);
    dummy.scale.set(t.sx, t.sy, t.sz);
    dummy.updateMatrix();
    thanMesh.setMatrixAt(i, dummy.matrix);
    xanhMesh.setMatrixAt(i, dummy.matrix);
    timMesh.setMatrixAt(i, dummy.matrix);
    xanhMesh.setColorAt(i, mauTam.setHex(bangXanh[i % bangXanh.length]));
    timMesh.setColorAt(i, mauTam.setHex(bangTim[i % bangTim.length]));

    vatCan(ivtx, t.x, t.z, t.r);
    ghiTrangTri("PMKT", t.x, t.z);
  }
  thanMesh.instanceMatrix.needsUpdate = true;
  xanhMesh.instanceMatrix.needsUpdate = true;
  timMesh.instanceMatrix.needsUpdate = true;
  thanMesh.computeBoundingSphere();
  xanhMesh.computeBoundingSphere();
  timMesh.computeBoundingSphere();
  if (xanhMesh.instanceColor) xanhMesh.instanceColor.needsUpdate = true;
  if (timMesh.instanceColor) timMesh.instanceColor.needsUpdate = true;
  nhom.add(thanMesh, xanhMesh, timMesh);
}

export function dungDenDuong(ivtx, nhom) {
  const T = ivtx.THREE;
  const cotGeo = gopHinh(T, [
    { hinh: new T.BoxGeometry(0.34, 0.24, 0.34), y: 0.12, mau: 0x0f172a },
    { hinh: new T.BoxGeometry(0.14, 3.8, 0.14), y: 2.02, mau: 0x334155 },
    { hinh: new T.BoxGeometry(0.16, 0.14, 0.9), y: 3.92, z: 0.38, mau: 0x1e293b },
  ]);
  const thanhGeo = new T.BoxGeometry(0.18, 0.1, 0.72);
  thanhGeo.translate(0, 3.82, 0.44);

  // Dat doc theo cac tuyen duong, xoay mat ve phia duong
  const viTri = [];
  for (let i = 0; i < TUYEN_DUONG.length; i++) {
    const [[x1, z1], [x2, z2]] = TUYEN_DUONG[i];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const nx = -dz / len;
    const nz = dx / len;
    const so = Math.max(2, Math.floor(len / 12));
    for (let k = 1; k < so; k++) {
      const u = k / so;
      const ben = k % 2 === 0 ? 1 : -1;
      const px = x1 + dx * u + nx * 2.5 * ben;
      const pz = z1 + dz * u + nz * 2.5 * ben;
      if (!viTriAnToan(px, pz, 1.9)) continue;
      const ry = Math.atan2(-nx * ben, -nz * ben);
      viTri.push({ x: px, y: 0, z: pz, ry, s: 1 });
      ghiTrangTri("PMKT", px, pz);
    }
  }

  if (viTri.length === 0) return;
  nhom.add(lapVat(T, cotGeo, vatLieu(T, null, { nham: 0.55, kimLoai: 0.35 }), viTri));
  nhom.add(lapVat(T, thanhGeo, vatLieuPhatSang(T, 0x06b6d4, 0.9), viTri));
}

export function dungCayVaBui(ivtx, nhom) {
  const T = ivtx.THREE;
  const cayGeo = gopHinh(T, [
    { hinh: new T.CylinderGeometry(0.16, 0.24, 1.3, 6), y: 0.65, mau: 0x7c4d2b },
    { hinh: new T.ConeGeometry(1.18, 2.3, 6), y: 2.25, mau: 0x2f855a },
    { hinh: new T.ConeGeometry(0.86, 1.9, 6), y: 3.45, mau: 0x48bb78 },
  ]);
  const buiGeo = new T.DodecahedronGeometry(0.68, 0);
  buiGeo.scale(1.15, 0.65, 1.15);
  buiGeo.translate(0, 0.32, 0);

  // Luoi ung vien rai deu moi o 20x20 tu x 145..255, z -200..-110
  const cayViTri = [];
  const buiViTri = [];
  let dem = 0;
  for (let gx = 149; gx <= 251; gx += 12) {
    for (let gz = -196; gz <= -114; gz += 12) {
      const jx = gx + ((dem * 7) % 5) - 2;
      const jz = gz + ((dem * 11) % 5) - 2;
      dem++;
      if (!viTriAnToan(jx, jz, 2.8)) continue;
      const s = 0.85 + ((dem * 13) % 5) * 0.1;
      const ry = (dem * 1.1) % (Math.PI * 2);
      if (dem % 2 === 0) {
        cayViTri.push({ x: jx, y: 0, z: jz, ry, s });
      } else {
        buiViTri.push({ x: jx, y: 0, z: jz, ry, s });
      }
      ghiTrangTri("PMKT", jx, jz);
    }
  }

  if (cayViTri.length > 0) {
    const cayMesh = lapVat(T, cayGeo, vatLieu(T, null, { nham: 0.85, kimLoai: 0.05 }), cayViTri);
    cayMesh.receiveShadow = true;
    nhom.add(cayMesh);
  }
  if (buiViTri.length > 0) {
    nhom.add(lapVat(T, buiGeo, vatLieu(T, 0x38a169, { nham: 0.88 }), buiViTri));
  }
}

export function dungDrone(ivtx, nhom) {
  const T = ivtx.THREE;
  const thanGeo = gopHinh(T, [
    { hinh: new T.OctahedronGeometry(0.62, 0), sx: 1.35, sy: 0.45, sz: 0.95, mau: 0x1e293b },
    { hinh: new T.BoxGeometry(1.85, 0.12, 0.18), ry: Math.PI / 4, mau: 0x334155 },
    { hinh: new T.BoxGeometry(1.85, 0.12, 0.18), ry: -Math.PI / 4, mau: 0x334155 },
  ]);
  const denGeo = gopHinh(T, [
    { hinh: hinhVanh(T, 0.34, 0.06, 4, 5), x: 0.65, y: 0.08, z: 0.65, rx: Math.PI / 2, mau: 0xffffff },
    { hinh: hinhVanh(T, 0.34, 0.06, 4, 5), x: -0.65, y: 0.08, z: 0.65, rx: Math.PI / 2, mau: 0xffffff },
    { hinh: hinhVanh(T, 0.34, 0.06, 4, 5), x: 0.65, y: 0.08, z: -0.65, rx: Math.PI / 2, mau: 0xffffff },
    { hinh: hinhVanh(T, 0.34, 0.06, 4, 5), x: -0.65, y: 0.08, z: -0.65, rx: Math.PI / 2, mau: 0xffffff },
    { hinh: new T.BoxGeometry(0.32, 0.18, 0.32), y: -0.22, mau: 0xffffff },
  ]);

  const quyDao = [
    { cx: 203, cz: -180, rx: 19, rz: 16, y: 14.5, w: 0.55, pha: 0 },
    { cx: 180, cz: -152, rx: 22, rz: 15, y: 11.5, w: -0.45, pha: 2.1 },
    { cx: 226, cz: -146, rx: 19, rz: 21, y: 15.8, w: 0.42, pha: 4.2 },
  ];

  const thanMesh = new T.InstancedMesh(thanGeo, vatLieu(T, null, { nham: 0.45, kimLoai: 0.4 }), 3);
  const denMesh = new T.InstancedMesh(denGeo, vatLieuPhatSang(T, 0x06b6d4, 0.9), 3);
  nhom.add(thanMesh, denMesh);

  const dummy = new T.Object3D();
  const capNhat = (t) => {
    for (let i = 0; i < quyDao.length; i++) {
      const q = quyDao[i];
      const goc = t * q.w + q.pha;
      const x = q.cx + Math.cos(goc) * q.rx;
      const z = q.cz + Math.sin(goc) * q.rz;
      const y = q.y + Math.sin(t * 2.2 + i) * 0.45;
      const dx = -Math.sin(goc) * q.rx * q.w;
      const dz = Math.cos(goc) * q.rz * q.w;
      dummy.position.set(x, y, z);
      dummy.rotation.set(0.12, Math.atan2(dx, dz), 0);
      dummy.scale.setScalar(1.25);
      dummy.updateMatrix();
      thanMesh.setMatrixAt(i, dummy.matrix);
      denMesh.setMatrixAt(i, dummy.matrix);
    }
    thanMesh.instanceMatrix.needsUpdate = true;
    denMesh.instanceMatrix.needsUpdate = true;
  };
  capNhat(0);
  thanMesh.computeBoundingSphere();
  denMesh.computeBoundingSphere();
  if (thanMesh.boundingSphere) thanMesh.boundingSphere.radius += 24;
  if (denMesh.boundingSphere) denMesh.boundingSphere.radius += 24;

  dangKy("PMKT", (_dt, t) => {
    capNhat(t);
  });
}
