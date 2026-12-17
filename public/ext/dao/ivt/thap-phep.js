import { THAP_PHEP, VONG_PHEP } from "./cho.js";
import { vatLieu, vatLieuPhatSang } from "../chung/vat-lieu.js";
import { gopHinh } from "../chung/hinh.js";
import { dangKy } from "../chung/hoat-canh.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";
import { taoHat } from "../chung/hat.js";

const MAU_DA = 0xb8b2a7;
const MAU_DA_DAM = 0x8f897f;
const MAU_TUONG = 0xd6d0c4;
const MAU_GO = 0xb7794b;
const MAU_GO_DAM = 0x7c4a26;
const MAU_MAI_TIM = 0x0a3d6b;
const MAU_MAI_DAM = 0x072c4f;
const MAU_VANG = 0xf59e0b;
const MAU_SAO = 0xfbbf24;
const MAU_KHUNG_CUA = 0x1e293b;
const MAU_XANH_LO = 0x22d3ee;
const MAU_TIM_VONG = 0x1f7fd1;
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
  const rVomKhung = rong * 0.5 + 0.12;
  const rVomKinh = rong * 0.5;
  const caoThang = cao * 0.72;
  const yVom = y + caoThang * 0.5;

  dsThuong.push({
    hinh: new T.BoxGeometry(rong + 0.24, caoThang + 0.14, 0.18),
    x: kx,
    y,
    z: kz,
    ry: gocY,
    mau: MAU_KHUNG_CUA,
  });
  const vomKhung = new T.CylinderGeometry(rVomKhung, rVomKhung, 0.18, 10);
  vomKhung.rotateX(Math.PI * 0.5);
  dsThuong.push({
    hinh: vomKhung,
    x: kx,
    y: yVom,
    z: kz,
    ry: gocY,
    mau: MAU_KHUNG_CUA,
  });
  dsThuong.push({
    hinh: new T.BoxGeometry(rong + 0.36, 0.14, 0.24),
    x: kx,
    y: y - caoThang * 0.5 - 0.1,
    z: kz,
    ry: gocY,
    mau: MAU_MAI_TIM,
  });

  dsPhatSang.push({
    hinh: new T.BoxGeometry(rong, caoThang, 0.1),
    x: px,
    y,
    z: pz,
    ry: gocY,
    mau: MAU_XANH_LO,
  });
  const vomKinh = new T.CylinderGeometry(rVomKinh, rVomKinh, 0.1, 10);
  vomKinh.rotateX(Math.PI * 0.5);
  dsPhatSang.push({
    hinh: vomKinh,
    x: px,
    y: yVom,
    z: pz,
    ry: gocY,
    mau: MAU_XANH_LO,
  });
}

const DOAN_THAN = [
  { rDuoi: 2.36, rTren: 2.08, h: 2.08, ox: 0.0, oz: 0.0, rx: 0.0, rz: 0.0, ry: 0.08, mau: MAU_TUONG },
  { rDuoi: 2.08, rTren: 1.82, h: 2.08, ox: 0.08, oz: -0.04, rx: -0.02, rz: -0.03, ry: 0.24, mau: MAU_DA },
  { rDuoi: 1.82, rTren: 1.58, h: 2.08, ox: 0.15, oz: -0.1, rx: -0.02, rz: -0.02, ry: 0.4, mau: MAU_TUONG },
  { rDuoi: 1.58, rTren: 1.44, h: 2.08, ox: 0.16, oz: -0.14, rx: 0.01, rz: 0.02, ry: 0.56, mau: MAU_DA },
  { rDuoi: 1.44, rTren: 1.56, h: 2.08, ox: 0.11, oz: -0.1, rx: 0.03, rz: 0.04, ry: 0.72, mau: MAU_TUONG },
  { rDuoi: 1.56, rTren: 1.82, h: 2.0, ox: 0.04, oz: -0.04, rx: 0.02, rz: 0.03, ry: 0.88, mau: MAU_DA },
];

