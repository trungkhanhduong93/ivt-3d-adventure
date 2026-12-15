import { DAO, MOC, DAI_SAT_HACH, TONG_DAI } from "../ban-do.js";
import { vatLieu } from "./chung/vat-lieu.js";
import { buildAcc } from "./acc/index.js";
import { buildPmkt } from "./pmkt/index.js";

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

  const root = new T.Group();
  const addBox = (x, y, z, sx, sy, sz, color, ry = 0) => {
    const m = new T.Mesh(new T.BoxGeometry(sx, sy, sz), vatLieu(T, color));
    m.position.set(x, y, z);
    if (ry) m.rotation.y = ry;
    root.add(m);
    return m;
  };

  // Water covering new islands & bridges (past x=270, z=-200)
  const water = new T.Mesh(new T.PlaneGeometry(280, 360), vatLieu(T, 0x48b8cf, { nham: 0.55 }));
  water.rotation.x = -Math.PI / 2;
  water.position.set(205, -0.22, -75);
  root.add(water);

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

  ivtx.scene.add(root);

  buildAcc(ivtx);
  buildPmkt(ivtx);
}
