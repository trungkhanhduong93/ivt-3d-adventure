import { vatLieu, vatLieuPhatSang } from "../chung/vat-lieu.js";
import { gopHinh } from "../chung/hinh.js";
import { dangKy } from "../chung/hoat-canh.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";
import { NHA_PHEP, DUONG_IVT } from "./cho.js";

const MAU_THAN = [0xfef3c7, 0xfde68a, 0xfef9eb, 0xf5ebd6];
const MAU_MAI = [0xb91c1c, 0x1f7fd1, 0x059669, 0xb91c1c, 0x1f7fd1, 0xb91c1c, 0x059669, 0x1f7fd1];

const CAU_HINH_NHA = [
  { cao: 3.7, r: 2.28, kieuMai: "tron", soCuaSo: 3, benOngKhoi: 1, nghieng: 0.9, lechGoc: 0.08, kieuPhu: "namCon", kieuLeo: "banCong", mauHoa: 0xf7934a },
  { cao: 4.1, r: 2.42, kieuMai: "chop", soCuaSo: 3, benOngKhoi: -1, nghieng: 1.1, lechGoc: -0.1, kieuPhu: "gac", kieuLeo: "thang", mauHoa: 0x38a3e8 },
  { cao: 3.4, r: 2.08, kieuMai: "tron", soCuaSo: 2, benOngKhoi: 1, nghieng: 0.75, lechGoc: 0.12, kieuPhu: "namCon", kieuLeo: "thang", mauHoa: 0xfacc15 },
  { cao: 3.9, r: 2.24, kieuMai: "chop", soCuaSo: 3, benOngKhoi: -1, nghieng: 0.95, lechGoc: -0.07, kieuPhu: "gac", kieuLeo: "banCong", mauHoa: 0x38bdf8 },
  { cao: 3.6, r: 2.15, kieuMai: "tron", soCuaSo: 3, benOngKhoi: -1, nghieng: 1.0, lechGoc: 0.09, kieuPhu: "namCon", kieuLeo: "banCong", mauHoa: 0xfb7185 },
  { cao: 4.2, r: 2.48, kieuMai: "chop", soCuaSo: 3, benOngKhoi: 1, nghieng: 0.85, lechGoc: -0.11, kieuPhu: "gac", kieuLeo: "thang", mauHoa: 0x38a3e8 },
  { cao: 3.3, r: 2.02, kieuMai: "chop", soCuaSo: 2, benOngKhoi: -1, nghieng: 1.05, lechGoc: 0.1, kieuPhu: "gac", kieuLeo: "banCong", mauHoa: 0xfacc15 },
  { cao: 4.0, r: 2.36, kieuMai: "tron", soCuaSo: 3, benOngKhoi: 1, nghieng: 0.8, lechGoc: -0.08, kieuPhu: "namCon", kieuLeo: "thang", mauHoa: 0xf7934a },
];

const CHAM_TRON = [
  [0, 0.12, 0.36],
  [0.2, 0.76, 0.34],
  [1.25, 0.72, 0.31],
  [2.3, 0.8, 0.35],
  [3.35, 0.74, 0.32],
  [4.4, 0.78, 0.34],
  [5.45, 0.7, 0.3],
  [0.72, 1.18, 0.24],
  [2.82, 1.16, 0.25],
  [4.92, 1.2, 0.24],
];

const CHAM_CHOP = [
  [0.3, 0.88, 0.31],
  [1.35, 0.84, 0.29],
  [2.4, 0.9, 0.32],
  [3.45, 0.86, 0.3],
  [4.5, 0.88, 0.28],
  [5.55, 0.85, 0.31],
];

function gocVeDuong(x, z) {
  let kcMin = Infinity;
  let ganX = x;
  let ganZ = z + 1;

  for (const tuyen of DUONG_IVT) {
    for (let i = 0; i < tuyen.length - 1; i++) {
      const [ax, az] = tuyen[i];
      const [bx, bz] = tuyen[i + 1];
      const vx = bx - ax;
      const vz = bz - az;
      const len2 = vx * vx + vz * vz;
      const u = len2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / len2)) : 0;
      const px = ax + vx * u;
      const pz = az + vz * u;
      const dx = px - x;
      const dz = pz - z;
      const d2 = dx * dx + dz * dz;
      if (d2 < kcMin) {
        kcMin = d2;
        ganX = px;
        ganZ = pz;
      }
    }
  }
  return Math.atan2(ganX - x, ganZ - z);
}

