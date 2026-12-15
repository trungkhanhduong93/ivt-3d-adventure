import { MOC } from "../../ban-do.js";
import { vatLieu } from "../chung/vat-lieu.js";
import { gopHinh } from "../chung/hinh.js";
import { lapVat } from "../chung/lap.js";
import { dangKy } from "../chung/hoat-canh.js";
import { quangSang } from "../chung/quang-sang.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";

const TRAM_ACC = [
  [138, -20], [200, 0], [150, 22],
  [150, -25], [180, -38], [215, -38], [245, -22], [250, 15], [220, 36], [180, 36],
];

const DOAN_PHO = [
  [MOC.ACC[10], MOC.ACC[11]],
  [MOC.ACC[11], MOC.ACC[12]],
  [MOC.ACC[12], MOC.ACC[13]],
  [MOC.ACC[13], MOC.ACC[14]],
  [MOC.ACC[14], MOC.ACC[15]],
  [MOC.ACC[15], MOC.ACC[16]],
];

const NHA_PHO = [
  { x: 163, z: -42, ry: 0, w: 6.4, d: 5.2, h: 4.8, mai: 0x059669, tuong: 0xfef3c7 },
  { x: 167, z: -21, ry: Math.PI, w: 6.0, d: 5.0, h: 4.2, mai: 0xb91c1c, tuong: 0xfef9eb },
  { x: 188, z: -28, ry: Math.PI, w: 6.0, d: 5.0, h: 4.6, mai: 0xf59e0b, tuong: 0xfef3c7 },
  { x: 216, z: -26, ry: Math.PI, w: 6.4, d: 5.2, h: 5.0, mai: 0x059669, tuong: 0xfef9eb },
  { x: 232, z: -39, ry: -0.48, w: 6.2, d: 5.2, h: 4.4, mai: 0xb91c1c, tuong: 0xfef3c7 },
  { x: 236, z: 13, ry: Math.PI / 2, w: 6.2, d: 5.0, h: 4.8, mai: 0xf59e0b, tuong: 0xfef3c7 },
  { x: 237, z: 38, ry: 2.55, w: 6.4, d: 5.2, h: 4.5, mai: 0x059669, tuong: 0xfef9eb },
  { x: 200, z: 44, ry: Math.PI, w: 6.6, d: 5.2, h: 5.2, mai: 0xb91c1c, tuong: 0xfef3c7 },
];

const XE_RONG = [
  { x: 164, z: -27.5, ry: -0.4, mai: 0x059669, hang: 0xf59e0b },
  { x: 233, z: -24, ry: 0.48, mai: 0xb91c1c, hang: 0xfef3c7 },
  { x: 237, z: 29, ry: 2.5, mai: 0xf59e0b, hang: 0x059669 },
];

function ganTram(x, z, nguong = 7.2) {
  for (let i = 0; i < TRAM_ACC.length; i++) {
    if (Math.hypot(x - TRAM_ACC[i][0], z - TRAM_ACC[i][1]) < nguong) return true;
  }
  return false;
}

function bienDoiCucBo(cx, cz, ry, lx, ly, lz) {
  const c = Math.cos(ry);
  const s = Math.sin(ry);
  return { x: cx + lx * c + lz * s, y: ly, z: cz - lx * s + lz * c };
}

