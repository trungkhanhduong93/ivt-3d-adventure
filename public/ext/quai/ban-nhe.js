import { mergeGeometries } from "../lib/three/utils/BufferGeometryUtils.js";

function daoChieuTamGiac(g) {
  if (g.index) {
    const idx = g.index;
    for (let i = 0; i < idx.count; i += 3) {
      const b = idx.getX(i + 1);
      idx.setX(i + 1, idx.getX(i + 2));
      idx.setX(i + 2, b);
    }
    idx.needsUpdate = true;
    return;
  }
  for (const attr of Object.values(g.attributes)) {
    const n = attr.itemSize;
    const arr = attr.array;
    for (let i = 0; i < attr.count; i += 3) {
      const p1 = (i + 1) * n;
      const p2 = (i + 2) * n;
      for (let k = 0; k < n; k++) {
        const tmp = arr[p1 + k];
        arr[p1 + k] = arr[p2 + k];
        arr[p2 + k] = tmp;
      }
    }
    attr.needsUpdate = true;
  }
}

function taoLuoiGiuNguyen(T, obj, maTran) {
  const luoi = new T.Mesh(obj.geometry, obj.material);
  maTran.decompose(luoi.position, luoi.quaternion, luoi.scale);
  luoi.castShadow = obj.castShadow;
  luoi.receiveShadow = obj.receiveShadow;
  return luoi;
}

function khongGopDuoc(obj) {
  const mat = obj.material;
  const g = obj.geometry;
  return (
    obj.isSkinnedMesh ||
    Boolean(obj.skeleton) ||
    Boolean(obj.morphTargetInfluences?.length) ||
    Object.keys(g.morphAttributes || {}).length > 0 ||
    Array.isArray(mat) ||
    Boolean(mat?.transparent)
  );
}

function hienThiDenGoc(obj, goc) {
  let cur = obj;
  while (cur && cur !== goc) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

function tinhHopLuoi(T, g, maTran, vTam) {
  const hop = new T.Box3();
  const pos = g.attributes.position;
  if (!pos) return hop;
  for (let i = 0; i < pos.count; i++) {
    vTam.fromBufferAttribute(pos, i).applyMatrix4(maTran);
    hop.expandByPoint(vTam);
  }
  return hop;
}

/**
 * Dựng bản nhẹ từ gốc con thú ở tư thế nghỉ: gộp lưới cùng vật liệu, bỏ chi tiết quá nhỏ.
 */
export function banNheThu(T, con) {
  con.updateMatrixWorld(true);
  const invGoc = new T.Matrix4().copy(con.matrixWorld).invert();
  const hopTong = new T.Box3();
  const vTam = new T.Vector3();
  const dsLuoi = [];

  con.traverse((obj) => {
    if (!obj.isMesh || obj.isInstancedMesh || !obj.geometry || !obj.material) return;
    if (!hienThiDenGoc(obj, con)) return;
    const g = obj.geometry;
    const maTran = new T.Matrix4().multiplyMatrices(invGoc, obj.matrixWorld);
    const hopLuoi = tinhHopLuoi(T, g, maTran, vTam);
    if (hopLuoi.isEmpty()) return;
    hopTong.union(hopLuoi);
    dsLuoi.push({ obj, maTran, hopLuoi });
  });

  const banNhe = new T.Group();
  banNhe.name = `ban_nhe_${con.name || "thu"}`;
  banNhe.position.copy(con.position);
  banNhe.rotation.copy(con.rotation);
  banNhe.scale.copy(con.scale);
  const geometriesToDispose = [];
  banNhe.userData.geometriesToDispose = geometriesToDispose;

  if (dsLuoi.length === 0) return banNhe;

  const coTong = new T.Vector3();
  hopTong.getSize(coTong);
  const tamCo = Math.max(coTong.x, coTong.y, coTong.z) || 1;
  const nguongNho = tamCo * 0.065;
  const leBien = tamCo * 0.005;
  const coLuoi = new T.Vector3();

  // Gom theo (vật liệu + tập thuộc tính) để mergeGeometries không lệch attribute
  const nhomGop = new Map();

  for (const muc of dsLuoi) {
    const { obj, maTran, hopLuoi } = muc;
    hopLuoi.getSize(coLuoi);
    const maxCanh = Math.max(coLuoi.x, coLuoi.y, coLuoi.z);
    const namTrongBien =
      hopLuoi.min.x > hopTong.min.x + leBien &&
      hopLuoi.max.x < hopTong.max.x - leBien &&
      hopLuoi.min.y > hopTong.min.y + leBien &&
      hopLuoi.max.y < hopTong.max.y - leBien &&
      hopLuoi.min.z > hopTong.min.z + leBien &&
      hopLuoi.max.z < hopTong.max.z - leBien;
    if (maxCanh < nguongNho && namTrongBien) continue;

    if (khongGopDuoc(obj)) {
      banNhe.add(taoLuoiGiuNguyen(T, obj, maTran));
      continue;
    }

    const attrKey = Object.keys(obj.geometry.attributes).sort().join(",");
    let theoAttr = nhomGop.get(obj.material);
    if (!theoAttr) {
      theoAttr = new Map();
      nhomGop.set(obj.material, theoAttr);
    }
    let list = theoAttr.get(attrKey);
    if (!list) {
      list = [];
      theoAttr.set(attrKey, list);
    }
    list.push(muc);
  }

  for (const [vatLieu, theoAttr] of nhomGop) {
    for (const list of theoAttr.values()) {
      if (list.length === 1) {
        banNhe.add(taoLuoiGiuNguyen(T, list[0].obj, list[0].maTran));
        continue;
      }

      let coIndex = false;
      let khongIndex = false;
      for (const { obj } of list) {
        if (obj.geometry.index) coIndex = true;
        else khongIndex = true;
      }
      const canBoIndex = coIndex && khongIndex;

      const geos = [];
      for (const { obj, maTran } of list) {
        let g = obj.geometry.clone();
        g.applyMatrix4(maTran);
        if (maTran.determinant() < 0) daoChieuTamGiac(g);
        if (canBoIndex && g.index) {
          const g2 = g.toNonIndexed();
          g.dispose();
          g = g2;
        }
        geos.push(g);
      }

      const gop = mergeGeometries(geos, false);
      for (const g of geos) g.dispose();

      if (gop) {
        gop.computeBoundingBox();
        gop.computeBoundingSphere();
        const luoi = new T.Mesh(gop, vatLieu);
        luoi.castShadow = list.some((m) => m.obj.castShadow);
        luoi.receiveShadow = list.some((m) => m.obj.receiveShadow);
        banNhe.add(luoi);
        geometriesToDispose.push(gop);
      } else {
        for (const { obj, maTran } of list) {
          banNhe.add(taoLuoiGiuNguyen(T, obj, maTran));
        }
      }
    }
  }

  return banNhe;
}

export function huyBanNhe(banNhe) {
  if (!banNhe) return;
  const ds = banNhe.userData?.geometriesToDispose;
  if (Array.isArray(ds)) {
    for (const g of ds) g?.dispose?.();
    ds.length = 0;
  }
  banNhe.removeFromParent?.();
}
