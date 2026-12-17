// Đèn lồng bay, pha lê, nấm sáng, đom đóm trên Đảo Kho IVT (việc IVT-DEN).
import {
  PHA_LE,
  NHA_PHEP,
  THAP_PHEP,
  VONG_PHEP,
  DUONG_IVT,
  TRAM_IVT,
} from "./cho.js";
import { vatLieu, vatLieuPhatSang } from "../chung/vat-lieu.js";
import { gopHinh } from "../chung/hinh.js";
import { lapVat } from "../chung/lap.js";
import { dangKy } from "../chung/hoat-canh.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";

const MAU_PHEP = [0x38bdf8, 0x38a3e8, 0xf7934a];
const MAU_DA = [0x7c768a, 0x8e889c, 0x6b667a];
const NHA_VA_THAP = [...NHA_PHEP, THAP_PHEP, VONG_PHEP];

function taoBoNgauNhien(seed = 202616) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function khoangCachDoan(px, pz, a, b) {
  const vx = b[0] - a[0];
  const vz = b[1] - a[1];
  const wx = px - a[0];
  const wz = pz - a[1];
  const len2 = vx * vx + vz * vz;
  const t = len2 > 0 ? Math.max(0, Math.min(1, (wx * vx + wz * vz) / len2)) : 0;
  return Math.hypot(px - (a[0] + t * vx), pz - (a[1] + t * vz));
}

function cachDuong(px, pz) {
  let minD = Infinity;
  for (let i = 0; i < DUONG_IVT.length; i++) {
    const duong = DUONG_IVT[i];
    for (let j = 0; j < duong.length - 1; j++) {
      const d = khoangCachDoan(px, pz, duong[j], duong[j + 1]);
      if (d < minD) minD = d;
    }
  }
  return minD;
}

function cachTram(px, pz) {
  let minD = Infinity;
  for (let i = 0; i < TRAM_IVT.length; i++) {
    const d = Math.hypot(px - TRAM_IVT[i][0], pz - TRAM_IVT[i][1]);
    if (d < minD) minD = d;
  }
  return minD;
}

function laCheDoUltra() {
  const mode = window.IVTX?.perf?.() || localStorage.getItem("ivt_perf_mode") || "high";
  return mode === "ultra";
}

function taoHinhDenLong(T) {
  const hinhThan = gopHinh(T, [
    { hinh: new T.CylinderGeometry(0.32, 0.32, 0.30, 6), y: 0 },
    { hinh: new T.CylinderGeometry(0.22, 0.32, 0.16, 6), y: 0.23 },
    { hinh: new T.CylinderGeometry(0.32, 0.22, 0.16, 6), y: -0.23 },
  ]);

  const dsKhung = [
    { hinh: new T.ConeGeometry(0.38, 0.18, 6), y: 0.39, mau: 0x2a3a4d },
    { hinh: new T.CylinderGeometry(0.06, 0.06, 0.12, 6), y: 0.51, mau: 0xfbbf24 },
    { hinh: new T.CylinderGeometry(0.24, 0.20, 0.08, 6), y: -0.34, mau: 0x2a3a4d },
    { hinh: new T.ConeGeometry(0.08, 0.22, 5), y: -0.47, rx: Math.PI, mau: 0xf59e0b },
  ];
  for (let i = 0; i < 6; i++) {
    const goc = (i * Math.PI) / 3;
    dsKhung.push({
      hinh: new T.CylinderGeometry(0.022, 0.022, 0.62, 4),
      x: Math.cos(goc) * 0.31,
      z: Math.sin(goc) * 0.31,
      mau: 0x22303f,
    });
  }
  const hinhKhung = gopHinh(T, dsKhung);
  return { hinhThan, hinhKhung };
}