function dungNhaPho(ivtx, nhom) {
  const T = ivtx.THREE;
  const ds = [];

  for (let i = 0; i < NHA_PHO.length; i++) {
    const n = NHA_PHO[i];
    ghiTrangTri("ACC", n.x, n.z);
    vatCan(ivtx, n.x, n.z, 3.6);

    const them = (lx, ly, lz, w, h, d, mau) => {
      const p = bienDoiCucBo(n.x, n.z, n.ry, lx, ly, lz);
      ds.push({ hinh: new T.BoxGeometry(w, h, d), x: p.x, y: p.y, z: p.z, ry: n.ry, mau });
    };

    // Mong da
    them(0, 0.2, 0, n.w + 0.5, 0.4, n.d + 0.5, 0xb8b2a7);
    // Than nha
    them(0, 0.4 + n.h * 0.5, 0, n.w, n.h, n.d, n.tuong);
    // Vien tang
    them(0, 0.4 + n.h * 0.52, 0, n.w + 0.25, 0.2, n.d + 0.25, 0xf59e0b);
    // Mai che cua truoc
    them(0, 2.25, n.d * 0.5 + 0.45, n.w * 0.68, 0.18, 0.95, n.mai);
    them(0, 2.34, n.d * 0.5 + 0.45, n.w * 0.7, 0.08, 0.98, 0xfef3c7);
    // Cua chinh + khung
    them(0, 1.15, n.d * 0.5 + 0.04, 1.3, 1.6, 0.12, 0xb7794b);
    // Cua so tang 1 va tang 2 (mat truoc + mat sau + 2 ben)
    them(-n.w * 0.28, 1.4, n.d * 0.5 + 0.04, 0.9, 0.95, 0.12, 0x374151);
    them(n.w * 0.28, 1.4, n.d * 0.5 + 0.04, 0.9, 0.95, 0.12, 0x374151);
    them(-n.w * 0.24, n.h * 0.74 + 0.4, n.d * 0.5 + 0.04, 0.95, 0.95, 0.12, 0x374151);
    them(n.w * 0.24, n.h * 0.74 + 0.4, n.d * 0.5 + 0.04, 0.95, 0.95, 0.12, 0x374151);
    them(-n.w * 0.24, n.h * 0.74 + 0.4, -n.d * 0.5 - 0.04, 0.95, 0.9, 0.1, 0x374151);
    them(n.w * 0.24, n.h * 0.74 + 0.4, -n.d * 0.5 - 0.04, 0.95, 0.9, 0.1, 0x374151);
    them(-n.w * 0.5 - 0.04, n.h * 0.72 + 0.4, 0, 0.1, 0.9, 1.0, 0x374151);
    them(n.w * 0.5 + 0.04, n.h * 0.72 + 0.4, 0, 0.1, 0.9, 1.0, 0x374151);
    // Ong khoi
    them(n.w * 0.28, n.h + 1.35, -n.d * 0.15, 0.62, 1.4, 0.62, 0xb8b2a7);

    // Mai chóp 4 mat xoay 45 do
    const pMai = bienDoiCucBo(n.x, n.z, n.ry, 0, 0.4 + n.h + 1.05, 0);
    ds.push({
      hinh: new T.ConeGeometry(1, 1, 4),
      x: pMai.x, y: pMai.y, z: pMai.z,
      ry: n.ry + Math.PI / 4,
      sx: (n.w + 0.9) * 0.74, sy: 2.1, sz: (n.d + 0.9) * 0.74,
      mau: n.mai,
    });
  }

  const mesh = new T.Mesh(gopHinh(T, ds), vatLieu(T, null, { nham: 0.8 }));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  nhom.add(mesh);
}

