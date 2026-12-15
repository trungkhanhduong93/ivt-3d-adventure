import { DAO, MOC, DAI_SAT_HACH, TONG_DAI } from "../ban-do.js";

function clearFloatingScatter(ivtx) {
  const inNewSea = (x, z) => x >= 72 && x <= 340 && z >= -260 && z <= 110;
  const T = ivtx.THREE;
  const wp = new T.Vector3();

  ivtx.scene.traverse((obj) => {
    if (obj.isInstancedMesh) {
      const arr = obj.instanceMatrix.array;
      let dirty = false;
      for (let i = 0; i < obj.count; i++) {
        const o = i * 16;
        if (inNewSea(arr[o + 12], arr[o + 14])) {
          arr[o] = 0;
          arr[o + 5] = 0;
          arr[o + 10] = 0;
          arr[o + 13] = -999;
          dirty = true;
        }
      }
      if (dirty) obj.instanceMatrix.needsUpdate = true;
      return;
    }
    if (obj.isMesh && obj.material?.color?.getHex?.() === 0xf4fcf5 && obj.geometry?.type === "IcosahedronGeometry") {
      obj.updateWorldMatrix(true, false);
      obj.geometry.computeBoundingBox();
      obj.geometry.boundingBox.getCenter(wp).applyMatrix4(obj.matrixWorld);
      if (wp.x > 80 && wp.y < 38) obj.position.y += 26;
    }
  });
}

