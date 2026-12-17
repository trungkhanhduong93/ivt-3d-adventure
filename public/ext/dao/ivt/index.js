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

// Gom vụn hoa/cỏ rải đều của game gốc thành ít cụm bụi cỏ/hoa to hơn, màu hài hòa với bãi cỏ.
function gomCumCoHoaGoc(ivtx, cho) {
  const T = ivtx.THREE;
  let hoaMesh = null;
  let cuongMesh = null;
  let coMesh = null;
  let daMesh = null;

  ivtx.scene.traverse((obj) => {
    if (!obj.isInstancedMesh) return;
    const g = obj.geometry;
    if (!g) return;
    const p = g.parameters || {};
    if (g.type === "IcosahedronGeometry" && p.radius < 0.2 && obj.count >= 500) hoaMesh = obj;
    else if (g.type === "ConeGeometry" && p.radius < 0.12 && obj.count >= 500) cuongMesh = obj;
    else if (g.type === "ConeGeometry" && p.radius >= 0.12 && p.radius < 0.25 && obj.count >= 500) coMesh = obj;
    else if (g.type === "DodecahedronGeometry" && obj.castShadow && obj.count >= 40 && obj.count <= 120) daMesh = obj;
  });

  if (daMesh) {
    daMesh.castShadow = false;
  }
  if (!coMesh) return;

  const arr = coMesh.instanceMatrix.array;
  const tamCum = [];
  for (let i = 0; i < coMesh.count; i++) {
    const o = i * 16;
    const sx = Math.hypot(arr[o], arr[o + 1], arr[o + 2]);
    const x = arr[o + 12];
    const y = arr[o + 13];
    const z = arr[o + 14];
    if (sx < 0.001 || y < -100) continue;
    if (x < -48 || x > 68 || z < -42 || z > 42) continue;
    if (cho.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r + 1.2)) continue;
    if (tamCum.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 5.2)) continue;
    tamCum.push([x, z]);
    if (tamCum.length >= 90) break;
  }
  if (!tamCum.length) return;

  const obj = new T.Object3D();
  const rnd = (k) => {
    const v = Math.sin(k * 12.9898 + 78.233) * 43758.5453;
    return v - Math.floor(v);
  };

  let soCo = 0;
  for (let c = 0; c < tamCum.length; c++) {
    const [cx, cz] = tamCum[c];
    const nCo = 4 + (c % 3); // 4..6 bụi cỏ mỗi cụm
    for (let k = 0; k < nCo && soCo < coMesh.count; k++) {
      const seed = c * 31 + k + 1;
      const ang = rnd(seed) * Math.PI * 2;
      const dist = 0.18 + rnd(seed + 11) * 0.58;
      const sx = 1.45 + rnd(seed + 23) * 0.65;
      const sy = 1.15 + rnd(seed + 37) * 0.5;
      obj.position.set(cx + Math.cos(ang) * dist, 0.22 * sy, cz + Math.sin(ang) * dist);
      obj.rotation.set(0, rnd(seed + 53) * Math.PI * 2, 0);
      obj.scale.set(sx, sy, sx);
      obj.updateMatrix();
      coMesh.setMatrixAt(soCo++, obj.matrix);
    }
  }
  coMesh.count = soCo;
  coMesh.castShadow = false;
  coMesh.frustumCulled = true;
  coMesh.instanceMatrix.needsUpdate = true;
  coMesh.computeBoundingSphere();

  if (hoaMesh && cuongMesh) {
    const mauHaiHoa = [0xf5f3e3, 0xf3df8a, 0xd8eed0, 0xd6e6f2];
    const mau = new T.Color();
    let soHoa = 0;
    const maxHoa = Math.min(hoaMesh.count, cuongMesh.count);
    for (let c = 0; c < tamCum.length; c += 2) {
      const [cx, cz] = tamCum[c];
      const nHoa = 3 + ((c >> 1) % 3); // 3..5 hoa lồng trong cụm cỏ
      const hex = mauHaiHoa[(c >> 1) % mauHaiHoa.length];
      for (let k = 0; k < nHoa && soHoa < maxHoa; k++) {
        const seed = c * 47 + k + 9;
        const ang = rnd(seed) * Math.PI * 2;
        const dist = 0.12 + rnd(seed + 7) * 0.44;
        const px = cx + Math.cos(ang) * dist;
        const pz = cz + Math.sin(ang) * dist;
        const ry = rnd(seed + 19) * Math.PI * 2;
        const sy = 1.25 + rnd(seed + 29) * 0.45;
        const sHoa = 1.35 + rnd(seed + 41) * 0.35;

        obj.position.set(px, 0.175 * sy, pz);
        obj.rotation.set(0, ry, 0);
        obj.scale.set(1.2, sy, 1.2);
        obj.updateMatrix();
        cuongMesh.setMatrixAt(soHoa, obj.matrix);

        obj.position.set(px, 0.35 * sy, pz);
        obj.scale.setScalar(sHoa);
        obj.updateMatrix();
        hoaMesh.setMatrixAt(soHoa, obj.matrix);
        mau.setHex(hex);
        hoaMesh.setColorAt(soHoa, mau);
        soHoa++;
      }
    }
    cuongMesh.count = soHoa;
    cuongMesh.castShadow = false;
    cuongMesh.frustumCulled = true;
    cuongMesh.instanceMatrix.needsUpdate = true;
    cuongMesh.computeBoundingSphere();

    hoaMesh.count = soHoa;
    hoaMesh.castShadow = false;
    hoaMesh.frustumCulled = true;
    hoaMesh.instanceMatrix.needsUpdate = true;
    if (hoaMesh.instanceColor) hoaMesh.instanceColor.needsUpdate = true;
    hoaMesh.computeBoundingSphere();
  }
}

export function buildIvt(ivtx) {
  // Dọn trước khi thêm nhóm mới, để không xoá nhầm vật lặp của chính làng phép.
  const cho = [
    ...NHA_PHEP.map(([x, z]) => [x, z, 4.5]),
    [THAP_PHEP[0], THAP_PHEP[1], 5],
    [VONG_PHEP[0], VONG_PHEP[1], 4],
    ...PHA_LE.map(([x, z]) => [x, z, 2.5]),
  ];
  donChoTrong(ivtx, cho);
  gomCumCoHoaGoc(ivtx, cho);
  const nhom = new ivtx.THREE.Group();
  dungNhaPhep(ivtx, nhom);
  dungThapPhep(ivtx, nhom);
  dungDenPhep(ivtx, nhom);
  dungCanhPhep(ivtx, nhom);
  ivtx.scene.add(nhom);
  theoDoiXa(ivtx, "IVT", nhom);
}
