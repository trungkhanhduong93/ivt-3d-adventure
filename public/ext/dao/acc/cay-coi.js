import { DAO, MOC, DAI_SAT_HACH, TONG_DAI } from "../../ban-do.js";
import { vatLieu } from "../chung/vat-lieu.js";
import { gopHinh } from "../chung/hinh.js";
import { lapVat } from "../chung/lap.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";

const TRAM = [
  DAO.ACC.ben, DAI_SAT_HACH.ACC, TONG_DAI.ACC,
  MOC.ACC[10], MOC.ACC[11], MOC.ACC[12], MOC.ACC[13], MOC.ACC[14], MOC.ACC[15], MOC.ACC[16],
];

const DUONG = [
  [DAO.ACC.ben, MOC.ACC[10]],
  [MOC.ACC[10], MOC.ACC[11]],
  [MOC.ACC[11], MOC.ACC[12]],
  [MOC.ACC[12], MOC.ACC[13]],
  [MOC.ACC[13], MOC.ACC[14]],
  [MOC.ACC[14], MOC.ACC[15]],
  [MOC.ACC[15], MOC.ACC[16]],
  [MOC.ACC[16], TONG_DAI.ACC],
  [TONG_DAI.ACC, DAO.ACC.ben],
  [[130, 0], [150, 0]],
  [[150, 0], DAI_SAT_HACH.ACC],
  [[200, -50], [200, -38]],
];

const NHA_KHU_B = [
  [163, -42], [167, -21], [188, -28], [216, -26],
  [232, -39], [236, 13], [237, 38], [200, 44],
];

const VAT_KHU_B = [
  [255, -40], [262, -28], [262, -8],
  [142, 32],
  [164, -27.5], [233, -24], [237, 29],
];

function khoangCachDoan(px, pz, a, b) {
  const vx = b[0] - a[0];
  const vz = b[1] - a[1];
  const wx = px - a[0];
  const wz = pz - a[1];
  const len2 = vx * vx + vz * vz;
  const t = len2 > 0 ? Math.max(0, Math.min(1, (wx * vx + wz * vz) / len2)) : 0;
  return Math.hypot(px - (a[0] + t * vx), pz - (a[1] + t * vz));
}

function hopLe(x, z, cachDuong = 2.6, cachTram = 6.3, cachCongTrinh = 1.6) {
  if (x < 133.5 || x > 266.5 || z < -46.5 || z > 46.5) return false;
  // Goc bo dao tron o 4 goc
  if (Math.abs(x - 200) > 61 && Math.abs(z) > 38) return false;
  // Loi vao cau 1 va cau 2
  if (x < 136 && Math.abs(z) < 4.5) return false;
  if (z < -43 && Math.abs(x - 200) < 4.5) return false;
  // Giu tam nhin tu Tong Dai [150,22] toi Bang so [142,32]
  if (khoangCachDoan(x, z, TONG_DAI.ACC, [142, 32]) < 3.6) return false;

  for (let i = 0; i < TRAM.length; i++) {
    if (Math.hypot(x - TRAM[i][0], z - TRAM[i][1]) < cachTram) return false;
  }
  for (let i = 0; i < DUONG.length; i++) {
    if (khoangCachDoan(x, z, DUONG[i][0], DUONG[i][1]) < cachDuong) return false;
  }

  // Khu A: quang truong, ngan hang, ket sat, dai phun
  if (Math.hypot(x - 200, z) < 16.8 + cachCongTrinh) return false;
  if (x >= 189 - cachCongTrinh && x <= 211 + cachCongTrinh && z >= 13 - cachCongTrinh && z <= 27 + cachCongTrinh) return false;
  if (x >= 228 - cachCongTrinh && x <= 242 + cachCongTrinh && z >= -12 - cachCongTrinh && z <= 2 + cachCongTrinh) return false;
  if (Math.hypot(x - 175, z - 5) < 5.8 + cachCongTrinh) return false;

  // Khu B: nha pho, thap sach, bang so, xe rong
  for (let i = 0; i < NHA_KHU_B.length; i++) {
    if (Math.hypot(x - NHA_KHU_B[i][0], z - NHA_KHU_B[i][1]) < 4.6 + cachCongTrinh) return false;
  }
  for (let i = 0; i < VAT_KHU_B.length; i++) {
    if (Math.hypot(x - VAT_KHU_B[i][0], z - VAT_KHU_B[i][1]) < 3.2 + cachCongTrinh) return false;
  }
  return true;
}