function dungXeHangRong(ivtx, nhom) {
  const T = ivtx.THREE;
  const ds = [];

  for (let i = 0; i < XE_RONG.length; i++) {
    const xe = XE_RONG[i];
    ghiTrangTri("ACC", xe.x, xe.z);
    vatCan(ivtx, xe.x, xe.z, 1.9);

    const them = (lx, ly, lz, w, h, d, mau) => {
      const p = bienDoiCucBo(xe.x, xe.z, xe.ry, lx, ly, lz);
      ds.push({ hinh: new T.BoxGeometry(w, h, d), x: p.x, y: p.y, z: p.z, ry: xe.ry, mau });
    };

    // 4 banh xe
    for (const wx of [-0.85, 0.85]) {
      for (const wz of [-0.72, 0.72]) {
        const pBanh = bienDoiCucBo(xe.x, xe.z, xe.ry, wx, 0.35, wz);
        ds.push({
          hinh: new T.CylinderGeometry(0.35, 0.35, 0.16, 8),
          x: pBanh.x, y: pBanh.y, z: pBanh.z,
          rx: Math.PI / 2, ry: xe.ry, mau: 0x374151,
        });
      }
    }
    // Thung xe go
    them(0, 0.85, 0, 2.3, 0.8, 1.25, 0xb7794b);
    them(0, 1.28, 0, 2.4, 0.1, 1.32, 0xfef3c7);
    // 4 coc chong mai
    for (const cx of [-1.05, 1.05]) {
      for (const cz of [-0.55, 0.55]) {
        them(cx, 1.95, cz, 0.1, 1.3, 0.1, 0x92400e);
      }
    }
    // Mai che soc mau
    them(0, 2.65, 0, 2.75, 0.18, 1.65, xe.mai);
    them(0, 2.74, 0, 1.4, 0.14, 1.67, 0xfef3c7);
    // Khay hang tren quay
    them(-0.5, 1.45, 0.1, 0.7, 0.25, 0.7, xe.hang);
    them(0.45, 1.48, -0.1, 0.65, 0.32, 0.65, 0xf59e0b);
  }

  const mesh = new T.Mesh(gopHinh(T, ds), vatLieu(T, null, { nham: 0.78 }));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  nhom.add(mesh);
}