function boTriDenLong(T, nhom, rnd) {
  const dsDen = [];
  let demBen = 0;

  for (let i = 0; i < DUONG_IVT.length; i++) {
    const duong = DUONG_IVT[i];
    for (let j = 0; j < duong.length - 1; j++) {
      const a = duong[j];
      const b = duong[j + 1];
      const dx = b[0] - a[0];
      const dz = b[1] - a[1];
      const len = Math.hypot(dx, dz);
      if (len < 1) continue;

      const ux = dx / len;
      const uz = dz / len;
      const nx = -uz;
      const nz = ux;
      const buocDau = len < 6 ? len * 0.5 : 3.5;

      for (let d = buocDau; d <= len - 1.5; d += 7) {
        const bx = a[0] + ux * d;
        const bz = a[1] + uz * d;
        const ben = demBen % 2 === 0 ? 1 : -1;
        demBen++;

        let px = bx + nx * 1.8 * ben;
        let pz = bz + nz * 1.8 * ben;
        if (cachDuong(px, pz) < 1.4) {
          px = bx - nx * 1.8 * ben;
          pz = bz - nz * 1.8 * ben;
        }
        if (cachDuong(px, pz) < 1.4 || cachTram(px, pz) < 4) continue;

        let trung = false;
        for (let k = 0; k < dsDen.length; k++) {
          if (Math.hypot(px - dsDen[k].x, pz - dsDen[k].z) < 3.4) {
            trung = true;
            break;
          }
        }
        if (trung) continue;

        dsDen.push({
          x: px,
          y: 3.16 + rnd() * 0.28,
          z: pz,
          ry: rnd() * Math.PI * 2,
        });
      }
    }
  }

  const { hinhThan, hinhKhung } = taoHinhDenLong(T);
  const vlThan = vatLieuPhatSang(T, 0xff9f2e, 1.4);
  const vlKhung = vatLieu(T, null, { nham: 0.55, kimLoai: 0.3 });

  const meshThan = lapVat(T, hinhThan, vlThan, dsDen);
  const meshKhung = lapVat(T, hinhKhung, vlKhung, dsDen);
  nhom.add(meshThan, meshKhung);

  // Luu vi tri goc theo so luong that mesh.count (ultra da giam nua)
  const soDen = Math.min(meshThan.count, meshKhung.count);
  const gocDen = [];
  const matTam = new T.Matrix4();
  const posTam = new T.Vector3();
  const quatTam = new T.Quaternion();
  const scaleTam = new T.Vector3();
  const eulerTam = new T.Euler();

  for (let i = 0; i < soDen; i++) {
    meshThan.getMatrixAt(i, matTam);
    matTam.decompose(posTam, quatTam, scaleTam);
    eulerTam.setFromQuaternion(quatTam);
    gocDen.push({
      x: posTam.x,
      y: posTam.y,
      z: posTam.z,
      ry: eulerTam.y,
      pha: i * 1.17 + rnd() * 0.6,
      tocDo: 1.35 + (i % 3) * 0.25,
      bienDo: 0.11 + (i % 2) * 0.04,
    });
  }

  return { meshThan, meshKhung, gocDen };
}

function boTriPhaLe(ivtx, T, nhom, rnd) {
  const dsDe = [];
  const dsPhaLe = [];
  const hinhBatDien = new T.OctahedronGeometry(0.26, 0);
  const hinhDaVien = new T.DodecahedronGeometry(0.32, 0);

  for (let idx = 0; idx < PHA_LE.length; idx++) {
    const [cx, cz] = PHA_LE[idx];
    ghiTrangTri("IVT", cx, cz);
    vatCan(ivtx, cx, cz, 1.2);

    // De da nho quanh cum pha le
    dsDe.push({
      hinh: new T.CylinderGeometry(0.76, 0.96, 0.24, 6),
      x: cx,
      y: 0.12,
      z: cz,
      ry: rnd() * Math.PI,
      mau: MAU_DA[idx % MAU_DA.length],
    });
    for (let d = 0; d < 3; d++) {
      const gocDa = (d * Math.PI * 2) / 3 + rnd() * 0.6;
      const rDa = 0.64 + rnd() * 0.20;
      dsDe.push({
        hinh: hinhDaVien,
        x: cx + Math.cos(gocDa) * rDa,
        y: 0.10,
        z: cz + Math.sin(gocDa) * rDa,
        rx: (rnd() - 0.5) * 0.3,
        ry: rnd() * Math.PI,
        rz: (rnd() - 0.5) * 0.3,
        sx: 0.85 + rnd() * 0.35,
        sy: 0.48 + rnd() * 0.2,
        sz: 0.85 + rnd() * 0.35,
        mau: MAU_DA[(idx + d + 1) % MAU_DA.length],
      });
    }

    // Cum 4-5 khoi bat dien thon, nghieng khac nhau, cao 0.8-2.4
    const soKhoi = 4 + (idx % 2);
    for (let k = 0; k < soKhoi; k++) {
      const laChinh = k === 0;
      const cao = laChinh ? 1.7 + rnd() * 0.7 : 0.8 + rnd() * 0.8;
      const rong = laChinh ? 0.95 + rnd() * 0.25 : 0.62 + rnd() * 0.28;
      const gocKhoi = ((k - 1) * Math.PI * 2) / Math.max(1, soKhoi - 1) + rnd() * 0.5;
      const lechTam = laChinh ? 0.08 : 0.28 + rnd() * 0.24;
      const ox = Math.cos(gocKhoi) * lechTam;
      const oz = Math.sin(gocKhoi) * lechTam;
      const nghieng = laChinh ? 0.08 + rnd() * 0.08 : 0.18 + rnd() * 0.24;

      dsPhaLe.push({
        hinh: hinhBatDien,
        x: cx + ox,
        y: 0.14 + cao * 0.38,
        z: cz + oz,
        rx: Math.sin(gocKhoi) * nghieng,
        ry: rnd() * Math.PI,
        rz: -Math.cos(gocKhoi) * nghieng,
        sx: rong,
        sy: cao / 0.52,
        sz: rong,
        mau: MAU_PHEP[(idx + k) % MAU_PHEP.length],
      });
    }
  }

  const meshDe = new T.Mesh(gopHinh(T, dsDe), vatLieu(T, null, { nham: 0.9, kimLoai: 0.05 }));
  const meshPhaLe = new T.Mesh(
    gopHinh(T, dsPhaLe),
    vatLieu(T, null, { nham: 0.2, kimLoai: 0.12, phatSang: 0x233a5c })
  );
  nhom.add(meshDe, meshPhaLe);
}