function thongTinThanTaiY(y) {
  if (y < 0.5) return { r: 3.22, ox: 0, oz: 0 };
  if (y < 2.4) {
    const u = (y - 0.5) / 1.9;
    const rCoSo = 2.95 + (2.42 - 2.95) * u;
    return { r: y < 2.18 ? Math.max(rCoSo, 2.96) : rCoSo, ox: 0, oz: 0 };
  }
  let yDoan = 2.4;
  for (let i = 0; i < DOAN_THAN.length; i++) {
    const d = DOAN_THAN[i];
    if (y <= yDoan + d.h || i === DOAN_THAN.length - 1) {
      const u = Math.max(0, Math.min(1, (y - yDoan) / d.h));
      return { r: d.rDuoi + (d.rTren - d.rDuoi) * u + 0.12, ox: d.ox, oz: d.oz };
    }
    yDoan += d.h;
  }
  return { r: 1.82, ox: 0.04, oz: -0.04 };
}

function dungCauThangXoan(T, tx, tz, dsThuong) {
  const soBac = 32;
  const gocDau = 0.42;
  const gocQuay = Math.PI * 2.24;
  const yDau = 0.25;
  const yCuoi = 10.65;
  const rongBac = 0.74;
  const cotTayVin = [];

  const trucZ = new T.Vector3(0, 0, 1);
  const huong = new T.Vector3();
  const q = new T.Quaternion();

  for (let i = 0; i < soBac; i++) {
    const u = i / (soBac - 1);
    const y = yDau + (yCuoi - yDau) * u;
    const goc = gocDau + gocQuay * u;
    const { r, ox, oz } = thongTinThanTaiY(y);
    const rIn = r + 0.14;
    const rGiua = rIn + rongBac * 0.5;
    const rNgoai = rIn + rongBac;
    const sa = Math.sin(goc);
    const ca = Math.cos(goc);
    const bx = tx + ox + sa * rGiua;
    const bz = tz + oz + ca * rGiua;

    dsThuong.push({
      hinh: new T.BoxGeometry(0.62, 0.12, rongBac),
      x: bx,
      y,
      z: bz,
      ry: goc,
      mau: i % 2 === 0 ? MAU_GO : MAU_GO_DAM,
    });

    dsThuong.push({
      hinh: new T.BoxGeometry(0.16, 0.2, rongBac * 0.85),
      x: tx + ox + sa * (rIn + rongBac * 0.32),
      y: y - 0.14,
      z: tz + oz + ca * (rIn + rongBac * 0.32),
      ry: goc,
      mau: MAU_DA_DAM,
    });

    if (i % 2 === 0 || i === soBac - 1) {
      const px = tx + ox + sa * (rNgoai - 0.06);
      const pz = tz + oz + ca * (rNgoai - 0.06);
      dsThuong.push({
        hinh: new T.BoxGeometry(0.09, 0.76, 0.09),
        x: px,
        y: y + 0.42,
        z: pz,
        ry: goc,
        mau: MAU_GO_DAM,
      });
      cotTayVin.push([px, y + 0.78, pz]);
    }
  }

  for (let i = 0; i < cotTayVin.length - 1; i++) {
    const [x1, y1, z1] = cotTayVin[i];
    const [x2, y2, z2] = cotTayVin[i + 1];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dz = z2 - z1;
    const dai = Math.hypot(dx, dy, dz);
    huong.set(dx / dai, dy / dai, dz / dai);
    q.setFromUnitVectors(trucZ, huong);
    const thanh = new T.BoxGeometry(0.08, 0.08, dai + 0.06);
    thanh.applyQuaternion(q);
    thanh.translate((x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5);
    dsThuong.push({ hinh: thanh, mau: MAU_GO });
  }
}

function dungOngKinhThienVan(T, xBC, yBanCong, zBC, dsThuong, dsPhatSang) {
  const gocOV = -0.36;
  const rOV = 1.82;
  const ox = xBC + Math.sin(gocOV) * rOV;
  const oz = zBC + Math.cos(gocOV) * rOV;
  const ySan = yBanCong + 0.12;
  const yTruc = ySan + 0.78;

  for (let i = 0; i < 3; i++) {
    const a = gocOV + (i * Math.PI * 2) / 3;
    const chan = new T.CylinderGeometry(0.035, 0.045, 0.88, 6);
    chan.rotateX(0.28);
    chan.translate(0, -0.4, 0.11);
    chan.rotateY(a);
    chan.translate(ox, yTruc, oz);
    dsThuong.push({ hinh: chan, mau: MAU_GO_DAM });
  }

  dsThuong.push({
    hinh: new T.CylinderGeometry(0.11, 0.13, 0.16, 8),
    x: ox,
    y: yTruc + 0.02,
    z: oz,
    mau: MAU_VANG,
  });

  const thanOng = new T.CylinderGeometry(0.15, 0.09, 1.18, 8);
  thanOng.rotateX(Math.PI * 0.5 - 0.58);
  thanOng.translate(0, 0.16, 0.24);
  thanOng.rotateY(gocOV);
  thanOng.translate(ox, yTruc + 0.08, oz);
  dsThuong.push({ hinh: thanOng, mau: 0x0f766e });

  const vienDau = new T.CylinderGeometry(0.17, 0.17, 0.12, 8);
  vienDau.rotateX(Math.PI * 0.5 - 0.58);
  vienDau.translate(0, 0.44, 0.68);
  vienDau.rotateY(gocOV);
  vienDau.translate(ox, yTruc + 0.08, oz);
  dsThuong.push({ hinh: vienDau, mau: MAU_VANG });

  const kinhOV = new T.CylinderGeometry(0.12, 0.12, 0.06, 8);
  kinhOV.rotateX(Math.PI * 0.5 - 0.58);
  kinhOV.translate(0, 0.47, 0.73);
  kinhOV.rotateY(gocOV);
  kinhOV.translate(ox, yTruc + 0.08, oz);
  dsPhatSang.push({ hinh: kinhOV, mau: MAU_XANH_LO });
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
  let yHienTai = 2.4;
  for (let i = 0; i < DOAN_THAN.length; i++) {
    const d = DOAN_THAN[i];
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
    if (i !== 1) {
      dsThuong.push({
        hinh: new T.BoxGeometry(1.74, 0.12, 0.14),
        x: xBC + Math.sin(gocKe) * 2.04,
        y: yBanCong + 0.8,
        z: zBC + Math.cos(gocKe) * 2.04,
        ry: gocKe,
        mau: MAU_GO,
      });
    }
  }

  dungCauThangXoan(T, tx, tz, dsThuong);
  dungOngKinhThienVan(T, xBC, yBanCong, zBC, dsThuong, dsPhatSang);

  // Cua so vom phat sang xanh lo nhieu hon, dat dung ban kinh than va tranh cau thang
  const danhSachCuaSo = [
    [3.55, 0.68, 0.46, 0.92],
    [3.55, -1.12, 0.46, 0.92],
    [5.45, 0.86, 0.52, 1.02],
    [5.45, -0.78, 0.5, 0.98],
    [7.6, 0.58, 0.48, 0.96],
    [7.6, 2.05, 0.48, 0.96],
    [9.6, 2.0, 0.44, 0.9],
    [9.6, -1.45, 0.44, 0.9],
    [12.0, 0.42, 0.46, 0.92],
    [12.0, -1.25, 0.46, 0.92],
    [13.65, 0.96, 0.48, 0.96],
    [13.65, 2.15, 0.48, 0.96],
    [13.65, -1.05, 0.48, 0.96],
  ];
  for (let i = 0; i < danhSachCuaSo.length; i++) {
    const [yC, gC, rC, hC] = danhSachCuaSo[i];
    const tt = thongTinThanTaiY(yC);
    const rDat = (tt.r - 0.12) * 0.92;
    themCuaSo(
      T,
      dsThuong,
      dsPhatSang,
      tx + tt.ox + Math.sin(gC) * rDat,
      yC,
      tz + tt.oz + Math.cos(gC) * rDat,
      gC,
      rC,
      hC
    );
  }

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

  // Can co tren mui chop
  dsThuong.push({
    hinh: new T.CylinderGeometry(0.035, 0.045, 1.7, 6),
    x: xDinh,
    y: yDot + 1.15,
    z: zDinh,
    mau: MAU_VANG,
  });
  dsThuong.push({
    hinh: new T.OctahedronGeometry(0.11, 0),
    x: xDinh,
    y: yDot + 2.04,
    z: zDinh,
    mau: MAU_SAO,
  });

  return { xDinh, yDinh: yDot, zDinh };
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
  const dsRune = [];
  // 5 da dung nho quanh vong (ban kinh <= 3.65 <= 4.0, ne duong di z = 0 va duong cheo phia tay)
  const cauHinhDa = [
    { goc: 0.3, r: 3.22, cao: 1.25, nghieng: 0.12 },
    { goc: 1.55, r: 3.25, cao: 1.05, nghieng: -0.1 },
    { goc: 2.55, r: 3.2, cao: 1.38, nghieng: 0.14 },
    { goc: 3.72, r: 3.22, cao: 1.15, nghieng: 0.1 },
    { goc: 5.65, r: 3.22, cao: 1.18, nghieng: -0.12 },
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

    // Rune sang khac tren ca mat trong va mat ngoai da dung
    const huongTrong = Math.atan2(-Math.cos(c.goc), -Math.sin(c.goc));
    for (const [tyLeY, rMat, rongR, caoR] of [
      [0.44, 0.24, 0.18, 0.07],
      [0.64, 0.2, 0.07, 0.22],
      [0.82, 0.17, 0.14, 0.07],
    ]) {
      const hRel = c.cao * tyLeY;
      const lx = Math.sin(rz) * (-hRel);
      const lz = Math.sin(rx) * hRel;
      for (const chieu of [1, -1]) {
        dsRune.push({
          hinh: new T.BoxGeometry(rongR, caoR, 0.06),
          x: sx + lx - chieu * Math.cos(c.goc) * rMat,
          y: 0.18 + hRel,
          z: sz + lz - chieu * Math.sin(c.goc) * rMat,
          ry: huongTrong,
        });
      }
    }
    dsRune.push({
      hinh: new T.OctahedronGeometry(0.11, 0),
      x: sx + lechX * 1.9,
      y: 0.18 + c.cao + 0.28,
      z: sz + lechZ * 1.9,
    });
  }
  const meshDa = new T.Mesh(gopHinh(T, dsDa), vatLieu(T, null, { nham: 0.9 }));
  meshDa.receiveShadow = true;

  const vlRuneDa = new T.MeshStandardMaterial({
    color: MAU_XANH_LO,
    emissive: MAU_XANH_LO,
    emissiveIntensity: 1.55,
    roughness: 0.3,
    metalness: 0.1,
  });
  const meshRuneDa = new T.Mesh(gopHinh(T, dsRune), vlRuneDa);
  return { meshDa, meshRuneDa, vlRuneDa };
}

function dungHinhVongRune(T, banKinh, soRune) {
  const ds = [];
  const soDoan = 24;
  const dai = 2 * banKinh * Math.sin(Math.PI / soDoan) + 0.02;
  for (let i = 0; i < soDoan; i++) {
    const goc = (i * Math.PI * 2) / soDoan;
    ds.push({
      hinh: new T.BoxGeometry(dai, 0.07, 0.1),
      x: Math.sin(goc) * banKinh,
      y: 0,
      z: Math.cos(goc) * banKinh,
      ry: goc,
    });
    if (i % 2 === 0) {
      const rTrong = banKinh - 0.18;
      ds.push({
        hinh: new T.BoxGeometry(dai * 0.72, 0.05, 0.06),
        x: Math.sin(goc) * rTrong,
        y: 0,
        z: Math.cos(goc) * rTrong,
        ry: goc,
      });
    }
  }
  for (let i = 0; i < soRune; i++) {
    const goc = (i * Math.PI * 2) / soRune + 0.1;
    const rG = banKinh - 0.09;
    ds.push({
      hinh: new T.BoxGeometry(i % 2 === 0 ? 0.09 : 0.2, 0.18, 0.11),
      x: Math.sin(goc) * rG,
      y: 0.08,
      z: Math.cos(goc) * rG,
      ry: goc,
    });
  }
  return gopHinh(T, ds);
}

function taoHinhSach(T) {
  return gopHinh(T, [
    { hinh: new T.BoxGeometry(0.32, 0.04, 0.44), x: -0.17, y: 0.04, z: 0, rz: 0.32, mau: 0x005ea3 },
    { hinh: new T.BoxGeometry(0.32, 0.04, 0.44), x: 0.17, y: 0.04, z: 0, rz: -0.32, mau: 0x005ea3 },
    { hinh: new T.BoxGeometry(0.08, 0.05, 0.44), x: 0, y: 0, z: 0, mau: MAU_VANG },
    { hinh: new T.BoxGeometry(0.27, 0.05, 0.4), x: -0.16, y: 0.08, z: 0, rz: 0.28, mau: 0xfef3c7 },
    { hinh: new T.BoxGeometry(0.27, 0.05, 0.4), x: 0.16, y: 0.08, z: 0, rz: -0.28, mau: 0xfef3c7 },
    { hinh: new T.BoxGeometry(0.05, 0.02, 0.24), x: 0.06, y: 0.11, z: 0.2, rx: 0.25, mau: 0xf3781d },
  ]);
}

function taoHinhCo(T) {
  return gopHinh(T, [
    { hinh: new T.BoxGeometry(0.85, 0.46, 0.04), x: 0.42, y: 0, z: 0, mau: 0xf3781d },
    { hinh: new T.BoxGeometry(0.65, 0.14, 0.05), x: 0.32, y: 0.17, z: 0, mau: MAU_VANG },
    { hinh: new T.ConeGeometry(0.11, 0.55, 4), x: 1.08, y: 0.14, z: 0, rz: -Math.PI * 0.5, mau: 0xf3781d },
    { hinh: new T.ConeGeometry(0.11, 0.55, 4), x: 1.08, y: -0.14, z: 0, rz: -Math.PI * 0.5, mau: 0xf3781d },
  ]);
}

function taoTextureCotSang(T) {
  const cv = document.createElement("canvas");
  cv.width = 64;
  cv.height = 256;
  const ctx = cv.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, "rgba(0, 94, 163, 0)");
  grad.addColorStop(0.22, "rgba(31, 127, 209, 0.06)");
  grad.addColorStop(0.62, "rgba(31, 127, 209, 0.34)");
  grad.addColorStop(0.92, "rgba(56, 163, 232, 0.72)");
  grad.addColorStop(1.0, "rgba(56, 163, 232, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 256);
  return new T.CanvasTexture(cv);
}

export function dungThapPhep(ivtx, nhom) {
  const T = ivtx.THREE;
  const [tx, tz] = THAP_PHEP;
  const [vx, vz] = VONG_PHEP;

  ghiTrangTri("IVT", tx, tz);
  ghiTrangTri("IVT", vx, vz);
  vatCan(ivtx, tx, tz, 3.4);
  vatCan(ivtx, tx + Math.sin(0.45) * 3.55, tz + Math.cos(0.45) * 3.55, 0.55);

  // 1 & 2. Than thap + cau thang xoan + cua so vom + ong kinh thien van (thuong + phat sang)
  const dsThuong = [];
  const dsPhatSang = [];
  const dinh = dungKhoiThap(T, tx, tz, dsThuong, dsPhatSang);

  const meshThap = new T.Mesh(gopHinh(T, dsThuong), vatLieu(T, null, { nham: 0.82 }));
  meshThap.castShadow = true;
  meshThap.receiveShadow = true;
  nhom.add(meshThap);

  const meshCuaSang = new T.Mesh(gopHinh(T, dsPhatSang), vatLieuPhatSang(T, MAU_XANH_LO, 1.35));
  nhom.add(meshCuaSang);

  // Co duoi nheo tren mui chop
  const meshCo = new T.Mesh(taoHinhCo(T), vatLieu(T, null, { nham: 0.6 }));
  meshCo.position.set(dinh.xDinh, dinh.yDinh + 1.68, dinh.zDinh);
  nhom.add(meshCo);

  // 3. Vien pha le xanh lo phat sang lo lung quanh dinh thap
  const hinhPhaLe = gopHinh(T, [
    { hinh: new T.CylinderGeometry(0, 0.55, 1.2, 6), x: 0, y: 0.6, z: 0 },
    { hinh: new T.CylinderGeometry(0.55, 0, 1.2, 6), x: 0, y: -0.6, z: 0 },
  ]);
  const meshPhaLe = new T.Mesh(hinhPhaLe, vatLieuPhatSang(T, MAU_XANH_LO, 1.45));
  meshPhaLe.position.set(tx + 2.55, 19.6, tz + 0.8);
  nhom.add(meshPhaLe);

  // 4. Ba vong rune phat sang xoay nguoc chieu quanh than thap
  const cauHinhVong = [
    { y: 5.2, r: 3.38, soRune: 12, rx: 0.14, rz: -0.09, tocDo: 0.45, mau: MAU_XANH_LO },
    { y: 9.0, r: 2.98, soRune: 10, rx: -0.24, rz: 0.18, tocDo: -0.58, mau: 0x38a3e8 },
    { y: 16.3, r: 2.75, soRune: 10, rx: 0.14, rz: 0.16, tocDo: 0.72, mau: 0x38bdf8 },
  ];
  const vongRune = [];
  for (let i = 0; i < cauHinhVong.length; i++) {
    const cfg = cauHinhVong[i];
    const khung = new T.Group();
    khung.position.set(tx + 0.1, cfg.y, tz - 0.08);
    khung.rotation.set(cfg.rx, 0, cfg.rz);
    const vl = new T.MeshStandardMaterial({
      color: cfg.mau,
      emissive: cfg.mau,
      emissiveIntensity: 1.5,
      roughness: 0.3,
      metalness: 0.1,
    });
    const mesh = new T.Mesh(dungHinhVongRune(T, cfg.r, cfg.soRune), vl);
    khung.add(mesh);
    nhom.add(khung);
    vongRune.push({ mesh, tocDo: cfg.tocDo });
  }

  // 5. 8 cuon sach bay quanh dinh (InstancedMesh, quy dao nhap nho)
  const soSach = 8;
  const meshSach = new T.InstancedMesh(taoHinhSach(T), vatLieu(T, null, { nham: 0.65 }), soSach);
  meshSach.frustumCulled = true;
  nhom.add(meshSach);
  const dummySach = new T.Object3D();
  const capNhatSach = (t) => {
    for (let k = 0; k < soSach; k++) {
      const a = (k * Math.PI * 2) / soSach + t * (0.42 + (k % 2) * 0.08);
      const rBay = 2.75 + (k % 3) * 0.42;
      const yBay = 17.6 + (k % 3) * 0.95 + Math.sin(t * 1.9 + k * 1.2) * 0.42;
      dummySach.position.set(tx + Math.cos(a) * rBay, yBay, tz - 0.3 + Math.sin(a) * rBay);
      dummySach.rotation.set(
        Math.sin(t * 1.5 + k) * 0.22,
        -a + Math.PI * 0.5,
        Math.cos(t * 1.4 + k) * 0.18
      );
      dummySach.scale.setScalar(1.15);
      dummySach.updateMatrix();
      meshSach.setMatrixAt(k, dummySach.matrix);
    }
    meshSach.instanceMatrix.needsUpdate = true;
  };
  capNhatSach(0);
  meshSach.computeBoundingSphere();
  if (meshSach.boundingSphere) meshSach.boundingSphere.radius += 2;

  // 6. Cot sang manh tim trong suot tu dinh chieu len troi (cao 30, mo dan)
  const vlCotSang = new T.MeshBasicMaterial({
    map: taoTextureCotSang(T),
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const meshCotSang = new T.Mesh(new T.CylinderGeometry(0.55, 0.16, 30, 12, 1, true), vlCotSang);
  meshCotSang.position.set(dinh.xDinh, dinh.yDinh + 17.05, dinh.zDinh);
  nhom.add(meshCotSang);

  dangKy("IVT", (_dt, t) => {
    const goc = t * 0.65 + 0.3;
    meshPhaLe.position.set(
      tx + Math.cos(goc) * 2.55,
      19.6 + Math.sin(t * 1.9) * 0.45,
      tz + Math.sin(goc) * 2.55
    );
    meshPhaLe.rotation.y = t * 1.2;
    meshCo.rotation.y = 0.5 + Math.sin(t * 2.8) * 0.22;
    for (let i = 0; i < vongRune.length; i++) {
      vongRune[i].mesh.rotation.y = t * vongRune[i].tocDo;
    }
    capNhatSach(t);
    vlCotSang.opacity = 0.62 + Math.sin(t * 2.1) * 0.12;
  });

  // 7. Vong phep phat sang tim (vat lieu rieng de khong anh huong dao khac)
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

  // 8. Da dung quanh vong co rune sang + hat sang bay len (nang)
  const { meshDa, meshRuneDa, vlRuneDa } = dungDaQuanhVong(T, vx, vz);
  nhom.add(meshDa);
  nhom.add(meshRuneDa);

  const hatVong = taoHat(ivtx, {
    so: 26,
    mau: 0x38a3e8,
    kichCo: 0.24,
    vung: { x: vx, z: vz, r: 2.65, yMin: 0.15, yMax: 4.8 },
    kieu: "bay-len",
  });
  nhom.add(hatVong.group);

  dangKy("IVT", (dt, t) => {
    meshVong.rotation.y = t * 0.25;
    vlVong.emissiveIntensity = 0.85 + Math.sin(t * 2.4) * 0.55;
    vlRuneDa.emissiveIntensity = 1.0 + Math.sin(t * 2.4 + 1.2) * 0.5;
    hatVong.capNhat(dt);
  }, { nang: true });
}