export function dungPhoDenLong(ivtx, nhom) {
  const T = ivtx.THREE;
  dungNhaPho(ivtx, nhom);
  dungXeHangRong(ivtx, nhom);

  const dsCong = [];
  const dsDo = [];
  const dsVang = [];
  const dsNap = [];
  const gheViTri = [];
  const cotDenViTri = [];
  const bonHoaViTri = [];

  for (let s = 0; s < DOAN_PHO.length; s++) {
    const [a, b] = DOAN_PHO[s];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    const ux = dx / len;
    const uz = dz / len;
    const nx = -uz;
    const nz = ux;
    const ry = -Math.atan2(dz, dx);

    // Hai cong day den long moi doan (tai 30% va 70%)
    for (const t of [0.28, 0.72]) {
      const mx = a[0] + dx * t;
      const mz = a[1] + dz * t;
      if (ganTram(mx, mz, 7.2)) continue;
      // Bo qua diem giao cau 2 o [200, -38]
      if (Math.hypot(mx - 200, mz + 38) < 4.5) continue;

      ghiTrangTri("ACC", mx, mz);
      const rNgang = 2.45;
      const p1x = mx + nx * rNgang;
      const p1z = mz + nz * rNgang;
      const p2x = mx - nx * rNgang;
      const p2z = mz - nz * rNgang;

      // Tru cong hai ben
      dsCong.push({ hinh: new T.CylinderGeometry(0.11, 0.14, 4.7, 6), x: p1x, y: 2.35, z: p1z, mau: 0x374151 });
      dsCong.push({ hinh: new T.CylinderGeometry(0.11, 0.14, 4.7, 6), x: p2x, y: 2.35, z: p2z, mau: 0x374151 });
      // Thanh ngang treo den
      dsCong.push({
        hinh: new T.BoxGeometry(0.08, 0.08, rNgang * 2 + 0.25),
        x: mx, y: 4.65, z: mz, ry, mau: 0x4b5563,
      });

      // 3 den long moi cong
      for (let k = -1; k <= 1; k++) {
        const lx = mx + nx * (k * 1.45);
        const lz = mz + nz * (k * 1.45);
        const item = { x: lx, y: 4.62, z: lz, ry, pha: s * 1.3 + k * 0.9, s: 1 };
        if ((s + k + 10) % 2 === 0) dsDo.push(item);
        else dsVang.push(item);
        dsNap.push(item);
      }

      const quang = quangSang(T, 0xf59e0b, 3.6, 0.42);
      quang.position.set(mx, 4.1, mz);
      nhom.add(quang);
    }

    // Ghe da, cot den gang, bon hoa doc hai ben duong
    const soMau = Math.max(2, Math.floor(len / 13));
    for (let i = 0; i < soMau; i++) {
      const t = (i + 0.5) / soMau;
      const bx = a[0] + dx * t;
      const bz = a[1] + dz * t;
      if (ganTram(bx, bz, 7.5)) continue;
      if (Math.hypot(bx - 200, bz + 38) < 5.0) continue;

      const ben = ((s + i) % 2 === 0) ? 1 : -1;
      const gx = bx + nx * 2.85 * ben;
      const gz = bz + nz * 2.85 * ben;
      gheViTri.push({ x: gx, y: 0, z: gz, ry: ry + (ben > 0 ? 0 : Math.PI), s: 1 });
      ghiTrangTri("ACC", gx, gz);

      const cx = bx - nx * 2.55 * ben;
      const cz = bz - nz * 2.55 * ben;
      cotDenViTri.push({ x: cx, y: 0, z: cz, ry, s: 1 });

      const fx = bx + nx * 3.1 * (-ben);
      const fz = bz + nz * 3.1 * (-ben);
      if (Math.hypot(fx - 200, fz + 38) > 5.0) {
        bonHoaViTri.push({ x: fx, y: 0, z: fz, ry, s: 1 });
        ghiTrangTri("ACC", fx, fz);
      }
    }
  }

  // Gop khung cong
  if (dsCong.length) {
    nhom.add(new T.Mesh(gopHinh(T, dsCong), vatLieu(T, null, { nham: 0.7 })));
  }

  // Hinh den long voi tam xoay o dinh (y = 0, than keo xuong -0.65)
  const hinhLong = new T.IcosahedronGeometry(0.32, 0);
  hinhLong.scale(0.85, 1.15, 0.85);
  hinhLong.translate(0, -0.42, 0);

  const hinhNap = gopHinh(T, [
    { hinh: new T.BoxGeometry(0.03, 0.16, 0.03), y: -0.08, mau: 0x374151 },
    { hinh: new T.CylinderGeometry(0.18, 0.24, 0.08, 6), y: -0.17, mau: 0xfbbf24 },
    { hinh: new T.CylinderGeometry(0.22, 0.12, 0.1, 6), y: -0.73, mau: 0xfbbf24 },
    { hinh: new T.ConeGeometry(0.06, 0.22, 4), y: -0.88, mau: 0xf59e0b },
  ]);

  const taoVlDo = (sang) => vatLieu(T, 0xb91c1c, sang ? { phatSang: 0xb91c1c, nham: 0.45 } : { nham: 0.7 });
  const taoVlVang = (sang) => vatLieu(T, 0xf59e0b, sang ? { phatSang: 0xf59e0b, nham: 0.45 } : { nham: 0.7 });
  const laUltra = ivtx.perf() === "ultra";

  const meshDo = lapVat(T, hinhLong, taoVlDo(!laUltra), dsDo);
  const meshVang = lapVat(T, hinhLong, taoVlVang(!laUltra), dsVang);
  const meshNap = lapVat(T, hinhNap, vatLieu(T, null, { nham: 0.6 }), dsNap);
  nhom.add(meshDo, meshVang, meshNap);

  // Ghe da
  const hinhGhe = gopHinh(T, [
    { hinh: new T.BoxGeometry(0.18, 0.42, 0.56), x: -0.62, y: 0.21, mau: 0xb8b2a7 },
    { hinh: new T.BoxGeometry(0.18, 0.42, 0.56), x: 0.62, y: 0.21, mau: 0xb8b2a7 },
    { hinh: new T.BoxGeometry(1.6, 0.12, 0.6), y: 0.46, mau: 0xfef3c7 },
    { hinh: new T.BoxGeometry(1.6, 0.34, 0.1), y: 0.72, z: -0.24, mau: 0xb7794b },
  ]);
  nhom.add(lapVat(T, hinhGhe, vatLieu(T, null, { nham: 0.8 }), gheViTri));

  // Cot den gang + bong den
  const hinhCot = gopHinh(T, [
    { hinh: new T.CylinderGeometry(0.14, 0.22, 0.4, 6), y: 0.2, mau: 0x1e293b },
    { hinh: new T.CylinderGeometry(0.06, 0.09, 2.8, 6), y: 1.8, mau: 0x1e293b },
    { hinh: new T.BoxGeometry(0.32, 0.08, 0.32), y: 3.16, mau: 0x374151 },
    { hinh: new T.ConeGeometry(0.24, 0.18, 5), y: 3.55, mau: 0x1e293b },
  ]);
  nhom.add(lapVat(T, hinhCot, vatLieu(T, null, { nham: 0.65, kimLoai: 0.3 }), cotDenViTri));

  const hinhBong = new T.CylinderGeometry(0.14, 0.11, 0.28, 6);
  hinhBong.translate(0, 3.34, 0);
  const taoVlBong = (sang) => vatLieu(T, 0xfef3c7, sang ? { phatSang: 0xf59e0b, nham: 0.35 } : { nham: 0.7 });
  const meshBong = lapVat(T, hinhBong, taoVlBong(!laUltra), cotDenViTri);
  nhom.add(meshBong);

  // Bon hoa
  const hinhBon = gopHinh(T, [
    { hinh: new T.BoxGeometry(1.9, 0.32, 1.0), y: 0.16, mau: 0xb8b2a7 },
    { hinh: new T.BoxGeometry(1.65, 0.14, 0.76), y: 0.3, mau: 0x6b4423 },
    { hinh: new T.IcosahedronGeometry(0.22, 0), x: -0.5, y: 0.45, mau: 0x059669 },
    { hinh: new T.IcosahedronGeometry(0.2, 0), x: 0.5, y: 0.45, mau: 0x059669 },
    { hinh: new T.OctahedronGeometry(0.16, 0), x: -0.35, y: 0.58, z: 0.1, mau: 0xf59e0b },
    { hinh: new T.OctahedronGeometry(0.16, 0), x: 0.0, y: 0.6, z: -0.1, mau: 0xfb7185 },
    { hinh: new T.OctahedronGeometry(0.16, 0), x: 0.36, y: 0.58, z: 0.12, mau: 0xfef3c7 },
  ]);
  nhom.add(lapVat(T, hinhBon, vatLieu(T, null, { nham: 0.85 }), bonHoaViTri));

  // Cap nhat che do ultra
  document.addEventListener("ivtx:perf", (e) => {
    const ultra = (e?.detail?.mode || ivtx.perf()) === "ultra";
    meshDo.material = taoVlDo(!ultra);
    meshVang.material = taoVlVang(!ultra);
    meshBong.material = taoVlBong(!ultra);
  });

  // Dung dua den long ±5 do (0.087 rad)
  const dummy = new T.Object3D();
  const gocMax = (5 * Math.PI) / 180;
  let gio = 0;
  const capNhatMesh = (mesh, list) => {
    const count = mesh.count;
    for (let i = 0; i < count; i++) {
      const idx = list.length === count ? i : i * 2;
      const it = list[idx];
      if (!it) break;
      dummy.position.set(it.x, it.y, it.z);
      dummy.rotation.set(0, it.ry, Math.sin(gio * 2.1 + it.pha) * gocMax);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  dangKy("ACC", (dt) => {
    gio += dt;
    capNhatMesh(meshDo, dsDo);
    capNhatMesh(meshVang, dsVang);
    capNhatMesh(meshNap, dsNap);
  }, { nang: true });
}
