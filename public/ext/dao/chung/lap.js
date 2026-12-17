function laCheDoUltra() {
  const mode = window.IVTX?.perf?.() || localStorage.getItem("ivt_perf_mode") || "high";
  return mode === "ultra";
}

export function lapVat(T, hinh, vl, viTri) {
  const ds = laCheDoUltra() ? viTri.filter((_, i) => i % 2 === 0) : viTri;
  const mesh = new T.InstancedMesh(hinh, vl, ds.length);
  mesh.frustumCulled = true;

  const obj = new T.Object3D();
  for (let i = 0; i < ds.length; i++) {
    const p = ds[i];
    obj.position.set(p.x || 0, p.y || 0, p.z || 0);
    obj.rotation.set(0, p.ry || 0, 0);
    const s = p.s ?? 1;
    if (Array.isArray(s)) obj.scale.set(s[0] ?? 1, s[1] ?? 1, s[2] ?? 1);
    else obj.scale.setScalar(s);
    obj.updateMatrix();
    mesh.setMatrixAt(i, obj.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  if (ds.length > 0 && mesh.boundingSphere) mesh.boundingSphere.radius += 2;
  return mesh;
}