function hopLeNam(x, z, dsNam) {
  if (cachDuong(x, z) < 1.4 || cachTram(x, z) < 4) return false;
  for (let i = 0; i < PHA_LE.length; i++) {
    if (Math.hypot(x - PHA_LE[i][0], z - PHA_LE[i][1]) < 1.35) return false;
  }
  for (let i = 0; i < NHA_VA_THAP.length; i++) {
    if (Math.hypot(x - NHA_VA_THAP[i][0], z - NHA_VA_THAP[i][1]) < 3.15) return false;
  }
  for (let i = 0; i < dsNam.length; i++) {
    if (Math.hypot(x - dsNam[i].x, z - dsNam[i].z) < 0.24) return false;
  }
  return true;
}

function themNhomNam(dsNam, ax, az, rMin, rMax, soMucTieu, rnd) {
  for (let thu = 0; thu < 14; thu++) {
    const gocNhom = rnd() * Math.PI * 2;
    const rNhom = rMin + (rMax - rMin) * 0.5;
    const gx = ax + Math.cos(gocNhom) * rNhom;
    const gz = az + Math.sin(gocNhom) * rNhom;
    if (!hopLeNam(gx, gz, dsNam)) continue;

    const tam = [];
    for (let i = 0; i < 16 && tam.length < soMucTieu; i++) {
      const goc = rnd() * Math.PI * 2;
      const r = i === 0 ? 0 : 0.18 + rnd() * 0.36;
      const nx = gx + Math.cos(goc) * r;
      const nz = gz + Math.sin(goc) * r;
      const d = Math.hypot(nx - ax, nz - az);
      if (d < rMin || d > rMax) continue;
      if (!hopLeNam(nx, nz, dsNam) || !hopLeNam(nx, nz, tam)) continue;
      tam.push({
        x: nx,
        y: 0,
        z: nz,
        ry: rnd() * Math.PI * 2,
        s: 0.48 + rnd() * 0.47,
      });
    }
    if (tam.length >= 3) {
      dsNam.push(...tam);
      return;
    }
  }
}

function boTriNamSang(T, nhom, rnd) {
  const dsNam = [];
  const chiSoPhaLe = [0, 2, 4, 6, 8, 10];
  for (let i = 0; i < chiSoPhaLe.length && dsNam.length < 22; i++) {
    const [ax, az] = PHA_LE[chiSoPhaLe[i]];
    themNhomNam(dsNam, ax, az, 1.55, 2.35, i % 2 === 0 ? 4 : 3, rnd);
  }
  for (let i = 0; i < NHA_PHEP.length && dsNam.length < 37; i++) {
    const [ax, az] = NHA_PHEP[i];
    themNhomNam(dsNam, ax, az, 3.2, 4.0, i % 2 === 0 ? 3 : 4, rnd);
  }

  const hinhThan = new T.CylinderGeometry(0.055, 0.085, 0.52, 6);
  hinhThan.translate(0, 0.26, 0);
  const hinhMu = gopHinh(T, [
    { hinh: new T.CylinderGeometry(0.08, 0.25, 0.20, 7), y: 0.58 },
    { hinh: new T.CylinderGeometry(0.25, 0.21, 0.06, 7), y: 0.47 },
  ]);

  const vlThan = vatLieu(T, 0xfef3c7, { nham: 0.78 });
  const vlMu = vatLieu(T, 0xffffff, { nham: 0.28, kimLoai: 0.05, phatSang: 0x24395e });

  const meshThan = lapVat(T, hinhThan, vlThan, dsNam);
  const meshMu = lapVat(T, hinhMu, vlMu, dsNam);

  const mauTam = new T.Color();
  for (let i = 0; i < meshMu.count; i++) {
    mauTam.set(MAU_PHEP[i % MAU_PHEP.length]);
    meshMu.setColorAt(i, mauTam);
  }
  if (meshMu.instanceColor) meshMu.instanceColor.needsUpdate = true;

  nhom.add(meshThan, meshMu);
}