function datCham(T, ds, x, z, goc, cx, cy, cz, rBanKinh, tyLeY, nghiengZ, dsCham, mau) {
  const len = new T.Vector3(0, 1, 0);
  const huong = new T.Vector3();
  const q = new T.Quaternion();

  for (const [theta, phi, rCham] of dsCham) {
    const sp = Math.sin(phi);
    const nx = sp * Math.cos(theta);
    const ny = Math.cos(phi);
    const nz = sp * Math.sin(theta);

    const lx = nx * rBanKinh;
    const ly = ny * rBanKinh * tyLeY;
    const lz = nz * rBanKinh;

    huong.set(nx / rBanKinh, ny / (rBanKinh * tyLeY), nz / rBanKinh).normalize();
    q.setFromUnitVectors(len, huong);

    const h = new T.CylinderGeometry(rCham * 0.88, rCham, 0.14, 7);
    h.applyQuaternion(q);
    h.translate(lx, ly, lz);
    if (nghiengZ) h.rotateZ(nghiengZ);
    h.translate(cx, cy, cz);
    ds.push({ hinh: h, x, y: 0, z, ry: goc, mau });
  }
}

function datVanhCuon(T, dat, dsThuong, rVanh, yLocal, nghiengZ, cy, mauVanh, banKinhOng = 0.18) {
  const soDoan = 16;
  const dai = 2 * rVanh * Math.sin(Math.PI / soDoan) * 1.12;
  for (let i = 0; i < soDoan; i++) {
    const a = (i * Math.PI * 2) / soDoan;
    const h = new T.CylinderGeometry(banKinhOng, banKinhOng, dai, 6);
    h.rotateZ(Math.PI * 0.5);
    h.rotateY(a);
    h.translate(Math.sin(a) * rVanh, yLocal, Math.cos(a) * rVanh);
    if (nghiengZ) h.rotateZ(nghiengZ);
    h.translate(0, cy, 0);
    dat(dsThuong, h, mauVanh);
  }
}

