// Cong vom, tham hoa sang, da lat phat quang, dao da bay tren Dao Kho IVT (viec IVT-CANH).
import {
  CONG_PHEP,
  DAO_BAY,
  DUONG_IVT,
  NHA_PHEP,
  PHA_LE,
  THAP_PHEP,
  TRAM_IVT,
  VONG_PHEP,
} from "./cho.js";
import { vatLieu, vatLieuPhatSang } from "../chung/vat-lieu.js";
import { gopHinh } from "../chung/hinh.js";
import { lapVat } from "../chung/lap.js";
import { dangKy } from "../chung/hoat-canh.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";

const MAU_CANH_HOA = [0xf9a8d4, 0xd8b4fe, 0x93c5fd, 0xa7f3d0, 0xfde68a];
const MAU_LA_HOA = [0x6ee7b7, 0x86efac, 0x4ade80];
const MAU_NHUY = [0xfef08a, 0xfbcfe8, 0xa5f3fc];
const MAU_DA_LAT = [0x6b667a, 0x7c768a, 0x5c576b];
const MAU_DA_CONG = [0x7c768a, 0x8e889c, 0x6b667a];
const MAU_REU = [0x5fa85c, 0x7cc35a, 0x4ade80];
const MAU_TAN_TIM = [0xc084fc, 0xd8b4fe, 0xa855f7];

function taoBoNgauNhien(seed = 202619) {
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

function cachDanhSach(px, pz, ds) {
  let minD = Infinity;
  for (let i = 0; i < ds.length; i++) {
    const d = Math.hypot(px - ds[i][0], pz - ds[i][1]);
    if (d < minD) minD = d;
  }
  return minD;
}

function cachChanCong(px, pz) {
  let minD = Infinity;
  for (let i = 0; i < CONG_PHEP.length; i++) {
    const [cx, cz, ry = 0] = CONG_PHEP[i];
    const s = Math.sin(ry);
    const c = Math.cos(ry);
    for (const lz of [-2.4, 2.4]) {
      const wx = cx + s * lz;
      const wz = cz + c * lz;
      const d = Math.hypot(px - wx, pz - wz);
      if (d < minD) minD = d;
    }
  }
  return minD;
}

function oTrongSong(px) {
  return px > 3.4 && px < 10.6;
}

function taoTextureBienCong(T) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#5c341e";
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = "#f5c451";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.strokeStyle = "#925735";
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, 480, 96);

  ctx.fillStyle = "#fef3c7";
  ctx.font = "bold 46px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("L\u00c0NG PH\u00c9P IVT", 256, 66);

  const tex = new T.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function bienDoiVaoCong(ds, muc, cx, cz, gocY) {
  const lx = muc.x || 0;
  const ly = muc.y || 0;
  const lz = muc.z || 0;
  const c = Math.cos(gocY);
  const s = Math.sin(gocY);
  ds.push({
    ...muc,
    x: cx + c * lx + s * lz,
    y: ly,
    z: cz - s * lx + c * lz,
    ry: (muc.ry || 0) + gocY,
  });
}

