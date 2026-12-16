// Claude dung: Dai Bang Gio Hraesvelgr (gio-S-1), Hoang Long Tu Sac (trum-TONG)
import {
  taoKhoi, taoNhom, themHatSang, themHaoQuang, hinhXoay, hinhOng, longVu, gopTheoVatLieu,
} from "../mau-chung.js";
import { texDoc, matThanThanh, vongDat } from "./mau-thu.js";
import { quangSang } from "./nang-luong.js";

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

// Van vay rong: vay cung xep lop, mau = [nen, sang, toi, vien]
function texVayRong(T, mau = ["#f59e0b", "#fde68a", "#b45309", "rgba(120,53,15,0.7)"]) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = mau[0];
  ctx.fillRect(0, 0, 128, 128);
  for (let hang = 0; hang < 5; hang++) {
    for (let cot = 0; cot < 5; cot++) {
      const x = cot * 32 + (hang % 2) * 16;
      const y = hang * 32;
      const g = ctx.createRadialGradient(x, y + 6, 2, x, y + 6, 20);
      g.addColorStop(0, mau[1]);
      g.addColorStop(0.7, mau[0]);
      g.addColorStop(1, mau[2]);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = mau[3];
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, 18, 0.1, Math.PI - 0.1);
      ctx.stroke();
    }
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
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
function dungHoangLong(T, gocNgoai, boVL, dsDong) {
  // Trum tong: rong chau A than xanh ngoc uon chu S vuon cao, bom lua hong, canh mang do cam, dung tren may cuon
  const goc = taoNhom(T, gocNgoai);
  goc.scale.setScalar(1.2);
  const M = { vang: 0xfbbf24, ngocSang: 0x5eead4, cam: 0xf97316, hoPhach: 0xf59e0b, do: 0xe11d48, hong: 0xf472b6, camSang: 0xfb923c };
  const vlVang = boVL.vl(M.vang, { kimLoai: 0.85, nham: 0.22, phatSang: 0xd97706, cuongDo: 0.3 });
  const texVay = texVayRong(T, ["#0d9488", "#5eead4", "#115e59", "rgba(4,47,46,0.7)"]);
  texVay.repeat.set(8, 26);
  const vlThan = new T.MeshStandardMaterial({ map: texVay, roughness: 0.35, metalness: 0.45, emissive: 0x0f766e, emissiveIntensity: 0.3 });
  boVL.ds.push(vlThan);
  const vlBung = boVL.vl(M.cam, { nham: 0.4, kimLoai: 0.2, phatSang: 0xea580c, cuongDo: 0.25 });
  const vlBung2 = boVL.vl(M.hoPhach, { nham: 0.4, kimLoai: 0.2, phatSang: 0xd97706, cuongDo: 0.2 });
  const vlBom = boVL.vl(M.do, { phatSang: M.do, cuongDo: 0.55, nham: 0.35, haiMat: true });
  const vlBom2 = boVL.vl(M.hong, { phatSang: 0xdb2777, cuongDo: 0.5, nham: 0.35, haiMat: true });
  const vlBom3 = boVL.vl(M.camSang, { phatSang: M.cam, cuongDo: 0.6, nham: 0.35, haiMat: true });
  const dsBom = [vlBom, vlBom2, vlBom3];
  const rong = taoNhom(T, goc);
  dsDong.push({ kieu: "bay", doiTuong: rong, y0: 0, bienDo: 0.06, tocDo: 1.1 });

  // Than uon chu S: duoi cuon tren may phia sau, nguc vat ngang phia truoc, co vuon thang len, dau huong +Z
  const duong = new T.CatmullRomCurve3([
    [0.7, 0.6, -1.5], [0.95, 0.32, -1.0], [0.45, 0.3, -0.5], [-0.35, 0.4, -0.35], [-0.72, 0.55, 0.25],
    [-0.25, 0.72, 0.75], [0.42, 0.95, 0.6], [0.58, 1.35, 0.05], [0.15, 1.8, -0.25], [-0.12, 2.25, -0.02], [0, 2.62, 0.32],
  ].map((p) => new T.Vector3(...p)));
  const N = 64;
  const diem = duong.getSpacedPoints(N);
  const banKinhThan = (u) => 0.05 + 0.27 * Math.sin(Math.min(1, u * 1.8) * Math.PI * 0.5) - 0.09 * Math.max(0, (u - 0.6) / 0.4);
  const than = taoNhom(T, rong);
  taoKhoi(T, hinhOng(T, diem, banKinhThan, 18), vlThan, { cha: than });
  const tiepTuyen = (i) => diem[Math.min(N, i + 1)].clone().sub(diem[Math.max(0, i - 1)]).normalize();
  const LEN = new T.Vector3(0, 1, 0);
  // Huong lung: len tren, hoi ra sau, vuong goc than
  const lungTai = (tt) => {
    const v = new T.Vector3(0, 1, -0.35);
    return v.addScaledVector(tt, -tt.dot(v)).normalize();
  };
  const gBung = new T.SphereGeometry(1, 10, 6);
  for (let i = 3; i < N - 1; i++) {
    const u = i / N;
    const r = banKinhThan(u);
    const p = diem[i];
    const tt = tiepTuyen(i);
    const lung = lungTai(tt);
    // Bung cam: tam bung xep doc mat duoi than
    if (i % 2 === 0) {
      huongTheo(T, taoKhoi(T, gBung, i % 4 ? vlBung : vlBung2,
        { x: p.x - lung.x * r * 0.62, y: p.y - lung.y * r * 0.62, z: p.z - lung.z * r * 0.62, sx: r * 0.75, sy: r * 0.42, sz: r * 0.75, cha: than }), lung);
    }
    // Bom long do hong cam doc lung, chai ve phia duoi
    huongTheo(T, taoKhoi(T, longVu(T, 0.2 + u * 0.22, 0.13 + u * 0.06, 0.04), dsBom[i % 3],
      { x: p.x + lung.x * r * 0.8, y: p.y + lung.y * r * 0.8, z: p.z + lung.z * r * 0.8, cha: than }), lung.clone().addScaledVector(tt, -0.75));
  }
  // 4 chan: 2 chan truoc o nguc vuon toi cau, 2 chan sau bam may; ban chan 4 mong vang
  const vlMong = boVL.vl(0xfffbeb, { kimLoai: 0.5, nham: 0.2, phatSang: 0xfde68a, cuongDo: 0.3 });
  const dsChan = [
    { i: 32, phia: 1, huong: new T.Vector3(0, 0.35, 1) },
    { i: 39, phia: 1, huong: new T.Vector3(0, 0.35, 1) },
    { i: 16, phia: 1, huong: new T.Vector3(0, -1, 0.2) },
    { i: 16, phia: -1, huong: new T.Vector3(0, -1, -0.2) },
  ];
  for (const { i, phia, huong } of dsChan) {
    huong.normalize();
    const r = banKinhThan(i / N);
    const p = diem[i];
    const ngang = new T.Vector3().crossVectors(tiepTuyen(i), LEN).normalize();
    if (ngang.z < 0) ngang.negate();
    ngang.multiplyScalar(phia);
    const vai = p.clone().addScaledVector(ngang, r * 0.7);
    const khuyu = vai.clone().addScaledVector(ngang, 0.3).add(new T.Vector3(0, 0.04, 0));
    const coChan = khuyu.clone().addScaledVector(huong, 0.34);
    taoKhoi(T, hinhOng(T, [vai, khuyu, coChan], (u) => 0.14 - u * 0.05, 10), vlThan, { cha: than });
    huongTheo(T, taoKhoi(T, longVu(T, 0.32, 0.2, 0.05), dsBom[i % 2], { x: khuyu.x, y: khuyu.y, z: khuyu.z, cha: than }),
      huong.clone().multiplyScalar(-1).add(new T.Vector3(0, 0.7, 0)));
    taoKhoi(T, new T.SphereGeometry(0.11, 12, 10), vlThan, { x: coChan.x, y: coChan.y, z: coChan.z, sy: 0.75, cha: than });
    const toi = new T.Vector3(huong.x, 0, huong.z).normalize();
    const benMong = new T.Vector3().crossVectors(toi, LEN);
    for (let k = 0; k < 4; k++) {
      const goc2 = coChan.clone().addScaledVector(benMong, (k - 1.5) * 0.06).addScaledVector(toi, 0.04);
      const giua = goc2.clone().addScaledVector(toi, 0.11).add(new T.Vector3(0, -0.02, 0));
      const mui = giua.clone().addScaledVector(toi, 0.05).add(new T.Vector3(0, -0.08, 0));
      taoKhoi(T, hinhOng(T, [goc2, giua, mui], (u) => 0.032 * (1 - u * 0.8), 5), vlMong, { cha: than });
    }
  }
  // Chop duoi: tum long lon 7 soi
  const tt0 = tiepTuyen(0).multiplyScalar(-1);
  for (let k = -3; k <= 3; k++) {
    const dir = tt0.clone().add(new T.Vector3(0, 0.5 + Math.abs(k) * 0.08, 0)).applyAxisAngle(LEN, k * 0.28);
    huongTheo(T, taoKhoi(T, longVu(T, 0.62 - Math.abs(k) * 0.07, 0.26, 0.05), dsBom[(k + 3) % 3],
      { x: diem[0].x, y: diem[0].y, z: diem[0].z, cha: than }), dir);
  }
  gopTheoVatLieu(than);

  // Dau rong: mom dai xanh ngoc, ham ha lo nanh, may vang, sung dai cong ra sau, rau dai, bom hong quanh gay
  const dEnd = diem[N];
  const dau = taoNhom(T, rong, dEnd.x, dEnd.y + 0.14, dEnd.z + 0.16);
  dau.scale.setScalar(1.6);
  dsDong.push({ kieu: "vayX", doiTuong: dau, rx0: 0.12, bienDo: 0.05, tocDo: 1.2 });
  const vlMom = boVL.vl(M.ngocSang, { nham: 0.35, kimLoai: 0.35, phatSang: 0x0d9488, cuongDo: 0.2 });
  taoKhoi(T, new T.SphereGeometry(0.21, 24, 18), vlThan, { sx: 1.05, sy: 0.95, sz: 1.05, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.15, 20, 14), vlMom, { y: -0.03, z: 0.24, sx: 1.05, sy: 0.7, sz: 1.4, cha: dau });
  taoKhoi(T, new T.SphereGeometry(0.11, 16, 10), vlBung, { y: -0.14, z: 0.2, sx: 1, sy: 0.42, sz: 1.3, rx: 0.15, cha: dau });
  const vlRang = boVL.vl(0xffffff, { nham: 0.3 });
  const vlMui = boVL.vl(0x134e4a, { nham: 0.6 });
  for (const ben of [-1, 1]) {
    taoKhoi(T, new T.ConeGeometry(0.018, 0.07, 6), vlRang, { x: ben * 0.07, y: -0.1, z: 0.36, rx: Math.PI, cha: dau });
    taoKhoi(T, new T.SphereGeometry(0.03, 8, 6), vlMui, { x: ben * 0.06, y: 0.03, z: 0.44, cha: dau });
    taoKhoi(T, new T.SphereGeometry(0.07, 12, 8), vlVang, { x: ben * 0.09, y: 0.13, z: 0.17, sx: 1.7, sy: 0.5, sz: 1, rz: ben * 0.3, cha: dau });
    // Vay ma: quat 4 long hai ben ma
    for (let k = 0; k < 4; k++) {
      huongTheo(T, taoKhoi(T, longVu(T, 0.22, 0.11, 0.03), dsBom[k % 3], { x: ben * 0.17, y: -0.03, z: 0.02, cha: dau }),
        new T.Vector3(ben, -0.4 + k * 0.35, -0.6));
    }
  }
  const mat = matThanThanh(T, boVL, { kichThuoc: 0.19, khoangCach: 0.11, xoayY: 0.62 });
  mat.position.set(0, 0.07, 0.2);
  dau.add(mat);
  const an = taoKhoi(T, new T.OctahedronGeometry(0.03, 0), boVL.vl(0xffffff, { phatSang: 0xfde047, cuongDo: 2.4, nham: 0.1 }),
    { y: 0.16, z: 0.19, sy: 1.6, rx: -0.4, cha: dau });
  dsDong.push({ kieu: "nhipSang", doiTuong: an, tu: 1.4, den: 3.2, tocDo: 1.7 });
  // Sung vang dai cong ra sau, 2 nhanh phu
  for (const ben of [-1, 1]) {
    taoKhoi(T, hinhOng(T, [[ben * 0.08, 0.14, -0.04], [ben * 0.17, 0.34, -0.18], [ben * 0.24, 0.52, -0.42], [ben * 0.22, 0.62, -0.7]], (t) => 0.036 * (1 - t * 0.7), 8), vlVang, { cha: dau });
    taoKhoi(T, hinhOng(T, [[ben * 0.17, 0.33, -0.17], [ben * 0.29, 0.4, -0.16], [ben * 0.38, 0.5, -0.22]], (t) => 0.02 * (1 - t * 0.6), 6), vlVang, { cha: dau });
    taoKhoi(T, hinhOng(T, [[ben * 0.23, 0.5, -0.4], [ben * 0.3, 0.6, -0.4], [ben * 0.36, 0.68, -0.48]], (t) => 0.018 * (1 - t * 0.6), 6), vlVang, { cha: dau });
  }
  // Rau dai uon song
  const rau = taoNhom(T, dau);
  const vlRau = boVL.vl(0xfff7d6, { phatSang: M.vang, cuongDo: 1, nham: 0.3 });
  for (const ben of [-1, 1]) {
    taoKhoi(T, hinhOng(T, [[ben * 0.09, -0.02, 0.4], [ben * 0.32, 0.04, 0.44], [ben * 0.55, -0.08, 0.3], [ben * 0.75, 0.02, 0.05], [ben * 0.9, -0.14, -0.2], [ben * 1.0, -0.05, -0.42]],
      (t) => 0.016 * (1 - t * 0.7), 5), vlRau, { cha: rau });
  }
  dsDong.push({ kieu: "vayY", doiTuong: rau, bienDo: 0.08, tocDo: 1.6 });
  // Bom long hong quanh gay
  const bom = taoNhom(T, dau, 0, 0.04, -0.14);
  for (let k = 0; k < 13; k++) {
    const a = -1.65 + k * 0.275;
    huongTheo(T, taoKhoi(T, longVu(T, 0.4 - Math.abs(a) * 0.06, 0.15, 0.04), dsBom[k % 3],
      { x: Math.sin(a) * 0.17, y: Math.cos(a) * 0.12, cha: bom }), new T.Vector3(Math.sin(a) * 0.8, Math.cos(a) * 0.6 + 0.2, -1));
  }
  dsDong.push({ kieu: "vayX", doiTuong: bom, bienDo: 0.1, tocDo: 2 });
  gopTheoVatLieu(bom);

  // Canh rong: mang 2 lop do - cam giang giua 4 xuong ngon vang, mep sau luon vom, vuot o co tay
  const vlMang = boVL.vl(0xdc2626, { nham: 0.4, phatSang: 0x9f1239, cuongDo: 0.4, haiMat: true });
  const vlMang2 = boVL.vl(M.cam, { nham: 0.35, phatSang: M.cam, cuongDo: 0.6, haiMat: true });
  const vlVuot = boVL.vl(0xfffbeb, { kimLoai: 0.5, nham: 0.2, phatSang: 0xfde68a, cuongDo: 0.4 });
  function hinhMang(ben, k) {
    const W = [ben * 0.9 * k, 0.9 * k];
    const F = [[2.0, 1.5], [2.15, 0.75], [1.85, 0.05], [1.2, -0.4]].map(([x, y]) => [ben * x * k, y * k]);
    const sh = new T.Shape();
    sh.moveTo(0, 0);
    sh.lineTo(...W);
    sh.lineTo(...F[0]);
    for (let i = 1; i < F.length; i++) {
      const [x0, y0] = F[i - 1], [x1, y1] = F[i];
      sh.quadraticCurveTo(((x0 + x1) / 2) * 0.8 + W[0] * 0.2, ((y0 + y1) / 2) * 0.8 + W[1] * 0.2, x1, y1);
    }
    sh.quadraticCurveTo(ben * 0.6 * k, -0.12 * k, ben * 0.12 * k, -0.2 * k);
    sh.closePath();
    return { geom: new T.ShapeGeometry(sh, 8), W, F };
  }
  for (const ben of [-1, 1]) {
    const canh = taoNhom(T, rong, 0.25 + ben * 0.3, 1.35, 0.05);
    canh.rotation.y = ben * 0.22;
    const { geom, W, F } = hinhMang(ben, 1);
    taoKhoi(T, geom, vlMang, { z: -0.02, cha: canh });
    taoKhoi(T, hinhMang(ben, 0.75).geom, vlMang2, { x: ben * 0.1, y: 0.05, z: 0.01, cha: canh });
    taoKhoi(T, hinhOng(T, [[0, 0, 0], [W[0] * 0.5, W[1] * 0.6, 0.04], [W[0], W[1], 0]], (t) => 0.075 - t * 0.025, 8), vlVang, { cha: canh });
    F.forEach(([fx, fy], i) => {
      taoKhoi(T, hinhOng(T, [[W[0], W[1], 0], [(W[0] + fx) / 2, (W[1] + fy) / 2 + 0.06, 0.03], [fx, fy, 0]], (t) => (0.045 - i * 0.004) * (1 - t * 0.7), 6), vlVang, { cha: canh });
    });
    taoKhoi(T, new T.SphereGeometry(0.08, 12, 10), vlVang, { x: W[0], y: W[1], cha: canh });
    huongTheo(T, taoKhoi(T, new T.ConeGeometry(0.035, 0.18, 8), vlVuot, { x: W[0], y: W[1] + 0.1, cha: canh }), new T.Vector3(-ben * 0.3, 1, 0));
    gopTheoVatLieu(canh);
    dsDong.push({ kieu: "vayZ", doiTuong: canh, rz0: ben * 0.1, bienDo: 0.16, tocDo: 1.4, pha: ben > 0 ? 0 : Math.PI });
  }

  // May cuon xoan oc duoi than, xoay cham
  const may = taoNhom(T, goc);
  const vlMay = boVL.vl(0xf0f9ff, { nham: 0.9, phatSang: 0xbae6fd, cuongDo: 0.35 });
  const vlMay2 = boVL.vl(0xbae6fd, { nham: 0.9, phatSang: 0x7dd3fc, cuongDo: 0.3 });
  const gMay = new T.SphereGeometry(1, 12, 8);
  for (let i = 0; i < 44; i++) {
    const u = i / 43;
    const a = u * Math.PI * 3.2;
    const rv = 1.45 - u * 0.95;
    const s = 0.14 + 0.12 * Math.sin(u * Math.PI) + (i % 3) * 0.03;
    taoKhoi(T, gMay, i % 4 ? vlMay : vlMay2,
      { x: Math.cos(a) * rv, y: 0.12 + s * 0.4 + Math.sin(u * Math.PI) * 0.08, z: Math.sin(a) * rv, sx: s * 1.3, sy: s * 0.75, sz: s, cha: may });
  }
  gopTheoVatLieu(may);
  dsDong.push({ kieu: "xoayY", doiTuong: may, tocDo: 0.12 });

  // Cau nang luong tu sac truoc nguc, giua 2 chan truoc: loi trang, vo vang trong, 3 vanh xoay, 4 ngoc nguyen to bay quanh
  const cau = taoNhom(T, goc, -0.05, 1.4, 2.1);
  dsDong.push({ kieu: "bay", doiTuong: cau, y0: 1.4, bienDo: 0.08, tocDo: 1.3, pha: 1 });
  const loi = taoKhoi(T, new T.SphereGeometry(0.2, 20, 14), boVL.vl(0xffffff, { phatSang: 0xfff7d6, cuongDo: 3, nham: 0.1 }), { cha: cau });
  dsDong.push({ kieu: "nhipSang", doiTuong: loi, tu: 2.2, den: 4, tocDo: 2.4, bienDo: 0.25 });
  const vo = taoKhoi(T, new T.SphereGeometry(0.4, 28, 20), boVL.vl(0xfbbf24, { phatSang: 0xf59e0b, cuongDo: 1.8, nham: 0.05, trongSuot: 0.5 }), { cha: cau });
  const quang = taoNhom(T, cau);
  quang.scale.setScalar(2.2);
  const quangTrong = quangSang(T, 0xffd166, 0.85);
  quang.add(quangTrong);
  dsDong.push({ kieu: "nhipSang", doiTuong: quangTrong, tocDo: 2.4, bienDo: 0.35 });
  const quangNgoai = quangSang(T, 0xf97316, 0.4);
  quangNgoai.scale.setScalar(1.8);
  quang.add(quangNgoai);
  dsDong.push({ kieu: "nhipSang", doiTuong: vo, tu: 1, den: 2.2, tocDo: 1.6 });
  const NT4 = [0x4ade80, 0x38bdf8, 0xf97316, 0x2dd4bf];
  NT4.slice(0, 3).forEach((m, i) => {
    const vanh = taoNhom(T, cau);
    vanh.rotation.set(i * 1.05 + 0.3, 0, i * 0.7);
    taoKhoi(T, new T.TorusGeometry(0.55 + i * 0.07, 0.018, 6, 64), boVL.vl(m, { phatSang: m, cuongDo: 1.8, nham: 0.2 }), { cha: vanh });
    dsDong.push({ kieu: i % 2 ? "xoayZ" : "xoayY", doiTuong: vanh, tocDo: 1.2 + i * 0.5 });
  });
  const quy = taoNhom(T, cau);
  NT4.forEach((m, i) => {
    const a = (i / 4) * Math.PI * 2;
    const h = taoKhoi(T, new T.IcosahedronGeometry(0.12, 1), boVL.vl(m, { phatSang: m, cuongDo: 1.6, nham: 0.2 }),
      { x: Math.cos(a) * 0.85, y: Math.sin(a * 2) * 0.2, z: Math.sin(a) * 0.85, cha: quy });
    h.castShadow = false;
    dsDong.push({ kieu: "nhipSang", doiTuong: h, tu: 1.4, den: 3, tocDo: 1.5 + i * 0.3, bienDo: 0.3 });
  });
  dsDong.push({ kieu: "xoayY", doiTuong: quy, tocDo: 0.9 });

  themHatSang(T, goc, boVL, dsDong, { soHat: 24, rVong: 2.2, yTu: 0.3, yDen: 2.9, mau: 0xfde047, kichThuoc: 0.04 });
  vongDat(T, goc, boVL, dsDong, { r: 1.5, mau: M.vang });
}

export const THU_TRUM = [
  { ma: "gio-S-1", ten: "Đại Bàng Gió Hræsvelgr", hang: "S", nt: "gio", dung: dungHraesvelgr },
  { ma: "trum-TONG", ten: "Hoàng Long Tứ Sắc", hang: "TRUM", nt: "tong", dung: dungHoangLong },
];