function dungMotNha(T, dsThuong, dsVuon, dsPhatSang, vatCanDanhSach, muc) {
  const { x, z, goc, kieuMai, cao, r, mauThan, mauMai, soCuaSo, benOngKhoi, nghieng, kieuPhu, kieuLeo, mauHoa } = muc;
  const dat = (ds, h, mau = null) => ds.push({ hinh: h, x, y: 0, z, ry: goc, mau });
  const c = Math.cos(goc);
  const s = Math.sin(goc);
  const raTheGioi = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  const yNoi = 0.28 + cao;

  // Be da 8 canh dat sat mat dat y = 0
  const beDa = new T.CylinderGeometry(r * 1.06, r * 1.13, 0.28, 8);
  beDa.translate(0, 0.14, 0);
  dat(dsThuong, beDa, 0x9ca3af);

  // Than nha hinh nam hoi thot o co
  const caoDuoi = cao * 0.56;
  const thanDuoi = new T.CylinderGeometry(r * 0.94, r * 1.03, caoDuoi, 8);
  thanDuoi.translate(0, 0.28 + caoDuoi * 0.5, 0);
  dat(dsThuong, thanDuoi, mauThan);

  const caoTren = cao * 0.44;
  const thanTren = new T.CylinderGeometry(r * 0.87, r * 0.94, caoTren, 8);
  thanTren.translate(0, 0.28 + caoDuoi + caoTren * 0.5, 0);
  dat(dsThuong, thanTren, mauThan);

  // Vien mang nam duoi mu
  const rMai = Math.min(3.42, r * 1.42);
  const mangNam = new T.CylinderGeometry(rMai * 0.96, r * 0.87, 0.36, 10);
  mangNam.translate(0, yNoi - 0.02, 0);
  dat(dsThuong, mangNam, 0xfef3c7);

  // Mai nam + vanh cuon mep + cham noi
  const mauCham = mauMai === 0xb91c1c ? 0xffffff : 0xfef9eb;
  if (kieuMai === "tron") {
    const tyLeY = 0.68 + nghieng * 0.06;
    const nghiengZ = benOngKhoi * 0.06 * nghieng;
    const mu = new T.SphereGeometry(rMai, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.54);
    mu.scale(1, tyLeY, 1);
    mu.rotateZ(nghiengZ);
    mu.translate(0, yNoi + 0.08, 0);
    dat(dsThuong, mu, mauMai);
    datVanhCuon(T, dat, dsThuong, rMai * 0.985, -0.11 * rMai * tyLeY, nghiengZ, yNoi + 0.08, mauMai, 0.19);
    datCham(T, dsThuong, x, z, goc, 0, yNoi + 0.08, 0, rMai * 1.01, tyLeY, nghiengZ, CHAM_TRON, mauCham);
  } else {
    const tyLeVanh = 0.44;
    const vanh = new T.SphereGeometry(rMai, 14, 5, 0, Math.PI * 2, 0, Math.PI * 0.44);
    vanh.scale(1, tyLeVanh, 1);
    vanh.translate(0, yNoi + 0.06, 0);
    dat(dsThuong, vanh, mauMai);
    datVanhCuon(T, dat, dsThuong, rMai * 0.985, 0.17 * rMai * tyLeVanh, 0, yNoi + 0.06, mauMai, 0.18);
    datCham(T, dsThuong, x, z, goc, 0, yNoi + 0.06, 0, rMai * 1.01, tyLeVanh, 0, CHAM_CHOP, mauCham);

    const nghiengChop = benOngKhoi * 0.18 * nghieng;
    const giua = new T.CylinderGeometry(rMai * 0.34, rMai * 0.78, 1.55, 10);
    giua.rotateZ(nghiengChop);
    giua.translate(-Math.sin(nghiengChop) * 0.5, yNoi + 0.96, 0);
    dat(dsThuong, giua, mauMai);

    const dinh = new T.ConeGeometry(rMai * 0.36, 1.45, 9);
    dinh.rotateZ(nghiengChop * 2.1);
    dinh.translate(-Math.sin(nghiengChop) * 1.25, yNoi + 2.08, 0);
    dat(dsThuong, dinh, mauMai);
  }

  // Nam con moc ben hong (nha 2 nam) hoac tang gac nho tren mai
  const phiaPhu = -benOngKhoi;
  if (kieuPhu === "namCon") {
    const rCon = r * 0.46;
    const caoCon = cao * 0.52;
    const gocCon = phiaPhu * 1.38;
    const kcCon = r * 0.92 + rCon * 0.58;
    const lxCon = Math.sin(gocCon) * kcCon;
    const lzCon = Math.cos(gocCon) * kcCon;
    const yNoiCon = 0.22 + caoCon;

    const beCon = new T.CylinderGeometry(rCon * 1.08, rCon * 1.15, 0.22, 8);
    beCon.translate(lxCon, 0.11, lzCon);
    dat(dsThuong, beCon, 0x9ca3af);

    const thanCon = new T.CylinderGeometry(rCon * 0.88, rCon * 1.02, caoCon, 8);
    thanCon.translate(lxCon, 0.22 + caoCon * 0.5, lzCon);
    dat(dsThuong, thanCon, mauThan);

    const rMaiCon = rCon * 1.46;
    const muCon = new T.SphereGeometry(rMaiCon, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.54);
    muCon.scale(1, 0.72, 1);
    muCon.translate(lxCon, yNoiCon + 0.04, lzCon);
    dat(dsThuong, muCon, mauMai);

    const vanhCon = new T.CylinderGeometry(rMaiCon * 0.98, rMaiCon * 1.02, 0.14, 10);
    vanhCon.translate(lxCon, yNoiCon - 0.03, lzCon);
    dat(dsThuong, vanhCon, mauMai);

    datCham(T, dsThuong, x, z, goc, lxCon, yNoiCon + 0.04, lzCon, rMaiCon * 1.02, 0.72, 0, CHAM_TRON.slice(0, 6), mauCham);

    // Cua so nho am tren nam con
    const aCuaCon = gocCon - phiaPhu * 0.35;
    const rSoCon = rCon * 0.94;
    const khCon = new T.CylinderGeometry(0.24, 0.24, 0.14, 8);
    khCon.rotateX(Math.PI * 0.5);
    khCon.rotateY(aCuaCon);
    khCon.translate(lxCon + Math.sin(aCuaCon) * rSoCon, 0.22 + caoCon * 0.56, lzCon + Math.cos(aCuaCon) * rSoCon);
    dat(dsThuong, khCon, 0x78350f);

    const kCon = new T.CylinderGeometry(0.18, 0.18, 0.16, 8);
    kCon.rotateX(Math.PI * 0.5);
    kCon.rotateY(aCuaCon);
    kCon.translate(lxCon + Math.sin(aCuaCon) * (rSoCon + 0.02), 0.22 + caoCon * 0.56, lzCon + Math.cos(aCuaCon) * (rSoCon + 0.02));
    dat(dsPhatSang, kCon);

    const [wxCon, wzCon] = raTheGioi(lxCon, lzCon);
    vatCanDanhSach.push([wxCon, wzCon, 0.58]);
  } else {
    const gocGac = phiaPhu * 0.42;
    const sg = Math.sin(gocGac);
    const cg = Math.cos(gocGac);
    const kcGac = rMai * 0.62;
    const gx = sg * kcGac;
    const gz = cg * kcGac;
    const gy = yNoi + 0.72;

    const hopGac = new T.BoxGeometry(0.95, 0.78, 0.96);
    hopGac.rotateY(gocGac);
    hopGac.translate(gx, gy, gz);
    dat(dsThuong, hopGac, mauThan);

    const maiGacTrai = new T.BoxGeometry(0.68, 0.12, 1.12);
    maiGacTrai.rotateZ(0.55);
    maiGacTrai.translate(-0.24, 0.52, 0.04);
    maiGacTrai.rotateY(gocGac);
    maiGacTrai.translate(gx, gy, gz);
    dat(dsThuong, maiGacTrai, 0x7c4a26);

    const maiGacPhai = new T.BoxGeometry(0.68, 0.12, 1.12);
    maiGacPhai.rotateZ(-0.55);
    maiGacPhai.translate(0.24, 0.52, 0.04);
    maiGacPhai.rotateY(gocGac);
    maiGacPhai.translate(gx, gy, gz);
    dat(dsThuong, maiGacPhai, 0x7c4a26);

    const khGac = new T.CylinderGeometry(0.25, 0.25, 0.14, 8);
    khGac.rotateX(Math.PI * 0.5);
    khGac.rotateY(gocGac);
    khGac.translate(gx + sg * 0.47, gy + 0.04, gz + cg * 0.47);
    dat(dsThuong, khGac, 0x78350f);

    const kGac = new T.CylinderGeometry(0.18, 0.18, 0.16, 8);
    kGac.rotateX(Math.PI * 0.5);
    kGac.rotateY(gocGac);
    kGac.translate(gx + sg * 0.49, gy + 0.04, gz + cg * 0.49);
    dat(dsPhatSang, kGac);
  }

  // Ban cong go hoac thang leo
  if (kieuLeo === "banCong") {
    const gocBC = kieuPhu === "namCon" ? benOngKhoi * 0.78 : phiaPhu * 0.88;
    const sb = Math.sin(gocBC);
    const cb = Math.cos(gocBC);
    const yBC = 0.28 + cao * 0.52;
    const rBC = r * 0.96;

    const sanBC = new T.BoxGeometry(1.18, 0.12, 0.72);
    sanBC.translate(0, 0, 0.28);
    sanBC.rotateY(gocBC);
    sanBC.translate(sb * rBC, yBC, cb * rBC);
    dat(dsThuong, sanBC, 0xb7794b);

    for (const dx of [-0.42, 0.42]) {
      const ke = new T.BoxGeometry(0.1, 0.55, 0.12);
      ke.rotateX(0.6);
      ke.translate(dx, -0.24, 0.22);
      ke.rotateY(gocBC);
      ke.translate(sb * rBC, yBC, cb * rBC);
      dat(dsThuong, ke, 0x7c4a26);

      const tru = new T.BoxGeometry(0.09, 0.54, 0.09);
      tru.translate(dx * 1.15, 0.3, 0.58);
      tru.rotateY(gocBC);
      tru.translate(sb * rBC, yBC, cb * rBC);
      dat(dsThuong, tru, 0x5c3317);
    }

    const tayVin = new T.BoxGeometry(1.16, 0.08, 0.1);
    tayVin.translate(0, 0.56, 0.58);
    tayVin.rotateY(gocBC);
    tayVin.translate(sb * rBC, yBC, cb * rBC);
    dat(dsThuong, tayVin, 0x7c4a26);
  } else {
    const gocTh = kieuPhu === "namCon" ? benOngKhoi * 0.72 : phiaPhu * 0.72;
    const yChan = 0.12;
    const yDinh = yNoi - 0.12;
    const caoTh = yDinh - yChan;
    const rChan = r + 0.55;
    const rDinh = r * 0.88;
    const lechR = rChan - rDinh;
    const daiTh = Math.hypot(caoTh, lechR);
    const nghiengTh = Math.atan2(lechR, caoTh);
    const rGiuaTh = (rChan + rDinh) * 0.5;
    const yGiuaTh = (yChan + yDinh) * 0.5;

    for (const dx of [-0.22, 0.22]) {
      const thanh = new T.BoxGeometry(0.08, daiTh, 0.08);
      thanh.rotateX(-nghiengTh);
      thanh.translate(dx, 0, 0);
      thanh.rotateY(gocTh);
      thanh.translate(Math.sin(gocTh) * rGiuaTh, yGiuaTh, Math.cos(gocTh) * rGiuaTh);
      dat(dsThuong, thanh, 0x7c4a26);
    }
    const soBac = 7;
    for (let b = 0; b < soBac; b++) {
      const u = (b + 0.6) / (soBac + 0.2);
      const rb = rChan + (rDinh - rChan) * u;
      const yb = yChan + caoTh * u;
      const bac = new T.BoxGeometry(0.46, 0.06, 0.08);
      bac.rotateY(gocTh);
      bac.translate(Math.sin(gocTh) * rb, yb, Math.cos(gocTh) * rb);
      dat(dsThuong, bac, 0xb7794b);
    }
  }

  // Cua go vom quay ve +Z
  const zCua = r * 0.96;
  const khungThang = new T.BoxGeometry(1.06, 1.18, 0.24);
  khungThang.translate(0, 0.28 + 0.59, zCua);
  dat(dsThuong, khungThang, 0x5c3317);

  const khungVom = new T.CylinderGeometry(0.53, 0.53, 0.24, 10);
  khungVom.rotateX(Math.PI * 0.5);
  khungVom.translate(0, 0.28 + 1.18, zCua);
  dat(dsThuong, khungVom, 0x5c3317);

  const canhThang = new T.BoxGeometry(0.84, 1.08, 0.26);
  canhThang.translate(0, 0.28 + 0.54, zCua + 0.02);
  dat(dsThuong, canhThang, 0xb7794b);

  const canhVom = new T.CylinderGeometry(0.42, 0.42, 0.26, 10);
  canhVom.rotateX(Math.PI * 0.5);
  canhVom.translate(0, 0.28 + 1.08, zCua + 0.02);
  dat(dsThuong, canhVom, 0xb7794b);

  const tayNam = new T.IcosahedronGeometry(0.08, 0);
  tayNam.translate(0.24, 0.28 + 0.7, zCua + 0.17);
  dat(dsThuong, tayNam, 0xf59e0b);

  // Mai hien che cua
  const yHien = 0.28 + 1.72;
  const zHien = zCua + 0.34;
  const maiHienTrai = new T.BoxGeometry(0.86, 0.09, 0.84);
  maiHienTrai.rotateZ(0.38);
  maiHienTrai.translate(-0.36, yHien + 0.14, zHien);
  dat(dsThuong, maiHienTrai, 0x7c4a26);

  const maiHienPhai = new T.BoxGeometry(0.86, 0.09, 0.84);
  maiHienPhai.rotateZ(-0.38);
  maiHienPhai.translate(0.36, yHien + 0.14, zHien);
  dat(dsThuong, maiHienPhai, 0x7c4a26);

  for (const dx of [-0.56, 0.56]) {
    const chongHien = new T.BoxGeometry(0.09, 0.42, 0.09);
    chongHien.rotateX(0.65);
    chongHien.translate(dx, yHien - 0.1, zCua + 0.24);
    dat(dsThuong, chongHien, 0x5c3317);
  }

  // Den long treo canh cua (phat sang)
  const lxDen = benOngKhoi * 0.78;
  const lzDen = zCua + 0.26;
  const yDen = 0.28 + 1.24;
  const tayDen = new T.BoxGeometry(0.32, 0.06, 0.06);
  tayDen.translate(lxDen - benOngKhoi * 0.14, yDen + 0.22, lzDen - 0.04);
  dat(dsThuong, tayDen, 0x334155);

  const chupDen = new T.ConeGeometry(0.16, 0.12, 6);
  chupDen.translate(lxDen, yDen + 0.14, lzDen);
  dat(dsThuong, chupDen, 0x1e293b);

  const dayDen = new T.CylinderGeometry(0.12, 0.08, 0.06, 6);
  dayDen.translate(lxDen, yDen - 0.13, lzDen);
  dat(dsThuong, dayDen, 0x1e293b);

  const loiDen = new T.BoxGeometry(0.18, 0.22, 0.18);
  loiDen.translate(lxDen, yDen, lzDen);
  dat(dsPhatSang, loiDen);

  // Bac da truoc cua
  const bacTren = new T.BoxGeometry(1.26, 0.24, 0.48);
  bacTren.translate(0, 0.12, r + 0.22);
  dat(dsThuong, bacTren, 0xb8b2a7);

  const bacDuoi = new T.BoxGeometry(1.38, 0.12, 0.46);
  bacDuoi.translate(0, 0.06, r + 0.64);
  dat(dsThuong, bacDuoi, 0xa8a29e);

  // Day leo tren than nha
  for (let v = 0; v < 3; v++) {
    const aStart = v === 0 ? 0.65 : v === 1 ? -0.72 : 2.35 * benOngKhoi;
    const huongXoan = v === 1 ? -1 : 1;
    const soDot = 7;
    for (let j = 0; j < soDot; j++) {
      const u = j / (soDot - 1);
      const yLa = 0.36 + u * (cao - 0.55);
      const aLa = aStart + huongXoan * u * 0.65;
      const rLa = r * (1.01 - u * 0.12);
      const px = Math.sin(aLa) * rLa;
      const pz = Math.cos(aLa) * rLa;

      const thanLeo = new T.BoxGeometry(0.06, 0.34, 0.06);
      thanLeo.rotateZ(huongXoan * -0.25);
      thanLeo.rotateY(aLa);
      thanLeo.translate(px, yLa, pz);
      dat(dsThuong, thanLeo, 0x15803d);

      const la = new T.OctahedronGeometry(0.14, 0);
      la.scale(1.1, 0.7, 0.55);
      la.rotateY(aLa + 0.4);
      la.translate(px * 1.02, yLa + 0.12, pz * 1.02);
      dat(dsThuong, la, j % 2 === 0 ? 0x22c55e : 0x4ade80);
    }
  }

  // 2-3 cua so tron khung go + anh sang am
  const gocCuaSo = soCuaSo === 2
    ? [1.28, -1.28]
    : [1.14, -1.14, 2.52 * benOngKhoi];
  const yCuaSo = 0.28 + cao * 0.54;
  const rCuaSo = r * 0.94;

  for (let i = 0; i < gocCuaSo.length; i++) {
    const a = gocCuaSo[i];
    const sa = Math.sin(a);
    const ca = Math.cos(a);

    const khungSo = new T.CylinderGeometry(0.4, 0.4, 0.18, 10);
    khungSo.rotateX(Math.PI * 0.5);
    khungSo.rotateY(a);
    khungSo.translate(sa * rCuaSo, yCuaSo, ca * rCuaSo);
    dat(dsThuong, khungSo, 0x78350f);

    const bauCua = new T.BoxGeometry(0.74, 0.09, 0.24);
    bauCua.rotateY(a);
    bauCua.translate(sa * (rCuaSo + 0.05), yCuaSo - 0.38, ca * (rCuaSo + 0.05));
    dat(dsThuong, bauCua, 0x92400e);

    const nanNgang = new T.BoxGeometry(0.6, 0.05, 0.24);
    nanNgang.rotateY(a);
    nanNgang.translate(sa * (rCuaSo + 0.02), yCuaSo, ca * (rCuaSo + 0.02));
    dat(dsThuong, nanNgang, 0x78350f);

    const nanDoc = new T.BoxGeometry(0.05, 0.6, 0.24);
    nanDoc.rotateY(a);
    nanDoc.translate(sa * (rCuaSo + 0.02), yCuaSo, ca * (rCuaSo + 0.02));
    dat(dsThuong, nanDoc, 0x78350f);

    const kinhSang = new T.CylinderGeometry(0.31, 0.31, 0.21, 10);
    kinhSang.rotateX(Math.PI * 0.5);
    kinhSang.rotateY(a);
    kinhSang.translate(sa * (rCuaSo + 0.02), yCuaSo, ca * (rCuaSo + 0.02));
    dat(dsPhatSang, kinhSang);
  }

  // Hang rao go thap nua vong (ban kinh <= 3.68 < 4.5, mo cua o phia truoc, ne nam con)
  const rRao = Math.min(3.68, r * 1.56);
  for (const canh of [-1, 1]) {
    const gocRao = kieuPhu === "namCon" && canh === phiaPhu
      ? [0.52, 0.92]
      : [0.52, 1.02, 1.52, 2.02];
    for (let i = 0; i < gocRao.length; i++) {
      const a = canh * gocRao[i];
      const rx = Math.sin(a) * rRao;
      const rz = Math.cos(a) * rRao;
      const coc = new T.BoxGeometry(0.15, 0.62, 0.15);
      coc.rotateY(a);
      coc.translate(rx, 0.31, rz);
      dat(dsVuon, coc, 0x7c4a26);

      const chopCoc = new T.ConeGeometry(0.11, 0.12, 4);
      chopCoc.rotateY(a + Math.PI * 0.25);
      chopCoc.translate(rx, 0.68, rz);
      dat(dsVuon, chopCoc, 0xfde68a);

      if (i < gocRao.length - 1) {
        const aKe = canh * gocRao[i + 1];
        const aGiua = (a + aKe) * 0.5;
        const daiThanh = 2 * rRao * Math.sin(Math.abs(aKe - a) * 0.5) + 0.06;
        for (const yThanh of [0.24, 0.46]) {
          const thanh = new T.BoxGeometry(daiThanh, 0.09, 0.08);
          thanh.rotateY(aGiua);
          thanh.translate(Math.sin(aGiua) * rRao, yThanh, Math.cos(aGiua) * rRao);
          dat(dsVuon, thanh, 0xb7794b);
        }
      }
    }
    const dsChan = kieuPhu === "namCon" && canh === phiaPhu ? [0.76] : [0.95, 1.75];
    for (const aChan of dsChan) {
      const [wxR, wzR] = raTheGioi(Math.sin(canh * aChan) * rRao, Math.cos(canh * aChan) * rRao);
      vatCanDanhSach.push([wxR, wzR, 0.48]);
    }
  }

  // Loi da dan ra duong (nam trong ban kinh <= 4.35)
  const zBuocDau = r + 1.05;
  const zBuocCuoi = Math.min(4.2, r + 2.05);
  for (let i = 0; i < 4; i++) {
    const u = i / 3;
    const lxDa = Math.sin(u * 2.2) * 0.24 * benOngKhoi;
    const lzDa = zBuocDau + (zBuocCuoi - zBuocDau) * u;
    const da = new T.CylinderGeometry(0.28 + (i % 2) * 0.05, 0.34 + (i % 2) * 0.05, 0.07, 6);
    da.rotateY(i * 0.6);
    da.translate(lxDa, 0.035, lzDa);
    dat(dsVuon, da, i % 2 === 0 ? 0xa8a29e : 0xb8b2a7);
  }

  // Vuon nho trong san rao: luong rau, bi ngo, chau hoa
  const phiaRau = benOngKhoi;
  const rLuong = r + 0.72;
  const aLuong = phiaRau * 0.88;
  const vxLuong = Math.sin(aLuong) * rLuong;
  const vzLuong = Math.cos(aLuong) * rLuong;

  const vienLuong = new T.BoxGeometry(0.98, 0.14, 0.64);
  vienLuong.rotateY(aLuong);
  vienLuong.translate(vxLuong, 0.07, vzLuong);
  dat(dsVuon, vienLuong, 0x7c4a26);

  const datLuong = new T.BoxGeometry(0.84, 0.16, 0.5);
  datLuong.rotateY(aLuong);
  datLuong.translate(vxLuong, 0.08, vzLuong);
  dat(dsVuon, datLuong, 0x5c4033);

  for (let row = -1; row <= 1; row += 2) {
    for (let col = -1; col <= 1; col++) {
      const cay = new T.IcosahedronGeometry(0.11, 0);
      cay.translate(col * 0.24, 0.2, row * 0.12);
      cay.rotateY(aLuong);
      cay.translate(vxLuong, 0, vzLuong);
      dat(dsVuon, cay, (col + row) % 2 === 0 ? 0x4ade80 : 0x22c55e);
    }
  }

  // Cum bi ngo o goc san con lai
  const aBi = -phiaRau * 0.76;
  const rBi = r + 0.78;
  const bxBase = Math.sin(aBi) * rBi;
  const bzBase = Math.cos(aBi) * rBi;
  const biOffsets = [
    [0, 0, 0.21],
    [0.34, 0.16, 0.16],
    [-0.24, 0.28, 0.15],
  ];
  for (let b = 0; b < biOffsets.length; b++) {
    const [dx, dz, rb] = biOffsets[b];
    const bi = new T.SphereGeometry(rb, 7, 5);
    bi.scale(1.15, 0.78, 1.15);
    bi.translate(bxBase + dx, rb * 0.75, bzBase + dz);
    dat(dsVuon, bi, b === 0 ? 0xf97316 : 0xea580c);

    const cuong = new T.CylinderGeometry(0.025, 0.04, 0.1, 5);
    cuong.translate(bxBase + dx, rb * 1.48, bzBase + dz);
    dat(dsVuon, cuong, 0x15803d);
  }

  // 2 chau hoa hai ben bac cua
  for (const canhHoa of [-1, 1]) {
    const hx = canhHoa * 0.86;
    const hz = r + 0.45;
    const chau = new T.CylinderGeometry(0.18, 0.13, 0.24, 7);
    chau.translate(hx, 0.12, hz);
    dat(dsVuon, chau, 0xc2410c);

    const tanLa = new T.IcosahedronGeometry(0.19, 0);
    tanLa.scale(1.0, 0.75, 1.0);
    tanLa.translate(hx, 0.28, hz);
    dat(dsVuon, tanLa, 0x22c55e);

    for (let f = 0; f < 3; f++) {
      const fa = (f * Math.PI * 2) / 3;
      const bong = new T.IcosahedronGeometry(0.075, 0);
      bong.translate(hx + Math.cos(fa) * 0.1, 0.39, hz + Math.sin(fa) * 0.1);
      dat(dsVuon, bong, mauHoa);
    }
  }

  // Ong khoi cong ben hong mai
  const lxGoc = benOngKhoi * r * 0.66;
  const lzGoc = -r * 0.32;
  const ongDuoi = new T.CylinderGeometry(0.24, 0.3, 1.15, 7);
  ongDuoi.rotateZ(-benOngKhoi * 0.32);
  ongDuoi.rotateX(-0.12);
  ongDuoi.translate(lxGoc + benOngKhoi * 0.16, yNoi + 0.82, lzGoc - 0.06);
  dat(dsThuong, ongDuoi, 0x78716c);

  const ongTren = new T.CylinderGeometry(0.26, 0.24, 0.8, 7);
  ongTren.rotateZ(-benOngKhoi * 0.08);
  ongTren.translate(lxGoc + benOngKhoi * 0.36, yNoi + 1.56, lzGoc - 0.1);
  dat(dsThuong, ongTren, 0x8c857d);

  const miengOng = new T.CylinderGeometry(0.33, 0.28, 0.2, 7);
  const lxMieng = lxGoc + benOngKhoi * 0.39;
  const lzMieng = lzGoc - 0.1;
  miengOng.translate(lxMieng, yNoi + 1.98, lzMieng);
  dat(dsThuong, miengOng, 0x57534e);

  return {
    xKhoi: x + lxMieng * c + lzMieng * s,
    yKhoi: yNoi + 2.1,
    zKhoi: z - lxMieng * s + lzMieng * c,
  };
}