function dungCongVom(ivtx, T, nhom, rnd) {
  const dsChan = [];
  const dsGo = [];
  const dsBien = [];
  const dsDen = [];
  const dsPhaLe = [];

  const hinhTruDa = new T.CylinderGeometry(0.46, 0.58, 1.35, 6);
  const hinhDeDa = new T.CylinderGeometry(0.62, 0.74, 0.35, 6);
  const hinhVongReu = new T.OctahedronGeometry(0.22, 0);
  const hinhCotGo = new T.CylinderGeometry(0.24, 0.30, 2.15, 6);
  const hinhDoanVom = new T.CylinderGeometry(0.18, 0.19, 0.96, 6);
  const hinhLaLeo = new T.OctahedronGeometry(0.16, 0);
  const hinhDayLeo = new T.CylinderGeometry(0.04, 0.04, 0.62, 4);
  const hinhBien = new T.PlaneGeometry(2.9, 0.62);
  const hinhBongDen = new T.OctahedronGeometry(0.19, 0);
  const hinhPhaLeChinh = new T.OctahedronGeometry(0.32, 0);

  for (let i = 0; i < CONG_PHEP.length; i++) {
    const [cx, cz, ry = 0] = CONG_PHEP[i];
    ghiTrangTri("IVT", cx, cz);
    const s = Math.sin(ry);
    const c = Math.cos(ry);

    // Hai chan cong dat o z +-2.4 de thong duong chay doc truc x
    for (const ben of [-1, 1]) {
      const lz = ben * 2.4;
      vatCan(ivtx, cx + s * lz, cz + c * lz, 0.6);

      bienDoiVaoCong(dsChan, { hinh: hinhDeDa, y: 0.175, z: lz, mau: MAU_DA_CONG[0] }, cx, cz, ry);
      bienDoiVaoCong(dsChan, { hinh: hinhTruDa, y: 0.95, z: lz, ry: rnd() * 0.6, mau: MAU_DA_CONG[1] }, cx, cz, ry);
      bienDoiVaoCong(
        dsChan,
        { hinh: new T.CylinderGeometry(0.50, 0.44, 0.24, 7), y: 1.68, z: lz, mau: MAU_DA_CONG[2] },
        cx,
        cz,
        ry
      );

      // Reu xanh quanh chan da
      for (let r = 0; r < 5; r++) {
        const gocReu = (r * Math.PI * 2) / 5 + rnd() * 0.4;
        bienDoiVaoCong(
          dsChan,
          {
            hinh: hinhVongReu,
            x: Math.cos(gocReu) * 0.44,
            y: 0.22 + (r % 2) * 0.35,
            z: lz + Math.sin(gocReu) * 0.44,
            sx: 1.0,
            sy: 0.55,
            sz: 1.0,
            mau: MAU_REU[(i + r) % MAU_REU.length],
          },
          cx,
          cz,
          ry
        );
      }

      // Tru go noi tiep len chan vom
      bienDoiVaoCong(dsGo, { hinh: hinhCotGo, y: 2.72, z: lz, mau: 0x8b5a36 }, cx, cz, ry);

      // Day leo quan doc tru go
      for (let k = 0; k < 5; k++) {
        const g = k * 1.15 + ben;
        bienDoiVaoCong(
          dsGo,
          {
            hinh: hinhLaLeo,
            x: Math.cos(g) * 0.31,
            y: 1.85 + k * 0.42,
            z: lz + Math.sin(g) * 0.31,
            sx: 1.1,
            sy: 0.65,
            sz: 1.1,
            mau: MAU_REU[k % MAU_REU.length],
          },
          cx,
          cz,
          ry
        );
      }
    }

    // Vom go cong noi tu z = -2.4 den +2.4, dinh dat y ~ 5.45
    const soDoan = 9;
    for (let k = 0; k < soDoan; k++) {
      const t0 = k / soDoan;
      const t1 = (k + 1) / soDoan;
      const tm = (t0 + t1) * 0.5;
      const a0 = Math.PI * (1 - t0);
      const a1 = Math.PI * (1 - t1);
      const z0 = Math.cos(a0) * 2.4;
      const y0 = 3.55 + Math.sin(a0) * 1.9;
      const z1 = Math.cos(a1) * 2.4;
      const y1 = 3.55 + Math.sin(a1) * 1.9;
      const dz = z1 - z0;
      const dy = y1 - y0;
      const gocNghieng = Math.atan2(dz, dy);

      bienDoiVaoCong(
        dsGo,
        {
          hinh: hinhDoanVom,
          y: (y0 + y1) * 0.5,
          z: (z0 + z1) * 0.5,
          rx: gocNghieng,
          mau: k % 2 === 0 ? 0x9c663e : 0x7c4d2b,
        },
        cx,
        cz,
        ry
      );

      // Day leo va la quan theo vom
      const gocXoan = tm * Math.PI * 5;
      bienDoiVaoCong(
        dsGo,
        {
          hinh: hinhDayLeo,
          x: Math.cos(gocXoan) * 0.19,
          y: (y0 + y1) * 0.5 + 0.08,
          z: (z0 + z1) * 0.5,
          rx: gocNghieng + 0.25,
          mau: 0x3f8f47,
        },
        cx,
        cz,
        ry
      );
      if (k % 2 === 0) {
        bienDoiVaoCong(
          dsGo,
          {
            hinh: hinhLaLeo,
            x: Math.cos(gocXoan) * 0.24,
            y: (y0 + y1) * 0.5 + 0.16,
            z: (z0 + z1) * 0.5 + Math.sin(gocXoan) * 0.12,
            sx: 1.2,
            sy: 0.7,
            sz: 1.2,
            mau: MAU_REU[k % MAU_REU.length],
          },
          cx,
          cz,
          ry
        );
      }
    }

    // Xa ngang do bien go o y = 4.45
    bienDoiVaoCong(
      dsGo,
      { hinh: new T.BoxGeometry(0.18, 0.16, 4.1), y: 4.55, mau: 0x7c4d2b },
      cx,
      cz,
      ry
    );
    // Tam go bien cong
    bienDoiVaoCong(
      dsGo,
      { hinh: new T.BoxGeometry(0.14, 0.74, 3.05), y: 4.35, mau: 0x5c341e },
      cx,
      cz,
      ry
    );

    // 2 mat chu "LANG PHEP IVT" huong ra +X va -X, dung chung 1 CanvasTexture
    bienDoiVaoCong(dsBien, { hinh: hinhBien, x: 0.085, y: 4.35, ry: Math.PI / 2 }, cx, cz, ry);
    bienDoiVaoCong(dsBien, { hinh: hinhBien, x: -0.085, y: 4.35, ry: -Math.PI / 2 }, cx, cz, ry);

    // 2 den nho treo hai ben vom (z +-1.92), ha thap de lo ro duoi vom
    for (const ben of [-1, 1]) {
      const zDen = ben * 1.92;
      bienDoiVaoCong(
        dsGo,
        { hinh: new T.CylinderGeometry(0.025, 0.025, 0.62, 5), y: 4.02, z: zDen, mau: 0x3b2d4a },
        cx,
        cz,
        ry
      );
      bienDoiVaoCong(
        dsGo,
        { hinh: new T.ConeGeometry(0.22, 0.16, 6), y: 3.72, z: zDen, mau: 0x3b2d4a },
        cx,
        cz,
        ry
      );
      bienDoiVaoCong(dsDen, { hinh: hinhBongDen, y: 3.52, z: zDen }, cx, cz, ry);
    }

    // De va vien pha le tren dinh vom (y ~ 5.9)
    bienDoiVaoCong(
      dsGo,
      { hinh: new T.CylinderGeometry(0.28, 0.36, 0.22, 6), y: 5.56, mau: 0x6b667a },
      cx,
      cz,
      ry
    );
    bienDoiVaoCong(
      dsPhaLe,
      { hinh: hinhPhaLeChinh, y: 6.02, sx: 0.85, sy: 1.55, sz: 0.85 },
      cx,
      cz,
      ry
    );
    bienDoiVaoCong(
      dsPhaLe,
      { hinh: hinhPhaLeChinh, y: 5.82, z: -0.26, rx: 0.35, sx: 0.45, sy: 0.9, sz: 0.45 },
      cx,
      cz,
      ry
    );
    bienDoiVaoCong(
      dsPhaLe,
      { hinh: hinhPhaLeChinh, y: 5.82, z: 0.26, rx: -0.35, sx: 0.45, sy: 0.9, sz: 0.45 },
      cx,
      cz,
      ry
    );
  }

  const meshChan = new T.Mesh(gopHinh(T, dsChan), vatLieu(T, null, { nham: 0.92, kimLoai: 0.04 }));
  meshChan.castShadow = true;

  const meshGo = new T.Mesh(gopHinh(T, dsGo), vatLieu(T, null, { nham: 0.85, kimLoai: 0.06 }));
  const texBien = taoTextureBienCong(T);
  const vlBien = new T.MeshStandardMaterial({ map: texBien, roughness: 0.72, metalness: 0.04 });
  const meshBien = new T.Mesh(gopHinh(T, dsBien), vlBien);
  const meshDen = new T.Mesh(gopHinh(T, dsDen), vatLieuPhatSang(T, 0xffae34, 1.45));
  const meshPhaLe = new T.Mesh(gopHinh(T, dsPhaLe), vatLieuPhatSang(T, 0x38bdf8, 1.25));

  nhom.add(meshChan, meshGo, meshBien, meshDen, meshPhaLe);
}

