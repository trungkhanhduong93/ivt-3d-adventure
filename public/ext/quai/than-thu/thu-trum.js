// Claude dung: Dai Bang Gio Hraesvelgr (gio-S-1), Hoang Long Tu Sac (trum-TONG)
import {
  taoKhoi, taoNhom, themHatSang, themHaoQuang, hinhXoay, hinhOng, longVu, gopTheoVatLieu,
} from "../mau-chung.js";
import { texDoc, matThanThanh, vongDat } from "./mau-thu.js";

// Canh vien long tron (cach cua Phuong Hoang), mat phang XY, goc o (0,0)
function hinhCanh(T, ben, tiLe, soLong, dsChop) {
  const L = (u) => [ben * 1.15 * u * tiLe, 0.85 * Math.sin(u * 1.45) * tiLe];
  const S = (u) => [ben * 1.15 * Math.pow(u, 0.85) * tiLe, (-0.42 + 1.26 * Math.pow(u, 1.8)) * tiLe];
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
    if (dsChop && i > soLong - 7) dsChop.push([cx, cy]);
  }
  sh.lineTo(0, 0);
  return new T.ShapeGeometry(sh, 6);
}

// Vuong mien vang: vanh + 5 chop co ngoc sang
function vuongMien(T, cha, boVL, dsDong, { y = 0, z = 0, r = 0.13, mauNgoc = 0x67e8f9, nghieng = -0.25 } = {}) {
  const n = taoNhom(T, cha, 0, y, z);
  n.rotation.x = nghieng;
  const vlVang = boVL.vl(0xfbbf24, { kimLoai: 0.85, nham: 0.2, phatSang: 0xf59e0b, cuongDo: 0.35 });
  taoKhoi(T, new T.CylinderGeometry(r, r * 1.05, r * 0.45, 20, 1, true), vlVang, { cha: n });
  taoKhoi(T, new T.TorusGeometry(r * 1.03, r * 0.08, 6, 24), vlVang, { rx: Math.PI / 2, y: -r * 0.22, cha: n });
  const gChop = new T.ConeGeometry(r * 0.22, r * 0.75, 8);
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

// Dat long vu (mui +Y) theo huong dir
const TRUC_Y = [0, 1, 0];
function huongTheo(T, mesh, dir) {
  mesh.quaternion.setFromUnitVectors(new T.Vector3(...TRUC_Y), dir.clone().normalize());
  return mesh;
}

// Trum PMKT (Gio): dai bang huy hieu, canh giuong cao chu V, dau ngon long xoe, dau trang may ram, mo quap vang, mong lon
function dungHraesvelgr(T, gocNgoai, boVL, dsDong) {
  // Hang S: thu nho ve 2.6-3.0 m
  const goc = taoNhom(T, gocNgoai);
  goc.scale.setScalar(0.7);
  const M = { than: 0x134e4a, thanSang: 0x1f6f6a, canh: 0x1e5f73, canhGiua: 0x2b8aa3, mut: 0x99f6e4, trang: 0xf8fafc, vang: 0xfbbf24, sang: 0xccfbf1 };
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.6, nham: 0.3, phatSang: 0xf59e0b, cuongDo: 0.2 });
  const bay = taoNhom(T, goc);
  bay.position.y = 0.2;
  dsDong.push({ kieu: "bay", doiTuong: bay, y0: 0.2, bienDo: 0.16, tocDo: 3.2, pha: Math.PI / 2 });

  // Than dung thang, nguc uon ra
  const vlThan = new T.MeshStandardMaterial({
    map: texDoc(T, ["#0b2f33", "#134e4a", "#1f6f6a"]), roughness: 0.6, metalness: 0.08,
    emissive: 0x042f2e, emissiveIntensity: 0.2,
  });
  boVL.ds.push(vlThan);
  const than = taoNhom(T, bay, 0, 1.3, 0);
  than.rotation.x = 0.1;
  taoKhoi(T, hinhXoay(T, [[0, -0.62], [0.24, -0.55], [0.38, -0.3], [0.44, 0.0], [0.42, 0.25], [0.32, 0.48], [0.18, 0.62], [0, 0.66]], 26), vlThan, { cha: than });
  // Long nguc xep vay ca, nam trong vo than
  const vlLong1 = boVL.vl(M.thanSang, { nham: 0.5 });
  const vlLong2 = boVL.vl(M.than, { nham: 0.55 });
  const banKinh = (y) => (y > 0 ? 0.44 - y * 0.32 : 0.44 + y * 0.25);
  for (let hang = 0; hang < 6; hang++) {
    const y = 0.4 - hang * 0.15;
    const so = 5;
    for (let k = 0; k < so; k++) {
      const a = (k - (so - 1) / 2) * 0.32 + (hang % 2) * 0.16;
      const r = banKinh(y) + 0.005;
      taoKhoi(T, longVu(T, 0.2, 0.17, 0.02), hang % 2 ? vlLong1 : vlLong2,
        { x: Math.sin(a) * r, y, z: Math.cos(a) * r, rz: Math.PI, ry: a, rx: -0.2, cha: than });
    }
  }
  const tim = taoKhoi(T, new T.OctahedronGeometry(0.08, 1), boVL.vl(0xffffff, { phatSang: M.mut, cuongDo: 2, nham: 0.15 }),
    { y: 0.3, z: 0.4, sz: 0.55, cha: than });
  dsDong.push({ kieu: "nhipSang", doiTuong: tim, tu: 1, den: 2.8, tocDo: 2 });
  // Giap nguc vang om truoc than, vien bac ha
  const vlGiap = boVL.vl(M.vang, { kimLoai: 0.85, nham: 0.22, phatSang: 0xf59e0b, cuongDo: 0.3 });
  taoKhoi(T, new T.SphereGeometry(0.47, 24, 14, -0.9, 1.8, 0.75, 1.1), vlGiap, { y: 0.02, cha: than });
  taoKhoi(T, new T.TorusGeometry(0.2, 0.025, 6, 24), vlGiap, { y: 0.3, z: 0.39, rx: -0.35, cha: than });
  gopTheoVatLieu(than);

  // Co ruff trang + dau trang lon
  taoKhoi(T, hinhOng(T, [[0, 1.8, 0.04], [0, 1.98, 0.1], [0, 2.12, 0.16]], (t) => 0.26 - t * 0.06, 16), boVL.vl(M.trang, { nham: 0.5 }), { cha: bay });
  const dau = taoNhom(T, bay, 0, 2.3, 0.2);
  dsDong.push({ kieu: "vayY", doiTuong: dau, bienDo: 0.12, tocDo: 0.7 });
  const vlDau = boVL.vl(M.trang, { nham: 0.45, phatSang: 0xe0f2fe, cuongDo: 0.08 });
  taoKhoi(T, new T.SphereGeometry(0.27, 28, 22), vlDau, { sx: 0.86, sz: 1.22, cha: dau });
  // Long ga mao sau gay
  for (let k = -2; k <= 2; k++) {
    taoKhoi(T, longVu(T, 0.28, 0.14, 0.03), vlDau, { x: k * 0.07, y: 0.02, z: -0.22, rx: -1.95, rz: k * 0.25, cha: dau });
  }
  // May ram trum mat: gay mat du, khong ac
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.SphereGeometry(0.09, 14, 10), vlDau, { x: ben * 0.1, y: 0.15, z: 0.15, sx: 1.5, sy: 0.4, sz: 1, rz: ben * 0.22, cha: dau });
  }
  // Mu vang: vanh tran + 3 long mao vang vuot ra sau, ngoc bac ha giua tran
  taoKhoi(T, new T.TorusGeometry(0.235, 0.03, 8, 32, Math.PI * 1.2), vlVang, { y: 0.12, z: 0.02, rx: -1.3, rz: -Math.PI * 0.1, cha: dau });
  for (let k = -1; k <= 1; k++) {
    huongTheo(T, taoKhoi(T, longVu(T, 0.42 - Math.abs(k) * 0.08, 0.12, 0.03), vlVang, { x: k * 0.08, y: 0.2, z: -0.05, cha: dau }),
      new T.Vector3(k * 0.35, 0.55, -1));
  }
  const ngocTran = taoKhoi(T, new T.OctahedronGeometry(0.045, 0), boVL.vl(0xffffff, { phatSang: M.mut, cuongDo: 2.4, nham: 0.1 }), { y: 0.2, z: 0.2, sy: 1.5, rx: -0.5, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: ngocTran, tu: 1.4, den: 3, tocDo: 1.8 });
  const mat = matThanThanh(T, boVL, { kichThuoc: 0.22, khoangCach: 0.12, xoayY: 0.68 });
  mat.position.set(0, 0.035, 0.255);
  dau.add(mat);
  // Mo quap vang: goc mo + moc cong xuong
  taoKhoi(T, new T.SphereGeometry(0.085, 14, 10), vlVang, { y: -0.01, z: 0.3, sx: 1.05, sy: 0.85, sz: 0.9, cha: dau });
  taoKhoi(T, hinhOng(T, [[0, 0.0, 0.32], [0, 0.0, 0.42], [0, -0.05, 0.5], [0, -0.14, 0.52]], (t) => 0.075 * (1 - t * 0.85), 12), vlVang, { cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.05, 10, 8), vlVang, { y: -0.08, z: 0.38, sx: 1.1, sy: 0.6, cha: dau });

  // Canh huy hieu: xuong canh giuong cao, long phu, long thu cap, 7 long so cap xoe ngon o dinh
  const vlPhu = boVL.vl(M.canh, { nham: 0.5, haiMat: true });
  const vlThuCap = boVL.vl(M.canhGiua, { nham: 0.45, haiMat: true, phatSang: 0x0e7490, cuongDo: 0.12 });
  const vlSoCap = boVL.vl(0x1d7a73, { nham: 0.45, haiMat: true, phatSang: 0x0f766e, cuongDo: 0.15 });
  const vlMut = boVL.vl(M.mut, { haiMat: true, phatSang: M.mut, cuongDo: 0.9, nham: 0.3 });
  for (const ben of [-1, 1]) {
    const canh = taoNhom(T, bay, ben * 0.3, 1.78, -0.08);
    canh.rotation.y = ben * 0.22;
    canh.scale.setScalar(1.2);
    // Giap vai vang 2 lop
    taoKhoi(T, new T.SphereGeometry(0.17, 16, 10, 0, Math.PI * 2, 0, 1.6), vlVang, { x: ben * 0.06, y: 0.06, rz: -ben * 0.5, cha: canh });
    taoKhoi(T, new T.SphereGeometry(0.13, 14, 8, 0, Math.PI * 2, 0, 1.6), vlVang, { x: ben * 0.2, y: 0.12, rz: -ben * 0.7, cha: canh });
    const vai = new T.Vector3(0, 0, 0);
    const khuyu = new T.Vector3(ben * 0.7, 0.42, 0);
    const coTay = new T.Vector3(ben * 1.25, 1.05, 0);
    const xuong = (u) => (u < 0.5 ? vai.clone().lerp(khuyu, u * 2) : khuyu.clone().lerp(coTay, (u - 0.5) * 2));
    taoKhoi(T, hinhOng(T, [vai, khuyu, coTay], (t) => 0.09 * (1 - t * 0.55), 10), vlVang, { cha: canh });
    // Long thu cap: cup xuong-ra ngoai doc xuong canh
    for (let i = 0; i < 11; i++) {
      const u = 0.06 + i * 0.085;
      const p = xuong(u);
      const dir = new T.Vector3(ben * (0.25 + u * 0.55), -1, 0);
      huongTheo(T, taoKhoi(T, longVu(T, 0.62 + u * 0.25, 0.24, 0.03), vlThuCap, { x: p.x, y: p.y, z: -0.02, cha: canh }), dir);
    }
    // Long phu 2 hang de len goc long thu cap
    for (const [hang, dai, z] of [[0, 0.3, 0.03], [1, 0.42, 0.015]]) {
      for (let i = 0; i < 9; i++) {
        const u = 0.05 + i * 0.105 + hang * 0.05;
        const p = xuong(u);
        const dir = new T.Vector3(ben * (0.2 + u * 0.5), -1, 0);
        huongTheo(T, taoKhoi(T, longVu(T, dai, 0.2, 0.02), vlPhu, { x: p.x, y: p.y - 0.02, z, cha: canh }), dir);
      }
    }
    // 7 long so cap xoe tu co tay, chop sang mau bac ha
    for (let k = 0; k < 7; k++) {
      const goc2 = 0.15 + k * 0.2;
      const dir = new T.Vector3(ben * Math.sin(goc2), Math.cos(goc2), 0);
      const dai = 0.95 - Math.abs(k - 2) * 0.07;
      const goc3 = coTay.clone().add(new T.Vector3(ben * -0.04 * k, -0.06 * k, 0));
      const l = huongTheo(T, taoKhoi(T, longVu(T, dai, 0.2, 0.03), vlSoCap, { x: goc3.x, y: goc3.y, z: -0.03 + k * 0.004, cha: canh }), dir);
      const dau2 = goc3.clone().add(dir.clone().multiplyScalar(dai * 0.86));
      huongTheo(T, taoKhoi(T, longVu(T, dai * 0.16, 0.1, 0.01), vlMut, { x: dau2.x, y: dau2.y, z: l.position.z + 0.012, cha: canh }), dir);
    }
    // Luoi gio: 3 vet bac ha dai keo sau mut canh
    for (let k = 0; k < 3; k++) {
      const goc2 = 0.35 + k * 0.4;
      const dir = new T.Vector3(ben * Math.sin(goc2), Math.cos(goc2), -0.25);
      const p = coTay.clone().add(dir.clone().multiplyScalar(0.85));
      huongTheo(T, taoKhoi(T, longVu(T, 0.75, 0.06, 0.02), vlMut, { x: p.x, y: p.y, z: -0.08, cha: canh }), dir);
    }
    gopTheoVatLieu(canh);
    dsDong.push({ kieu: "vayZ", doiTuong: canh, rz0: -ben * 0.12, bienDo: 0.3, tocDo: 3.2, pha: ben > 0 ? 0 : Math.PI });
  }

  // Duoi quat 9 long, chop trang
  const duoi = taoNhom(T, bay, 0, 0.78, -0.3);
  for (let k = -4; k <= 4; k++) {
    const dir = new T.Vector3(Math.sin(k * 0.13), -1, -0.55);
    huongTheo(T, taoKhoi(T, longVu(T, 0.6, 0.2, 0.03), vlSoCap, { x: k * 0.03, z: -Math.abs(k) * 0.005, cha: duoi }), dir);
    huongTheo(T, taoKhoi(T, longVu(T, 0.18, 0.17, 0.01), boVL.vl(M.trang, { haiMat: true, nham: 0.4 }),
      { x: k * 0.03 + Math.sin(k * 0.13) * 0.48, y: -0.48, z: -0.27, cha: duoi }), dir);
  }
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.08, tocDo: 1.1 });

  // 3 dai gio xoan quanh than
  const gio = taoNhom(T, goc, 0, 0, 0);
  const vlGio = boVL.vl(M.sang, { trongSuot: 0.5, haiMat: true, phatSang: M.mut, cuongDo: 1.1 });
  for (let d = 0; d < 3; d++) {
    const diem = [];
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      const a = u * Math.PI * 2.2 + (d * Math.PI * 2) / 3;
      const r = 1.0 - u * 0.25;
      diem.push([Math.cos(a) * r, 0.2 + u * 1.6, Math.sin(a) * r]);
    }
    taoKhoi(T, hinhOng(T, diem, (t) => 0.03 * Math.sin(Math.PI * t) + 0.006, 6), vlGio, { cha: gio });
  }
  gopTheoVatLieu(gio);
  dsDong.push({ kieu: "xoayY", doiTuong: gio, tocDo: 0.9 });

  themHaoQuang(T, bay, boVL, dsDong, { y: 2.1, z: -0.6, r: 1.0, mau: 0xccfbf1, mauPhu: M.mut, nhieuLop: true });
  themHatSang(T, goc, boVL, dsDong, { soHat: 20, rVong: 1.35, yTu: 0.3, yDen: 3.2, mau: M.mut, kichThuoc: 0.04 });
  vongDat(T, goc, boVL, dsDong, { r: 1.15, mau: M.mut });
}

