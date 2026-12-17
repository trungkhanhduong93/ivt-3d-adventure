import { vatLieu } from "../chung/vat-lieu.js";
import { gopHinh } from "../chung/hinh.js";
import { dangKy } from "../chung/hoat-canh.js";
import { taoHat } from "../chung/hat.js";
import { ghiTrangTri, vatCan } from "../chung/ghi-nhan.js";

const MAU_BIA = [0x059669, 0xb91c1c, 0xfef3c7, 0xf59e0b];

const THAP_CAU_HINH = [
  { x: 255, z: -40, soCuon: 10, goc: 0.4, lech: 1 },
  { x: 262, z: -28, soCuon: 13, goc: -0.5, lech: -1 },
  { x: 262, z: -8, soCuon: 9, goc: 0.9, lech: 1 },
];

export function dungThapSach(ivtx, nhom) {
  const T = ivtx.THREE;
  const dsTinh = [];
  const trangBay = [];

  for (let t = 0; t < THAP_CAU_HINH.length; t++) {
    const cfg = THAP_CAU_HINH[t];
    ghiTrangTri("ACC", cfg.x, cfg.z);
    vatCan(ivtx, cfg.x, cfg.z, 2.8);

    // Be da tron
    dsTinh.push({
      hinh: new T.CylinderGeometry(2.1, 2.35, 0.36, 8),
      x: cfg.x, y: 0.18, z: cfg.z, mau: 0xb8b2a7,
    });
    dsTinh.push({
      hinh: new T.CylinderGeometry(1.9, 2.05, 0.12, 8),
      x: cfg.x, y: 0.42, z: cfg.z, mau: 0xf59e0b,
    });

    let yHienTai = 0.48;
    for (let i = 0; i < cfg.soCuon; i++) {
      const tyLe = 1 - i * 0.032;
      const rong = 2.6 * tyLe;
      const sau = 1.95 * tyLe;
      const day = 0.44 + ((i + t) % 3) * 0.06;
      const mau = MAU_BIA[(i + t) % MAU_BIA.length];
      const ry = cfg.goc + Math.sin(i * 1.45 + t) * 0.42;
      const ox = Math.cos(i * 1.9 + t) * 0.24 * cfg.lech;
      const oz = Math.sin(i * 1.7 + t) * 0.24;
      const bx = cfg.x + ox;
      const bz = cfg.z + oz;
      const cy = yHienTai + day * 0.5;

      // Ruot giay kem hoi thut vao trong
      dsTinh.push({
        hinh: new T.BoxGeometry(rong * 0.93, day * 0.78, sau * 0.92),
        x: bx, y: cy, z: bz, ry, mau: 0xfef9eb,
      });
      // Bia tren va bia duoi
      dsTinh.push({
        hinh: new T.BoxGeometry(rong, day * 0.14, sau),
        x: bx, y: yHienTai + day * 0.07, z: bz, ry, mau,
      });
      dsTinh.push({
        hinh: new T.BoxGeometry(rong, day * 0.14, sau),
        x: bx, y: yHienTai + day * 0.93, z: bz, ry, mau,
      });
      // Gay sach va soc vang
      const c = Math.cos(ry);
      const s = Math.sin(ry);
      const gx = bx - (rong * 0.48) * c;
      const gz = bz + (rong * 0.48) * s;
      dsTinh.push({
        hinh: new T.BoxGeometry(0.16, day, sau),
        x: gx, y: cy, z: gz, ry, mau,
      });
      dsTinh.push({
        hinh: new T.BoxGeometry(0.18, day * 0.22, sau * 1.01),
        x: gx, y: cy, z: gz, ry, mau: 0xfbbf24,
      });

      yHienTai += day;
    }

    // Cuon sach mo tren dinh
    const topY = yHienTai + 0.16;
    const topRy = cfg.goc + 0.2;
    const cTop = Math.cos(topRy);
    const sTop = Math.sin(topRy);
    const datLech = (lx, ly, lz, w, h, d, mau, rz) => {
      dsTinh.push({
        hinh: new T.BoxGeometry(w, h, d),
        x: cfg.x + lx * cTop + lz * sTop,
        y: topY + ly,
        z: cfg.z - lx * sTop + lz * cTop,
        ry: topRy,
        rz,
        mau,
      });
    };
    const mauTop = MAU_BIA[(t + 1) % MAU_BIA.length];
    datLech(-0.75, 0.18, 0, 1.5, 0.1, 1.8, mauTop, -0.36);
    datLech(0.75, 0.18, 0, 1.5, 0.1, 1.8, mauTop, 0.36);
    datLech(-0.7, 0.28, 0, 1.38, 0.12, 1.66, 0xfef9eb, -0.34);
    datLech(0.7, 0.28, 0, 1.38, 0.12, 1.66, 0xfef9eb, 0.34);
    datLech(0, 0.04, 0, 0.28, 0.14, 1.82, 0xf59e0b, 0);

    // Trang giay bay phap phoi (gop InstancedMesh)
    trangBay.push({ x: cfg.x, y: topY + 0.32, z: cfg.z, ry: topRy, pha: t * 1.9 });
  }

  const hinhThap = gopHinh(T, dsTinh);
  const meshThap = new T.Mesh(hinhThap, vatLieu(T, null, { nham: 0.78 }));
  meshThap.castShadow = true;
  meshThap.receiveShadow = true;
  nhom.add(meshThap);

  const vlTrang = vatLieu(T, 0xfef9eb, { nham: 0.7 });
  const hinhTrang = new T.BoxGeometry(1.18, 0.03, 1.48);
  hinhTrang.translate(0.59, 0, 0);
  const meshTrang = new T.InstancedMesh(hinhTrang, vlTrang, trangBay.length * 2);
  meshTrang.frustumCulled = true;
  nhom.add(meshTrang);

  const objTrang = new T.Object3D();
  const capNhatTrang = (t) => {
    for (let i = 0; i < trangBay.length; i++) {
      const p = trangBay[i];
      objTrang.position.set(p.x, p.y, p.z);
      objTrang.rotation.set(0, p.ry, 0.42 + Math.sin(t * 3.2 + p.pha) * 0.48, "YXZ");
      objTrang.updateMatrix();
      meshTrang.setMatrixAt(i * 2, objTrang.matrix);

      objTrang.rotation.set(0, p.ry, 2.65 + Math.cos(t * 2.7 + p.pha) * 0.42, "YXZ");
      objTrang.updateMatrix();
      meshTrang.setMatrixAt(i * 2 + 1, objTrang.matrix);
    }
    meshTrang.instanceMatrix.needsUpdate = true;
  };
  capNhatTrang(0);
  meshTrang.computeBoundingSphere();
  if (meshTrang.boundingSphere) meshTrang.boundingSphere.radius += 1.5;

  const hatGiay = taoHat(ivtx, {
    so: 14,
    mau: 0xfef3c7,
    kichCo: 0.26,
    vung: { x: 260, z: -26, r: 12, yMin: 5.5, yMax: 10.5 },
    kieu: "bay-len",
  });
  nhom.add(hatGiay.group);

  let gio = 0;
  dangKy("ACC", (dt) => {
    gio += dt;
    capNhatTrang(gio);
    hatGiay.capNhat(dt);
  }, { nang: true });
}