function hopLeThamHoa(px, pz) {
  const dDuong = cachDuong(px, pz);
  if (dDuong < 2.6 || dDuong > 4.0) return false;
  if (oTrongSong(px)) return false;
  if (cachDanhSach(px, pz, TRAM_IVT) < 5) return false;
  if (cachDanhSach(px, pz, NHA_PHEP) < 4) return false;
  if (cachDanhSach(px, pz, PHA_LE) < 3) return false;
  if (Math.hypot(px - THAP_PHEP[0], pz - THAP_PHEP[1]) < 5) return false;
  if (Math.hypot(px - VONG_PHEP[0], pz - VONG_PHEP[1]) < 4) return false;
  if (cachChanCong(px, pz) < 2.2) return false;
  return true;
}

function boTriThamHoa(T, nhom, rnd) {
  const tamTham = [];
  let demBen = 0;

  for (let i = 0; i < DUONG_IVT.length && tamTham.length < 12; i++) {
    const duong = DUONG_IVT[i];
    for (let j = 0; j < duong.length - 1 && tamTham.length < 12; j++) {
      const a = duong[j];
      const b = duong[j + 1];
      const dx = b[0] - a[0];
      const dz = b[1] - a[1];
      const len = Math.hypot(dx, dz);
      if (len < 4) continue;

      const ux = dx / len;
      const uz = dz / len;
      const nx = -uz;
      const nz = ux;

      for (let d = 2.5; d <= len - 1.5 && tamTham.length < 12; d += 4.5) {
        const bx = a[0] + ux * d;
        const bz = a[1] + uz * d;
        const ben = demBen % 2 === 0 ? 1 : -1;
        demBen++;

        const lech = 2.95 + rnd() * 0.65;
        let px = bx + nx * lech * ben;
        let pz = bz + nz * lech * ben;
        if (!hopLeThamHoa(px, pz)) {
          px = bx - nx * lech * ben;
          pz = bz - nz * lech * ben;
        }
        if (!hopLeThamHoa(px, pz)) continue;

        let quaGan = false;
        for (let k = 0; k < tamTham.length; k++) {
          if (Math.hypot(px - tamTham[k].x, pz - tamTham[k].z) < 4.2) {
            quaGan = true;
            break;
          }
        }
        if (quaGan) continue;

        tamTham.push({ x: px, z: pz });
        ghiTrangTri("IVT", px, pz);
      }
    }
  }

  const dsHoa = [];
  for (let t = 0; t < tamTham.length; t++) {
    const { x: tx, z: tz } = tamTham[t];
    const soBong = 9 + (t % 3);
    for (let b = 0; b < soBong; b++) {
      const goc = (b * Math.PI * 2) / soBong + rnd() * 0.45;
      const r = b === 0 ? 0.08 : 0.22 + rnd() * 0.52;
      const hx = tx + Math.cos(goc) * r;
      const hz = tz + Math.sin(goc) * r;
      if (cachDuong(hx, hz) < 2.3 || oTrongSong(hx)) continue;
      dsHoa.push({
        x: hx,
        y: 0,
        z: hz,
        ry: rnd() * Math.PI * 2,
        s: 1.05 + rnd() * 0.55,
        mauCanh: MAU_CANH_HOA[(t + b) % MAU_CANH_HOA.length],
        mauLa: MAU_LA_HOA[(t + b) % MAU_LA_HOA.length],
        mauNhuy: MAU_NHUY[(t + b) % MAU_NHUY.length],
      });
    }
  }

  // Hinh canh + la it tam giac
  const hinhCanh = gopHinh(T, [
    { hinh: new T.BoxGeometry(0.036, 0.24, 0.036), y: 0.12 },
    { hinh: new T.BoxGeometry(0.24, 0.024, 0.055), y: 0.08, rz: 0.25 },
  ]);

  // Hinh 4 canh hoa xoe
  const dsCanhHoa = [];
  const hinhCanhDon = new T.OctahedronGeometry(0.095, 0);
  for (let c = 0; c < 4; c++) {
    const a = (c * Math.PI * 2) / 4;
    dsCanhHoa.push({
      hinh: hinhCanhDon,
      x: Math.cos(a) * 0.085,
      y: 0.25,
      z: Math.sin(a) * 0.085,
      ry: -a,
      sx: 1.2,
      sy: 0.34,
      sz: 0.85,
    });
  }
  const hinhCanhHoa = gopHinh(T, dsCanhHoa);

  const hinhNhuy = new T.OctahedronGeometry(0.062, 0);
  hinhNhuy.translate(0, 0.27, 0);

  const vlCanh = vatLieu(T, 0xffffff, { nham: 0.85 });
  const vlCanhHoa = vatLieu(T, 0xffffff, { nham: 0.48, phatSang: 0x201538 });
  const vlNhuy = vatLieu(T, 0xffffff, { nham: 0.22, kimLoai: 0.05, phatSang: 0x6b5b1e });

  const meshCanh = lapVat(T, hinhCanh, vlCanh, dsHoa);
  const meshCanhHoa = lapVat(T, hinhCanhHoa, vlCanhHoa, dsHoa);
  const meshNhuy = lapVat(T, hinhNhuy, vlNhuy, dsHoa);

  const mauTam = new T.Color();
  const dsMauThuc = dsHoa.length === meshCanh.count ? dsHoa : dsHoa.filter((_, i) => i % 2 === 0);
  for (let i = 0; i < meshCanh.count; i++) {
    const info = dsMauThuc[i] || dsHoa[i];
    mauTam.set(info.mauLa);
    meshCanh.setColorAt(i, mauTam);
    mauTam.set(info.mauCanh);
    meshCanhHoa.setColorAt(i, mauTam);
    mauTam.set(info.mauNhuy);
    meshNhuy.setColorAt(i, mauTam);
  }
  if (meshCanh.instanceColor) meshCanh.instanceColor.needsUpdate = true;
  if (meshCanhHoa.instanceColor) meshCanhHoa.instanceColor.needsUpdate = true;
  if (meshNhuy.instanceColor) meshNhuy.instanceColor.needsUpdate = true;

  nhom.add(meshCanh, meshCanhHoa, meshNhuy);
}

