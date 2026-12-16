import { THAP_PHEP, VONG_PHEP } from "./cho.js";
import { vatLieu, vatLieuPhatSang } from "../chung/vat-lieu.js";
import { gopHinh } from "../chung/hinh.js";
import { dangKy } from "../chung/hoat-canh.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";

const MAU_DA = 0xb8b2a7;
const MAU_DA_DAM = 0x8f897f;
const MAU_TUONG = 0xd6d0c4;
const MAU_GO = 0xb7794b;
const MAU_GO_DAM = 0x7c4a26;
const MAU_MAI_TIM = 0x4c1d95;
const MAU_MAI_DAM = 0x3b0764;
const MAU_VANG = 0xf59e0b;
const MAU_SAO = 0xfbbf24;
const MAU_KHUNG_CUA = 0x1e293b;
const MAU_XANH_LO = 0x22d3ee;
const MAU_TIM_VONG = 0xa855f7;
const MAU_DA_VONG = 0x7c7484;

function taoSaoVang(T, ds, x, y, z) {
  ds.push({ hinh: new T.OctahedronGeometry(0.3, 0), x, y, z, mau: MAU_SAO });
  const huong = [
    [0, 0.36, 0, 0, 0, 0],
    [0, -0.36, 0, Math.PI, 0, 0],
    [0.36, 0, 0, 0, 0, -Math.PI / 2],
    [-0.36, 0, 0, 0, 0, Math.PI / 2],
    [0, 0, 0.36, Math.PI / 2, 0, 0],
    [0, 0, -0.36, -Math.PI / 2, 0, 0],
  ];
  for (let i = 0; i < huong.length; i++) {
    const [dx, dy, dz, rx, ry, rz] = huong[i];
    ds.push({
      hinh: new T.CylinderGeometry(0, 0.16, 0.5, 4),
      x: x + dx,
      y: y + dy,
      z: z + dz,
      rx,
      ry,
      rz,
      mau: MAU_SAO,
    });
  }
}

function themCuaSo(T, dsThuong, dsPhatSang, x, y, z, gocY, rong, cao) {
  const c = Math.cos(gocY);
  const s = Math.sin(gocY);
  const lech = (d) => [x + s * d, z + c * d];
  const [kx, kz] = lech(0.05);
  const [px, pz] = lech(0.11);
  dsThuong.push({
    hinh: new T.BoxGeometry(rong + 0.24, cao + 0.24, 0.18),
    x: kx,
    y,
    z: kz,
    ry: gocY,
    mau: MAU_KHUNG_CUA,
  });
  dsThuong.push({
    hinh: new T.BoxGeometry(rong + 0.36, 0.14, 0.24),
    x: kx,
    y: y - cao * 0.5 - 0.1,
    z: kz,
    ry: gocY,
    mau: MAU_MAI_TIM,
  });
  dsPhatSang.push({
    hinh: new T.BoxGeometry(rong, cao, 0.1),
    x: px,
    y,
    z: pz,
    ry: gocY,
    mau: MAU_XANH_LO,
  });
}