function taoBoNgauNhien(seed = 202612) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function dungCayCoi(ivtx, nhom) {
  const T = ivtx.THREE;
  const rnd = taoBoNgauNhien(30491);

  const mangCoDam = [];
  const mangCoNhat = [];
  const goCao = [];
  const cayTronSang = [];
  const cayTronDam = [];
  const cayNon = [];
  const buiCay = [];
  const cumCo = [];
  const cumHoa = [];
  const daRai = [];
  const hangRao = [];

  // 1. Mang co dam nhat + go cao tao nhip cao thap
  for (let i = 0; i < 120 && mangCoDam.length < 30; i++) {
    const x = 135 + rnd() * 130;
    const z = -45 + rnd() * 90;
    if (!hopLe(x, z, 2.0, 6.2, 1.0)) continue;
    mangCoDam.push({ x, y: 0.015, z, ry: rnd() * Math.PI * 2, s: 0.9 + rnd() * 0.85 });
    ghiTrangTri("ACC", x, z);
  }
  for (let i = 0; i < 110 && mangCoNhat.length < 26; i++) {
    const x = 135 + rnd() * 130;
    const z = -45 + rnd() * 90;
    if (!hopLe(x, z, 2.0, 6.2, 1.0)) continue;
    mangCoNhat.push({ x, y: 0.012, z, ry: rnd() * Math.PI * 2, s: 0.9 + rnd() * 0.75 });
  }
  for (let i = 0; i < 140 && goCao.length < 24; i++) {
    const x = 136 + rnd() * 128;
    const z = -44 + rnd() * 88;
    if (!hopLe(x, z, 4.0, 7.2, 2.6)) continue;
    goCao.push({ x, y: 0, z, ry: rnd() * Math.PI * 2, s: 0.85 + rnd() * 0.55 });
    ghiTrangTri("ACC", x, z);
  }

  // 2. Cay tan tron & cay tan non kieu dao IVT (uu tien vien dao, goc nam-tay va dong-nam)
  const danhSachCay = [];
  const quaGanCayKhac = (x, z, r = 4.0) => danhSachCay.some((p) => Math.hypot(x - p[0], z - p[1]) < r);

  // Vung vien con trong: goc dong-nam [235..264, 22..44] va tay-nam [145..188, 28..45]
  const vungUuTien = [
    [244, 26], [254, 32], [248, 40], [260, 18], [258, 4],
    [158, 38], [172, 42], [186, 43], [148, 42], [166, 30],
    [142, -38], [156, -42], [240, -40], [212, 43],
  ];
  for (let i = 0; i < vungUuTien.length; i++) {
    const [vx, vz] = vungUuTien[i];
    if (!hopLe(vx, vz, 2.8, 6.4, 1.8) || quaGanCayKhac(vx, vz, 3.8)) continue;
    const item = { x: vx, y: 0, z: vz, ry: rnd() * Math.PI * 2, s: 0.9 + rnd() * 0.45 };
    if (i % 3 === 0) cayTronSang.push(item);
    else if (i % 3 === 1) cayTronDam.push(item);
    else cayNon.push(item);
    danhSachCay.push([vx, vz]);
    ghiTrangTri("ACC", vx, vz);
    vatCan(ivtx, vx, vz, 0.75);
  }

  for (let i = 0; i < 900 && danhSachCay.length < 96; i++) {
    const x = 134.5 + rnd() * 131;
    const z = -45.5 + rnd() * 91;
    if (!hopLe(x, z, 2.9, 6.5, 1.9)) continue;
    if (quaGanCayKhac(x, z, 4.1)) continue;

    const item = { x, y: 0, z, ry: rnd() * Math.PI * 2, s: 0.8 + rnd() * 0.5 };
    const kieu = i % 3;
    if (kieu === 0) cayTronSang.push(item);
    else if (kieu === 1) cayTronDam.push(item);
    else cayNon.push(item);

    danhSachCay.push([x, z]);
    ghiTrangTri("ACC", x, z);
    if (khoangCachDoan(x, z, DAO.ACC.ben, MOC.ACC[10]) > 4.2) {
      vatCan(ivtx, x, z, 0.75);
    }
  }

  // 3. Bui cay thap + da rai + cum co + tham hoa
  for (let i = 0; i < 120 && buiCay.length < 24; i++) {
    const x = 135 + rnd() * 130;
    const z = -45 + rnd() * 90;
    if (!hopLe(x, z, 2.5, 6.2, 0.8)) continue;
    buiCay.push({ x, y: 0, z, ry: rnd() * Math.PI * 2, s: 0.75 + rnd() * 0.55 });
    ghiTrangTri("ACC", x, z);
  }

  for (let i = 0; i < 150 && daRai.length < 28; i++) {
    const x = 134 + rnd() * 132;
    const z = -46 + rnd() * 92;
    if (!hopLe(x, z, 2.3, 6.2, 0.8)) continue;
    daRai.push({ x, y: 0.2, z, ry: rnd() * Math.PI * 2, s: 0.55 + rnd() * 0.75 });
    ghiTrangTri("ACC", x, z);
  }

  for (let i = 0; i < 200 && cumCo.length < 90; i++) {
    const x = 133.5 + rnd() * 133;
    const z = -46.5 + rnd() * 93;
    if (!hopLe(x, z, 1.9, 5.5, 0.5)) continue;
    cumCo.push({ x, y: 0, z, ry: rnd() * Math.PI * 2, s: 0.7 + rnd() * 0.65 });
  }

  for (let i = 0; i < 220 && cumHoa.length < 115; i++) {
    const x = 134 + rnd() * 132;
    const z = -46 + rnd() * 92;
    if (!hopLe(x, z, 2.1, 6.0, 0.6)) continue;
    cumHoa.push({ x, y: 0, z, ry: rnd() * Math.PI * 2, s: 0.8 + rnd() * 0.5 });
    ghiTrangTri("ACC", x, z);
  }

  // 4. Hang rao thap doc mep cong vien & goc dao
  const viTriRao = [
    [144, -40, 0.15], [148, -40.5, 0.15], [156, -43, 0.0],
    [140, 40, -0.35], [146, 42, -0.25], [154, 43, -0.1],
    [255, 28, 1.15], [257, 23, 1.25], [248, 36, 0.78],
    [172, -11, 0.0], [176, -11, 0.0], [184, 18, 1.57],
    [224, -14, 0.45], [220, 22, -0.5], [188, 28, 0.0],
    [192, 28, 0.0], [210, -18, 0.0], [214, -18, 0.0],
  ];
  for (let i = 0; i < viTriRao.length; i++) {
    const [rx, rz, rry] = viTriRao[i];
    if (hopLe(rx, rz, 2.3, 6.3, 0.6)) {
      hangRao.push({ x: rx, y: 0, z: rz, ry: rry, s: 1 });
      ghiTrangTri("ACC", rx, rz);
    }
  }

  // 5. Bao phu du moi o 20x20 con thieu bang cum hoa hoac da
  for (let x0 = 130; x0 + 20 <= 270; x0 += 20) {
    for (let z0 = -50; z0 + 20 <= 50; z0 += 20) {
      const cx = x0 + 10;
      const cz = z0 + 10;
      if (TRAM.some((t) => Math.hypot(cx - t[0], cz - t[1]) < 6)) continue;
      for (let t = 0; t < 18; t++) {
        const px = x0 + 3 + rnd() * 14;
        const pz = z0 + 3 + rnd() * 14;
        if (hopLe(px, pz, 2.1, 6.2, 0.6)) {
          cumHoa.push({ x: px, y: 0, z: pz, ry: rnd() * Math.PI * 2, s: 0.9 });
          ghiTrangTri("ACC", px, pz);
          break;
        }
      }
    }
  }

  // --- Tao mesh bang lapVat ---
  const hinhMang = new T.CylinderGeometry(2.8, 3.3, 0.05, 6);
  nhom.add(lapVat(T, hinhMang, vatLieu(T, 0x6db94e, { nham: 0.92 }), mangCoDam));
  nhom.add(lapVat(T, hinhMang, vatLieu(T, 0x85ca5a, { nham: 0.92 }), mangCoNhat));

  const hinhGo = gopHinh(T, [
    { hinh: new T.CylinderGeometry(2.3, 3.6, 0.45, 6), y: 0.22, mau: 0x7bc254 },
    { hinh: new T.CylinderGeometry(1.1, 2.2, 0.4, 6), y: 0.6, mau: 0x6db94e },
  ]);
  nhom.add(lapVat(T, hinhGo, vatLieu(T, null, { nham: 0.92 }), goCao));

  const taoHinhCayTron = (mauChinh, mauPhu) => gopHinh(T, [
    { hinh: new T.CylinderGeometry(0.2, 0.34, 2.2, 4), y: 1.1, mau: 0xb7794b },
    { hinh: new T.IcosahedronGeometry(1.52, 0), y: 3.15, mau: mauChinh },
    { hinh: new T.IcosahedronGeometry(1.02, 0), x: 0.78, y: 2.65, z: 0.35, mau: mauPhu },
  ]);
  const meshTronSang = lapVat(T, taoHinhCayTron(0x7cc35a, 0x9ed36a), vatLieu(T, null, { nham: 0.85 }), cayTronSang);
  const meshTronDam = lapVat(T, taoHinhCayTron(0x52a346, 0x6ec052), vatLieu(T, null, { nham: 0.85 }), cayTronDam);
  meshTronSang.castShadow = true;
  meshTronDam.castShadow = true;
  nhom.add(meshTronSang, meshTronDam);

  const hinhCayNon = gopHinh(T, [
    { hinh: new T.CylinderGeometry(0.18, 0.3, 1.8, 4), y: 0.9, mau: 0x92400e },
    { hinh: new T.ConeGeometry(1.38, 2.05, 5), y: 2.45, mau: 0x059669 },
    { hinh: new T.ConeGeometry(0.95, 1.85, 5), y: 3.72, mau: 0x10b981 },
  ]);
  const meshCayNon = lapVat(T, hinhCayNon, vatLieu(T, null, { nham: 0.84 }), cayNon);
  meshCayNon.castShadow = true;
  nhom.add(meshCayNon);

  const hinhBui = gopHinh(T, [
    { hinh: new T.IcosahedronGeometry(0.62, 0), y: 0.42, mau: 0x52a346 },
    { hinh: new T.IcosahedronGeometry(0.45, 0), x: 0.42, y: 0.32, z: 0.22, mau: 0x7cc35a },
  ]);
  nhom.add(lapVat(T, hinhBui, vatLieu(T, null, { nham: 0.88 }), buiCay));

  const hinhCumCo = new T.ConeGeometry(0.12, 0.38, 3);
  hinhCumCo.translate(0, 0.19, 0);
  nhom.add(lapVat(T, hinhCumCo, vatLieu(T, 0x68b449, { nham: 0.9 }), cumCo));

  const hinhHoa = gopHinh(T, [
    { hinh: new T.OctahedronGeometry(0.16, 0), x: -0.24, y: 0.14, mau: 0xf59e0b },
    { hinh: new T.OctahedronGeometry(0.16, 0), x: 0.22, y: 0.14, z: 0.16, mau: 0xfb7185 },
    { hinh: new T.OctahedronGeometry(0.14, 0), x: 0.02, y: 0.16, z: -0.22, mau: 0xfef3c7 },
  ]);
  nhom.add(lapVat(T, hinhHoa, vatLieu(T, null, { nham: 0.78 }), cumHoa));

  const hinhDa = new T.OctahedronGeometry(0.62, 0);
  hinhDa.scale(1.15, 0.65, 0.95);
  nhom.add(lapVat(T, hinhDa, vatLieu(T, 0xb8b2a7, { nham: 0.9 }), daRai));

  const hinhRao = gopHinh(T, [
    { hinh: new T.BoxGeometry(0.16, 0.85, 0.16), x: -1.1, y: 0.42, mau: 0x92400e },
    { hinh: new T.BoxGeometry(0.16, 0.85, 0.16), x: 1.1, y: 0.42, mau: 0x92400e },
    { hinh: new T.BoxGeometry(2.5, 0.12, 0.1), y: 0.68, mau: 0xb7794b },
    { hinh: new T.BoxGeometry(2.5, 0.12, 0.1), y: 0.36, mau: 0xb7794b },
  ]);
  nhom.add(lapVat(T, hinhRao, vatLieu(T, null, { nham: 0.85 }), hangRao));
}