export function dungNhaPhep(ivtx, nhom) {
  const T = ivtx.THREE;
  const dsThuong = [];
  const dsVuon = [];
  const dsPhatSang = [];
  const danhSachOngKhoi = [];
  const vatCanDanhSach = [];

  for (let i = 0; i < NHA_PHEP.length; i++) {
    const [x, z] = NHA_PHEP[i];
    const cfg = CAU_HINH_NHA[i % CAU_HINH_NHA.length];
    const goc = gocVeDuong(x, z) + cfg.lechGoc;

    const mieng = dungMotNha(T, dsThuong, dsVuon, dsPhatSang, vatCanDanhSach, {
      x,
      z,
      goc,
      kieuMai: cfg.kieuMai,
      cao: cfg.cao,
      r: cfg.r,
      mauThan: MAU_THAN[i % MAU_THAN.length],
      mauMai: MAU_MAI[i % MAU_MAI.length],
      soCuaSo: cfg.soCuaSo,
      benOngKhoi: cfg.benOngKhoi,
      nghieng: cfg.nghieng,
      kieuPhu: cfg.kieuPhu,
      kieuLeo: cfg.kieuLeo,
      mauHoa: cfg.mauHoa,
    });
    danhSachOngKhoi.push(mieng);

    vatCan(ivtx, x, z, 2.4);
    ghiTrangTri("IVT", x, z);
  }

  for (const [vx, vz, vr] of vatCanDanhSach) {
    vatCan(ivtx, vx, vz, vr);
  }

  const meshThuong = new T.Mesh(
    gopHinh(T, dsThuong),
    vatLieu(T, null, { nham: 0.82 })
  );
  meshThuong.castShadow = true;
  meshThuong.receiveShadow = true;
  nhom.add(meshThuong);

  const meshVuon = new T.Mesh(
    gopHinh(T, dsVuon),
    vatLieu(T, null, { nham: 0.88 })
  );
  meshVuon.receiveShadow = true;
  nhom.add(meshVuon);

  const meshPhatSang = new T.Mesh(
    gopHinh(T, dsPhatSang),
    vatLieuPhatSang(T, 0xfcd34d, 1.35)
  );
  nhom.add(meshPhatSang);

  // Khoi ong khoi: 1 InstancedMesh cho ca 8 ong
  const hatMoiOng = 5;
  const tongKhoi = danhSachOngKhoi.length * hatMoiOng;
  const hinhKhoi = new T.IcosahedronGeometry(0.22, 0);
  const vlKhoi = vatLieu(T, 0xf1f5f9, { nham: 0.95, trongSuot: 0.65 });
  const meshKhoi = new T.InstancedMesh(hinhKhoi, vlKhoi, tongKhoi);
  meshKhoi.frustumCulled = true;
  nhom.add(meshKhoi);

  const capNhatHienThiKhoi = (mode) => {
    const m = mode || ivtx.perf?.() || localStorage.getItem("ivt_perf_mode") || "high";
    meshKhoi.visible = m !== "ultra";
  };
  capNhatHienThiKhoi();
  document.addEventListener("ivtx:perf", (e) => capNhatHienThiKhoi(e?.detail?.mode));

  const dummy = new T.Object3D();
  const capNhatKhoi = (t) => {
    if (!meshKhoi.visible) return;
    let idx = 0;
    for (let k = 0; k < danhSachOngKhoi.length; k++) {
      const { xKhoi, yKhoi, zKhoi } = danhSachOngKhoi[k];
      for (let p = 0; p < hatMoiOng; p++) {
        const u = (p / hatMoiOng + t * 0.28 + k * 0.17) % 1;
        dummy.position.set(
          xKhoi + Math.sin(u * 4.5 + k) * 0.22 + u * 0.28,
          yKhoi + u * 2.4,
          zKhoi + Math.cos(u * 3.8 + k) * 0.18
        );
        dummy.rotation.set(u * 2.2 + p, u * 1.7 + k, 0);
        dummy.scale.setScalar(0.42 + 1.15 * Math.sin(u * Math.PI));
        dummy.updateMatrix();
        meshKhoi.setMatrixAt(idx++, dummy.matrix);
      }
    }
    meshKhoi.instanceMatrix.needsUpdate = true;
  };
  capNhatKhoi(0);
  meshKhoi.computeBoundingSphere();
  if (meshKhoi.boundingSphere) meshKhoi.boundingSphere.radius += 3;

  let gio = 0;
  dangKy("IVT", (dt) => {
    gio += dt;
    capNhatKhoi(gio);
  }, { nang: true });
}