function dungKhoiThap(T, tx, tz, dsThuong, dsPhatSang) {
  // Chan da 8 canh (ban kinh <= 3.2) + 4 tru be nho + cua go
  dsThuong.push({
    hinh: new T.CylinderGeometry(3.0, 3.2, 0.5, 8),
    x: tx,
    y: 0.25,
    z: tz,
    mau: MAU_DA_DAM,
  });
  dsThuong.push({
    hinh: new T.CylinderGeometry(2.42, 2.95, 1.9, 8),
    x: tx,
    y: 1.45,
    z: tz,
    mau: MAU_DA,
  });
  for (let i = 0; i < 4; i++) {
    const goc = (i * Math.PI) / 2 + Math.PI / 4;
    dsThuong.push({
      hinh: new T.BoxGeometry(0.54, 1.8, 0.68),
      x: tx + Math.sin(goc) * 2.58,
      y: 1.2,
      z: tz + Math.cos(goc) * 2.58,
      ry: goc,
      rx: -0.14,
      mau: MAU_DA_DAM,
    });
  }
  // Cua go phia duong (+z), noi han ra ngoai de khong bi cat vao chan da
  dsThuong.push({
    hinh: new T.BoxGeometry(1.24, 1.86, 0.34),
    x: tx,
    y: 1.25,
    z: tz + 2.74,
    mau: MAU_GO,
  });
  dsThuong.push({
    hinh: new T.BoxGeometry(0.9, 1.6, 0.38),
    x: tx,
    y: 1.15,
    z: tz + 2.77,
    mau: MAU_GO_DAM,
  });
  dsThuong.push({
    hinh: new T.BoxGeometry(1.48, 0.24, 0.64),
    x: tx,
    y: 0.12,
    z: tz + 2.95,
    mau: MAU_DA_DAM,
  });

  // Than thap thuon hoi xoan/nghieng (y = 2.4 -> 14.8, tong than + chan = 14.8)
  const doanThan = [
    { rDuoi: 2.36, rTren: 2.08, h: 2.08, ox: 0.0, oz: 0.0, rx: 0.0, rz: 0.0, ry: 0.08, mau: MAU_TUONG },
    { rDuoi: 2.08, rTren: 1.82, h: 2.08, ox: 0.08, oz: -0.04, rx: -0.02, rz: -0.03, ry: 0.24, mau: MAU_DA },
    { rDuoi: 1.82, rTren: 1.58, h: 2.08, ox: 0.15, oz: -0.1, rx: -0.02, rz: -0.02, ry: 0.4, mau: MAU_TUONG },
    { rDuoi: 1.58, rTren: 1.44, h: 2.08, ox: 0.16, oz: -0.14, rx: 0.01, rz: 0.02, ry: 0.56, mau: MAU_DA },
    { rDuoi: 1.44, rTren: 1.56, h: 2.08, ox: 0.11, oz: -0.1, rx: 0.03, rz: 0.04, ry: 0.72, mau: MAU_TUONG },
    { rDuoi: 1.56, rTren: 1.82, h: 2.0, ox: 0.04, oz: -0.04, rx: 0.02, rz: 0.03, ry: 0.88, mau: MAU_DA },
  ];

  let yHienTai = 2.4;
  for (let i = 0; i < doanThan.length; i++) {
    const d = doanThan[i];
    const cy = yHienTai + d.h * 0.5;
    dsThuong.push({
      hinh: new T.CylinderGeometry(d.rTren, d.rDuoi, d.h, 8),
      x: tx + d.ox,
      y: cy,
      z: tz + d.oz,
      rx: d.rx,
      ry: d.ry,
      rz: d.rz,
      mau: d.mau,
    });
    // Vien dai khop dung goc nghieng de khong lech mep
    dsThuong.push({
      hinh: new T.CylinderGeometry(d.rTren + 0.11, d.rTren + 0.09, 0.2, 8),
      x: tx + d.ox,
      y: yHienTai + d.h - 0.04,
      z: tz + d.oz,
      rx: d.rx,
      ry: d.ry,
      rz: d.rz,
      mau: i === 3 ? MAU_GO : MAU_MAI_TIM,
    });
    yHienTai += d.h;
  }

  // Ban cong go nhom ra o tang giua-cao (y = 10.75)
  const yBanCong = 10.75;
  const xBC = tx + 0.14;
  const zBC = tz - 0.12;
  dsThuong.push({
    hinh: new T.CylinderGeometry(2.35, 1.95, 0.24, 8),
    x: xBC,
    y: yBanCong,
    z: zBC,
    mau: MAU_GO,
  });
  for (let i = 0; i < 8; i++) {
    const goc = (i * Math.PI) / 4;
    dsThuong.push({
      hinh: new T.BoxGeometry(0.14, 0.72, 0.14),
      x: xBC + Math.sin(goc) * 2.18,
      y: yBanCong + 0.45,
      z: zBC + Math.cos(goc) * 2.18,
      mau: MAU_GO_DAM,
    });
    dsThuong.push({
      hinh: new T.BoxGeometry(0.14, 0.85, 0.18),
      x: xBC + Math.sin(goc) * 1.72,
      y: yBanCong - 0.42,
      z: zBC + Math.cos(goc) * 1.72,
      ry: goc,
      rx: 0.55,
      mau: MAU_GO_DAM,
    });
    const gocKe = goc + Math.PI / 8;
    dsThuong.push({
      hinh: new T.BoxGeometry(1.74, 0.12, 0.14),
      x: xBC + Math.sin(gocKe) * 2.04,
      y: yBanCong + 0.8,
      z: zBC + Math.cos(gocKe) * 2.04,
      ry: gocKe,
      mau: MAU_GO,
    });
  }

  // Cua so phat sang xanh lo nam giua cac tang (khong de len dai vien)
  themCuaSo(T, dsThuong, dsPhatSang, tx + 1.56, 5.45, tz + 1.15, 0.92, 0.54, 1.05);
  themCuaSo(T, dsThuong, dsPhatSang, tx + 0.98, 7.6, tz + 1.38, 0.55, 0.5, 0.98);
  themCuaSo(T, dsThuong, dsPhatSang, tx + 1.5, 7.6, tz - 0.68, 2.0, 0.5, 0.98);
  themCuaSo(T, dsThuong, dsPhatSang, tx + 1.44, 13.6, tz + 0.9, 0.98, 0.48, 0.96);
  themCuaSo(T, dsThuong, dsPhatSang, tx + 1.42, 13.6, tz - 0.88, 2.15, 0.48, 0.96);
  themCuaSo(T, dsThuong, dsPhatSang, tx - 1.42, 13.6, tz + 0.8, -1.05, 0.48, 0.96);

  // Mai chop nhon tim dam cong mui (mu phu thuy) tu y = 14.8 len ~ 21.8 (>= 20)
  const yMai = yHienTai;
  dsThuong.push({
    hinh: new T.CylinderGeometry(1.95, 3.05, 0.48, 8),
    x: tx + 0.04,
    y: yMai + 0.24,
    z: tz - 0.04,
    mau: MAU_MAI_DAM,
  });
  dsThuong.push({
    hinh: new T.CylinderGeometry(1.88, 1.98, 0.34, 8),
    x: tx + 0.04,
    y: yMai + 0.62,
    z: tz - 0.04,
    mau: MAU_VANG,
  });

  // Huong cong mui: +x nhe, -z ro -> thay ro duong cong tu ca goc chup gan va xa
  const huongX = 0.35;
  const huongZ = -0.94;
  const trucNghieng = Math.atan2(huongX, huongZ);
  const dotMai = [
    { rDuoi: 1.88, rTren: 1.38, h: 1.5, lech: 0.06, nghieng: 0.05, mau: MAU_MAI_TIM },
    { rDuoi: 1.38, rTren: 0.94, h: 1.45, lech: 0.22, nghieng: 0.16, mau: MAU_MAI_DAM },
    { rDuoi: 0.94, rTren: 0.56, h: 1.36, lech: 0.54, nghieng: 0.32, mau: MAU_MAI_TIM },
    { rDuoi: 0.56, rTren: 0.26, h: 1.24, lech: 1.0, nghieng: 0.5, mau: MAU_MAI_DAM },
    { rDuoi: 0.26, rTren: 0.03, h: 1.1, lech: 1.58, nghieng: 0.7, mau: MAU_MAI_TIM },
  ];

  let yDot = yMai + 0.78;
  let xDinh = tx + 0.04;
  let zDinh = tz - 0.04;
  for (let i = 0; i < dotMai.length; i++) {
    const m = dotMai[i];
    const cosN = Math.cos(m.nghieng);
    const sinN = Math.sin(m.nghieng);
    const mx = tx + 0.04 + huongX * m.lech;
    const mz = tz - 0.04 + huongZ * m.lech;
    const my = yDot + (m.h * 0.5) * cosN;
    dsThuong.push({
      hinh: new T.CylinderGeometry(m.rTren, m.rDuoi, m.h, 8),
      x: mx,
      y: my,
      z: mz,
      rx: -m.nghieng * huongZ,
      ry: trucNghieng * 0.15,
      rz: -m.nghieng * huongX,
      mau: m.mau,
    });
    yDot += m.h * cosN * 0.92;
    xDinh = mx + huongX * (m.h * 0.48) * sinN;
    zDinh = mz + huongZ * (m.h * 0.48) * sinN;
  }

  taoSaoVang(T, dsThuong, xDinh, yDot + 0.24, zDinh);
}