function taoDomDom(T, nhom, rnd) {
  const so = 60;
  const hinh = new T.OctahedronGeometry(0.14, 0);
  const vl = vatLieuPhatSang(T, 0xd9ff26, 1.8);
  const mesh = new T.InstancedMesh(hinh, vl, so);
  mesh.frustumCulled = true;

  const gocHat = [];
  const obj = new T.Object3D();
  for (let i = 0; i < so; i++) {
    const x = -48 + rnd() * 114;
    const y = 0.85 + rnd() * 1.9;
    const z = -40 + rnd() * 80;
    const pha = rnd() * Math.PI * 2;
    gocHat.push({
      x,
      y,
      z,
      pha,
      tocDo: 0.65 + rnd() * 0.75,
      banKinh: 0.6 + rnd() * 0.9,
    });
    obj.position.set(x, y, z);
    obj.updateMatrix();
    mesh.setMatrixAt(i, obj.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  if (mesh.boundingSphere) mesh.boundingSphere.radius += 2;

  const capNhatHienThi = () => {
    mesh.visible = !laCheDoUltra();
  };
  capNhatHienThi();
  document.addEventListener("ivtx:perf", capNhatHienThi);

  nhom.add(mesh);
  return { mesh, gocHat };
}

export function dungDenPhep(ivtx, nhom) {
  const T = ivtx.THREE;
  const rnd = taoBoNgauNhien(202616);

  const den = boTriDenLong(T, nhom, rnd);
  boTriPhaLe(ivtx, T, nhom, rnd);
  boTriNamSang(T, nhom, rnd);
  const domDom = taoDomDom(T, nhom, rnd);

  const obj = new T.Object3D();
  let gio = 0;
  dangKy(
    "IVT",
    (dt) => {
      gio += dt;

      const soDen = den.gocDen.length;
      for (let i = 0; i < soDen; i++) {
        const d = den.gocDen[i];
        const yMoi = d.y + Math.sin(gio * d.tocDo + d.pha) * d.bienDo;
        obj.position.set(d.x, yMoi, d.z);
        obj.rotation.set(0, d.ry + Math.sin(gio * 0.7 + d.pha) * 0.14, 0);
        obj.scale.setScalar(1);
        obj.updateMatrix();
        den.meshThan.setMatrixAt(i, obj.matrix);
        den.meshKhung.setMatrixAt(i, obj.matrix);
      }
      den.meshThan.instanceMatrix.needsUpdate = true;
      den.meshKhung.instanceMatrix.needsUpdate = true;

      if (domDom.mesh.visible) {
        const soHat = domDom.gocHat.length;
        for (let i = 0; i < soHat; i++) {
          const h = domDom.gocHat[i];
          const goc = gio * h.tocDo + h.pha;
          const xMoi = h.x + Math.cos(goc) * h.banKinh;
          const zMoi = h.z + Math.sin(goc * 0.83) * h.banKinh;
          const yMoi = Math.max(0.6, Math.min(3.0, h.y + Math.sin(goc * 1.4) * 0.25));
          const sc = 0.6 + 0.4 * Math.sin(gio * 2.6 + h.pha);
          obj.position.set(xMoi, yMoi, zMoi);
          obj.rotation.set(goc, goc * 0.7, 0);
          obj.scale.setScalar(sc);
          obj.updateMatrix();
          domDom.mesh.setMatrixAt(i, obj.matrix);
        }
        domDom.mesh.instanceMatrix.needsUpdate = true;
      }
    },
    { nang: true }
  );
}