function hopLeDaLat(px, pz, dsDa) {
  if (oTrongSong(px)) return false;
  if (cachDuong(px, pz) < 1.15) return false;
  if (cachDanhSach(px, pz, TRAM_IVT) < 3) return false;
  if (cachDanhSach(px, pz, NHA_PHEP) < 2.6) return false;
  if (cachDanhSach(px, pz, PHA_LE) < 1.6) return false;
  if (Math.hypot(px - THAP_PHEP[0], pz - THAP_PHEP[1]) < 3.6) return false;
  if (Math.hypot(px - VONG_PHEP[0], pz - VONG_PHEP[1]) < 3.2) return false;
  if (cachChanCong(px, pz) < 1.35) return false;
  for (let i = 0; i < dsDa.length; i++) {
    if (Math.hypot(px - dsDa[i].x, pz - dsDa[i].z) < 1.45) return false;
  }
  return true;
}

function boTriDaLat(T, nhom, rnd) {
  const dsDa = [];
  let demBen = 0;

  for (let i = 0; i < DUONG_IVT.length; i++) {
    const duong = DUONG_IVT[i];
    for (let j = 0; j < duong.length - 1; j++) {
      const a = duong[j];
      const b = duong[j + 1];
      const dx = b[0] - a[0];
      const dz = b[1] - a[1];
      const len = Math.hypot(dx, dz);
      if (len < 2) continue;

      const ux = dx / len;
      const uz = dz / len;
      const nx = -uz;
      const nz = ux;
      const gocDuong = Math.atan2(dx, dz);

      for (let d = 1.5; d <= len - 1.0; d += 3.0) {
        const bx = a[0] + ux * d;
        const bz = a[1] + uz * d;
        const ben = demBen % 2 === 0 ? 1 : -1;
        demBen++;

        let px = bx + nx * 1.5 * ben;
        let pz = bz + nz * 1.5 * ben;
        if (!hopLeDaLat(px, pz, dsDa)) {
          px = bx - nx * 1.5 * ben;
          pz = bz - nz * 1.5 * ben;
        }
        if (!hopLeDaLat(px, pz, dsDa)) continue;

        dsDa.push({
          x: px,
          y: 0,
          z: pz,
          ry: gocDuong + (rnd() - 0.5) * 0.14,
          s: 0.92 + rnd() * 0.18,
          mauDa: MAU_DA_LAT[dsDa.length % MAU_DA_LAT.length],
        });
      }
    }
  }

  const hinhDa = new T.CylinderGeometry(0.42, 0.48, 0.08, 6);
  hinhDa.translate(0, 0.04, 0);

  // Hoa van rune xanh lo khac noi tren mat vien da
  const hinhRune = gopHinh(T, [
    { hinh: new T.BoxGeometry(0.07, 0.025, 0.44), y: 0.088 },
    { hinh: new T.BoxGeometry(0.32, 0.025, 0.06), y: 0.088, z: -0.04 },
  ]);

  const vlDa = vatLieu(T, 0xffffff, { nham: 0.9, kimLoai: 0.05 });
  // MeshBasicMaterial de setColorAt hien ro nhip sang noi duoi tren tat ca cac vien rune
  const vlRune = new T.MeshBasicMaterial({ color: 0xffffff });

  const meshDa = lapVat(T, hinhDa, vlDa, dsDa);
  const meshRune = lapVat(T, hinhRune, vlRune, dsDa);

  const mauTam = new T.Color();
  const mauRuneToi = new T.Color(0x0c4a6e);
  const mauRuneSang = new T.Color(0x67e8f9);

  const dsDaThuc = dsDa.length === meshDa.count ? dsDa : dsDa.filter((_, i) => i % 2 === 0);
  for (let i = 0; i < meshDa.count; i++) {
    const info = dsDaThuc[i] || dsDa[i];
    mauTam.set(info.mauDa);
    meshDa.setColorAt(i, mauTam);
  }
  if (meshDa.instanceColor) meshDa.instanceColor.needsUpdate = true;

  const soRune = meshRune.count;
  for (let i = 0; i < soRune; i++) {
    meshRune.setColorAt(i, mauRuneSang);
  }
  if (meshRune.instanceColor) meshRune.instanceColor.needsUpdate = true;

  nhom.add(meshDa, meshRune);

  let gio = 0;
  dangKy(
    "IVT",
    (dt) => {
      if (!soRune) return;
      gio += dt;
      for (let i = 0; i < soRune; i++) {
        const song = 0.5 + 0.5 * Math.sin(gio * 2.1 - i * 0.55);
        mauTam.lerpColors(mauRuneToi, mauRuneSang, song);
        meshRune.setColorAt(i, mauTam);
      }
      if (meshRune.instanceColor) meshRune.instanceColor.needsUpdate = true;
    },
    { nang: true }
  );
}