function dungHinhVongPhep(T) {
  const ds = [];
  const themVongTron = (banKinh, soDoan, rong, cao) => {
    const dai = 2 * banKinh * Math.sin(Math.PI / soDoan) + 0.03;
    for (let i = 0; i < soDoan; i++) {
      const goc = (i * Math.PI * 2) / soDoan;
      ds.push({
        hinh: new T.BoxGeometry(dai, cao, rong),
        x: Math.sin(goc) * banKinh,
        y: 0,
        z: Math.cos(goc) * banKinh,
        ry: goc,
      });
    }
  };

  themVongTron(2.74, 28, 0.12, 0.04);
  themVongTron(2.14, 24, 0.09, 0.04);
  themVongTron(0.95, 16, 0.08, 0.04);

  // Ngoi sao 6 canh ben trong vong (2 tam giac deu dan xen)
  const rSao = 2.12;
  const canhSao = rSao * Math.sqrt(3);
  for (let t = 0; t < 2; t++) {
    const lech = t * (Math.PI / 3);
    for (let k = 0; k < 3; k++) {
      const goc = lech + (k * Math.PI * 2) / 3;
      ds.push({
        hinh: new T.BoxGeometry(canhSao, 0.045, 0.09),
        x: Math.sin(goc) * (rSao * 0.5),
        y: 0,
        z: Math.cos(goc) * (rSao * 0.5),
        ry: goc,
      });
    }
  }

  // 12 ky tu rune nho giua hai vong
  for (let i = 0; i < 12; i++) {
    const goc = (i * Math.PI * 2) / 12 + 0.13;
    const rx = Math.sin(goc) * 2.44;
    const rz = Math.cos(goc) * 2.44;
    ds.push({
      hinh: new T.BoxGeometry(i % 2 === 0 ? 0.1 : 0.24, 0.045, i % 2 === 0 ? 0.34 : 0.1),
      x: rx,
      y: 0,
      z: rz,
      ry: goc + (i % 3 === 0 ? 0.35 : 0),
    });
  }

  // Tam sao nho o giua
  ds.push({ hinh: new T.BoxGeometry(0.55, 0.045, 0.1), x: 0, y: 0, z: 0, ry: 0 });
  ds.push({ hinh: new T.BoxGeometry(0.55, 0.045, 0.1), x: 0, y: 0, z: 0, ry: Math.PI / 2 });

  return gopHinh(T, ds);
}

