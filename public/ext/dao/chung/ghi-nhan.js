export function ghiTrangTri(dao, x, z) {
  const bang = (window.__ivtxTrangTri ||= {});
  (bang[dao] ||= []).push([x, z]);
}

export function vatCan(ivtx, x, z, r) {
  const id = ivtx.addObstacle({ x, z, radius: r });
  (window.__ivtxVatCan ||= []).push({ x, z, radius: r, id });
  return id;
}