function themCayTanTim(T, dsCung, x, y, z, co, mauTan, rnd) {
  dsCung.push({
    hinh: new T.CylinderGeometry(0.11 * co, 0.19 * co, 1.45 * co, 6),
    x,
    y: y + 0.72 * co,
    z,
    rz: (rnd() - 0.5) * 0.18,
    mau: 0x8b5a36,
  });
  const hinhTan = new T.DodecahedronGeometry(0.82 * co, 0);
  dsCung.push({
    hinh: hinhTan,
    x,
    y: y + 1.68 * co,
    z,
    ry: rnd() * Math.PI,
    sx: 1.1,
    sy: 0.85,
    sz: 1.05,
    mau: mauTan,
  });
  dsCung.push({
    hinh: hinhTan,
    x: x + 0.42 * co,
    y: y + 1.35 * co,
    z: z + 0.25 * co,
    ry: rnd() * Math.PI,
    sx: 0.72,
    sy: 0.65,
    sz: 0.72,
    mau: MAU_TAN_TIM[1],
  });
}

function themNhaNamTiHon(T, dsCung, dsSang, x, y, z, co, gocThac, rnd) {
  const s = co * 1.25;
  dsCung.push({
    hinh: new T.CylinderGeometry(0.55 * s, 0.68 * s, 1.15 * s, 7),
    x,
    y: y + 0.57 * s,
    z,
    mau: 0xfef3c7,
  });
  dsCung.push({
    hinh: new T.ConeGeometry(1.18 * s, 0.92 * s, 8),
    x,
    y: y + 1.56 * s,
    z,
    ry: rnd() * 0.5,
    mau: 0xf472b6,
  });
  dsCung.push({
    hinh: new T.CylinderGeometry(1.14 * s, 1.02 * s, 0.18 * s, 8),
    x,
    y: y + 1.05 * s,
    z,
    mau: 0xdb2777,
  });
  // Cua so phat sang o mat huong ra thac nuoc
  const wx = x + Math.sin(gocThac) * 0.61 * s;
  const wz = z + Math.cos(gocThac) * 0.61 * s;
  dsSang.push({
    hinh: new T.BoxGeometry(0.28 * s, 0.34 * s, 0.14 * s),
    x: wx,
    y: y + 0.64 * s,
    z: wz,
    ry: gocThac,
    mau: 0xffd166,
  });
}