function dungDaQuanhVong(T, vx, vz) {
  const dsDa = [];
  // 4 da dung nho quanh vong (ban kinh <= 3.55, ne duong di z = 0 va duong cheo phia tay)
  const cauHinhDa = [
    { goc: 0.3, r: 3.22, cao: 1.15, nghieng: 0.12 },
    { goc: 1.55, r: 3.25, cao: 0.95, nghieng: -0.1 },
    { goc: 2.55, r: 3.2, cao: 1.28, nghieng: 0.14 },
    { goc: 5.65, r: 3.22, cao: 1.05, nghieng: -0.12 },
  ];
  for (let i = 0; i < cauHinhDa.length; i++) {
    const c = cauHinhDa[i];
    const sx = vx + Math.cos(c.goc) * c.r;
    const sz = vz + Math.sin(c.goc) * c.r;
    dsDa.push({
      hinh: new T.CylinderGeometry(0.28, 0.38, 0.22, 5),
      x: sx,
      y: 0.11,
      z: sz,
      ry: c.goc,
      mau: MAU_DA_DAM,
    });
    const rx = c.nghieng;
    const rz = -c.nghieng * 0.6;
    const lechX = Math.sin(rz) * (-c.cao * 0.52);
    const lechZ = Math.sin(rx) * (c.cao * 0.52);
    dsDa.push({
      hinh: new T.CylinderGeometry(0.14, 0.29, c.cao, 5),
      x: sx,
      y: 0.18 + c.cao * 0.5,
      z: sz,
      rx,
      ry: c.goc + 0.4,
      rz,
      mau: MAU_DA_VONG,
    });
    dsDa.push({
      hinh: new T.CylinderGeometry(0.03, 0.14, 0.24, 5),
      x: sx + lechX,
      y: 0.18 + c.cao + 0.08,
      z: sz + lechZ,
      rx,
      ry: c.goc + 0.4,
      rz,
      mau: MAU_MAI_TIM,
    });
  }
  const meshDa = new T.Mesh(gopHinh(T, dsDa), vatLieu(T, null, { nham: 0.9 }));
  meshDa.receiveShadow = true;
  return meshDa;
}