export function buildDiaHinh(ivtx) {
  const T = ivtx.THREE;

  for (const id of ["ACC", "PMKT"]) {
    const d = DAO[id];
    ivtx.addLand({ id, minX: d.minX, maxX: d.maxX, minZ: d.minZ, maxZ: d.maxZ, y: 0 });
  }
  clearFloatingScatter(ivtx);

  const mats = new Map();
  const mat = (color, roughness = 0.85) => {
    const k = `${color}_${roughness}`;
    let m = mats.get(k);
    if (!m) {
      m = new T.MeshStandardMaterial({ color, roughness, metalness: 0.05 });
      mats.set(k, m);
    }
    return m;
  };

  const root = new T.Group();
  const addBox = (x, y, z, sx, sy, sz, color, ry = 0) => {
    const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), mat(color));
    m.position.set(x, y, z);
    if (ry) m.rotation.y = ry;
    root.add(m);
    return m;
  };

  // Water covering new islands & bridges (past x=270, z=-200)
  const water = new T.Mesh(new T.PlaneGeometry(280, 360), mat(0x48b8cf, 0.55));
  water.rotation.x = -Math.PI / 2;
  water.position.set(205, -0.22, -75);
  root.add(water);

  // ACC oval island (140x100)
  const accSand = new T.Mesh(new T.CylinderGeometry(1, 1.05, 0.5, 24), mat(0xead5a3, 0.9));
  accSand.scale.set(75, 1, 55);
  accSand.position.set(200, -0.27, 0);
  const accGrass = new T.Mesh(new T.CylinderGeometry(1, 1.01, 0.14, 24), mat(0x8ec963, 0.9));
  accGrass.scale.set(69, 1, 49);
  accGrass.position.set(200, -0.07, 0);
  accGrass.receiveShadow = true;
  root.add(accSand, accGrass);

  // PMKT island (110x90)
  const pmktSand = addBox(200, -0.27, -155, 116, 0.5, 96, 0xead5a3);
  const pmktGrass = addBox(200, -0.07, -155, 108, 0.14, 88, 0x7ab85a);
  pmktSand.castShadow = false;
  pmktGrass.receiveShadow = true;

  // Paths connecting milestones in day order
  const addPath = ([x1, z1], [x2, z2], color = 0xe4cfa0) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.1) return;
    addBox((x1 + x2) / 2, 0.015, (z1 + z2) / 2, len + 1.8, 0.03, 2.4, color, -Math.atan2(dz, dx));
  };

  const accLoop = [
    DAO.ACC.ben,
    MOC.ACC[10], MOC.ACC[11], MOC.ACC[12], MOC.ACC[13],
    MOC.ACC[14], MOC.ACC[15], MOC.ACC[16],
    TONG_DAI.ACC, DAO.ACC.ben,
  ];
  for (let i = 0; i < accLoop.length - 1; i++) addPath(accLoop[i], accLoop[i + 1]);
  addPath([130, 0], [150, 0]);
  addPath([150, 0], DAI_SAT_HACH.ACC);
  addPath([200, -50], [200, -38]);

  const pmktLine = [
    DAO.PMKT.ben, MOC.PMKT[17], MOC.PMKT[18], MOC.PMKT[19], MOC.PMKT[20], DAI_SAT_HACH.PMKT,
  ];
  for (let i = 0; i < pmktLine.length - 1; i++) addPath(pmktLine[i], pmktLine[i + 1], 0xd1d5db);
  addPath([200, -110], DAO.PMKT.ben, 0xd1d5db);
  addPath(MOC.PMKT[18], TONG_DAI.PMKT, 0xd1d5db);

  // ACC scenery (7 scenes from kich-ban-the-gioi.md muc 2)
  // 1. Quay POS (near day 10)
  addBox(156, 0.6, -15, 3.6, 1.2, 1.4, 0xd97706);
  addBox(156, 1.5, -15, 1.0, 0.7, 0.3, 0x1e293b);
  addBox(156, 1.5, -14.8, 0.8, 0.5, 0.06, 0x38bdf8);
  // 2. Ket sat (near day 11)
  addBox(182, 1.1, -27, 2.2, 2.2, 2.0, 0x475569);
  addBox(182, 1.1, -25.9, 0.8, 0.8, 0.16, 0xfbbf24);
  // 3. Quay ngan hang (near day 12)
  addBox(215, 0.6, -27, 4.2, 1.2, 1.5, 0x0f766e);
  addBox(215, 1.6, -27, 4.0, 0.9, 0.12, 0xbae6fd);
  addBox(215, 2.2, -27, 4.4, 0.25, 1.8, 0x134e4a);
  // 4. Kho hang nho (near day 13)
  addBox(234, 1.4, -15, 4.0, 2.8, 3.4, 0xb45309);
  addBox(234, 3.0, -15, 4.4, 0.4, 3.8, 0x78350f);
  addBox(231.2, 0.5, -15, 1.0, 1.0, 1.0, 0xf59e0b);
  // 5. Toa thue (near day 14)
  addBox(236, 2.2, 12, 4.2, 4.4, 3.6, 0xf1f5f9);
  addBox(236, 4.6, 12, 4.6, 0.4, 4.0, 0x1d4ed8);
  addBox(236, 2.0, 10.1, 1.6, 2.4, 0.12, 0x60a5fa);
  // 6. Phong may (near day 15)
  addBox(216, 1.4, 25, 3.4, 2.8, 2.8, 0x334155);
  addBox(216, 1.4, 23.5, 1.2, 2.0, 0.12, 0x22d3ee);
  // 7. Van phong (near day 16)
  addBox(182, 1.5, 25, 4.2, 3.0, 3.2, 0xe2e8f0);
  addBox(182, 3.2, 25, 4.5, 0.35, 3.5, 0x0284c7);
  addBox(182, 1.6, 23.3, 2.4, 1.1, 0.1, 0x93c5fd);

  // PMKT scenery (4 scenes from kich-ban-the-gioi.md muc 2)
  // 1. Day may tinh ban (near day 17)
  addBox(168, 0.45, -135, 4.8, 0.9, 1.4, 0x94a3b8);
  addBox(166.8, 1.2, -135, 1.0, 0.7, 0.2, 0x1e293b);
  addBox(169.2, 1.2, -135, 1.0, 0.7, 0.2, 0x1e293b);
  // 2. Tu may chu (near day 18)
  addBox(188, 1.5, -153, 1.6, 3.0, 1.4, 0x0f172a);
  addBox(190, 1.5, -153, 1.6, 3.0, 1.4, 0x1e293b);
  addBox(189, 1.8, -152.2, 3.0, 0.25, 0.08, 0x38bdf8);
  // 3. Ban ke toan (near day 19)
  addBox(212, 0.45, -156, 3.2, 0.9, 1.5, 0x92400e);
  addBox(212, 0.96, -156, 0.9, 0.12, 0.7, 0xfef3c7);
  addBox(212, 0.4, -154.5, 0.9, 0.8, 0.9, 0x475569);
  // 4. Kho lanh (near day 20)
  addBox(224, 1.6, -174, 4.4, 3.2, 3.6, 0xe0f2fe);
  addBox(224, 3.3, -174, 4.6, 0.3, 3.8, 0x0284c7);
  addBox(224, 1.3, -172.1, 1.5, 2.2, 0.12, 0x94a3b8);

  // Simple decorative trees on island edges
  const trunkGeo = new T.CylinderGeometry(0.18, 0.26, 2.0, 6);
  const topGeo = new T.ConeGeometry(1.3, 2.4, 7);
  const treeSpots = [
    [142, -38], [256, -34], [258, 28], [142, 34],
    [154, -122], [154, -188], [244, -135],
  ];
  for (const [tx, tz] of treeSpots) {
    const trunk = new T.Mesh(trunkGeo, mat(0x946b43));
    trunk.position.set(tx, 1.0, tz);
    const crown = new T.Mesh(topGeo, mat(0x56a45d));
    crown.position.set(tx, 2.8, tz);
    root.add(trunk, crown);
  }

  ivtx.scene.add(root);
}
