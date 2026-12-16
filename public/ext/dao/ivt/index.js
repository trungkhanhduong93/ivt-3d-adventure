import { NHA_PHEP, THAP_PHEP, VONG_PHEP, PHA_LE } from "./cho.js";
import { theoDoiXa } from "../xa-gan.js";
import { dungNhaPhep } from "./nha-phep.js";
import { dungThapPhep } from "./thap-phep.js";
import { dungDenPhep } from "./den-phep.js";
import { dungCanhPhep } from "./canh-phep.js";

// Gỡ cây, bụi rải sẵn của game gốc (InstancedMesh) ở chỗ sắp đặt đồ làng phép.
function donChoTrong(ivtx, cho) {
  ivtx.scene.traverse((obj) => {
    if (!obj.isInstancedMesh) return;
    const arr = obj.instanceMatrix.array;
    let dirty = false;
    for (let i = 0; i < obj.count; i++) {
      const o = i * 16;
      const x = arr[o + 12];
      const z = arr[o + 14];
      if (x < -52 || x > 72 || z < -46 || z > 46) continue;
      if (!cho.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r)) continue;
      arr[o] = 0;
      arr[o + 5] = 0;
      arr[o + 10] = 0;
      arr[o + 13] = -999;
      dirty = true;
    }
    if (dirty) obj.instanceMatrix.needsUpdate = true;
  });
}

export function buildIvt(ivtx) {
  // Dọn trước khi thêm nhóm mới, để không xoá nhầm vật lặp của chính làng phép.
  donChoTrong(ivtx, [
    ...NHA_PHEP.map(([x, z]) => [x, z, 4.5]),
    [THAP_PHEP[0], THAP_PHEP[1], 5],
    [VONG_PHEP[0], VONG_PHEP[1], 4],
    ...PHA_LE.map(([x, z]) => [x, z, 2.5]),
  ]);
  const nhom = new ivtx.THREE.Group();
  dungNhaPhep(ivtx, nhom);
  dungThapPhep(ivtx, nhom);
  dungDenPhep(ivtx, nhom);
  dungCanhPhep(ivtx, nhom);
  ivtx.scene.add(nhom);
  theoDoiXa(ivtx, "IVT", nhom);
}