export function dungThapPhep(ivtx, nhom) {
  const T = ivtx.THREE;
  const [tx, tz] = THAP_PHEP;
  const [vx, vz] = VONG_PHEP;

  ghiTrangTri("IVT", tx, tz);
  ghiTrangTri("IVT", vx, vz);
  vatCan(ivtx, tx, tz, 3.4);

  // 1 & 2. Than thap (thuong + phat sang)
  const dsThuong = [];
  const dsPhatSang = [];
  dungKhoiThap(T, tx, tz, dsThuong, dsPhatSang);

  const meshThap = new T.Mesh(gopHinh(T, dsThuong), vatLieu(T, null, { nham: 0.82 }));
  meshThap.castShadow = true;
  meshThap.receiveShadow = true;
  nhom.add(meshThap);

  const meshCuaSang = new T.Mesh(gopHinh(T, dsPhatSang), vatLieuPhatSang(T, MAU_XANH_LO, 1.35));
  nhom.add(meshCuaSang);

  // 3. Vien pha le xanh lo phat sang lo lung quanh dinh thap
  const hinhPhaLe = gopHinh(T, [
    { hinh: new T.CylinderGeometry(0, 0.55, 1.2, 6), x: 0, y: 0.6, z: 0 },
    { hinh: new T.CylinderGeometry(0.55, 0, 1.2, 6), x: 0, y: -0.6, z: 0 },
  ]);
  const meshPhaLe = new T.Mesh(hinhPhaLe, vatLieuPhatSang(T, MAU_XANH_LO, 1.45));
  meshPhaLe.position.set(tx + 2.55, 19.6, tz + 0.8);
  nhom.add(meshPhaLe);

  dangKy("IVT", (_dt, t) => {
    const goc = t * 0.65 + 0.3;
    meshPhaLe.position.set(
      tx + Math.cos(goc) * 2.55,
      19.6 + Math.sin(t * 1.9) * 0.45,
      tz + Math.sin(goc) * 2.55
    );
    meshPhaLe.rotation.y = t * 1.2;
  });

  // 4. Vong phep phat sang tim (vat lieu rieng de khong anh huong dao khac)
  const vlVong = new T.MeshStandardMaterial({
    color: MAU_TIM_VONG,
    emissive: MAU_TIM_VONG,
    emissiveIntensity: 1.0,
    roughness: 0.35,
    metalness: 0.1,
  });
  const meshVong = new T.Mesh(dungHinhVongPhep(T), vlVong);
  meshVong.position.set(vx, 0.03, vz);
  nhom.add(meshVong);

  dangKy("IVT", (_dt, t) => {
    meshVong.rotation.y = t * 0.25;
    vlVong.emissiveIntensity = 0.85 + Math.sin(t * 2.4) * 0.55;
  }, { nang: true });

  // 5. Da dung nho quanh vong
  nhom.add(dungDaQuanhVong(T, vx, vz));
}