function dungDaoBay(T, nhom, rnd) {
  const dsNhomDao = [];
  const vlCung = vatLieu(T, null, { nham: 0.88, kimLoai: 0.04 });
  const vlSang = vatLieu(T, null, { nham: 0.25, phatSang: 0x4a3570 });
  const vlThac = vatLieu(T, 0x7dd3fc, { nham: 0.15, phatSang: 0x155e75, trongSuot: 0.64 });

  const hinhDaNgoai = new T.DodecahedronGeometry(1.1, 0);

  for (let i = 0; i < DAO_BAY.length; i++) {
    const [dx, dy, dz, co] = DAO_BAY[i];
    const grp = new T.Group();
    grp.position.set(dx, dy, dz);

    const dsCung = [];
    const dsSang = [];
    const dsThac = [];

    // Khoi da nguoc hinh non lom chom o duoi
    dsCung.push({
      hinh: new T.ConeGeometry(3.6 * co, 5.6 * co, 7),
      y: -2.8 * co,
      rx: Math.PI,
      ry: rnd() * Math.PI,
      mau: 0x857f94,
    });
    for (let k = 0; k < 5; k++) {
      const a = (k * Math.PI * 2) / 5 + rnd() * 0.4;
      const r = (1.6 + rnd() * 1.1) * co;
      const cao = (2.2 + rnd() * 1.8) * co;
      dsCung.push({
        hinh: new T.ConeGeometry(1.15 * co, cao, 6),
        x: Math.cos(a) * r,
        y: -cao * 0.45 - 0.3 * co,
        z: Math.sin(a) * r,
        rx: Math.PI + (rnd() - 0.5) * 0.18,
        ry: rnd() * Math.PI,
        mau: MAU_DA_CONG[k % MAU_DA_CONG.length],
      });
    }
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI * 2) / 4 + 0.4;
      dsCung.push({
        hinh: hinhDaNgoai,
        x: Math.cos(a) * 2.5 * co,
        y: -0.45 * co,
        z: Math.sin(a) * 2.5 * co,
        sx: 1.0 * co,
        sy: 0.65 * co,
        sz: 1.0 * co,
        mau: MAU_DA_CONG[(i + k) % MAU_DA_CONG.length],
      });
    }

    // Mat co xanh tren dao
    dsCung.push({
      hinh: new T.CylinderGeometry(3.75 * co, 3.55 * co, 0.58 * co, 8),
      y: 0.29 * co,
      ry: rnd() * 0.5,
      mau: 0x7cc35a,
    });
    dsCung.push({
      hinh: new T.CylinderGeometry(2.55 * co, 2.85 * co, 0.28 * co, 7),
      x: -0.4 * co,
      y: 0.68 * co,
      z: 0.25 * co,
      mau: 0x9ed36a,
    });

    // Thac nuoc quay ve phia tam dao IVT de nhin thay tu mat dat
    const gocThac = Math.atan2(-dx, -dz);
    const sxThac = Math.sin(gocThac);
    const czThac = Math.cos(gocThac);

    // 1-2 cay tan tim nho hoac 1 nha nam ti hon
    if (i % 2 === 0) {
      themCayTanTim(T, dsCung, -sxThac * 1.1 * co, 0.72 * co, -czThac * 1.1 * co, co, MAU_TAN_TIM[i % MAU_TAN_TIM.length], rnd);
      themCayTanTim(
        T,
        dsCung,
        -sxThac * 0.4 * co + czThac * 1.45 * co,
        0.58 * co,
        -czThac * 0.4 * co - sxThac * 1.45 * co,
        co * 0.78,
        MAU_TAN_TIM[(i + 1) % MAU_TAN_TIM.length],
        rnd
      );
    } else {
      themNhaNamTiHon(T, dsCung, dsSang, -sxThac * 0.85 * co, 0.74 * co, -czThac * 0.85 * co, co, gocThac, rnd);
    }

    // Pha le nho phat sang duoi chop da bay
    dsSang.push({
      hinh: new T.OctahedronGeometry(0.42 * co, 0),
      y: -5.85 * co,
      sx: 0.75,
      sy: 1.45,
      sz: 0.75,
      mau: 0x38bdf8,
    });

    // Vung nuoc tran mep + dai thac roi xuong (trong suot)
    dsThac.push({
      hinh: new T.BoxGeometry(1.15 * co, 0.14 * co, 1.55 * co),
      x: sxThac * 2.75 * co,
      y: 0.56 * co,
      z: czThac * 2.75 * co,
      ry: gocThac,
    });
    const daiThac = 8.0 * co;
    dsThac.push({
      hinh: new T.BoxGeometry(1.05 * co, daiThac, 0.34 * co),
      x: sxThac * 3.45 * co,
      y: 0.56 * co - daiThac * 0.5,
      z: czThac * 3.45 * co,
      ry: gocThac,
    });
    dsThac.push({
      hinh: new T.OctahedronGeometry(0.62 * co, 0),
      x: sxThac * 3.45 * co,
      y: 0.56 * co - daiThac,
      z: czThac * 3.45 * co,
      sx: 1.2,
      sy: 0.65,
      sz: 0.9,
    });

    const meshCung = new T.Mesh(gopHinh(T, dsCung), vlCung);
    const meshSang = new T.Mesh(gopHinh(T, dsSang), vlSang);
    const meshThac = new T.Mesh(gopHinh(T, dsThac), vlThac);
    grp.add(meshCung, meshSang, meshThac);
    nhom.add(grp);

    dsNhomDao.push({
      grp,
      yGoc: dy,
      pha: i * 1.28,
      tocDo: 0.55 + (i % 3) * 0.12,
      bienDo: 0.55 + (i % 2) * 0.2,
    });
  }

  let gio = 0;
  dangKy("IVT", (dt) => {
    gio += dt;
    for (let i = 0; i < dsNhomDao.length; i++) {
      const d = dsNhomDao[i];
      d.grp.position.y = d.yGoc + Math.sin(gio * d.tocDo + d.pha) * d.bienDo;
      d.grp.rotation.y = Math.sin(gio * 0.25 + d.pha) * 0.06;
    }
  });
}

export function dungCanhPhep(ivtx, nhom) {
  const T = ivtx.THREE;
  const rnd = taoBoNgauNhien(202619);

  dungCongVom(ivtx, T, nhom, rnd);
  boTriThamHoa(T, nhom, rnd);
  boTriDaLat(T, nhom, rnd);
  dungDaoBay(T, nhom, rnd);
}
