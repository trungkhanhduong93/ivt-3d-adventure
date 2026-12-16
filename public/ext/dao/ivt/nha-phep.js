import { vatLieu, vatLieuPhatSang } from "../chung/vat-lieu.js";
import { gopHinh } from "../chung/hinh.js";
import { dangKy } from "../chung/hoat-canh.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";
import { NHA_PHEP, DUONG_IVT } from "./cho.js";

const MAU_THAN = [0xfef3c7, 0xfde68a, 0xfef9eb, 0xf5ebd6];
const MAU_MAI = [0xb91c1c, 0xa855f7, 0x059669, 0xb91c1c, 0xa855f7, 0xb91c1c, 0x059669, 0xa855f7];

const CAU_HINH_NHA = [
  { cao: 3.0, r: 1.85, kieuMai: "tron", soCuaSo: 3, benOngKhoi: 1, nghieng: 0.9, lechGoc: 0.08 },
  { cao: 3.3, r: 1.95, kieuMai: "chop", soCuaSo: 3, benOngKhoi: -1, nghieng: 1.1, lechGoc: -0.1 },
  { cao: 2.7, r: 1.65, kieuMai: "tron", soCuaSo: 2, benOngKhoi: 1, nghieng: 0.75, lechGoc: 0.12 },
  { cao: 3.1, r: 1.8, kieuMai: "chop", soCuaSo: 3, benOngKhoi: -1, nghieng: 0.95, lechGoc: -0.07 },
  { cao: 2.85, r: 1.72, kieuMai: "tron", soCuaSo: 3, benOngKhoi: -1, nghieng: 1.0, lechGoc: 0.09 },
  { cao: 3.4, r: 2.0, kieuMai: "chop", soCuaSo: 3, benOngKhoi: 1, nghieng: 0.85, lechGoc: -0.11 },
  { cao: 2.6, r: 1.6, kieuMai: "chop", soCuaSo: 2, benOngKhoi: -1, nghieng: 1.05, lechGoc: 0.1 },
  { cao: 3.2, r: 1.9, kieuMai: "tron", soCuaSo: 3, benOngKhoi: 1, nghieng: 0.8, lechGoc: -0.08 },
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

function dungMotNha(T, dsThuong, dsPhatSang, muc) {
  const { x, z, goc, kieuMai, cao, r, mauThan, mauMai, soCuaSo, benOngKhoi, nghieng } = muc;
  const dat = (ds, h, mau = null) => ds.push({ hinh: h, x, y: 0, z, ry: goc, mau });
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
  const rMai = Math.min(2.82, r * 1.44);
  const mangNam = new T.CylinderGeometry(rMai * 0.98, r * 0.87, 0.34, 10);
  mangNam.translate(0, yNoi - 0.02, 0);
  dat(dsThuong, mangNam, 0xfef3c7);

  // Mai nam
  const mauCham = mauMai === 0xb91c1c ? 0xffffff : 0xfef9eb;
  if (kieuMai === "tron") {
    const tyLeY = 0.68 + nghieng * 0.06;
    const nghiengZ = benOngKhoi * 0.06 * nghieng;
    const mu = new T.SphereGeometry(rMai, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.54);
    mu.scale(1, tyLeY, 1);
    mu.rotateZ(nghiengZ);
    mu.translate(0, yNoi + 0.08, 0);
    dat(dsThuong, mu, mauMai);
    datCham(T, dsThuong, x, z, goc, 0, yNoi + 0.08, 0, rMai * 0.99, tyLeY, nghiengZ, CHAM_TRON, mauCham);
  } else {
    const tyLeVanh = 0.44;
    const vanh = new T.SphereGeometry(rMai, 12, 5, 0, Math.PI * 2, 0, Math.PI * 0.44);
    vanh.scale(1, tyLeVanh, 1);
    vanh.translate(0, yNoi + 0.06, 0);
    dat(dsThuong, vanh, mauMai);
    datCham(T, dsThuong, x, z, goc, 0, yNoi + 0.06, 0, rMai * 0.99, tyLeVanh, 0, CHAM_CHOP, mauCham);

    const nghiengChop = benOngKhoi * 0.18 * nghieng;
    const giua = new T.CylinderGeometry(rMai * 0.34, rMai * 0.78, 1.35, 10);
    giua.rotateZ(nghiengChop);
    giua.translate(-Math.sin(nghiengChop) * 0.45, yNoi + 0.85, 0);
    dat(dsThuong, giua, mauMai);

    const dinh = new T.ConeGeometry(rMai * 0.36, 1.25, 9);
    dinh.rotateZ(nghiengChop * 2.1);
    dinh.translate(-Math.sin(nghiengChop) * 1.15, yNoi + 1.85, 0);
    dat(dsThuong, dinh, mauMai);
  }

  // Cua go vom quay ve +Z
  const zCua = r * 0.95;
  const khungThang = new T.BoxGeometry(0.96, 1.08, 0.22);
  khungThang.translate(0, 0.28 + 0.54, zCua);
  dat(dsThuong, khungThang, 0x5c3317);

  const khungVom = new T.CylinderGeometry(0.48, 0.48, 0.22, 10);
  khungVom.rotateX(Math.PI * 0.5);
  khungVom.translate(0, 0.28 + 1.08, zCua);
  dat(dsThuong, khungVom, 0x5c3317);

  const canhThang = new T.BoxGeometry(0.76, 1.0, 0.24);
  canhThang.translate(0, 0.28 + 0.5, zCua + 0.02);
  dat(dsThuong, canhThang, 0xb7794b);

  const canhVom = new T.CylinderGeometry(0.38, 0.38, 0.24, 10);
  canhVom.rotateX(Math.PI * 0.5);
  canhVom.translate(0, 0.28 + 1.0, zCua + 0.02);
  dat(dsThuong, canhVom, 0xb7794b);

  const tayNam = new T.IcosahedronGeometry(0.08, 0);
  tayNam.translate(0.22, 0.28 + 0.66, zCua + 0.16);
  dat(dsThuong, tayNam, 0xf59e0b);

  // Bac da truoc cua
  const bacTren = new T.BoxGeometry(1.12, 0.24, 0.46);
  bacTren.translate(0, 0.12, r + 0.22);
  dat(dsThuong, bacTren, 0xb8b2a7);

  const bacDuoi = new T.BoxGeometry(1.24, 0.12, 0.44);
  bacDuoi.translate(0, 0.06, r + 0.62);
  dat(dsThuong, bacDuoi, 0xa8a29e);

  // 2-3 cua so tron phat sang vang am
  const gocCuaSo = soCuaSo === 2
    ? [1.28, -1.28]
    : [1.14, -1.14, 2.52 * benOngKhoi];
  const yCuaSo = 0.28 + cao * 0.54;
  const rCuaSo = r * 0.94;

  for (let i = 0; i < gocCuaSo.length; i++) {
    const a = gocCuaSo[i];
    const sa = Math.sin(a);
    const ca = Math.cos(a);

    const khungSo = new T.CylinderGeometry(0.36, 0.36, 0.18, 10);
    khungSo.rotateX(Math.PI * 0.5);
    khungSo.rotateY(a);
    khungSo.translate(sa * rCuaSo, yCuaSo, ca * rCuaSo);
    dat(dsThuong, khungSo, 0x78350f);

    const nanNgang = new T.BoxGeometry(0.54, 0.05, 0.24);
    nanNgang.rotateY(a);
    nanNgang.translate(sa * (rCuaSo + 0.02), yCuaSo, ca * (rCuaSo + 0.02));
    dat(dsThuong, nanNgang, 0x78350f);

    const nanDoc = new T.BoxGeometry(0.05, 0.54, 0.24);
    nanDoc.rotateY(a);
    nanDoc.translate(sa * (rCuaSo + 0.02), yCuaSo, ca * (rCuaSo + 0.02));
    dat(dsThuong, nanDoc, 0x78350f);

    const kinhSang = new T.CylinderGeometry(0.27, 0.27, 0.21, 10);
    kinhSang.rotateX(Math.PI * 0.5);
    kinhSang.rotateY(a);
    kinhSang.translate(sa * (rCuaSo + 0.02), yCuaSo, ca * (rCuaSo + 0.02));
    dat(dsPhatSang, kinhSang);
  }

  // Ong khoi cong ben hong mai
  const lxGoc = benOngKhoi * r * 0.66;
  const lzGoc = -r * 0.32;
  const ongDuoi = new T.CylinderGeometry(0.22, 0.27, 1.05, 7);
  ongDuoi.rotateZ(-benOngKhoi * 0.32);
  ongDuoi.rotateX(-0.12);
  ongDuoi.translate(lxGoc + benOngKhoi * 0.16, yNoi + 0.78, lzGoc - 0.06);
  dat(dsThuong, ongDuoi, 0x78716c);

  const ongTren = new T.CylinderGeometry(0.24, 0.22, 0.74, 7);
  ongTren.rotateZ(-benOngKhoi * 0.08);
  ongTren.translate(lxGoc + benOngKhoi * 0.34, yNoi + 1.46, lzGoc - 0.1);
  dat(dsThuong, ongTren, 0x8c857d);

  const miengOng = new T.CylinderGeometry(0.31, 0.26, 0.18, 7);
  const lxMieng = lxGoc + benOngKhoi * 0.37;
  const lzMieng = lzGoc - 0.1;
  miengOng.translate(lxMieng, yNoi + 1.84, lzMieng);
  dat(dsThuong, miengOng, 0x57534e);

  const c = Math.cos(goc);
  const s = Math.sin(goc);
  return {
    xKhoi: x + lxMieng * c + lzMieng * s,
    yKhoi: yNoi + 1.96,
    zKhoi: z - lxMieng * s + lzMieng * c,
  };
}

export function dungNhaPhep(ivtx, nhom) {
  const T = ivtx.THREE;
  const dsThuong = [];
  const dsPhatSang = [];
  const danhSachOngKhoi = [];

  for (let i = 0; i < NHA_PHEP.length; i++) {
    const [x, z] = NHA_PHEP[i];
    const cfg = CAU_HINH_NHA[i % CAU_HINH_NHA.length];
    const goc = gocVeDuong(x, z) + cfg.lechGoc;

    const mieng = dungMotNha(T, dsThuong, dsPhatSang, {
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
    });
    danhSachOngKhoi.push(mieng);

    vatCan(ivtx, x, z, 2.4);
    ghiTrangTri("IVT", x, z);
  }

  const meshThuong = new T.Mesh(
    gopHinh(T, dsThuong),
    vatLieu(T, null, { nham: 0.82 })
  );
  meshThuong.castShadow = true;
  meshThuong.receiveShadow = true;
  nhom.add(meshThuong);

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
  meshKhoi.frustumCulled = false;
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

  let gio = 0;
  dangKy("IVT", (dt) => {
    gio += dt;
    capNhatKhoi(gio);
  }, { nang: true });
}