// Trum TONG: rong vang A Dong 4 chan mong vuot, vay kim, bom lua doc lung, cuon quanh ngoc than; 4 ngoc nguyen to bay quanh
// Cuon xoan vang: ong xoan oc trong mat phang vuong goc `huong`, duoi thon keo ra ngoai
function cuonXoan(T, cha, vl, { x, y, z, huong, xoay = 0, s = 0.3, vong = 1.05 }) {
  const n = taoNhom(T, cha, x, y, z);
  n.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), huong.clone().normalize());
  n.rotateZ(xoay);
  const pts = [[s * 0.7, -s * 1.5, -s * 0.25], [s * 1.05, -s * 0.75, -s * 0.1]];
  const M = 20;
  for (let i = 0; i <= M; i++) {
    const u = i / M;
    const a = u * vong * Math.PI * 2;
    const r = s * (1 - 0.8 * u);
    pts.push([Math.cos(a) * r, Math.sin(a) * r, s * 0.18 * u]);
  }
  taoKhoi(T, hinhOng(T, pts, (t) => s * (0.03 + 0.27 * Math.sin(Math.min(1, t * 2) * Math.PI * 0.5) * (1 - 0.72 * t)), 8), vl, { cha: n });
  return n;
}

function dungBachTrach(T, gocNgoai, boVL, dsDong) {
  // Trum tong: su tu than trang khong lo, bom vang xoan cuon to gap doi dau, giap vang, xich vang, 1 sung vang (~4.5 m)
  const goc = taoNhom(T, gocNgoai);
  goc.scale.setScalar(1.15);
  const vlLong = boVL.vl(0xf8fafc, { nham: 0.75, phatSang: 0xe0f2fe, cuongDo: 0.06 });
  const vlBung = boVL.vl(0xe2e8f0, { nham: 0.8 });
  const vlVang = boVL.vl(0xfbbf24, { kimLoai: 0.85, nham: 0.22, phatSang: 0xd97706, cuongDo: 0.3 });
  const vlVangNhat = boVL.vl(0xfde68a, { kimLoai: 0.5, nham: 0.35, phatSang: 0xf59e0b, cuongDo: 0.3, haiMat: true });
  const vlVangDam = boVL.vl(0xd97706, { kimLoai: 0.8, nham: 0.25, phatSang: 0x92400e, cuongDo: 0.25, haiMat: true });
  const vlNgocToc = boVL.vl(0x5eead4, { nham: 0.4, phatSang: 0x14b8a6, cuongDo: 0.35, haiMat: true });
  const vlNgoc = boVL.vlSang(0x2dd4bf, 1.8);
  const vlToi = boVL.vl(0x475569, { nham: 0.6 });

  const than = taoNhom(T, goc);
  dsDong.push({ kieu: "tho", doiTuong: than, bienDo: 0.012, tocDo: 1.2 });
  const tinh = taoNhom(T, than);

  // Than: hong thap phia sau, nguc uon cao vam vo, co vuon thang len
  const xuongSong = [[0, 1.5, -1.15], [0, 1.55, -0.6], [0, 1.72, 0], [0, 1.98, 0.5], [0, 2.38, 0.9], [0, 2.78, 1.15]];
  const rThan = (t) => {
    if (t < 0.15) return 0.35 + (t / 0.15) * 0.2;
    if (t < 0.45) return 0.55 - (t - 0.15) * 0.15;
    if (t < 0.7) return 0.505 + ((t - 0.45) / 0.25) * 0.22;
    return 0.725 - ((t - 0.7) / 0.3) * 0.25;
  };
  taoKhoi(T, hinhOng(T, xuongSong, rThan, 14), vlLong, { cha: tinh });
  taoKhoi(T, new T.SphereGeometry(0.68, 16, 12), vlLong, { y: 1.92, z: 0.62, sy: 1.1, cha: tinh });
  taoKhoi(T, new T.SphereGeometry(0.58, 14, 10), vlLong, { y: 1.52, z: -1.0, sx: 1.05, cha: tinh });
  taoKhoi(T, new T.SphereGeometry(0.5, 14, 10), vlBung, { y: 1.3, z: -0.2, sx: 0.95, sy: 0.6, sz: 1.5, cha: tinh });

  // 4 chan vam vo dang rong, giap co tay vang, ban chan 4 vuot vang cong
  const banChan = [];
  for (const ben of [-1, 1]) {
    const vai = new T.Vector3(ben * 0.55, 1.95, 0.7);
    const khuyu = new T.Vector3(ben * 0.66, 1.1, 0.62);
    const coTay = new T.Vector3(ben * 0.64, 0.22, 0.86);
    taoKhoi(T, hinhOng(T, [vai, khuyu, coTay], (u) => 0.31 - u * 0.12, 12), vlLong, { cha: tinh });
    taoKhoi(T, new T.SphereGeometry(0.33, 12, 10), vlLong, { x: ben * 0.6, y: 1.5, z: 0.66, sx: 0.8, sy: 1.25, cha: tinh });
    const hong = new T.Vector3(ben * 0.5, 1.5, -1.1);
    const goi = new T.Vector3(ben * 0.6, 0.95, -0.82);
    const khoeo = new T.Vector3(ben * 0.58, 0.5, -1.3);
    const coChan = new T.Vector3(ben * 0.55, 0.2, -1.12);
    taoKhoi(T, hinhOng(T, [hong, goi, khoeo, coChan], (u) => 0.34 - u * 0.17, 12), vlLong, { cha: tinh });
    taoKhoi(T, new T.SphereGeometry(0.42, 12, 10), vlLong, { x: ben * 0.47, y: 1.3, z: -0.98, sx: 0.72, sz: 1.15, cha: tinh });
    for (const [p, lui] of [[coTay, 1], [coChan, -1]]) {
      // Vong giap vang 3 tang + tum long vang
      for (let v = 0; v < 3; v++) {
        taoKhoi(T, new T.TorusGeometry(0.2 - v * 0.012, 0.035, 6, 16), v === 1 ? vlVangDam : vlVang, { x: p.x, y: 0.36 + v * 0.11, z: p.z, rx: Math.PI / 2, cha: tinh });
      }
      huongTheo(T, taoKhoi(T, longVu(T, 0.36, 0.2, 0.05), vlVangNhat, { x: p.x, y: 0.62, z: p.z - lui * 0.05, cha: tinh }), new T.Vector3(ben * 0.3, -0.3, -1));
      banChan.push([p.x, p.z]);
    }
  }
  for (const [bx, bz] of banChan) {
    taoKhoi(T, new T.SphereGeometry(0.26, 12, 8), vlLong, { x: bx, y: 0.13, z: bz + 0.08, sy: 0.5, sz: 1.25, cha: tinh });
    for (let k = 0; k < 4; k++) {
      const lx = bx + (k - 1.5) * 0.11;
      taoKhoi(T, hinhOng(T, [[lx, 0.14, bz + 0.3], [lx, 0.1, bz + 0.44], [lx, 0.01, bz + 0.48]], (u) => 0.05 * (1 - u * 0.8), 6), vlVang, { cha: tinh });
    }
  }

  // Giap vai vang co hoa van cuon + ngoc xanh; huy chuong nguc; xich vang vong qua nguc
  for (const ben of [-1, 1]) {
    const vai = taoNhom(T, tinh, ben * 0.66, 2.18, 0.66);
    vai.rotation.set(0.1, ben * -0.25, ben * -0.42);
    taoKhoi(T, new T.SphereGeometry(0.44, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), vlVang, { sz: 1.2, cha: vai });
    taoKhoi(T, new T.TorusGeometry(0.43, 0.04, 6, 24), vlVangDam, { rx: Math.PI / 2, sy: 1.2, cha: vai });
    cuonXoan(T, vai, vlVangDam, { x: 0, y: 0.32, z: 0, huong: new T.Vector3(0, 1, 0), s: 0.16 });
    taoKhoi(T, new T.OctahedronGeometry(0.07, 0), vlNgoc, { y: 0.44, cha: vai });
  }
  const chuong = taoNhom(T, tinh, 0, 2.02, 1.3);
  taoKhoi(T, new T.CylinderGeometry(0.24, 0.24, 0.06, 24), vlVang, { rx: Math.PI / 2, cha: chuong });
  taoKhoi(T, new T.TorusGeometry(0.24, 0.035, 6, 24), vlVangDam, { cha: chuong });
  taoKhoi(T, new T.OctahedronGeometry(0.11, 1), vlNgoc, { z: 0.06, sz: 0.6, cha: chuong });
  const gMat = new T.TorusGeometry(0.065, 0.02, 5, 10);
  for (const ben of [-1, 1]) {
    const dau0 = new T.Vector3(ben * 0.62, 2.05, 1.0);
    const cuoi = new T.Vector3(ben * 0.2, 1.98, 1.32);
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      const p = dau0.clone().lerp(cuoi, u);
      p.y -= Math.sin(u * Math.PI) * 0.28;
      p.z += Math.sin(u * Math.PI) * 0.08;
      taoKhoi(T, gMat, vlVang, { x: p.x, y: p.y, z: p.z, ry: i % 2 ? Math.PI / 2 : 0, rz: ben * 0.6, cha: tinh });
    }
  }
  gopTheoVatLieu(tinh);

  // Bom vang vuot nguoc: 3 lop lon day moc quanh vien mat, luon song ra sau, duoi lon hat cong len
  const bom = taoNhom(T, than);
  const vlBomNen = boVL.vl(0xf2b740, { kimLoai: 0.25, nham: 0.6, phatSang: 0xb45309, cuongDo: 0.15 });
  const gTron = new T.SphereGeometry(1, 12, 9);
  taoKhoi(T, gTron, vlBomNen, { x: 0, y: 2.8, z: 0.85, sx: 0.5, sy: 0.5, sz: 0.65, cha: bom }); // lap khe co
  const lonToc = (goc0, ngoai, dai, cao, r0, vl, pha) => {
    const diem = [];
    for (let i = 0; i <= 5; i++) {
      const u = i / 5;
      diem.push(goc0.clone().addScaledVector(ngoai, 0.32 * Math.sin(u * 1.6) + 0.07 * Math.sin(u * 6 + pha))
        .add(new T.Vector3(0, cao * u * u, -dai * u)));
    }
    const ngon = diem[5];
    diem.push(ngon.clone().addScaledVector(ngoai, 0.06).add(new T.Vector3(0, 0.12, -0.12)));
    diem.push(ngon.clone().addScaledVector(ngoai, 0.04).add(new T.Vector3(0, 0.24, -0.06)));
    taoKhoi(T, hinhOng(T, diem, (t) => r0 * (0.06 + 0.94 * Math.sin(Math.min(1, t * 3 + 0.3) * Math.PI * 0.5) * Math.pow(1 - t, 0.8)), 9), vl, { cha: bom });
  };
  const vlLop = [vlBomNen, vlVangNhat, vlVang];
  [[0.5, 1.18, 0.7, 0.08, 0.18, 13], [0.6, 1.02, 1.0, 0.14, 0.2, 11], [0.52, 0.86, 1.3, 0.2, 0.19, 7]].forEach(([ban, z0, dai, cao, r0, so], lop) => {
    for (let k = 0; k < so; k++) {
      const goc = -2.1 + (k / (so - 1)) * 4.2 + (lop % 2 ? 0.12 : 0); // tu duoi tai trai qua dinh sang duoi tai phai, chua cam
      const ngoai = new T.Vector3(Math.sin(goc), Math.cos(goc) * 0.7 + 0.3, 0).normalize();
      const goc0 = new T.Vector3(0, 3.0, z0).addScaledVector(new T.Vector3(Math.sin(goc), Math.cos(goc), 0), ban);
      const tren = Math.cos(goc); // lon tren dinh dai, hat cao hon
      lonToc(goc0, ngoai, dai * (0.8 + 0.3 * Math.max(0, tren)), cao * (0.5 + 0.8 * Math.max(0, tren)) - 0.25 * Math.max(0, -tren), r0, vlLop[(k + lop) % 3], k * 1.7 + lop);
    }
  });
  // Bom chay doc lung: lon nho vuot theo song lung
  for (let i = 0; i < 2; i++) {
    for (const ben of [-1, 1]) {
      lonToc(new T.Vector3(ben * 0.16, 2.45 - i * 0.2, 0.3 - i * 0.38), new T.Vector3(ben, 0.8, 0).normalize(), 0.6, 0.15, 0.13 - i * 0.015, vlLop[i % 3], i);
    }
  }
  gopTheoVatLieu(bom);
  dsDong.push({ kieu: "vayX", doiTuong: bom, bienDo: 0.025, tocDo: 1.6 });

  // Dau su tu than: mom vuong, ham ha nhe lo nanh, giap tran vang, 1 sung vang cong ra sau
  const dau = taoNhom(T, than, 0, 3.0, 1.42);
  dau.scale.setScalar(1.25);
  dsDong.push({ kieu: "vayX", doiTuong: dau, bienDo: 0.04, tocDo: 1.1 });
  const dauTinh = taoNhom(T, dau);
  taoKhoi(T, new T.SphereGeometry(0.4, 18, 14), vlLong, { sx: 1.05, sy: 0.95, sz: 1.05, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.22, 14, 10), vlLong, { y: -0.1, z: 0.36, sx: 1.15, sy: 0.78, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.075, 10, 8), vlToi, { y: -0.01, z: 0.57, sx: 1.3, sy: 0.8, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.18, 12, 8), vlBung, { y: -0.27, z: 0.3, sy: 0.45, sz: 1.1, rx: 0.22, cha: dauTinh });
  taoKhoi(T, new T.SphereGeometry(0.12, 10, 8), boVL.vl(0x9f1239, { nham: 0.6 }), { y: -0.2, z: 0.42, sy: 0.4, cha: dauTinh });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.ConeGeometry(0.03, 0.11, 6), vlLong, { x: ben * 0.1, y: -0.19, z: 0.5, rx: Math.PI, cha: dauTinh });
    taoKhoi(T, new T.SphereGeometry(0.07, 10, 6), vlVang, { x: ben * 0.15, y: 0.17, z: 0.33, sx: 1.8, sy: 0.45, sz: 0.9, rz: ben * 0.25, cha: dauTinh });
    // Tai giap vang dang canh
    huongTheo(T, taoKhoi(T, longVu(T, 0.42, 0.2, 0.05), vlVang, { x: ben * 0.3, y: 0.24, z: -0.02, cha: dauTinh }), new T.Vector3(ben * 0.7, 1, -0.5));
    // Long ma trang xoe
    for (let k = 0; k < 3; k++) {
      huongTheo(T, taoKhoi(T, longVu(T, 0.36, 0.17, 0.05), k === 1 ? vlBung : vlLong, { x: ben * 0.33, y: -0.12 + k * 0.08, z: 0.12, cha: dauTinh }),
        new T.Vector3(ben, -0.5 + k * 0.35, -0.35));
    }
  }
  // Rau cam vang
  for (let k = -2; k <= 2; k++) {
    huongTheo(T, taoKhoi(T, longVu(T, 0.38 - Math.abs(k) * 0.05, 0.16, 0.05), k % 2 ? vlVangNhat : vlLong, { x: k * 0.06, y: -0.33, z: 0.3, cha: dauTinh }),
      new T.Vector3(k * 0.25, -1, 0.35));
  }
  taoKhoi(T, new T.SphereGeometry(0.26, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), vlVang, { y: 0.19, z: 0.18, rx: 0.72, sx: 0.85, sy: 0.75, sz: 1.05, cha: dauTinh });
  taoKhoi(T, new T.BoxGeometry(0.09, 0.05, 0.24), vlVang, { y: 0.1, z: 0.45, rx: 0.36, cha: dauTinh });
  taoKhoi(T, hinhOng(T, [[0, 0.3, 0.26], [0, 0.58, 0.22], [0, 0.86, 0.02], [0, 1.02, -0.3]], (t) => 0.085 * (1 - t * 0.85), 10), vlVang, { cha: dauTinh });
  gopTheoVatLieu(dauTinh);
  const an = taoKhoi(T, new T.OctahedronGeometry(0.045, 0), vlNgoc, { y: 0.27, z: 0.36, sy: 1.5, rx: -0.5, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: an, tu: 1.4, den: 3, tocDo: 1.6 });
  const mat = matThanThanh(T, boVL, { kichThuoc: 0.2, khoangCach: 0.17, xoayY: 0.45 });
  mat.position.set(0, 0.06, 0.33);
  dau.add(mat);

  // Duoi dai cong len, chop la cum cuon vang + lon lua vang
  const duoi = taoNhom(T, than, 0, 1.6, -1.5);
  taoKhoi(T, hinhOng(T, [[0, 0, 0], [0, -0.12, -0.5], [0, 0.18, -1.0], [0, 0.75, -1.25], [0, 1.3, -1.1]], (t) => 0.17 - t * 0.08, 10), vlLong, { cha: duoi });
  const chop = new T.Vector3(0, 1.3, -1.1);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const d = new T.Vector3(Math.sin(a), 0.6, Math.cos(a) * 0.6 - 0.4);
    cuonXoan(T, duoi, k % 2 ? vlVangNhat : vlVang, { x: chop.x + d.x * 0.18, y: chop.y + d.y * 0.18, z: chop.z + d.z * 0.18, huong: d, xoay: k, s: 0.22 });
  }
  taoKhoi(T, new T.SphereGeometry(0.24, 12, 10), vlVangNhat, { x: chop.x, y: chop.y + 0.08, z: chop.z, cha: duoi });
  gopTheoVatLieu(duoi);
  dsDong.push({ kieu: "vayY", doiTuong: duoi, bienDo: 0.16, tocDo: 1.5 });

  themHatSang(T, goc, boVL, dsDong, { soHat: 20, rVong: 1.7, yTu: 0.4, yDen: 3.8, mau: 0xfde047, kichThuoc: 0.045 });
  vongDat(T, goc, boVL, dsDong, { r: 1.7, mau: 0xfbbf24 });
}

export const THU_TRUM = [
  { ma: "gio-S-1", ten: "Đại Bàng Gió Hræsvelgr", hang: "S", nt: "gio", dung: dungHraesvelgr },
  { ma: "trum-TONG", ten: "Bạch Trạch Kim Giáp", hang: "TRUM", nt: "tong", dung: dungBachTrach },
];
